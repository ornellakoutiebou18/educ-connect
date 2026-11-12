# apps/chat/views.py

from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.db.models import Q

from .models import ChatInvitation, PrivateMessage
from .serializers import ChatInvitationSerializer, PrivateMessageSerializer
from apps.notifications.models import Notification


class ChatInvitationViewSet(viewsets.ModelViewSet):
    """
    GET    /api/chat/invitations/              → mes invitations (envoyées + reçues)
    POST   /api/chat/invitations/              → envoyer une invitation
    POST   /api/chat/invitations/{id}/respond/ → accepter ou refuser
    """
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = ChatInvitationSerializer
    http_method_names = ['get', 'post', 'head', 'options']

    def get_queryset(self):
        user = self.request.user
        return ChatInvitation.objects.filter(
            Q(sender=user) | Q(receiver=user)
        ).select_related('sender', 'receiver').prefetch_related('messages')

    def create(self, request, *args, **kwargs):
        # Vérifier si une invitation existe déjà
        receiver_id = request.data.get('receiver_id')
        existing = ChatInvitation.objects.filter(
            Q(sender=request.user, receiver_id=receiver_id) |
            Q(sender_id=receiver_id, receiver=request.user)
        ).first()
        if existing:
            serializer = self.get_serializer(existing)
            return Response(serializer.data)

        response = super().create(request, *args, **kwargs)
        if response.status_code == status.HTTP_201_CREATED:
            try:
                dest = ChatInvitation.objects.get(id=response.data['id']).receiver
                nom_exp = f"{request.user.first_name} {request.user.last_name}".strip() or request.user.username
                Notification.objects.create(
                    destinataire=dest,
                    type=Notification.Type.INVITATION,
                    titre="Nouvelle invitation de contact",
                    contenu=f"{nom_exp} souhaite entrer en contact avec vous.",
                    lien="/chat/invitations"
                )
            except Exception:
                pass
        return response

    @action(detail=True, methods=['post'])
    def respond(self, request, pk=None):
        """POST /api/chat/invitations/{id}/respond/ — accepter ou refuser"""
        invitation = self.get_object()

        # Seul le destinataire peut répondre
        if invitation.receiver != request.user:
            return Response(
                {'detail': 'Vous n\'êtes pas le destinataire de cette invitation.'},
                status=status.HTTP_403_FORBIDDEN
            )

        statut_raw = str(request.data.get('statut', '')).strip().lower()
        if statut_raw in ('acceptee', 'accepted', 'accept'):
            new_statut = 'acceptee'
        elif statut_raw in ('refusee', 'declined', 'decline', 'reject', 'rejected'):
            new_statut = 'refusee'
        else:
            return Response(
                {'detail': 'statut doit être "acceptee" ou "refusee".'},
                status=status.HTTP_400_BAD_REQUEST
            )

        invitation.statut = new_statut
        invitation.save()

        # Si acceptée, créer un message de bienvenue et notifier l'expéditeur
        if new_statut == 'acceptee':
            if not invitation.messages.exists():
                PrivateMessage.objects.create(
                    conversation=invitation,
                    sender=invitation.sender,
                    contenu="Invitation acceptée ! Vous pouvez maintenant échanger par messagerie privée."
                )
            try:
                nom_dest = f"{request.user.first_name} {request.user.last_name}".strip() or request.user.username
                Notification.objects.create(
                    destinataire=invitation.sender,
                    type=Notification.Type.INVITATION,
                    titre="Invitation acceptée",
                    contenu=f"{nom_dest} a accepté votre demande de contact. Vous pouvez désormais discuter !",
                    lien="/chat"
                )
            except Exception:
                pass

        return Response(ChatInvitationSerializer(invitation, context={'request': request}).data)


class ConversationViewSet(viewsets.ReadOnlyModelViewSet):
    """
    GET /api/chat/conversations/              → mes conversations actives
    GET /api/chat/conversations/{id}/messages/ → messages d'une conversation
    POST /api/chat/conversations/{id}/messages/ → envoyer un message
    """
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = ChatInvitationSerializer

    def get_queryset(self):
        user = self.request.user
        return ChatInvitation.objects.filter(
            Q(sender=user) | Q(receiver=user),
            statut='acceptee'
        ).select_related('sender', 'receiver')

    @action(detail=True, methods=['get', 'post'])
    def messages(self, request, pk=None):
        """GET/POST /api/chat/conversations/{id}/messages/"""
        conversation = self.get_object()
        user = request.user

        # Vérifier que l'utilisateur fait partie de la conversation
        if conversation.sender != user and conversation.receiver != user:
            return Response(
                {'detail': 'Accès refusé.'},
                status=status.HTTP_403_FORBIDDEN
            )

        if request.method == 'GET':
            # Marquer les messages reçus comme lus
            PrivateMessage.objects.filter(
                conversation=conversation,
                est_lu=False
            ).exclude(sender=user).update(est_lu=True)

            msgs = conversation.messages.order_by('date')
            serializer = PrivateMessageSerializer(
                msgs, many=True, context={'request': request}
            )
            return Response(serializer.data)

        # POST — envoyer un message
        serializer = PrivateMessageSerializer(
            data=request.data,
            context={'request': request}
        )
        if serializer.is_valid():
            msg = serializer.save(conversation=conversation, sender=request.user)
            try:
                dest = conversation.receiver if conversation.sender == request.user else conversation.sender
                nom_exp = f"{request.user.first_name} {request.user.last_name}".strip() or request.user.username
                Notification.objects.create(
                    destinataire=dest,
                    type=Notification.Type.MESSAGE,
                    titre=f"Nouveau message de {nom_exp}",
                    contenu=msg.contenu[:120],
                    lien="/chat"
                )
            except Exception:
                pass
            return Response(serializer.data, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)
