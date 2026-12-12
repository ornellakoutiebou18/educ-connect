# apps/chat/serializers.py

from rest_framework import serializers
from apps.users.serializers import UserSerializer
from .models import ChatInvitation, PrivateMessage


class ChatInvitationSerializer(serializers.ModelSerializer):
    sender   = UserSerializer(read_only=True)
    receiver = UserSerializer(read_only=True)
    receiver_id = serializers.PrimaryKeyRelatedField(
        source='receiver',
        queryset=__import__('apps.users.models', fromlist=['User']).User.objects.all(),
        write_only=True
    )
    statut_display = serializers.CharField(source='get_statut_display', read_only=True)
    message = serializers.SerializerMethodField()

    class Meta:
        model = ChatInvitation
        fields = [
            'id', 'sender', 'receiver', 'receiver_id',
            'statut', 'statut_display', 'message', 'date',
        ]
        read_only_fields = ['id', 'sender', 'statut', 'date']

    def get_message(self, obj):
        # Récupérer le premier message si la conversation a commencé
        first_msg = obj.messages.order_by('date').first()
        return first_msg.contenu if first_msg else ''

    def create(self, validated_data):
        validated_data['sender'] = self.context['request'].user
        return super().create(validated_data)

    def validate_receiver_id(self, receiver):
        sender = self.context['request'].user
        if receiver.id == sender.id:
            raise serializers.ValidationError(
                'Vous ne pouvez pas vous inviter vous-même.'
            )
        if ChatInvitation.objects.filter(sender=sender, receiver=receiver).exists():
            raise serializers.ValidationError(
                'Une invitation existe déjà entre ces utilisateurs.'
            )
        if ChatInvitation.objects.filter(sender=receiver, receiver=sender).exists():
            raise serializers.ValidationError(
                'Une invitation existe déjà entre ces utilisateurs.'
            )
        return receiver


class PrivateMessageSerializer(serializers.ModelSerializer):
    sender = UserSerializer(read_only=True)
    est_lu = serializers.BooleanField(read_only=True)

    class Meta:
        model = PrivateMessage
        fields = ['id', 'sender', 'contenu', 'date', 'est_lu']
        read_only_fields = ['id', 'sender', 'date', 'est_lu']

    def create(self, validated_data):
        validated_data['sender'] = self.context['request'].user
        return super().create(validated_data)
