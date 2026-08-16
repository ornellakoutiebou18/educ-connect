

from rest_framework import serializers
from .models import Event, EventComment

class EventSerializer(serializers.ModelSerializer):
    nombre_participants = serializers.SerializerMethodField()
    is_participant = serializers.SerializerMethodField()

    class Meta:
        model = Event
        fields = [
            'id', 'titre', 'description', 'date_debut',
            'date_fin', 'lieu', 'type', 'nombre_participants', 'is_participant'
        ]

    def get_nombre_participants(self, obj):
        return obj.participants.count()

    def get_is_participant(self, obj):
        request = self.context.get('request')
        if not request or not request.user.is_authenticated:
            return False
        return obj.participants.filter(id=request.user.id).exists()


class EventCommentSerializer(serializers.ModelSerializer):
    auteur_nom = serializers.SerializerMethodField()

    class Meta:
        model = EventComment
        fields = ['id', 'event', 'auteur', 'auteur_nom', 'contenu', 'date']
        read_only_fields = ['id', 'event', 'auteur', 'auteur_nom', 'date']

    def get_auteur_nom(self, obj):
        return f"{obj.auteur.first_name} {obj.auteur.last_name}".strip() or obj.auteur.username
    

