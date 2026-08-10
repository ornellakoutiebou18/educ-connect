# apps/users/views.py

from rest_framework import generics, viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from django.core.mail import send_mail
from django.conf import settings
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError as DjangoValidationError
import random
import logging

logger = logging.getLogger(__name__)

from .models import User, PasswordResetToken
from .serializers import UserSerializer, RegisterSerializer, UserUpdateSerializer


# ── Auth Views ─────────────────────────────────────────────────────────────────

class RegisterView(generics.CreateAPIView):
    """POST /api/auth/register/ — Créer un compte"""
    queryset = User.objects.all()
    permission_classes = [permissions.AllowAny]
    serializer_class = RegisterSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        
        # Générer et envoyer le code de vérification
        code = str(random.randint(100000, 999999))
        user.verification_code = code
        user.save()
        
        try:
            send_mail(
                'Code de vérification EduConnect',
                f'Votre code de vérification est : {code}',
                getattr(settings, 'DEFAULT_FROM_EMAIL', 'noreply@educonnect.bf'),
                [user.email],
                fail_silently=True,
            )
        except Exception as e:
            logger.warning(f"Email non envoyé pour {user.email}: {e}")

        refresh = RefreshToken.for_user(user)
        response_data = {
            'user': UserSerializer(user).data,
            'token': str(refresh.access_token),
            'refresh': str(refresh),
        }
        # En mode développement, renvoyer le code OTP pour faciliter les tests
        if getattr(settings, 'DEBUG', False):
            response_data['dev_verification_code'] = code
        return Response(response_data, status=status.HTTP_201_CREATED)


class LoginView(APIView):
    """POST /api/auth/login/ — Connexion email + password → JWT"""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        email    = request.data.get('email', '').strip()
        password = request.data.get('password', '')

        if not email or not password:
            return Response(
                {'detail': 'Email et mot de passe requis.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Django auth fonctionne avec username, on cherche par email
        try:
            user_obj = User.objects.get(email=email)
        except User.DoesNotExist:
            return Response(
                {'detail': 'Email ou mot de passe incorrect.'},
                status=status.HTTP_401_UNAUTHORIZED
            )

        if not user_obj.check_password(password):
            return Response(
                {'detail': 'Email ou mot de passe incorrect.'},
                status=status.HTTP_401_UNAUTHORIZED
            )
            
        user = user_obj

        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'token': str(refresh.access_token),
            'refresh': str(refresh),
        })

class VerifyEmailView(APIView):
    """POST /api/auth/verify-email/ — Vérifier le code OTP reçu par email"""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        email = request.data.get('email', '').strip()
        code = request.data.get('code', '').strip()

        if not email or not code:
            return Response(
                {'detail': 'Email et code requis.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            return Response(
                {'detail': 'Utilisateur introuvable.'},
                status=status.HTTP_404_NOT_FOUND
            )

        if user.verification_code != code:
            return Response(
                {'detail': 'Code de vérification incorrect.'},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Code correct, on passe en vérifié
        user.statut_verification = 'verified'
        user.verification_code = ''
        user.save()

        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'token': str(refresh.access_token),
            'refresh': str(refresh),
        })


class ResendCodeView(APIView):
    """POST /api/auth/resend-code/ — Renvoyer un code de vérification par email."""
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        email = request.data.get('email', '').strip()
        if not email:
            return Response(
                {'detail': 'Email requis.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            return Response(
                {'detail': 'Utilisateur introuvable.'},
                status=status.HTTP_404_NOT_FOUND,
            )
        code = str(random.randint(100000, 999999))
        user.verification_code = code
        user.save()
        try:
            send_mail(
                'Code de vérification EduConnect',
                f'Votre code de vérification est : {code}',
                getattr(settings, 'DEFAULT_FROM_EMAIL', 'noreply@educonnect.bf'),
                [user.email],
                fail_silently=True,
            )
        except Exception as e:
            logger.warning(f"Email non envoyé pour {user.email}: {e}")
        response_data = {'detail': 'Un nouveau code a été envoyé.'}
        # En mode développement, renvoyer le code OTP pour faciliter les tests
        if getattr(settings, 'DEBUG', False):
            response_data['dev_verification_code'] = code
        return Response(response_data)


class MeView(generics.RetrieveUpdateAPIView):
    """GET /api/auth/me/ — Profil de l'utilisateur connecté
       PATCH /api/auth/me/ — Modifier son profil"""
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user

    def get_serializer_class(self):
        if self.request.method in ('PUT', 'PATCH'):
            return UserUpdateSerializer
        return UserSerializer


class LogoutView(APIView):
    """POST /api/auth/logout/ — Invalider le refresh token"""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        try:
            refresh_token = request.data.get('refresh')
            token = RefreshToken(refresh_token)
            token.blacklist()
        except Exception:
            pass
        return Response({'detail': 'Déconnexion réussie.'})


# ── Users ViewSet ──────────────────────────────────────────────────────────────

class UserViewSet(viewsets.ReadOnlyModelViewSet):
    """GET /api/users/ — Liste des membres (pour le chat/invitations)"""
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = UserSerializer

    def get_queryset(self):
        qs = User.objects.exclude(id=self.request.user.id)
        role = self.request.query_params.get('role')
        search = self.request.query_params.get('search')
        if role:
            qs = qs.filter(role=role)
        if search:
            qs = qs.filter(
                first_name__icontains=search
            ) | qs.filter(
                last_name__icontains=search
            ) | qs.filter(
                institution__icontains=search
            )
        return qs.order_by('first_name')


class ForgotPasswordView(APIView):
    """POST /api/auth/forgot-password/ — Demande de réinitialisation.

    Génère un token à usage unique (valide 1h) et envoie un email contenant
    le lien de réinitialisation. Renvoie toujours 200 sans révéler si
    l'email existe (sécurité — ne fuite pas la liste des comptes).
    """
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        email = request.data.get('email', '').strip()
        if not email:
            return Response(
                {'detail': 'Email requis.'},
                status=status.HTTP_400_BAD_REQUEST,
            )
        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            user = None
        if user is not None:
            token = PasswordResetToken.create_for(user)
            frontend_url = getattr(settings, 'FRONTEND_URL', 'http://localhost:5173')
            reset_link = f"{frontend_url}/reset-password?token={token.token}"
            send_mail(
                'Réinitialisation de votre mot de passe EduConnect',
                f"Bonjour,\n\nPour réinitialiser votre mot de passe, cliquez sur le lien "
                f"suivant (valide 1 heure) :\n{reset_link}\n\nSi vous n'êtes pas à "
                f"l'origine de cette demande, ignorez cet email.",
                getattr(settings, 'DEFAULT_FROM_EMAIL', 'noreply@educonnect.bf'),
                [user.email],
                fail_silently=True,
            )
        return Response(
            {'detail': 'Si cet email existe, un lien de réinitialisation a été envoyé.'},
            status=status.HTTP_200_OK,
        )


class ResetPasswordView(APIView):
    """POST /api/auth/reset-password/ — Réinitialiser le mot de passe via token.

    Corps attendu : {token, password, password2}.
    Le token doit être valide (non utilisé, non expiré).
    """
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        token_value = request.data.get('token', '').strip()
        password = request.data.get('password', '')
        password2 = request.data.get('password2', '')

        if not token_value or not password or not password2:
            return Response(
                {'detail': 'Token, password et password2 sont requis.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if password != password2:
            return Response(
                {'detail': 'Les mots de passe ne correspondent pas.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            token_obj = PasswordResetToken.objects.get(token=token_value)
        except (PasswordResetToken.DoesNotExist, ValueError, DjangoValidationError):
            return Response(
                {'detail': 'Lien de réinitialisation invalide.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not token_obj.is_valid():
            return Response(
                {'detail': 'Ce lien de réinitialisation a expiré ou a déjà été utilisé.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            validate_password(password, user=token_obj.user)
        except DjangoValidationError as exc:
            return Response(
                {'detail': '; '.join(exc.messages)},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = token_obj.user
        user.set_password(password)
        user.save()
        token_obj.used = True
        token_obj.save()

        return Response(
            {'detail': 'Votre mot de passe a été réinitialisé. Vous pouvez vous connecter.'},
            status=status.HTTP_200_OK,
        )
