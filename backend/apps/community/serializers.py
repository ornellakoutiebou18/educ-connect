# apps/community/serializers.py

from rest_framework import serializers
from apps.users.serializers import UserSerializer
from .models import Post, PostReply, PostLike, PostSignalement


class PostReplySerializer(serializers.ModelSerializer):
    auteur = UserSerializer(read_only=True)

    class Meta:
        model = PostReply
        fields = ['id', 'auteur', 'contenu', 'date', 'likes']
        read_only_fields = ['id', 'auteur', 'date']


class PostSerializer(serializers.ModelSerializer):
    auteur = UserSerializer(read_only=True)
    nombre_likes = serializers.IntegerField(read_only=True)
    replies = PostReplySerializer(many=True, read_only=True)
    is_liked = serializers.SerializerMethodField()
    temps_relatif = serializers.SerializerMethodField()

    class Meta:
        model = Post
        fields = [
            'id', 'communaute', 'tag', 'auteur',
            'contenu', 'est_epingle',
            'nombre_likes', 'is_liked',
            'replies', 'date', 'temps_relatif',
        ]
        read_only_fields = ['id', 'auteur', 'est_epingle', 'date']

    def get_is_liked(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            return obj.likes.filter(user=request.user).exists()
        return False

    def get_temps_relatif(self, obj):
        from django.utils import timezone
        from django.utils.timesince import timesince
        now = timezone.now()
        diff = now - obj.date
        if diff.seconds < 60:
            return "À l'instant"
        return f"Il y a {timesince(obj.date)}"


class PostCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Post
        fields = ['communaute', 'tag', 'contenu']

    def create(self, validated_data):
        validated_data['auteur'] = self.context['request'].user
        return super().create(validated_data)

    def validate_communaute(self, value):
        user = self.context['request'].user
        if not user.is_staff and value != user.role:
            raise serializers.ValidationError(
                'Vous ne pouvez publier que dans votre communauté.'
            )
        return value
