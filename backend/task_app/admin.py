from django.contrib import admin
from .models import Task


@admin.register(Task)
class TaskAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "title",
        "kart",
        "assigned_to",
        "assigned_by",
        "priority",
        "status",
        "due_date",
        "created_at",
    )

    list_filter = (
        "category",
        "priority",
        "status",
        "due_date",
    )

    search_fields = (
        "title",
        "description",
        "assigned_to__email",
        "assigned_by__email",
        "kart__kart_number",
    )

    ordering = ("-created_at", "-id")

    list_select_related = (
        "kart",
        "assigned_to",
        "assigned_by",
    )

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False

    def has_delete_permission(self, request, obj=None):
        return False