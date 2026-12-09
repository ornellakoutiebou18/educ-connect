from unittest import TestCase

from .database_config import build_postgres_config


class DatabaseUrlConfigTests(TestCase):
    def test_query_parameters_are_preserved_as_postgres_options(self):
        config = build_postgres_config(
            'postgresql://user:password@db.example.test:5432/educonnect'
            '?sslmode=require&connect_timeout=10'
        )

        self.assertEqual(config['OPTIONS'], {
            'sslmode': 'require',
            'connect_timeout': '10',
        })
        self.assertEqual(config['HOST'], 'db.example.test')
        self.assertEqual(config['PORT'], 5432)

    def test_url_without_query_parameters_keeps_existing_shape(self):
        config = build_postgres_config(
            'postgres://user:password@db.example.test:5433/educonnect'
        )

        self.assertNotIn('OPTIONS', config)
        self.assertEqual(config['PORT'], 5433)
        self.assertEqual(config['NAME'], 'educonnect')
