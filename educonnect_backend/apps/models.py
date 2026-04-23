from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    ROLE_CHOICES = [
        ('bachelier', 'Bachelier'),
        ('etudiant', 'Étudiant'),
        ('etablissement', 'Établissement'),
        ('admin', 'Administrateur'),
    ]
    role = models.CharField(max_length=20, choices=ROLE_CHOICES)
    avatar = models.ImageField(upload_to='avatars/', null=True, blank=True)
    est_verifie = models.BooleanField(default=False)
    date_inscription = models.DateTimeField(auto_now_add=True)
