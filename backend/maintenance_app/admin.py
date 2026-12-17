from django.contrib import admin
from .models import MaintenanceLog


@admin.register(MaintenanceLog)
class MaintenanceLogAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "kart",
        "title",
        "category",
        "priority",
        "status",
        "created_by",
        "approved_by",
        "created_at",
    )

    list_filter = (
        "category",
        "priority",
        "status",
        "kart__kart_type",
        "created_at",
    )

    search_fields = (
        "title",
        "description",
        "repair_notes",
        "kart__kart_number",
        "created_by__email",
        "approved_by__email",
    )

    ordering = ("-created_at", "-id")

    list_select_related = (
        "kart",
        "created_by",
        "approved_by",
    )

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False