"""
ASGI config for educonnect_backend project.

It exposes the ASGI callable as a module-level variable named ``application``.

For more information on this file, see
https://docs.djangoproject.com/en/6.0/howto/deployment/asgi/
"""

# Django Channels : ProtocolTypeRouter (HTTP + WebSocket).
# Le middleware JWT (apps.chat.middleware.JwtAuthMiddleware) decode le token
# passe en query string (?token=<access>) et injecte scope['user'].
import os
from django.core.asgi import get_asgi_application

# Définir DJANGO_SETTINGS_MODULE et initialiser l'AppRegistry Django EN PREMIER
# AVANT d'importer les consumers et modèles Channels !
os.environ.setdefault("DJANGO_SETTINGS_MODULE", "config.educonnect_backend.settings")
django_asgi_app = get_asgi_application()

from channels.routing import ProtocolTypeRouter, URLRouter
from apps.chat.middleware import JwtAuthMiddleware
from apps.chat.routing import websocket_urlpatterns

application = ProtocolTypeRouter(
    {
        "http": django_asgi_app,
        "websocket": JwtAuthMiddleware(
            URLRouter(websocket_urlpatterns)
        ),
    }
)
