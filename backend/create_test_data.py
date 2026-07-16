#!/usr/bin/env python
import os
import sys
import django

# Setup Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.educonnect_backend.settings')
django.setup()

from django.contrib.auth import get_user_model
from apps.school_pub.models import Etablissement
from apps.events.models import Event
from datetime import datetime, timedelta

User = get_user_model()

# Créer un établissement
et, created = Etablissement.objects.get_or_create(
    nom="Lycée Pierre Curie",
    defaults={
        "description": "Un lycée d'excellence",
        "adresse": "123 Rue de l'École",
        "email": "contact@pierre-curie.fr",
        "telephone": "+33123456789"
    }
)

# Créer quelques utilisateurs
user1, _ = User.objects.get_or_create(username='jean', defaults={'email': 'jean@example.com'})
if not user1.check_password('pass123'):
    user1.set_password('pass123')
    user1.save()

user2, _ = User.objects.get_or_create(username='marie', defaults={'email': 'marie@example.com'})
if not user2.check_password('pass123'):
    user2.set_password('pass123')
    user2.save()

# Créer un événement
event, created = Event.objects.get_or_create(
    titre="Porte Ouverte 2026",
    etablissement=et,
    defaults={
        "description": "Venez découvrir notre établissement",
        "date_debut": datetime.now() + timedelta(days=7),
        "date_fin": datetime.now() + timedelta(days=7, hours=4),
        "lieu": "Amphithéâtre principal",
        "type": "porte_ouverte"
    }
)

# Ajouter des participants
event.participants.add(user1, user2)

print("✓ Données de test créées!")
print(f"  - Établissement: {et.nom}")
print(f"  - Événement: {event.titre}")
print(f"  - Utilisateurs: {user1.username}, {user2.username}")
print(f"  - Participants: {event.participants.count()}")
