from django.db import models
from django.contrib.auth.models import AbstractUser
import uuid
from datetime import timedelta
from django.utils import timezone


class User(AbstractUser):
    """Modèle utilisateur customisé EduConnect"""

    ROLE_CHOICES = [
        ('bachelier', 'Bachelier'),
        ('etudiant', 'Étudiant'),
        ('admin', 'Administrateur'),
    ]

    STATUT_CHOICES = [
        ('pending', 'En attente'),
        ('verified', 'Vérifié'),
        ('rejected', 'Rejeté'),
    ]

    role = models.CharField(
        max_length=20,
        choices=ROLE_CHOICES,
        default='bachelier'
    )
    bio = models.TextField(blank=True, null=True)
    avatar = models.ImageField(upload_to='avatars/', blank=True, null=True)
    avatar_color = models.CharField(
        max_length=100,
        default='from-blue-500 to-indigo-600',
        blank=True
    )
    institution = models.CharField(max_length=300, blank=True, null=True)
    domain = models.CharField(max_length=200, blank=True, null=True)
    location = models.CharField(max_length=200, blank=True, null=True)
    telephone = models.CharField(max_length=30, blank=True, null=True)
    statut_verification = models.CharField(
        max_length=20,
        choices=STATUT_CHOICES,
        default='pending'
    )
    verification_code = models.CharField(max_length=6, blank=True, null=True)
    doc_verification = models.CharField(max_length=300, blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = 'Utilisateur'
        verbose_name_plural = 'Utilisateurs'

    def __str__(self):
        return f"{self.first_name} {self.last_name} ({self.role})"

    @property
    def prenom(self):
        return self.first_name

    @property
    def nom(self):
        return self.last_name


class PasswordResetToken(models.Model):
    """Token à usage unique pour la réinitialisation de mot de passe (8.4)."""

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name='password_reset_tokens'
    )
    token = models.UUIDField(
        default=uuid.uuid4,
        unique=True,
        editable=False,
        db_index=True,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    expires_at = models.DateTimeField()
    used = models.BooleanField(default=False)

    class Meta:
        verbose_name = "Token de réinitialisation de mot de passe"
        verbose_name_plural = "Tokens de réinitialisation de mot de passe"
        ordering = ['-created_at']

    def __str__(self):
        return f"Reset token pour {self.user.email} ({'utilisé' if self.used else 'valide'})"

    @classmethod
    def create_for(cls, user, validity_hours=1):
        """Crée un nouveau token (et invalide les précédents non utilisés)."""
        cls.objects.filter(user=user, used=False).update(used=True)
        return cls.objects.create(
            user=user,
            expires_at=timezone.now() + timedelta(hours=validity_hours),
        )

    def is_valid(self):
        return (not self.used) and (self.expires_at > timezone.now())
