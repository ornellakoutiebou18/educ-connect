from unittest import TestCase

from .email_config import build_email_config


class EmailConfigurationTests(TestCase):
    def test_smtp_provider_is_selected(self):
        config = build_email_config({'DJANGO_EMAIL_PROVIDER': 'smtp', 'DJANGO_EMAIL_HOST': 'smtp.example.test'})
        self.assertEqual(config['EMAIL_BACKEND'], 'django.core.mail.backends.smtp.EmailBackend')
        self.assertTrue(config['EMAIL_CONFIGURED'])

    def test_resend_https_provider_is_selected(self):
        config = build_email_config({'DJANGO_EMAIL_PROVIDER': 'resend', 'RESEND_API_KEY': 'test-key'})
        self.assertEqual(config['EMAIL_BACKEND'], 'anymail.backends.resend.EmailBackend')
        self.assertEqual(config['ANYMAIL']['RESEND_API_KEY'], 'test-key')

    def test_brevo_https_provider_is_selected(self):
        config = build_email_config({'DJANGO_EMAIL_PROVIDER': 'brevo', 'BREVO_API_KEY': 'test-key'})
        self.assertEqual(config['EMAIL_BACKEND'], 'anymail.backends.brevo.EmailBackend')
        self.assertTrue(config['EMAIL_CONFIGURED'])

    def test_missing_provider_credentials_falls_back_without_crashing(self):
        config = build_email_config({'DJANGO_EMAIL_PROVIDER': 'resend'})
        self.assertEqual(config['EMAIL_BACKEND'], 'django.core.mail.backends.console.EmailBackend')
        self.assertFalse(config['EMAIL_CONFIGURED'])
