from urllib.parse import parse_qs, urlparse


def build_postgres_config(database_url):
    parsed = urlparse(database_url)
    config = {
        'ENGINE': 'django.db.backends.postgresql',
        'NAME': parsed.path.lstrip('/'),
        'USER': parsed.username,
        'PASSWORD': parsed.password,
        'HOST': parsed.hostname,
        'PORT': parsed.port or 5432,
    }
    query_options = {
        key: values[-1]
        for key, values in parse_qs(parsed.query, keep_blank_values=True).items()
    }
    if query_options:
        config['OPTIONS'] = query_options
    return config
