from rest_framework import serializers
from .models import MaintenanceLog
from kart_app.models import Kart
from task_app.models import Task


class MaintenanceLogSerializer(serializers.ModelSerializer):

    kart = serializers.PrimaryKeyRelatedField(
        queryset=Kart.objects.filter(is_archived=False)
    )

    task = serializers.PrimaryKeyRelatedField(
        queryset=Task.objects.all(),
        required=False,
        allow_null=True
    )

    kart_name = serializers.StringRelatedField(
        source="kart",
        read_only=True
    )

    task_title = serializers.StringRelatedField(
        source="task",
        read_only=True
    )

    created_by_email = serializers.EmailField(
        source="created_by.email",
        read_only=True
    )

    updated_by_email = serializers.EmailField(
        source="updated_by.email",
        read_only=True
    )

    approved_by_email = serializers.EmailField(
        source="approved_by.email",
        read_only=True,
        allow_null=True
    )

    created_by_name = serializers.CharField(
        source="created_by.get_full_name",
        read_only=True
    )

    updated_by_name = serializers.CharField(
        source="updated_by.get_full_name",
        read_only=True
    )

    approved_by_name = serializers.CharField(
        source="approved_by.get_full_name",
        read_only=True,
        allow_null=True
    )

    category_display = serializers.CharField(
        source="get_category_display",
        read_only=True
    )

    priority_display = serializers.CharField(
        source="get_priority_display",
        read_only=True
    )

    status_display = serializers.CharField(
        source="get_status_display",
        read_only=True
    )

    class Meta:
        model = MaintenanceLog

        fields = [
            "id",
            "kart",
            "kart_name",
            "task",
            "task_title",
            "title",
            "description",
            "category",
            "category_display",
            "priority",
            "priority_display",
            "status",
            "status_display",
            "repair_notes",
            "inspection_notes",
            "cancellation_reason",
            "created_by",
            "created_by_email",
            "created_by_name",
            "updated_by",
            "updated_by_email",
            "updated_by_name",
            "approved_by",
            "approved_by_email",
            "approved_by_name",
            "started_at",
            "completed_at",
            "approved_at",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "status",
            "repair_notes",
            "inspection_notes",
            "cancellation_reason",
            "created_by",
            "updated_by",
            "approved_by",
            "started_at",
            "completed_at",
            "approved_at",
            "created_at",
            "updated_at",
        ]

    def validate(self, attrs):
        kart = attrs.get(
            "kart",
            getattr(self.instance, "kart", None)
        )

        task = attrs.get(
            "task",
            getattr(self.instance, "task", None)
        )

        if task and task.kart_id != kart.id:
            raise serializers.ValidationError({
                "task": "The task must belong to the selected kart."
            })

        return attrs

class MaintenanceProgressSerializer(serializers.Serializer):

    status = serializers.ChoiceField(
        choices=[
            "in_progress",
            "pending_inspection",
        ]
    )

    repair_notes = serializers.CharField(
        required=False,
        allow_blank=True,
        max_length=5000
    )

    def validate(self, attrs):
        if attrs["status"] == "pending_inspection":
            if not attrs.get("repair_notes", "").strip():
                raise serializers.ValidationError({
                    "repair_notes": "Repair notes are required before inspection."
                })

        return attrs


class MaintenanceReviewSerializer(serializers.Serializer):

    action = serializers.ChoiceField(
        choices=[
            "approve",
            "return",
            "cancel",
        ]
    )

    reason = serializers.CharField(
        required=False,
        allow_blank=False,
        max_length=1000
    )

    def validate(self, attrs):
        if attrs["action"] in ["return", "cancel"]:
            if not attrs.get("reason"):
                raise serializers.ValidationError({
                    "reason": "A reason is required for this action."
                })

        return attrs