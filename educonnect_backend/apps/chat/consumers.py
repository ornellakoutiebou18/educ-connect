# apps/chat/consumers.py  ← le "controller" WebSocket

import json
from channels.generic.websocket import AsyncWebsocketConsumer

class ChatConsumer(AsyncWebsocketConsumer):

    async def connect(self):
        """Un utilisateur ouvre le chat"""
        self.conversation_id = self.scope['url_route']['kwargs']['conversation_id']
        self.room_group_name = f'chat_{self.conversation_id}'

        # Rejoindre le groupe de la conversation
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )
        await self.accept()

    async def disconnect(self, close_code):
        """L'utilisateur ferme le chat"""
        await self.channel_layer.group_discard(
            self.room_group_name,
            self.channel_name
        )

    async def receive(self, text_data):
        """Un message est reçu"""
        data = json.loads(text_data)
        message = data['message']

        # Diffuser à tous les membres de la conversation
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'chat_message',
                'message': message,
                'sender': self.scope['user'].username
            }
        )

    async def chat_message(self, event):
        """Envoyer le message au WebSocket"""
        await self.send(text_data=json.dumps({
            'message': event['message'],
            'sender': event['sender']
        }))
        
        
        
        