from importlib import import_module

from django.apps import apps as django_apps
from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

from .models import User


class VerifiedAccountAccessTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            username="pending-access",
            email="pending-access@test.com",
            password="Str0ngP@ssw0rd9!",
            statut_verification="pending",
        )

    def authenticate(self, user):
        token = str(RefreshToken.for_user(user).access_token)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")

    def test_unverified_user_cannot_access_protected_api(self):
        self.authenticate(self.user)

        response = self.client.get("/api/auth/me/")

        self.assertEqual(response.status_code, 401)
        self.assertIn("vérifié", response.data["detail"])

    def test_verified_user_can_access_protected_api(self):
        self.user.statut_verification = "verified"
        self.user.save(update_fields=["statut_verification"])
        self.authenticate(self.user)

        response = self.client.get("/api/auth/me/")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.data["email"], self.user.email)

    def test_migration_marks_all_existing_statuses_verified(self):
        rejected = User.objects.create_user(
            username="rejected-existing",
            email="rejected-existing@test.com",
            password="Str0ngP@ssw0rd9!",
            statut_verification="rejected",
        )
        migration = import_module(
            "apps.users.migrations.0005_mark_existing_users_verified"
        )

        migration.mark_existing_users_verified(django_apps, None)

        self.user.refresh_from_db()
        rejected.refresh_from_db()
        self.assertEqual(self.user.statut_verification, "verified")
        self.assertEqual(rejected.statut_verification, "verified")
