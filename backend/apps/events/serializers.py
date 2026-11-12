

from rest_framework import serializers
from .models import Event, EventComment

class EventSerializer(serializers.ModelSerializer):
    nombre_participants = serializers.SerializerMethodField()
    is_participant = serializers.SerializerMethodField()
    etablissement_sigle = serializers.SerializerMethodField()
    etablissement_nom = serializers.SerializerMethodField()
    heure = serializers.SerializerMethodField()
    capacite = serializers.SerializerMethodField()
    commentaires = serializers.SerializerMethodField()

    class Meta:
        model = Event
        fields = [
            'id', 'titre', 'description', 'date_debut',
            'date_fin', 'lieu', 'type', 'nombre_participants', 'is_participant',
            'etablissement_sigle', 'etablissement_nom', 'heure', 'capacite', 'commentaires'
        ]

    def get_nombre_participants(self, obj):
        return obj.participants.count()

    def get_is_participant(self, obj):
        request = self.context.get('request')
        if not request or not request.user.is_authenticated:
            return False
        return obj.participants.filter(id=request.user.id).exists()

    def get_etablissement_sigle(self, obj):
        if obj.etablissement:
            return obj.etablissement.sigle or obj.etablissement.nom
        return ''

    def get_etablissement_nom(self, obj):
        return obj.etablissement.nom if obj.etablissement else ''

    def get_heure(self, obj):
        if obj.date_debut:
            return obj.date_debut.strftime('%H:%M')
        return ''

    def get_capacite(self, obj):
        return 100

    def get_commentaires(self, obj):
        request = self.context.get('request')
        comments = obj.comments.all()
        return EventCommentSerializer(comments, many=True, context={'request': request}).data


class EventCommentSerializer(serializers.ModelSerializer):
    auteur_nom = serializers.SerializerMethodField()

    class Meta:
        model = EventComment
        fields = ['id', 'event', 'auteur', 'auteur_nom', 'contenu', 'date']
        read_only_fields = ['id', 'event', 'auteur', 'auteur_nom', 'date']

    def get_auteur_nom(self, obj):
        return f"{obj.auteur.first_name} {obj.auteur.last_name}".strip() or obj.auteur.username
    

