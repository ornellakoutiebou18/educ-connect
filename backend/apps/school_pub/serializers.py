# apps/school_pub/serializers.py

from rest_framework import serializers
from .models import Etablissement, EtablissementAvis
from apps.users.serializers import UserSerializer

class EtablissementAvisSerializer(serializers.ModelSerializer):
    auteur = UserSerializer(read_only=True)
    user = serializers.SerializerMethodField()
    role = serializers.SerializerMethodField()
    
    class Meta:
        model = EtablissementAvis
        fields = ['id', 'auteur', 'user', 'role', 'note', 'commentaire', 'date']
        read_only_fields = ['id', 'auteur', 'date']

    def get_user(self, obj):
        if obj.auteur:
            nom_complet = f"{obj.auteur.first_name} {obj.auteur.last_name}".strip()
            return nom_complet or obj.auteur.username
        return 'Utilisateur'

    def get_role(self, obj):
        return getattr(obj.auteur, 'role', 'Étudiant') if obj.auteur else 'Étudiant'

    def create(self, validated_data):
        validated_data['auteur'] = self.context['request'].user
        return super().create(validated_data)

    def validate_note(self, value):
        if value < 1 or value > 5:
            raise serializers.ValidationError('La note doit être comprise entre 1 et 5.')
        return value

    def validate_commentaire(self, value):
        if not value or not value.strip():
            raise serializers.ValidationError('Le commentaire ne peut pas être vide.')
        return value.strip()

class EtablissementSerializer(serializers.ModelSerializer):
    avis = EtablissementAvisSerializer(many=True, read_only=True)
    nombre_avis = serializers.SerializerMethodField()
    filieres = serializers.SerializerMethodField()
    date_creation = serializers.SerializerMethodField()
    accreditation = serializers.SerializerMethodField()
    email_contact = serializers.SerializerMethodField()
    
    class Meta:
        model = Etablissement
        fields = [
            'id', 'nom', 'sigle', 'type', 'description', 
            'adresse', 'ville', 'telephone', 'email', 
            'site_web', 'domaine', 'est_featured', 
            'note_moyenne', 'nombre_etudiants', 'logo', 
            'created_at', 'avis', 'nombre_avis', 'filieres',
            'date_creation', 'accreditation', 'email_contact'
        ]
        read_only_fields = ['id', 'created_at']

    def get_nombre_avis(self, obj):
        return obj.avis.count()

    def get_filieres(self, obj):
        # Filières standard pour les établissements supérieurs du Burkina Faso
        return [
            {'id': 1, 'nom': 'Informatique & Génie Logiciel', 'niveau': 'Licence / Master', 'duree': '3 à 5 ans', 'frais': '650 000 FCFA / an'},
            {'id': 2, 'nom': 'Gestion, Finance & Comptabilité', 'niveau': 'Licence', 'duree': '3 ans', 'frais': '500 000 FCFA / an'},
            {'id': 3, 'nom': 'Marketing & Communication Digitale', 'niveau': 'Licence', 'duree': '3 ans', 'frais': '500 000 FCFA / an'},
            {'id': 4, 'nom': 'Réseaux & Cybersécurité', 'niveau': 'Master', 'duree': '2 ans', 'frais': '800 000 FCFA / an'},
        ]

    def get_date_creation(self, obj):
        if obj.created_at:
            return str(obj.created_at.year)
        return '2015'

    def get_accreditation(self, obj):
        return "Diplômes reconnus par le CAMES & Ministère de l'Enseignement Supérieur"

    def get_email_contact(self, obj):
        return obj.email or 'contact@' + (obj.sigle.lower() if obj.sigle else 'universite') + '.bf'
