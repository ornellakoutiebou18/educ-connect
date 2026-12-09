# apps/chat/tests_ws.py
# Tests du chat temps reel (Django Channels) :
# - connexion authentifiee par JWT (query string ?token=)
# - envoi/reception/persistance d'un message
# - marque comme lu + notification statut
# - indicateur de frappe
# - rejet sans token / token invalide

import asyncio

from channels.db import database_sync_to_async
from channels.testing import WebsocketCommunicator
from django.test import TransactionTestCase
from rest_framework_simplejwt.tokens import RefreshToken

from apps.users.models import User
from config.educonnect_backend.asgi import application

from .models import ChatInvitation, PrivateMessage

PASSWORD = "Str0ngP@ssw0rd9!"


class ChatWebSocketTest(TransactionTestCase):
    """Tests end-to-end du consumer WebSocket /ws/chat/."""

    def setUp(self):
        self.user1 = User.objects.create_user(
            username="alice_ws", email="alice_ws@test.com", password=PASSWORD,
            first_name="Alice", last_name="Test", role="etudiant",
            statut_verification="verified",
        )
        self.user2 = User.objects.create_user(
            username="bob_ws", email="bob_ws@test.com", password=PASSWORD,
            first_name="Bob", last_name="Test", role="etudiant",
            statut_verification="verified",
        )
        self.invitation = ChatInvitation.objects.create(
            sender=self.user1, receiver=self.user2, statut="acceptee",
        )

        # Tokens JWT precalcules en synchrone (for_user ecrit en DB -> interdit en async)
        self.token1 = str(RefreshToken.for_user(self.user1).access_token)
        self.token2 = str(RefreshToken.for_user(self.user2).access_token)

    async def _recv_until(self, comm, expected_type, timeout=3.0):
        """Recoit des messages jusqu'a obtenir le type attendu (ou timeout)."""
        try:
            while True:
                msg = await asyncio.wait_for(comm.receive_json_from(), timeout=timeout)
                if msg.get("type") == expected_type:
                    return msg
        except asyncio.TimeoutError:
            self.fail(f"Timeout en attendant le message de type '{expected_type}'")

    async def test_chat_send_receive_et_persistance(self):
        token1, token2 = self.token1, self.token2

        comm1 = WebsocketCommunicator(application, f"/ws/chat/?token={token1}")
        comm2 = WebsocketCommunicator(application, f"/ws/chat/?token={token2}")

        connected1, _ = await comm1.connect()
        self.assertTrue(connected1, "Connexion WS authentifiee (user1) doit reussir")
        connected2, _ = await comm2.connect()
        self.assertTrue(connected2, "Connexion WS authentifiee (user2) doit reussir")

        await comm1.send_json_to({
            "type": "chat.send",
            "destinataire_id": self.user2.id,
            "contenu": "Salut Bob via WebSocket !",
        })

        msg = await self._recv_until(comm2, "chat.message")
        self.assertEqual(msg["contenu"], "Salut Bob via WebSocket !")
        self.assertEqual(msg["senderId"], self.user1.id)
        self.assertEqual(msg["receiverId"], self.user2.id)
        self.assertIsInstance(msg["id"], str)

        count = await database_sync_to_async(
            lambda: PrivateMessage.objects.filter(contenu="Salut Bob via WebSocket !").count()
        )()
        self.assertEqual(count, 1, "Le message doit etre persiste en base")

        echo = await self._recv_until(comm1, "chat.message")
        self.assertEqual(echo["contenu"], "Salut Bob via WebSocket !")

        await comm1.disconnect()
        await comm2.disconnect()

    async def test_chat_mark_read_et_statut(self):
        token1, token2 = self.token1, self.token2
        comm1 = WebsocketCommunicator(application, f"/ws/chat/?token={token1}")
        comm2 = WebsocketCommunicator(application, f"/ws/chat/?token={token2}")
        await comm1.connect()
        await comm2.connect()

        await database_sync_to_async(
            lambda: PrivateMessage.objects.create(
                conversation=self.invitation, sender=self.user2,
                contenu="Un message non lu", est_lu=False,
            )
        )()

        await comm1.send_json_to({
            "type": "chat.mark_read", "contact_id": self.user2.id,
        })

        status = await self._recv_until(comm2, "chat.status")
        self.assertEqual(status["statut"], "read")
        self.assertEqual(status["contact_id"], self.user1.id)

        lus = await database_sync_to_async(
            lambda: PrivateMessage.objects.filter(
                conversation=self.invitation, sender=self.user2, est_lu=True
            ).count()
        )()
        self.assertEqual(lus, 1)

        await comm1.disconnect()
        await comm2.disconnect()

    async def test_chat_typing(self):
        token1, token2 = self.token1, self.token2
        comm1 = WebsocketCommunicator(application, f"/ws/chat/?token={token1}")
        comm2 = WebsocketCommunicator(application, f"/ws/chat/?token={token2}")
        await comm1.connect()
        await comm2.connect()

        await comm1.send_json_to({
            "type": "chat.typing", "contact_id": self.user2.id, "is_typing": True,
        })

        typing = await self._recv_until(comm2, "chat.typing")
        self.assertTrue(typing["is_typing"])
        self.assertEqual(typing["contact_id"], self.user1.id)

        await comm1.disconnect()
        await comm2.disconnect()

    async def test_connexion_sans_token_refusee(self):
        comm = WebsocketCommunicator(application, "/ws/chat/")
        connected, _ = await comm.connect()
        self.assertFalse(connected, "Une connexion sans token doit etre refusee")

    async def test_connexion_token_invalide_refusee(self):
        comm = WebsocketCommunicator(application, "/ws/chat/?token=invalide")
        connected, _ = await comm.connect()
        self.assertFalse(connected, "Une connexion avec un token invalide doit etre refusee")
