from rest_framework.permissions import BasePermission


class IsManager(BasePermission):

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.is_active
            and request.user.account_status == "approved"
            and request.user.role == "manager"
        )


class IsApprovedEmployee(BasePermission):

    def has_permission(self, request, view):
        return (
            request.user.is_authenticated
            and request.user.is_active
            and request.user.account_status == "approved"
            and request.user.role in [
                "mechanic",
                "head_mechanic",
                "manager"
            ]
        )


class IsHeadMechanic(IsApprovedEmployee):

    def has_permission(self, request, view):
        return (
            super().has_permission(request, view)
            and request.user.role == "head_mechanic"
        )


class IsMechanicOrHeadMechanic(IsApprovedEmployee):

    def has_permission(self, request, view):
        return (
            super().has_permission(request, view)
            and request.user.role in [
                "mechanic",
                "head_mechanic"
            ]
        )


class IsHeadMechanicOrManager(IsApprovedEmployee):

    def has_permission(self, request, view):
        return (
            super().has_permission(request, view)
            and request.user.role in [
                "head_mechanic",
                "manager"
            ]
        )
