from rest_framework.throttling import (AnonRateThrottle,UserRateThrottle)


class LoginThrottle(AnonRateThrottle):
    scope = "login"


class RegisterThrottle(AnonRateThrottle):
    scope = "register"


class TokenRefreshThrottle(AnonRateThrottle):
    scope = "token_refresh"


class PasswordChangeThrottle(UserRateThrottle):
    scope = "password_change"