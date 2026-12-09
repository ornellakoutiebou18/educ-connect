# apps/chat/middleware.py
# Authentification JWT pour les WebSockets (token en query string).
# Django Channels ne fournit que l'auth par session ; on decode le JWT ici.

from urllib.parse import parse_qs

from channels.db import database_sync_to_async
from django.conf import settings
from django.contrib.auth import get_user_model
from jwt import decode as jwt_decode
from jwt.exceptions import InvalidTokenError, ExpiredSignatureError, DecodeError


@database_sync_to_async
def get_user_from_token(token):
    """Decode le JWT et renvoie l'utilisateur correspondant (ou AnonymousUser)."""
    try:
        payload = jwt_decode(token, settings.SECRET_KEY, algorithms=["HS256"])
        User = get_user_model()
        user = User.objects.get(id=payload["user_id"])
        if user.statut_verification != "verified":
            from django.contrib.auth.models import AnonymousUser
            return AnonymousUser()
        return user
    except (InvalidTokenError, ExpiredSignatureError, DecodeError,
            get_user_model().DoesNotExist, KeyError, ValueError):
        from django.contrib.auth.models import AnonymousUser
        return AnonymousUser()


class JwtAuthMiddleware:
    """
    Middleware WebSocket (pattern ASGI) : extrait ?token=<access> de la query
    string, valide le JWT et injecte scope['user']. Sans token valide ->
    AnonymousUser (le consumer refusera alors la connexion).
    """

    def __init__(self, inner):
        self.inner = inner

    async def __call__(self, scope, receive, send):
        query_string = scope.get("query_string", b"").decode("utf-8")
        params = parse_qs(query_string)
        token = params.get("token", [None])[0]

        if token:
            scope["user"] = await get_user_from_token(token)
        else:
            from django.contrib.auth.models import AnonymousUser
            scope["user"] = AnonymousUser()

        return await self.inner(scope, receive, send)
