# apps/users/urls.py

from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'users', views.UserViewSet, basename='user')

auth_urlpatterns = [
    path('register/', views.RegisterView.as_view(),  name='auth-register'),
    path('login/',    views.LoginView.as_view(),     name='auth-login'),
    path('logout/',   views.LogoutView.as_view(),    name='auth-logout'),
    path('me/',       views.MeView.as_view(),        name='auth-me'),
    path('forgot-password/', views.ForgotPasswordView.as_view(), name='auth-forgot-password'),
]

urlpatterns = [
    path('auth/', include(auth_urlpatterns)),
    path('', include(router.urls)),
]
