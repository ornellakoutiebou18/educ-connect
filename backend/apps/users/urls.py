# apps/users/urls.py

from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'users', views.UserViewSet, basename='user')

auth_urlpatterns = [
    path('register/', views.RegisterView.as_view(),  name='auth-register'),
    path('login/',    views.LoginView.as_view(),     name='auth-login'),
    path('google/',   views.GoogleAuthView.as_view(), name='auth-google'),
    path('verify-email/', views.VerifyEmailView.as_view(), name='auth-verify-email'),
    path('resend-code/', views.ResendCodeView.as_view(), name='auth-resend-code'),
    path('logout/',   views.LogoutView.as_view(),    name='auth-logout'),
    path('me/',       views.MeView.as_view(),        name='auth-me'),
    path('forgot-password/', views.ForgotPasswordView.as_view(), name='auth-forgot-password'),
    path('reset-password/', views.ResetPasswordView.as_view(), name='auth-reset-password'),
]

urlpatterns = [
    path('auth/', include(auth_urlpatterns)),
    path('', include(router.urls)),
]
