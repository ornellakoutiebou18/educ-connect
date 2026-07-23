# apps/chat/urls.py

from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ChatInvitationViewSet, ConversationViewSet

router = DefaultRouter()
router.register(r'chat/invitations',   ChatInvitationViewSet, basename='chat-invitation')
router.register(r'chat/conversations', ConversationViewSet,   basename='chat-conversation')

urlpatterns = [
    path('', include(router.urls)),
]
