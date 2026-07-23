# apps/community/views.py

from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import Post, PostReply, PostLike, PostSignalement
from .serializers import PostSerializer, PostCreateSerializer, PostReplySerializer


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
        return qs.order_by('-est_epingle', '-date')

    def get_serializer_class(self):
        if self.action == 'create':
            return PostCreateSerializer
        return PostSerializer

    def destroy(self, request, *args, **kwargs):
        post = self.get_object()
        if post.auteur != request.user and not request.user.is_staff:
            return Response(
                {'detail': 'Vous ne pouvez supprimer que vos propres posts.'},
                status=status.HTTP_403_FORBIDDEN
            )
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
            serializer.save(post=post, auteur=request.user)
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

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
