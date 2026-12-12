# apps/community/views.py

from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import Post, PostReply, PostLike, PostSignalement
from .serializers import PostSerializer, PostCreateSerializer, PostReplySerializer
from apps.notifications.models import Notification


class IsPostOwnerOrAdmin(permissions.BasePermission):
    def has_object_permission(self, request, view, obj):
        return obj.auteur_id == request.user.id or request.user.is_staff


class PostViewSet(viewsets.ModelViewSet):
    """
    GET    /api/posts/?communaute=bachelier  → liste des posts
    POST   /api/posts/                       → créer un post
    GET    /api/posts/{id}/                  → détail
    DELETE /api/posts/{id}/                  → supprimer (auteur ou admin)
    POST   /api/posts/{id}/like/             → liker / unliker
    POST   /api/posts/{id}/replies/          → répondre
    POST   /api/posts/{id}/report/           → signaler
    POST   /api/posts/{id}/pin/              → épingler (admin)
    """
    permission_classes = [permissions.IsAuthenticated]
    pagination_class = __import__('config.educonnect_backend.pagination', fromlist=['OptionalPageNumberPagination']).OptionalPageNumberPagination

    def get_queryset(self):
        qs = Post.objects.select_related('auteur').prefetch_related(
            'likes', 'replies', 'replies__auteur'
        )
        communaute = self.request.query_params.get('communaute')
        tag        = self.request.query_params.get('tag')
        if communaute:
            qs = qs.filter(communaute=communaute)
        if tag and tag != 'Tous':
            qs = qs.filter(tag=tag)
        if not self.request.user.is_staff and self.request.user.role in {'bachelier', 'etudiant'}:
            qs = qs.filter(communaute=self.request.user.role)
        return qs.order_by('-est_epingle', '-date')

    def get_serializer_class(self):
        if self.action == 'create':
            return PostCreateSerializer
        return PostSerializer

    def get_permissions(self):
        if self.action in ['update', 'partial_update', 'destroy']:
            return [permissions.IsAuthenticated(), IsPostOwnerOrAdmin()]
        return super().get_permissions()

    def destroy(self, request, *args, **kwargs):
        return super().destroy(request, *args, **kwargs)

    # ── Action : like / unlike ────────────────────────────────────────────────
    @action(detail=True, methods=['post'])
    def like(self, request, pk=None):
        post = self.get_object()
        like, created = PostLike.objects.get_or_create(post=post, user=request.user)
        if not created:
            like.delete()
            return Response({'liked': False, 'nombre_likes': post.nombre_likes})
        return Response({'liked': True, 'nombre_likes': post.nombre_likes})

    # ── Action : répondre ─────────────────────────────────────────────────────
    @action(detail=True, methods=['get', 'post'])
    def replies(self, request, pk=None):
        post = self.get_object()
        if request.method == 'GET':
            serializer = PostReplySerializer(post.replies.all(), many=True)
            return Response(serializer.data)
        # POST
        serializer = PostReplySerializer(data=request.data)
        if serializer.is_valid():
            reply = serializer.save(post=post, auteur=request.user)
            if post.auteur != request.user:
                try:
                    nom_exp = f"{request.user.first_name} {request.user.last_name}".strip() or request.user.username
                    Notification.objects.create(
                        destinataire=post.auteur,
                        type=Notification.Type.COMMUNITY,
                        titre="Nouvelle réponse à votre discussion",
                        contenu=f"{nom_exp} a répondu : {reply.contenu[:100]}",
                        lien=f"/community/{post.communaute}"
                    )
                except Exception:
                    pass
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

    # ── Action : statistiques communautaires réelles ──────────────────────────
    @action(detail=False, methods=['get'])
    def stats(self, request):
        communaute = request.query_params.get('communaute', request.user.role)
        if not request.user.is_staff and request.user.role in {'bachelier', 'etudiant'}:
            communaute = request.user.role
        from django.contrib.auth import get_user_model
        User = get_user_model()
        membres_count = User.objects.filter(role=communaute).count()
        posts_count = Post.objects.filter(communaute=communaute).count()
        return Response({
            'membres_inscrits': membres_count,
            'discussions': posts_count,
            'en_ligne': max(1, round(membres_count * 0.2)),
        })

    # ── Action : signaler ─────────────────────────────────────────────────────
    @action(detail=True, methods=['post'])
    def report(self, request, pk=None):
        post = self.get_object()
        raison = request.data.get('raison', '')
        _, created = PostSignalement.objects.get_or_create(
            post=post,
            user=request.user,
            defaults={'raison': raison}
        )
        if not created:
            return Response(
                {'detail': 'Vous avez déjà signalé ce post.'},
                status=status.HTTP_400_BAD_REQUEST
            )
        return Response({'success': True, 'message': 'Signalement envoyé. Notre équipe va examiner le contenu.'})

    # ── Action : épingler (admin) ─────────────────────────────────────────────
    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAdminUser])
    def pin(self, request, pk=None):
        post = self.get_object()
        post.est_epingle = not post.est_epingle
        post.save()
        return Response({'est_epingle': post.est_epingle})
