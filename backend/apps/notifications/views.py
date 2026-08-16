# apps/notifications/views.py

from rest_framework import viewsets, permissions
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import Notification
from .serializers import NotificationSerializer


class NotificationViewSet(viewsets.GenericViewSet):
    """Endpoints de notifications (utilisateur connecté).

    GET    /api/notifications/                  — liste
    GET    /api/notifications/<id>/            — détail
    POST   /api/notifications/<id>/read/       — marquer comme lue
    POST   /api/notifications/read-all/        — tout marquer comme lu
    """
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = NotificationSerializer

    def get_queryset(self):
        return Notification.objects.filter(destinataire=self.request.user)

    def list(self, request):
        serializer = NotificationSerializer(self.get_queryset(), many=True)
        return Response(serializer.data)

    def retrieve(self, request, pk=None):
        return Response(NotificationSerializer(self.get_object()).data)

    @action(detail=True, methods=['post'])
    def read(self, request, pk=None):
        notif = self.get_object()
        notif.lus = True
        notif.save(update_fields=['lus'])
        return Response(NotificationSerializer(notif).data)

    @action(detail=False, methods=['post'], url_path='read-all')
    def read_all(self, request):
        self.get_queryset().filter(lus=False).update(lus=True)
        return Response({'detail': 'Toutes les notifications marquées comme lues.'})
