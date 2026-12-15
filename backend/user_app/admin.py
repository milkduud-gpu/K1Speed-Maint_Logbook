from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import User


@admin.register(User)
class CustomUserAdmin(UserAdmin):
    model = User

    list_display = (
        "email",
        "first_name",
        "last_name",
        "role",
        "account_status",
        "is_active",
    )

    list_filter = (
        "role",
        "account_status",
        "is_active",
    )

    search_fields = ("email", "first_name", "last_name")

    ordering = ("email",)

    fieldsets = (
        (None, {"fields": ("email", "password")}),
        ("Personal Information", {
            "fields": ("first_name", "last_name")
        }),
        ("Employee Information", {
            "fields": ("role", "account_status",
                       "approved_by", "approved_at")
        }),
        ("Permissions", {
            "fields": ("is_active", "is_staff", "is_superuser",
                       "groups", "user_permissions")
        }),
    )

    add_fieldsets = (
        (None, {
            "fields": ("email", "password1", "password2")
        }),
    )