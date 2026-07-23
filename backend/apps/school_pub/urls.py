# apps/school_pub/urls.py

from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import EtablissementViewSet

router = DefaultRouter()
router.register(r'schools', EtablissementViewSet, basename='school')

urlpatterns = [
    path('', include(router.urls)),
]
