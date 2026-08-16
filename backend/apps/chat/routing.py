# apps/chat/routing.py
# Routes WebSocket : ws/chat/ -> ChatConsumer

from django.urls import path

from . import consumers

websocket_urlpatterns = [
    path('ws/chat/', consumers.ChatConsumer.as_asgi()),
]
