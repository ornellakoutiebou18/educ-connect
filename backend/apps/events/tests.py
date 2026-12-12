from datetime import timedelta

from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

from apps.school_pub.models import Etablissement
from apps.users.models import User

from .models import Event


class EventAuthorizationAndCreationTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.school = Etablissement.objects.create(
            nom="Université de test", sigle="UDT", ville="Ouagadougou"
        )
        self.user = User.objects.create_user(
            username="event-user", email="event-user@test.com",
            password="Str0ngP@ssw0rd9!", statut_verification="verified",
        )
        self.admin = User.objects.create_user(
            username="event-admin", email="event-admin@test.com",
            password="Str0ngP@ssw0rd9!", is_staff=True,
            statut_verification="verified",
        )
        self.payload = {
            "titre": "Forum de test",
            "description": "Description du forum",
            "etablissement": self.school.id,
            "date_debut": (timezone.now() + timedelta(days=2)).isoformat(),
            "date_fin": (timezone.now() + timedelta(days=2, hours=2)).isoformat(),
            "lieu": "Campus test",
            "type": "forum",
        }

    def authenticate(self, user):
        token = str(RefreshToken.for_user(user).access_token)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")

    def test_regular_user_cannot_create_event(self):
        self.authenticate(self.user)
        response = self.client.post("/api/events/", self.payload, format="json")
        self.assertEqual(response.status_code, 403)
        self.assertFalse(Event.objects.exists())

    def test_admin_can_create_event_with_school_and_type(self):
        self.authenticate(self.admin)
        response = self.client.post("/api/admin/events/", self.payload, format="json")
        self.assertEqual(response.status_code, 201)
        event = Event.objects.get()
        self.assertEqual(event.etablissement_id, self.school.id)
        self.assertEqual(event.type, "forum")
        self.assertEqual(response.data["ecole"], "UDT")

    def test_admin_event_creation_rejects_invalid_date_range(self):
        self.authenticate(self.admin)
        payload = {**self.payload, "date_fin": self.payload["date_debut"]}
        response = self.client.post("/api/admin/events/", payload, format="json")
        self.assertEqual(response.status_code, 400)
        self.assertIn("date_fin", response.data)

    def test_page_parameter_returns_paginated_event_response(self):
        response = self.client.get("/api/events/?page=1")

        self.assertEqual(response.status_code, 200)
        self.assertIn("count", response.data)
        self.assertIn("results", response.data)
