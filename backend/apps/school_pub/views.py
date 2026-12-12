# apps/school_pub/views.py

from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Q

from .models import Etablissement, EtablissementAvis
from .serializers import EtablissementSerializer, EtablissementAvisSerializer

class EtablissementViewSet(viewsets.ModelViewSet):
    """
    GET /api/schools/              → liste avec filtres
    GET /api/schools/{id}/         → détail
    POST /api/schools/             → créer (admin)
    """
    queryset = Etablissement.objects.all()
    serializer_class = EtablissementSerializer
    pagination_class = __import__('config.educonnect_backend.pagination', fromlist=['OptionalPageNumberPagination']).OptionalPageNumberPagination
    
    def get_permissions(self):
        if self.action in ['create', 'update', 'partial_update', 'destroy']:
            return [permissions.IsAdminUser()]
        return [permissions.AllowAny()]

    def get_queryset(self):
        qs = super().get_queryset()
        
        type_ecole = self.request.query_params.get('type')
        ville = self.request.query_params.get('ville')
        domaine = self.request.query_params.get('domaine')
        search = self.request.query_params.get('search')
        featured = self.request.query_params.get('featured')

        if type_ecole and type_ecole != 'Tous':
            qs = qs.filter(type=type_ecole)
        if ville and ville != 'Toutes':
            qs = qs.filter(ville__icontains=ville)
        if domaine and domaine != 'Tous':
            qs = qs.filter(domaine__icontains=domaine)
        if featured and featured.lower() == 'true':
            qs = qs.filter(est_featured=True)
        if search:
            qs = qs.filter(
                Q(nom__icontains=search) | 
                Q(sigle__icontains=search) | 
                Q(ville__icontains=search) | 
                Q(domaine__icontains=search)
            )
            
        return qs

    @action(detail=True, methods=['get', 'post'], permission_classes=[permissions.IsAuthenticatedOrReadOnly])
    def reviews(self, request, pk=None):
        """GET /api/schools/{id}/reviews/ ou POST /api/schools/{id}/reviews/"""
        etablissement = self.get_object()
        
        if request.method == 'GET':
            avis = etablissement.avis.all()
            serializer = EtablissementAvisSerializer(avis, many=True)
            return Response(serializer.data)
            
        # POST
        if EtablissementAvis.objects.filter(
            etablissement=etablissement, auteur=request.user
        ).exists():
            return Response(
                {'detail': 'Vous avez déjà laissé un avis pour cet établissement.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        serializer = EtablissementAvisSerializer(data=request.data, context={'request': request})
        if serializer.is_valid():
            try:
                serializer.save(etablissement=etablissement)
                # Mettre à jour la note moyenne
                all_avis = etablissement.avis.all()
                moyenne = sum(a.note for a in all_avis) / all_avis.count()
                etablissement.note_moyenne = round(moyenne, 1)
                etablissement.save()
                return Response(serializer.data, status=status.HTTP_201_CREATED)
            except Exception:
                return Response({'detail': 'Vous avez déjà laissé un avis pour cet établissement.'}, status=status.HTTP_400_BAD_REQUEST)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
