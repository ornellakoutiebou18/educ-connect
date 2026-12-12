def build_email_config(env):
    """Return a safe Django email configuration from environment values."""
    provider = env.get('DJANGO_EMAIL_PROVIDER', '').strip().lower()
    default_from = env.get('DJANGO_DEFAULT_FROM_EMAIL', 'noreply@educonnect.bf')
    smtp_host = env.get('DJANGO_EMAIL_HOST', '').strip()

    if provider == 'smtp' or (not provider and smtp_host):
        if smtp_host:
            return {
                'EMAIL_BACKEND': 'django.core.mail.backends.smtp.EmailBackend',
                'EMAIL_HOST': smtp_host,
                'EMAIL_PORT': int(env.get('DJANGO_EMAIL_PORT', '587')),
                'EMAIL_HOST_USER': env.get('DJANGO_EMAIL_HOST_USER', ''),
                'EMAIL_HOST_PASSWORD': env.get('DJANGO_EMAIL_HOST_PASSWORD', ''),
                'EMAIL_USE_TLS': env.get('DJANGO_EMAIL_USE_TLS', 'true').lower() in ('1', 'true', 'yes'),
                'DEFAULT_FROM_EMAIL': default_from,
                'EMAIL_CONFIGURED': True,
            }

    api_backends = {
        'resend': ('RESEND_API_KEY', 'anymail.backends.resend.EmailBackend'),
        'brevo': ('BREVO_API_KEY', 'anymail.backends.brevo.EmailBackend'),
    }
    if provider in api_backends:
        api_key_name, backend = api_backends[provider]
        api_key = env.get(api_key_name, '').strip()
        if api_key:
            return {
                'EMAIL_BACKEND': backend,
                'ANYMAIL': {api_key_name: api_key},
                'DEFAULT_FROM_EMAIL': default_from,
                'EMAIL_CONFIGURED': True,
            }

    return {
        'EMAIL_BACKEND': 'django.core.mail.backends.console.EmailBackend',
        'DEFAULT_FROM_EMAIL': default_from,
        'EMAIL_CONFIGURED': False,
    }
