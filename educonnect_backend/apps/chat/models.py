# apps/chat/models.py
from django.db import models

class ChatInvitation(models.Model):
    STATUT_CHOICES = [
        ('en_attente', 'En attente'),
        ('acceptee', 'Acceptée'),
        ('refusee', 'Refusée'),
    ]
    sender = models.ForeignKey('users.User', on_delete=models.CASCADE,
                               related_name='invitations_envoyees')
    receiver = models.ForeignKey('users.User', on_delete=models.CASCADE,
                                 related_name='invitations_recues')
    statut = models.CharField(max_length=20, choices=STATUT_CHOICES,
                              default='en_attente')
    date = models.DateTimeField(auto_now_add=True)


class PrivateMessage(models.Model):
    conversation = models.ForeignKey(ChatInvitation, on_delete=models.CASCADE,
                                     related_name='messages')
    sender = models.ForeignKey('users.User', on_delete=models.CASCADE)
    contenu = models.TextField()
    date = models.DateTimeField(auto_now_add=True)
    est_lu = models.BooleanField(default=False)