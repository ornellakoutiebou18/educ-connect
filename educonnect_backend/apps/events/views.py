from django.shortcuts import render

# Create your views here.
# apps/events/views.py

from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import Event
from .serializers import EventSerializer

class EventViewSet(viewsets.ModelViewSet):
    queryset = Event.objects.all().order_by('date_debut')
    serializer_class = EventSerializer

    def get_permissions(self):
        # Seuls les utilisateurs authentifiés peuvent créer/modifier
        if self.action in ['create', 'update', 'destroy']:
            return [permissions.IsAuthenticated()]
        return [permissions.AllowAny()]

    @action(detail=True, methods=['post'],
            permission_classes=[permissions.IsAuthenticated])
    def participer(self, request, pk=None):
        """L'utilisateur clique sur 'Je participe'"""
        event = self.get_object()
        event.participants.add(request.user)
        return Response({'message': 'Inscription confirmée !'})