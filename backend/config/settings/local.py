from .base import *  # noqa

DEBUG = True

# Use SQLite for quick local dev (no Docker needed)
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
}

# Show emails in console
EMAIL_BACKEND = 'django.core.mail.backends.console.EmailBackend'

# Allow all hosts in dev
ALLOWED_HOSTS = ['*']

# Disable S3 in dev
USE_S3 = False
