"""
URL configuration for educonnect_backend project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.0/topics/http/urls/
Examples
Function views
    1. Add an import:  from apps.users import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including an URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from django.http import JsonResponse
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

from apps.events.views import EventViewSet


def healthz(request):
    """Sonde de sante publique pour Render (GET 200)."""
    return JsonResponse({'status': 'ok'})


def root_api(request):
    """Accueil de l'API EduConnect"""
    return JsonResponse({
        'app': 'EduConnect Backend API',
        'status': 'online',
        'health_check': '/api/health/',
        'admin': '/admin/',
    })

router = DefaultRouter()
router.register(r'events', EventViewSet, basename='event')

urlpatterns = [
    path('', root_api, name='api-root'),
    path('api/health/', healthz),
    path('admin/', admin.site.urls),

    # JWT Auth
    path('api/auth/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),

    # Apps URLs
    path('api/', include('apps.users.urls')),
    path('api/', include('apps.community.urls')),
    path('api/', include('apps.chat.urls')),
    path('api/', include('apps.school_pub.urls')),
    path('api/', include('apps.notifications.urls')),
    path('api/', include('apps.admin_api.urls')),

    # Events router (legacy)
    path('api/', include(router.urls)),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
