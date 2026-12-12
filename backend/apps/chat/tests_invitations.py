from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

from apps.users.models import User

from .models import ChatInvitation


class InvitationRulesTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.sender = User.objects.create_user(
            username="invite-sender", email="invite-sender@test.com",
            password="Str0ngP@ssw0rd9!", statut_verification="verified",
        )
        self.receiver = User.objects.create_user(
            username="invite-receiver", email="invite-receiver@test.com",
            password="Str0ngP@ssw0rd9!", statut_verification="verified",
        )
        self.other = User.objects.create_user(
            username="invite-other", email="invite-other@test.com",
            password="Str0ngP@ssw0rd9!", statut_verification="verified",
        )

    def authenticate(self, user):
        token = str(RefreshToken.for_user(user).access_token)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")

    def invite(self, receiver):
        return self.client.post(
            "/api/chat/invitations/", {"receiver_id": receiver.id}, format="json"
        )

    def test_self_invitation_is_rejected(self):
        self.authenticate(self.sender)
        response = self.invite(self.sender)
        self.assertEqual(response.status_code, 400)
        self.assertEqual(ChatInvitation.objects.count(), 0)

    def test_duplicate_or_reversed_invitation_is_rejected(self):
        self.authenticate(self.sender)
        first = self.invite(self.receiver)
        self.assertEqual(first.status_code, 201)
        duplicate = self.invite(self.receiver)
        self.assertEqual(duplicate.status_code, 400)

        self.authenticate(self.receiver)
        reversed_invitation = self.invite(self.sender)
        self.assertEqual(reversed_invitation.status_code, 400)
        self.assertEqual(ChatInvitation.objects.count(), 1)

    def test_only_recipient_can_respond_to_pending_invitation(self):
        invitation = ChatInvitation.objects.create(
            sender=self.sender, receiver=self.receiver
        )
        self.authenticate(self.other)
        response = self.client.post(
            f"/api/chat/invitations/{invitation.id}/respond/",
            {"statut": "acceptee"}, format="json"
        )
        self.assertEqual(response.status_code, 404)

    def test_already_processed_invitation_cannot_change_state(self):
        invitation = ChatInvitation.objects.create(
            sender=self.sender, receiver=self.receiver, statut="acceptee"
        )
        self.authenticate(self.receiver)
        response = self.client.post(
            f"/api/chat/invitations/{invitation.id}/respond/",
            {"statut": "refusee"}, format="json"
        )
        self.assertEqual(response.status_code, 400)
        invitation.refresh_from_db()
        self.assertEqual(invitation.statut, "acceptee")

    def test_recipient_can_accept_pending_invitation_once(self):
        invitation = ChatInvitation.objects.create(
            sender=self.sender, receiver=self.receiver
        )
        self.authenticate(self.receiver)
        response = self.client.post(
            f"/api/chat/invitations/{invitation.id}/respond/",
            {"statut": "acceptee"}, format="json"
        )
        self.assertEqual(response.status_code, 200)
        invitation.refresh_from_db()
        self.assertEqual(invitation.statut, "acceptee")
        self.assertEqual(invitation.messages.count(), 1)
