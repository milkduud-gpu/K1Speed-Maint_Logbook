from .production_settings import *


# Local production verification only.
# AWS production must continue using production_settings.py.

SECURE_SSL_REDIRECT = False

SESSION_COOKIE_SECURE = False
CSRF_COOKIE_SECURE = False

SECURE_HSTS_SECONDS = 0