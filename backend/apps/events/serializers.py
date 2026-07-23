

from rest_framework import serializers
from .models import Event

class EventSerializer(serializers.ModelSerializer):
    nombre_participants = serializers.SerializerMethodField()

    class Meta:
        model = Event
        fields = [
            'id', 'titre', 'description', 'date_debut',
            'date_fin', 'lieu', 'type', 'nombre_participants'
        ]

    def get_nombre_participants(self, obj):
        return obj.participants.count()
    

