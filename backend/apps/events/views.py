from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import Event, EventComment
from .serializers import EventSerializer, EventCommentSerializer


class EventViewSet(viewsets.ModelViewSet):
    queryset = Event.objects.all().order_by('date_debut')
    serializer_class = EventSerializer

    def get_permissions(self):
        # Lecture (list/retrieve) publique ; tout le reste authentifié.
        if self.action in ['list', 'retrieve']:
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    @action(detail=True, methods=['post'])
    def participate(self, request, pk=None):
        """POST /api/events/<id>/participate/ — Basculer la participation."""
        event = self.get_object()
        user = request.user
        if event.participants.filter(id=user.id).exists():
            event.participants.remove(user)
            count = event.participants.count()
            return Response({
                'message': 'Désinscription confirmée.',
                'is_participant': False,
                'participating': False,
                'count': count,
                'nombre_participants': count,
            })
        event.participants.add(user)
        count = event.participants.count()
        return Response({
            'message': 'Inscription confirmée !',
            'is_participant': True,
            'participating': True,
            'count': count,
            'nombre_participants': count,
        })

    @action(detail=True, methods=['get', 'post'])
    def comments(self, request, pk=None):
        """GET  /api/events/<id>/comments/ — Liste des commentaires.
           POST /api/events/<id>/comments/ — Ajouter un commentaire."""
        event = self.get_object()
        if request.method == 'POST':
            serializer = EventCommentSerializer(
                data=request.data, context={'request': request}
            )
            serializer.is_valid(raise_exception=True)
            serializer.save(event=event, auteur=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        comments = event.comments.all()
        serializer = EventCommentSerializer(
            comments, many=True, context={'request': request}
        )
        return Response(serializer.data)
