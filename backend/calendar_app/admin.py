from django.contrib import admin
from .models import MaintenanceEvent


@admin.register(MaintenanceEvent)
class MaintenanceEventAdmin(admin.ModelAdmin):

    list_display = [
        "id",
        "title",
        "kart",
        "assigned_to",
        "start_time",
        "end_time",
        "status",
        "sync_status",
    ]

    list_filter = [
        "category",
        "status",
        "sync_status",
        "start_time",
        "kart__kart_type",
    ]

    search_fields = [
        "title",
        "description",
        "kart__kart_number",
        "assigned_to__email",
        "created_by__email",
    ]

    ordering = ["start_time", "id"]

    list_select_related = [
        "kart",
        "task",
        "assigned_to",
        "created_by",
    ]

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False