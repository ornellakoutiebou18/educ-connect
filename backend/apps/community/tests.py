from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

from apps.users.models import User

from .models import Post


class PostOwnershipTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.owner = User.objects.create_user(
            username="post-owner", email="post-owner@test.com",
            password="Str0ngP@ssw0rd9!", role="etudiant",
            statut_verification="verified",
        )
        self.other = User.objects.create_user(
            username="post-other", email="post-other@test.com",
            password="Str0ngP@ssw0rd9!", role="etudiant",
            statut_verification="verified",
        )
        self.admin = User.objects.create_user(
            username="post-admin", email="post-admin@test.com",
            password="Str0ngP@ssw0rd9!", role="admin", is_staff=True,
            statut_verification="verified",
        )
        self.post = Post.objects.create(
            auteur=self.owner, communaute="etudiant", tag="question",
            contenu="Contenu initial",
        )

    def authenticate(self, user):
        token = str(RefreshToken.for_user(user).access_token)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")

    def test_owner_can_update_own_post(self):
        self.authenticate(self.owner)
        response = self.client.patch(
            f"/api/posts/{self.post.id}/", {"contenu": "Contenu modifié"}, format="json"
        )
        self.assertEqual(response.status_code, 200)
        self.post.refresh_from_db()
        self.assertEqual(self.post.contenu, "Contenu modifié")

    def test_other_user_cannot_update_or_delete_post(self):
        self.authenticate(self.other)
        update = self.client.patch(
            f"/api/posts/{self.post.id}/", {"contenu": "Tentative"}, format="json"
        )
        delete = self.client.delete(f"/api/posts/{self.post.id}/")
        self.assertEqual(update.status_code, 403)
        self.assertEqual(delete.status_code, 403)
        self.assertTrue(Post.objects.filter(id=self.post.id).exists())

    def test_admin_can_moderate_any_post(self):
        self.authenticate(self.admin)
        response = self.client.patch(
            f"/api/posts/{self.post.id}/", {"contenu": "Modération"}, format="json"
        )
        self.assertEqual(response.status_code, 200)

    def test_author_field_cannot_be_spoofed(self):
        self.authenticate(self.owner)
        response = self.client.patch(
            f"/api/posts/{self.post.id}/",
            {"auteur": self.other.id, "contenu": "Toujours le même auteur"},
            format="json",
        )
        self.assertEqual(response.status_code, 200)
        self.post.refresh_from_db()
        self.assertEqual(self.post.auteur_id, self.owner.id)
