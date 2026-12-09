from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework_simplejwt.tokens import RefreshToken

from apps.users.models import User

from .models import Etablissement, EtablissementAvis


class SchoolReviewValidationTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.user = User.objects.create_user(
            username="reviewer", email="reviewer@test.com",
            password="Str0ngP@ssw0rd9!", statut_verification="verified",
        )
        self.other = User.objects.create_user(
            username="other-reviewer", email="other-reviewer@test.com",
            password="Str0ngP@ssw0rd9!", statut_verification="verified",
        )
        self.school = Etablissement.objects.create(
            nom="École de test", sigle="EDT", ville="Ouagadougou"
        )

    def authenticate(self, user):
        token = str(RefreshToken.for_user(user).access_token)
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")

    def review(self, note=4, commentaire="Bonne école"):
        return self.client.post(
            f"/api/schools/{self.school.id}/reviews/",
            {"note": note, "commentaire": commentaire}, format="json"
        )

    def test_valid_review_is_saved_with_current_author_and_updates_average(self):
        self.authenticate(self.user)

        response = self.review(note=5)

        self.assertEqual(response.status_code, 201)
        review = EtablissementAvis.objects.get()
        self.assertEqual(review.auteur_id, self.user.id)
        self.assertEqual(self.school.__class__.objects.get(id=self.school.id).note_moyenne, 5.0)

    def test_rating_outside_range_is_rejected(self):
        self.authenticate(self.user)

        for note in (0, 6):
            response = self.review(note=note)
            self.assertEqual(response.status_code, 400)
            self.assertIn("note", response.data)

    def test_blank_comment_is_rejected(self):
        self.authenticate(self.user)

        response = self.review(commentaire="   ")

        self.assertEqual(response.status_code, 400)
        self.assertIn("commentaire", response.data)

    def test_duplicate_review_is_rejected(self):
        self.authenticate(self.user)
        self.assertEqual(self.review().status_code, 201)

        response = self.review(note=3, commentaire="Deuxième avis")

        self.assertEqual(response.status_code, 400)
        self.assertEqual(EtablissementAvis.objects.count(), 1)

    def test_author_cannot_be_spoofed(self):
        self.authenticate(self.user)

        response = self.client.post(
            f"/api/schools/{self.school.id}/reviews/",
            {"note": 4, "commentaire": "Avis", "auteur": self.other.id},
            format="json",
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(EtablissementAvis.objects.get().auteur_id, self.user.id)
