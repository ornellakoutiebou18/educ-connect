# apps/chat/consumers.py
# Consumer WebSocket (Django Channels) pour le chat temps reel.
# Authentification JWT via query string (?) -> scope['user'] (cf. middleware).
# Une connection ws://.../ws/chat/?token=<access> inscrit l'utilisateur dans
# son groupe personnel chat_<id> ; il recoit en temps reel les messages qui
# le concernent.

import json
from datetime import datetime

from channels.generic.websocket import AsyncWebsocketConsumer
from channels.db import database_sync_to_async
from django.contrib.auth import get_user_model
from django.db.models import Q

from .models import ChatInvitation, PrivateMessage

User = get_user_model()


def _format_timestamp(dt):
    """Heure HH:MM pour l'affichage."""
    return dt.astimezone().strftime('%H:%M') if dt else ''

def _format_date(dt):
    """Date relative simple pour l'affichage."""
    if not dt:
        return ''
    today = datetime.now().astimezone().date()
    if dt.astimezone().date() == today:
        return "Aujourd'hui"
    return dt.astimezone().strftime('%Y-%m-%d')


def _message_payload(msg, current_user_id):
    """Construit le payload frontend d'un PrivateMessage."""
    return {
        'id': str(msg.id),
        'senderId': msg.sender_id,
        'receiverId': (msg.conversation.receiver_id
                        if msg.sender_id == current_user_id
                        else msg.conversation.sender_id),
        'content': msg.contenu,
        'contenu': msg.contenu,
        'timestamp': _format_timestamp(msg.date),
        'date': _format_date(msg.date),
        'status': 'read' if msg.est_lu else 'sent',
    }


@database_sync_to_async
def find_conversation(user, destinataire_id):
    """Conversation acceptee entre user et destinataire_id (ou None)."""
    try:
        return ChatInvitation.objects.filter(
            Q(sender=user, receiver_id=destinataire_id) |
            Q(receiver=user, sender_id=destinataire_id),
            statut='acceptee',
        ).first()
    except (ChatInvitation.DoesNotExist, ValueError, TypeError):
        return None


@database_sync_to_async
def create_message(sender_id, destinataire_id, contenu):
    """Persiste un PrivateMessage et renvoie le payload frontend."""
    sender = User.objects.get(id=sender_id)
    conversation = ChatInvitation.objects.filter(
        Q(sender=sender, receiver_id=destinataire_id) |
        Q(receiver=sender, sender_id=destinataire_id),
        statut='acceptee',
    ).first()
    if not conversation:
        return None
    msg = PrivateMessage.objects.create(
        conversation=conversation, sender=sender, contenu=contenu,
    )
    try:
        from apps.notifications.models import Notification
        destinataire = User.objects.get(id=destinataire_id)
        nom_exp = f"{sender.first_name} {sender.last_name}".strip() or sender.username
        Notification.objects.create(
            destinataire=destinataire,
            type=Notification.Type.MESSAGE,
            titre=f"Nouveau message de {nom_exp}",
            contenu=contenu[:120],
            lien="/chat"
        )
    except Exception:
        pass
    return _message_payload(msg, sender_id)


@database_sync_to_async
def mark_messages_read(user, contact_id):
    """Marque comme lus les messages recus de contact_id dans chaque conv."""
    conversations = ChatInvitation.objects.filter(
        Q(sender=user, receiver_id=contact_id) |
        Q(receiver=user, sender_id=contact_id),
        statut='acceptee',
    )
    count = 0
    for conv in conversations:
        count += PrivateMessage.objects.filter(
            conversation=conv, sender_id=contact_id, est_lu=False,
        ).update(est_lu=True)
    return count


@database_sync_to_async
def get_user_by_id(user_id):
    try:
        return User.objects.get(id=user_id)
    except (User.DoesNotExist, ValueError, TypeError):
        return None


class ChatConsumer(AsyncWebsocketConsumer):
    """Consumer /ws/chat/ — chat temps reel authentifie par JWT."""

    async def connect(self):
        user = self.scope.get('user')
        if not user or not user.is_authenticated:
            # Refus : token absent/invalide. Sans accept(), la handshake echoue
            # (connected=False cote client). Code metier 4001 = auth requise.
            await self.close(code=4001)
            return

        self.user_id = user.id
        self.room_group_name = f'chat_{self.user_id}'

        # Rejoindre son groupe personnel
        await self.channel_layer.group_add(self.room_group_name, self.channel_name)
        await self.accept()

    async def disconnect(self, close_code):
        group = getattr(self, 'room_group_name', None)
        if group:
            await self.channel_layer.group_discard(group, self.channel_name)

    async def receive(self, text_data):
        if not getattr(self, 'user_id', None):
            return
        try:
            data = json.loads(text_data)
        except json.JSONDecodeError:
            await self.send(text_data=json.dumps({
                'type': 'error', 'detail': 'JSON invalide.',
            }))
            return

        msg_type = data.get('type')
        if msg_type == 'chat.send':
            await self._handle_send(data)
        elif msg_type == 'chat.mark_read':
            await self._handle_mark_read(data)
        elif msg_type == 'chat.typing':
            await self._handle_typing(data)
        else:
            await self.send(text_data=json.dumps({
                'type': 'error', 'detail': f'Type inconnu: {msg_type}',
            }))

    # ── chat.send : persister + diffuser aux deux interlocuteurs ──────────
    async def _handle_send(self, data):
        destinataire_id = data.get('destinataire_id')
        contenu = (data.get('contenu') or data.get('message') or '').strip()
        if not destinataire_id or not contenu:
            await self.send(text_data=json.dumps({
                'type': 'error', 'detail': 'destinataire_id et contenu requis.',
            }))
            return

        payload = await create_message(self.user_id, destinataire_id, contenu)
        if not payload:
            await self.send(text_data=json.dumps({
                'type': 'error',
                'detail': 'Aucune conversation acceptee avec ce destinataire.',
            }))
            return

        payload['type'] = 'chat.message'
        # Diffuser a l'expediteur et au destinataire
        await self.channel_layer.group_send(
            f'chat_{self.user_id}',
            {'type': 'chat_message', 'message': payload},
        )
        await self.channel_layer.group_send(
            f'chat_{destinataire_id}',
            {'type': 'chat_message', 'message': payload},
        )
        # Confirmation d'envoi a l'expediteur
        await self.send(text_data=json.dumps({
            'type': 'chat.sent', 'message_id': payload['id'],
            'statut': 'sent', 'timestamp': payload.get('timestamp', ''),
        }))

    # ── chat.mark_read : marquer comme lus les messages d'un contact ──────
    async def _handle_mark_read(self, data):
        contact_id = data.get('contact_id')
        if not contact_id:
            return
        user = await get_user_by_id(self.user_id)
        if not user:
            return
        count = await mark_messages_read(user, contact_id)
        # Notifier le contact que ses messages sont lus
        await self.channel_layer.group_send(
            f'chat_{contact_id}',
            {'type': 'chat_status', 'message': {
                'type': 'chat.status', 'contact_id': self.user_id, 'statut': 'read',
            }},
        )
        await self.send(text_data=json.dumps({
            'type': 'chat.read', 'contact_id': contact_id, 'marked': count,
        }))

    # ── chat.typing : indicateur de frappe a l'autre interlocuteur ─────────
    async def _handle_typing(self, data):
        contact_id = data.get('contact_id')
        is_typing = bool(data.get('is_typing', False))
        if not contact_id:
            return
        await self.channel_layer.group_send(
            f'chat_{contact_id}',
            {'type': 'chat_typing', 'message': {
                'type': 'chat.typing', 'contact_id': self.user_id,
                'is_typing': is_typing,
            }},
        )

    # ── Handlers de groupe : reemettre au WebSocket du client ─────────────
    async def chat_message(self, event):
        await self.send(text_data=json.dumps(event.get('message', {})))

    async def chat_status(self, event):
        await self.send(text_data=json.dumps(event.get('message', {})))

    async def chat_typing(self, event):
        await self.send(text_data=json.dumps(event.get('message', {})))
        
        
        
        
