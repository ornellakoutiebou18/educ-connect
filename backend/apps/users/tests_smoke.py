"""
Smoke test end-to-end de EduConnect (Phase 5 — tests finaux).

Parcourt le flux critique front->back sur la base de test (isolee, rollback):
register -> login -> me (GET/PATCH) -> schools -> events -> participate (toggle)
-> comments (GET/POST) -> notifications (list/read/read-all) -> forgot-password
-> token refresh blacklist (logout) -> users/posts/chat -> 401 sans token.

Ecrit un rapport detaille dans C:/tmp/educonnect_smoke.txt ET l'imprime.
"""
import os
from datetime import timedelta

from django.test import TestCase, override_settings
from django.utils import timezone
from rest_framework.test import APIClient

from apps.users.models import User, PasswordResetToken
from apps.school_pub.models import Etablissement
from apps.events.models import Event
from apps.notifications.models import Notification

PASSWORD = "Str0ngP@ssw0rd9!"
NEW_PASSWORD = "N3wP@ssw0rd!99"
REPORT_PATH = r"C:/tmp/educonnect_smoke.txt"


class EduConnectSmokeTest(TestCase):
    """Smoke test complet du parcours critique (Phase 5)."""

    @classmethod
    def setUpTestData(cls):
        cls.school = Etablissement.objects.create(
            nom="Universite de Test", sigle="UT", ville="Testville",
            type="Universite", domaine="test.edu",
        )
        now = timezone.now()
        cls.event = Event.objects.create(
            etablissement=cls.school,
            titre="Porte ouverte test",
            description="Evenement de smoke test",
            date_debut=now + timedelta(days=2),
            date_fin=now + timedelta(days=2, hours=3),
            lieu="Campus Test", type="porte_ouverte",
        )

    def test_flux_critique_e2e(self):
        rows = []  # (label, got, expect, ok)

        def check(label, r, expect):
            ok = r.status_code == expect
            rows.append((label, r.status_code, expect, ok))
            self.assertEqual(r.status_code, expect, (
                f"{label}: attendu {expect}, recu {r.status_code} "
                f"body={r.content[:300]!r}"
            ))

        client = APIClient()

        # 1. Register (AllowAny) -> 201 + token + refresh
        payload = {
            "username": "smoke@test.com",
            "email": "smoke@test.com",
            "password": PASSWORD,
            "password2": PASSWORD,
            "prenom": "Smoke",
            "nom": "Tester",
            "role": "bachelier",
            "institution": "UT",
        }
        r = client.post("/api/auth/register/", payload, format="json")
        check("POST /api/auth/register/", r, 201)
        self.assertEqual(r.data.get("token")[:3], "eyJ")
        refresh = r.data["refresh"]
        access = r.data["token"]
        self.assertEqual(r.data["user"]["role"], "bachelier")
        user_id = r.data["user"]["id"]

        client.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")

        # 2. Login (AllowAny) -> 200 + token + refresh
        client2 = APIClient()
        r = client2.post("/api/auth/login/", {"email": "smoke@test.com", "password": PASSWORD}, format="json")
        check("POST /api/auth/login/", r, 200)
        self.assertEqual(r.data["user"]["email"], "smoke@test.com")

        # 2b. Verify-email (code OTP) -> 200, statut verified + token
        u = User.objects.get(email="smoke@test.com")
        self.assertIsNotNone(u.verification_code)
        r = client2.post("/api/auth/verify-email/", {"email": "smoke@test.com", "code": u.verification_code}, format="json")
        check("POST /api/auth/verify-email/", r, 200)
        self.assertEqual(r.data["token"][:3], "eyJ")
        u.refresh_from_db()
        self.assertEqual(u.statut_verification, "verified")
        self.assertEqual(u.verification_code, "")

        # 2c. Resend-code -> 200 + nouveau code
        r = client2.post("/api/auth/resend-code/", {"email": "smoke@test.com"}, format="json")
        check("POST /api/auth/resend-code/", r, 200)
        u.refresh_from_db()
        self.assertTrue(u.verification_code)

        # 2d. Verify-email avec mauvais code -> 400
        r = client2.post("/api/auth/verify-email/", {"email": "smoke@test.com", "code": "000000"}, format="json")
        check("POST /api/auth/verify-email/ (mauvais code)", r, 400)

        # 3. GET /api/auth/me/ (Bearer) -> 200
        r = client.get("/api/auth/me/")
        check("GET /api/auth/me/", r, 200)
        self.assertEqual(r.data["email"], "smoke@test.com")
        self.assertEqual(r.data["doc_verification"], None)

        # 4. PATCH /api/auth/me/ (Bearer) -> 200
        r = client.patch("/api/auth/me/", {"bio": "竞争test profile update", "domain": "informatique"}, format="json")
        check("PATCH /api/auth/me/", r, 200)
        self.assertEqual(r.data.get("bio"), "竞争test profile update")

        # 5. GET /api/schools/ (public) -> 200
        r = client.get("/api/schools/")
        check("GET /api/schools/", r, 200)

        # 6. GET /api/events/ (public) -> 200
        r = client.get("/api/events/")
        check("GET /api/events/", r, 200)
        self.assertGreaterEqual(len(r.data), 1)
        eid = r.data[0]["id"]

        # 7. POST /api/events/<id>/participate/ (Bearer) -> 200 is_participant True
        r = client.post(f"/api/events/{eid}/participate/", format="json")
        check("POST /api/events/<id>/participate/ (inscrit)", r, 200)
        self.assertTrue(r.data["is_participant"])

        # 8. POST participate (toggle) -> is_participant False
        r = client.post(f"/api/events/{eid}/participate/", format="json")
        check("POST /api/events/<id>/participate/ (desinscrit)", r, 200)
        self.assertFalse(r.data["is_participant"])

        # 9. POST /api/events/<id>/comments/ (Bearer) -> 201
        r = client.post(f"/api/events/{eid}/comments/", {"contenu": "Question smoke test"}, format="json")
        check("POST /api/events/<id>/comments/", r, 201)
        self.assertEqual(r.data["auteur_nom"], "Smoke Tester")

        # 10. GET /api/events/<id>/comments/ (Bearer) -> 200
        r = client.get(f"/api/events/{eid}/comments/")
        check("GET /api/events/<id>/comments/", r, 200)
        self.assertEqual(len(r.data), 1)

        # 11. GET /api/notifications/ (Bearer) -> 200 [] (vide au depart)
        r = client.get("/api/notifications/")
        check("GET /api/notifications/ (vide)", r, 200)
        self.assertEqual(r.data, [])

        # 12. Creer une notification via ORM puis read -> 200 lus True
        notif = Notification.objects.create(
            destinataire=User.objects.get(id=user_id),
            type=Notification.Type.EVENT,
            titre="Rappel evenement",
            contenu="Votre evenement demarre bientot.",
        )
        r = client.get("/api/notifications/")
        check("GET /api/notifications/ (1 nouvelle)", r, 200)
        self.assertEqual(len(r.data), 1)
        self.assertFalse(r.data[0]["lus"])

        r = client.post(f"/api/notifications/{notif.id}/read/", format="json")
        check("POST /api/notifications/<id>/read/", r, 200)
        self.assertTrue(r.data["lus"])

        # 13. POST /api/notifications/read-all/ -> 200
        r = client.post("/api/notifications/read-all/", format="json")
        check("POST /api/notifications/read-all/", r, 200)

        # 14. POST /api/auth/forgot-password/ (AllowAny) -> 200 stub
        r = client2.post("/api/auth/forgot-password/", {"email": "smoke@test.com"}, format="json")
        check("POST /api/auth/forgot-password/", r, 200)

        # 14b. POST /api/auth/reset-password/ via token -> 200, mot de passe change
        reset_token = PasswordResetToken.objects.filter(
            user__email="smoke@test.com", used=False
        ).first()
        self.assertIsNotNone(reset_token, "Aucun token de reset généré")
        r = client2.post("/api/auth/reset-password/", {
            "token": str(reset_token.token),
            "password": NEW_PASSWORD,
            "password2": NEW_PASSWORD,
        }, format="json")
        check("POST /api/auth/reset-password/", r, 200)

        # 14c. Login avec le nouveau mot de passe -> 200
        client_reset = APIClient()
        r = client_reset.post("/api/auth/login/", {"email": "smoke@test.com", "password": NEW_PASSWORD}, format="json")
        check("POST /api/auth/login/ (new password)", r, 200)

        # 14d. Login avec l'ancien mot de passe -> 401 (vraiment change)
        r = client_reset.post("/api/auth/login/", {"email": "smoke@test.com", "password": PASSWORD}, format="json")
        check("POST /api/auth/login/ (old password)", r, 401)

        # 14e. Reset un token deja utilise -> 400
        r = client2.post("/api/auth/reset-password/", {
            "token": str(reset_token.token), "password": NEW_PASSWORD, "password2": NEW_PASSWORD,
        }, format="json")
        check("POST /api/auth/reset-password/ (token reuse)", r, 400)

        # 14f. Reset token invalide -> 400
        r = client2.post("/api/auth/reset-password/", {
            "token": "not-a-valid-uuid", "password": NEW_PASSWORD, "password2": NEW_PASSWORD,
        }, format="json")
        check("POST /api/auth/reset-password/ (token invalide)", r, 400)

        # 14g. Reset password mismatch -> 400
        r2 = PasswordResetToken.create_for(User.objects.get(email="smoke@test.com"))
        r = client2.post("/api/auth/reset-password/", {
            "token": str(r2.token), "password": NEW_PASSWORD, "password2": "different",
        }, format="json")
        check("POST /api/auth/reset-password/ (mismatch)", r, 400)

        # 15. POST /api/auth/logout/ (Bearer + refresh) -> 200 (blacklist)
        r = client2.credentials(HTTP_AUTHORIZATION=f"Bearer {access}")
        r = client2.post("/api/auth/logout/", {"refresh": refresh}, format="json")
        check("POST /api/auth/logout/", r, 200)

        # 16. Refresh token blackliste -> /token/refresh/ doit renvoyer 401/429
        r = client2.post("/api/auth/token/refresh/", {"refresh": refresh}, format="json")
        check("POST /api/auth/token/refresh/ (blacklisted)", r, 401)

        # 17. GET /api/users/ (Bearer) -> 200
        r = client.get("/api/users/")
        check("GET /api/users/", r, 200)

        # 18. GET /api/posts/ (Bearer) -> 200
        r = client.get("/api/posts/")
        check("GET /api/posts/", r, 200)

        # 19. GET /api/chat/conversations/ (Bearer) -> 200
        r = client.get("/api/chat/conversations/")
        check("GET /api/chat/conversations/", r, 200)

        # 20. GET /api/users/ SANS token -> 401 (JWTAuthentication global)
        r3 = APIClient().get("/api/users/")
        check("GET /api/users/ (no token)", r3, 401)

        # ----- Rapport -----
        passed = all(ok for _, _, _, ok in rows)
        lines = ["=== EduConnect smoke test (Phase 5) ==="]
        lines.append(f"Resultat global: {'REUSSI' if passed else 'ECHEC'}")
        lines.append(f"{'Endpoint':48} {'Recu':>5} {'Attendu':>8}  OK")
        lines.append("-" * 70)
        total = len(rows)
        for label, got, expect, ok in rows:
            mark = "OK" if ok else "XX"
            lines.append(f"{label:48} {got:>5} {expect:>8}  [{mark}]")
        lines.append("-" * 70)
        lines.append(f"{total} controles, {'0' if passed else 'KO'} echec(s).")
        report = "\n".join(lines)
        try:
            os.makedirs(os.path.dirname(REPORT_PATH), exist_ok=True)
            with open(REPORT_PATH, "w", encoding="utf-8") as f:
                f.write(report)
        except Exception as e:
            report += f"\n(Impossible d'ecrire le rapport: {e})"
        print(report)
        self.assertTrue(passed, "Smoke test: au moins un controle a echoue.")

    @override_settings(DEBUG=True)
    def test_google_auth_dev_bypass_and_uniqueness(self):
        """Vérifie le flux d'authentification Google (bypass dev + unicité username)."""
        client = APIClient()

        # 1. Requête sans token -> 400
        r = client.post("/api/auth/google/", {}, format="json")
        self.assertEqual(r.status_code, 400)

        # 2. Token invalide -> 400
        r = client.post("/api/auth/google/", {"id_token": "invalid_token"}, format="json")
        self.assertEqual(r.status_code, 400)

        # 3. Dev token -> 200 (Création d'un premier utilisateur)
        email1 = "google_tester@example.com"
        r = client.post("/api/auth/google/", {"id_token": f"dev_google_token_{email1}"}, format="json")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.data["user"]["email"], email1)
        # Le nom d'utilisateur doit être généré à partir de l'email
        username1 = r.data["user"]["username"]
        self.assertEqual(username1, "google_tester")
        self.assertEqual(r.data["user"]["statut_verification"], "verified")

        # 4. Dev token identique -> 200 (Connexion de l'utilisateur existant)
        r = client.post("/api/auth/google/", {"id_token": f"dev_google_token_{email1}"}, format="json")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.data["user"]["username"], username1)

        # 5. Deuxième utilisateur avec préfixe identique mais email différent (collision username)
        email2 = "google.tester@another.com"
        r = client.post("/api/auth/google/", {"id_token": f"dev_google_token_{email2}"}, format="json")
        self.assertEqual(r.status_code, 200)
        self.assertEqual(r.data["user"]["email"], email2)
        username2 = r.data["user"]["username"]
        # Doit être unique et ne pas entrer en conflit
        self.assertNotEqual(username1, username2)
        self.assertEqual(r.data["user"]["statut_verification"], "verified")

