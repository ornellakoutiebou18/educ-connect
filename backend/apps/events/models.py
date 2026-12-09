
from django.db import models

class Event(models.Model):
    TYPE_CHOICES = [
        ('porte_ouverte', 'Porte ouverte'),
        ('conference', 'Conférence'),
        ('festif', 'Événement festif'),
        ('forum', 'Forum'),
    ]
    etablissement = models.ForeignKey(
        'school_pub.Etablissement',
        on_delete=models.CASCADE,
        related_name='events'
    )
    titre = models.CharField(max_length=200)
    description = models.TextField()
    date_debut = models.DateTimeField()
    date_fin = models.DateTimeField()
    lieu = models.CharField(max_length=200)
    type = models.CharField(max_length=30, choices=TYPE_CHOICES)
    participants = models.ManyToManyField(
        'users.User',
        blank=True,
        related_name='events_inscrits'
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        indexes = [
            models.Index(fields=['date_debut'], name='event_start_idx'),
            models.Index(fields=['etablissement', 'date_debut'], name='event_school_start_idx'),
        ]


class EventComment(models.Model):
    """Commentaire / question sur un evenement"""
    event = models.ForeignKey(Event, on_delete=models.CASCADE, related_name='comments')
    auteur = models.ForeignKey('users.User', on_delete=models.CASCADE)
    contenu = models.TextField()
    date = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['date']

    def __str__(self):
        return f"{self.auteur} — {self.contenu[:50]}"
