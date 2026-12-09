from rest_framework.exceptions import AuthenticationFailed
from rest_framework_simplejwt.authentication import JWTAuthentication


class VerifiedJWTAuthentication(JWTAuthentication):
    """Allow protected API access only to accounts verified by the platform."""

    def get_user(self, validated_token):
        user = super().get_user(validated_token)
        if user.statut_verification != "verified":
            raise AuthenticationFailed(
                "Votre compte doit être vérifié avant de continuer.",
                code="account_not_verified",
            )
        return user
