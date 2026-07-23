# apps/school_pub/serializers.py

from rest_framework import serializers
from .models import Etablissement, EtablissementAvis
from apps.users.serializers import UserSerializer

class EtablissementAvisSerializer(serializers.ModelSerializer):
    auteur = UserSerializer(read_only=True)
    
    class Meta:
        model = EtablissementAvis
        fields = ['id', 'auteur', 'note', 'commentaire', 'date']
        read_only_fields = ['id', 'auteur', 'date']

    def create(self, validated_data):
        validated_data['auteur'] = self.context['request'].user
        return super().create(validated_data)

class EtablissementSerializer(serializers.ModelSerializer):
    avis = EtablissementAvisSerializer(many=True, read_only=True)
    
    class Meta:
        model = Etablissement
        fields = [
            'id', 'nom', 'sigle', 'type', 'description', 
            'adresse', 'ville', 'telephone', 'email', 
            'site_web', 'domaine', 'est_featured', 
            'note_moyenne', 'nombre_etudiants', 'logo', 
            'created_at', 'avis'
        ]
        read_only_fields = ['id', 'created_at']
