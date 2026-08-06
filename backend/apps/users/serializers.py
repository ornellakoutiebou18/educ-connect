# apps/users/serializers.py

from rest_framework import serializers
from django.contrib.auth.password_validation import validate_password
from .models import User


class UserSerializer(serializers.ModelSerializer):
    """Serializer public d'un utilisateur (profil)"""
    prenom = serializers.SerializerMethodField()
    nom = serializers.SerializerMethodField()
    avatar_initiale = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id', 'username', 'email',
            'first_name', 'last_name', 'prenom', 'nom',
            'role', 'bio', 'avatar_color', 'avatar_initiale',
            'institution', 'domain', 'location', 'telephone',
            'statut_verification', 'doc_verification', 'date_joined',
        ]
        read_only_fields = ['id', 'date_joined', 'statut_verification']

    def get_prenom(self, obj):
        return obj.first_name

    def get_nom(self, obj):
        return obj.last_name

    def get_avatar_initiale(self, obj):
        if obj.first_name:
            return obj.first_name[0].upper()
        return obj.username[0].upper() if obj.username else 'U'


class RegisterSerializer(serializers.ModelSerializer):
    """Serializer pour l'inscription"""
    password = serializers.CharField(
        write_only=True,
        required=True,
        validators=[validate_password]
    )
    password2 = serializers.CharField(write_only=True, required=True)
    prenom = serializers.CharField(source='first_name', required=True)
    nom = serializers.CharField(source='last_name', required=True)

    class Meta:
        model = User
        fields = [
            'username', 'email', 'password', 'password2',
            'prenom', 'nom', 'role',
            'institution', 'domain', 'location', 'telephone',
        ]

    def validate(self, attrs):
        if attrs['password'] != attrs.pop('password2'):
            raise serializers.ValidationError(
                {'password': 'Les mots de passe ne correspondent pas.'}
            )
        return attrs

    def create(self, validated_data):
        user = User.objects.create_user(**validated_data)
        return user


class UserUpdateSerializer(serializers.ModelSerializer):
    """Serializer pour modifier son propre profil"""
    prenom = serializers.CharField(source='first_name')
    nom = serializers.CharField(source='last_name')

    class Meta:
        model = User
        fields = [
            'prenom', 'nom', 'bio',
            'institution', 'domain', 'location', 'telephone',
        ]
