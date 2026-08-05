# apps/notifications/serializers.py

from rest_framework import serializers
from .models import Notification


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ['id', 'type', 'titre', 'contenu', 'lus', 'lien', 'date']
        read_only_fields = ['id', 'type', 'titre', 'contenu', 'lien', 'date']
