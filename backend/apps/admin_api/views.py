# apps/admin_api/views.py
# Endpoints d'administration (permission IsAdminUser partout).
# Tableau de bord, utilisateurs, etablissements, evenements, moderation, statistiques.

from datetime import timedelta

from django.contrib.auth import get_user_model
from django.db.models import Count, Q
from django.utils import timezone
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.users.serializers import UserSerializer
from apps.community.models import Post, PostSignalement
from apps.events.models import Event
from apps.school_pub.models import Etablissement

from .serializers import (
    AdminUserSerializer, AdminSchoolSerializer,
    AdminEventSerializer, AdminReportSerializer,
)

User = get_user_model()


class IsAdmin(permissions.BasePermission):
    def has_permission(self, request, view):
        return bool(request.user and request.user.is_authenticated and request.user.is_staff)


# ── Tableau de bord (synthese) ────────────────────────────────────────────────
class AdminDashboardView(APIView):
    """GET /api/admin/dashboard/ — syntheses du back-office."""
    permission_classes = [IsAdmin]

    def get(self, request):
        now = timezone.now()
        pending_users = User.objects.filter(statut_verification='pending').count()
        active_schools = Etablissement.objects.count()
        pending_reports = PostSignalement.objects.filter(est_resolu=False).count()
        total_users = User.objects.count()

        recent_users = User.objects.order_by('-date_joined')[:5]
        recent_events = Event.objects.order_by('-created_at')[:5]

        return Response({
            'stats': {
                'totalUsers': total_users,
                'pendingUsers': pending_users,
                'activeSchools': active_schools,
                'pendingReports': pending_reports,
            },
            'recentUsers': AdminUserSerializer(recent_users, many=True).data,
            'recentEvents': AdminEventSerializer(recent_events, many=True).data,
        })


# ── Utilisateurs ─────────────────────────────────────────────────────────────
class AdminUserListView(generics.ListCreateAPIView):
    """GET/POST /api/admin/users/ — liste et creation d'utilisateurs (admin)."""
    permission_classes = [IsAdmin]
    serializer_class = AdminUserSerializer

    def get_queryset(self):
        qs = User.objects.all().order_by('-date_joined')
        search = self.request.query_params.get('search')
        role = self.request.query_params.get('role')
        statut = self.request.query_params.get('status')
        if search:
            qs = qs.filter(
                Q(first_name__icontains=search) | Q(last_name__icontains=search)
                | Q(email__icontains=search) | Q(username__icontains=search)
            )
        if role and role != 'Tous':
            qs = qs.filter(role=role)
        if statut and statut != 'Tous':
            if statut == 'suspended':
                qs = qs.filter(is_active=False)
            else:
                qs = qs.filter(statut_verification=statut, is_active=True)
        return qs


class AdminUserDetailView(generics.RetrieveUpdateDestroyAPIView):
    """GET/PATCH/DELETE /api/admin/users/<id>/ — gestion d'un utilisateur."""
    permission_classes = [IsAdmin]
    serializer_class = AdminUserSerializer
    queryset = User.objects.all()


class AdminUserStatusView(APIView):
    """POST /api/admin/users/<id>/status/ — valider / rejeter / suspendre."""
    permission_classes = [IsAdmin]

    def post(self, request, pk):
        try:
            user = User.objects.get(pk=pk)
        except User.DoesNotExist:
            return Response({'detail': 'Utilisateur introuvable.'}, status=status.HTTP_404_NOT_FOUND)
        action = request.data.get('status')
        if action == 'verified':
            user.statut_verification = 'verified'
            user.is_active = True
        elif action == 'rejected':
            user.statut_verification = 'rejected'
        elif action == 'suspended':
            user.is_active = False
        elif action == 'pending':
            user.statut_verification = 'pending'
            user.is_active = True
        else:
            return Response({'detail': 'status invalide (verified/rejected/suspended/pending).'},
                            status=status.HTTP_400_BAD_REQUEST)
        user.save()
        return Response(AdminUserSerializer(user).data)


# ── Etablissements ───────────────────────────────────────────────────────────
class AdminSchoolListView(generics.ListCreateAPIView):
    """GET/POST /api/admin/schools/"""
    permission_classes = [IsAdmin]
    serializer_class = AdminSchoolSerializer

    def get_queryset(self):
        qs = Etablissement.objects.all().order_by('-est_featured', 'nom')
        search = self.request.query_params.get('search')
        if search:
            qs = qs.filter(Q(nom__icontains=search) | Q(sigle__icontains=search) | Q(ville__icontains=search))
        return qs


class AdminSchoolDetailView(generics.RetrieveUpdateDestroyAPIView):
    """GET/PATCH/DELETE /api/admin/schools/<id>/"""
    permission_classes = [IsAdmin]
    serializer_class = AdminSchoolSerializer
    queryset = Etablissement.objects.all()


class AdminSchoolSponsorView(APIView):
    """POST /api/admin/schools/<id>/sponsor/ — basculer le statut featured."""
    permission_classes = [IsAdmin]

    def post(self, request, pk):
        try:
            school = Etablissement.objects.get(pk=pk)
        except Etablissement.DoesNotExist:
            return Response({'detail': 'Etablissement introuvable.'}, status=status.HTTP_404_NOT_FOUND)
        school.est_featured = not school.est_featured
        school.save()
        return Response({'est_featured': school.est_featured})


# ── Evenements ───────────────────────────────────────────────────────────────
class AdminEventListView(generics.ListCreateAPIView):
    """GET/POST /api/admin/events/"""
    permission_classes = [IsAdmin]
    serializer_class = AdminEventSerializer

    def get_queryset(self):
        qs = Event.objects.all().order_by('-created_at')
        search = self.request.query_params.get('search')
        if search:
            qs = qs.filter(Q(titre__icontains=search) | Q(etablissement__sigle__icontains=search))
        return qs


class AdminEventDetailView(generics.RetrieveUpdateDestroyAPIView):
    """GET/PATCH/DELETE /api/admin/events/<id>/"""
    permission_classes = [IsAdmin]
    serializer_class = AdminEventSerializer
    queryset = Event.objects.all()


# ── Moderation (signalements) ────────────────────────────────────────────────
class AdminReportListView(generics.ListAPIView):
    """GET /api/admin/reports/ — signalements de posts."""
    permission_classes = [IsAdmin]
    serializer_class = AdminReportSerializer

    def get_queryset(self):
        qs = PostSignalement.objects.all().order_by('-date')
        search = self.request.query_params.get('search')
        if search:
            qs = qs.filter(Q(post__auteur__first_name__icontains=search)
                           | Q(post__auteur__last_name__icontains=search)
                           | Q(raison__icontains=search))
        return qs


class AdminReportDetailView(generics.RetrieveAPIView):
    """GET /api/admin/reports/<id>/"""
    permission_classes = [IsAdmin]
    serializer_class = AdminReportSerializer
    queryset = PostSignalement.objects.all()


class AdminReportStatusView(APIView):
    """POST /api/admin/reports/<id>/status/ — resoudre / rouvrir."""
    permission_classes = [IsAdmin]

    def post(self, request, pk):
        try:
            report = PostSignalement.objects.get(pk=pk)
        except PostSignalement.DoesNotExist:
            return Response({'detail': 'Signalement introuvable.'}, status=status.HTTP_404_NOT_FOUND)
        action = request.data.get('status')
        if action == 'resolved':
            report.est_resolu = True
        elif action == 'pending':
            report.est_resolu = False
        else:
            return Response({'detail': 'status invalide (resolved/pending).'},
                            status=status.HTTP_400_BAD_REQUEST)
        report.save()
        return Response(AdminReportSerializer(report).data)


# ── Statistiques ─────────────────────────────────────────────────────────────
class AdminStatsView(APIView):
    """GET /api/admin/statistics/ — donnees pour les graphismes admin."""
    permission_classes = [IsAdmin]

    def get(self, request):
        now = timezone.now()
        week_ago = now - timedelta(days=7)

        # Inscrits / actifs par jour sur 7 jours
        days = []
        for i in range(6, -1, -1):
            day = (now - timedelta(days=i)).date()
            inscrits = User.objects.filter(date_joined__date=day).count()
            actifs = User.objects.filter(last_login__date=day).count()
            label = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'][day.weekday()]
            days.append({'label': label, 'inscrits': inscrits, 'actifs': actifs})

        # Top domaines (institution/domaine des utilisateurs)
        domains = (
            User.objects.exclude(domain__isnull=True).exclude(domain='')
            .values('domain').annotate(n=Count('id')).order_by('-n')[:5]
        )
        top_domains = [{'label': (d['domain'] or 'Autre')[:20], 'value': d['n']} for d in domains]

        return Response({
            'weekly': days,
            'topDomains': top_domains,
            'totals': {
                'users': User.objects.count(),
                'posts': Post.objects.count(),
                'events': Event.objects.count(),
                'schools': Etablissement.objects.count(),
            },
        })
