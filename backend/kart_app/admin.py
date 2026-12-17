from django.contrib import admin
from .models import Kart, KartStatusHistory


@admin.register(Kart)
class KartAdmin(admin.ModelAdmin):

    list_display = (
        "kart_number",
        "kart_type",
        "status",
        "is_archived",
        "created_by",
        "created_at",
    )

    list_filter = (
        "kart_type",
        "status",
        "is_archived",
    )

    search_fields = ("kart_number", "notes")

    ordering = ("kart_type", "kart_number")

    readonly_fields = (
        "created_at",
        "updated_at",
    )

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False


@admin.register(KartStatusHistory)
class KartStatusHistoryAdmin(admin.ModelAdmin):

    list_display = (
        "kart",
        "previous_status",
        "new_status",
        "changed_by",
        "changed_at",
    )

    list_filter = (
        "previous_status",
        "new_status",
        "changed_at",
    )

    search_fields = (
        "kart__kart_number",
        "changed_by__email",
        "reason",
    )

    ordering = ("-changed_at", "-id")

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False