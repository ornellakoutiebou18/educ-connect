# apps/notifications/models.py

from django.conf import settings
from django.db import models


class Notification(models.Model):
    """Notification destinée à un utilisateur (message, invitation, event...)."""

    class Type(models.TextChoices):
        MESSAGE = 'message', 'Message'
        INVITATION = 'invitation', 'Invitation'
        EVENT = 'event', 'Événement'
        COMMUNITY = 'community', 'Communauté'
        SYSTEM = 'system', 'Système'

    destinataire = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='notifications',
    )
    type = models.CharField(max_length=20, choices=Type.choices, default=Type.SYSTEM)
    titre = models.CharField(max_length=200)
    contenu = models.TextField(blank=True)
    lus = models.BooleanField(default=False)
    # Lien/chemin de redirection optionnel côté frontend
    lien = models.CharField(max_length=255, blank=True)
    date = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-date']
        indexes = [
            models.Index(fields=['destinataire', '-date'], name='notif_user_date_idx'),
            models.Index(fields=['destinataire', 'lus', '-date'], name='notif_user_read_date_idx'),
        ]

    def __str__(self):
        return f"{self.destinataire} — {self.titre}"
