# apps/admin_api/serializers.py
from rest_framework import serializers
from apps.users.models import User
from apps.school_pub.models import Etablissement
from apps.events.models import Event
from apps.community.models import Post, PostSignalement


class AdminUserSerializer(serializers.ModelSerializer):
    """Serializer admin d'un utilisateur (ch.etendus pour le back-office)."""
    prenom = serializers.CharField(source='first_name', read_only=True)
    nom = serializers.CharField(source='last_name', read_only=True)
    ville = serializers.CharField(source='location', read_only=True)
    avatar = serializers.SerializerMethodField()
    status = serializers.SerializerMethodField()
    doc = serializers.CharField(source='doc_verification', read_only=True)
    inscription = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id', 'prenom', 'nom', 'username', 'email', 'role',
            'ville', 'status', 'doc', 'avatar', 'inscription',
            'statut_verification', 'is_active', 'date_joined',
        ]
        read_only_fields = ['id', 'date_joined']

    def get_avatar(self, obj):
        if obj.first_name:
            return obj.first_name[0].upper()
        return (obj.username or 'U')[0].upper()

    def get_status(self, obj):
        if not obj.is_active:
            return 'suspended'
        return obj.statut_verification  # 'pending' | 'verified' | 'rejected'

    def get_inscription(self, obj):
        return obj.date_joined.strftime('%d %b %Y') if obj.date_joined else ''


class AdminSchoolSerializer(serializers.ModelSerializer):
    status = serializers.SerializerMethodField()
    datePartenarit = serializers.SerializerMethodField()

    class Meta:
        model = Etablissement
        fields = [
            'id', 'sigle', 'nom', 'ville', 'type', 'domaine',
            'nombre_etudiants', 'est_featured', 'status', 'datePartenarit',
            'created_at', 'note_moyenne',
        ]

    def get_status(self, obj):
        # Un etablissement de plus de 30 jours = 'active', sinon 'pending'
        from django.utils import timezone
        from datetime import timedelta
        if timezone.now() - obj.created_at > timedelta(days=30):
            return 'active'
        return 'pending'

    def get_datePartenarit(self, obj):
        return obj.created_at.strftime('%d %b %Y') if obj.created_at else ''


class AdminEventSerializer(serializers.ModelSerializer):
    etablissement = serializers.PrimaryKeyRelatedField(
        queryset=Etablissement.objects.all(), write_only=True
    )
    ecole = serializers.SerializerMethodField()
    ville = serializers.SerializerMethodField()
    date = serializers.SerializerMethodField()
    heure = serializers.SerializerMethodField()
    inscrits = serializers.SerializerMethodField()
    status = serializers.SerializerMethodField()

    class Meta:
        model = Event
        fields = [
            'id', 'titre', 'etablissement', 'ecole', 'ville', 'type', 'date', 'heure',
            'description', 'inscrits', 'status', 'date_debut', 'date_fin',
        ]
        read_only_fields = ['id', 'ecole', 'ville', 'date', 'heure', 'inscrits', 'status']

    def validate(self, attrs):
        if attrs['date_fin'] <= attrs['date_debut']:
            raise serializers.ValidationError({
                'date_fin': 'La date de fin doit être postérieure à la date de début.'
            })
        return attrs

    def get_ecole(self, obj):
        return obj.etablissement.sigle or obj.etablissement.nom

    def get_ville(self, obj):
        return obj.etablissement.ville

    def get_date(self, obj):
        return obj.date_debut.strftime('%d %b %Y') if obj.date_debut else ''

    def get_heure(self, obj):
        if obj.date_debut and obj.date_fin:
            return f"{obj.date_debut.strftime('%Hh%M')} - {obj.date_fin.strftime('%Hh%M')}"
        return ''

    def get_inscrits(self, obj):
        return obj.participants.count()

    def get_status(self, obj):
        from django.utils import timezone
        return 'approved' if obj.date_debut < timezone.now() else 'pending'


class AdminReportSerializer(serializers.ModelSerializer):
    auteur = serializers.SerializerMethodField()
    contenu = serializers.SerializerMethodField()
    signalePar = serializers.SerializerMethodField()
    date = serializers.SerializerMethodField()
    status = serializers.SerializerMethodField()
    type = serializers.SerializerMethodField()

    class Meta:
        model = PostSignalement
        fields = [
            'id', 'type', 'auteur', 'contenu', 'signalePar',
            'raison', 'date', 'status', 'est_resolu', 'post',
        ]

    def get_type(self, obj):
        return 'Fil de discussion'

    def get_auteur(self, obj):
        u = obj.post.auteur
        return f"{u.first_name} {u.last_name}".strip() or u.username

    def get_contenu(self, obj):
        return obj.post.contenu

    def get_signalePar(self, obj):
        u = obj.user
        return f"{u.first_name} {u.last_name}".strip() or u.username

    def get_date(self, obj):
        return obj.date.strftime('%d %b %Y') if obj.date else ''

    def get_status(self, obj):
        return 'resolved' if obj.est_resolu else 'pending'
