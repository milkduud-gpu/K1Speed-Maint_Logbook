from django.contrib import admin
from .models import MaintenancePhoto


@admin.register(MaintenancePhoto)
class MaintenancePhotoAdmin(admin.ModelAdmin):

    list_display = [
        "id",
        "maintenance_log",
        "photo_type",
        "uploaded_by",
        "file_size",
        "created_at",
    ]

    list_filter = [
        "photo_type",
        "created_at",
    ]

    search_fields = [
        "maintenance_log__title",
        "uploaded_by__email",
        "public_id",
        "description",
    ]

    list_select_related = [
        "maintenance_log",
        "uploaded_by",
    ]

    ordering = [
        "-created_at",
    ]

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False