from django.contrib.auth import get_user_model
from rest_framework import serializers
from kart_app.models import Kart
from .models import Task

User = get_user_model()


class TaskSerializer(serializers.ModelSerializer):

    assigned_to = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.filter(
            is_active=True,
            account_status="approved",
            role__in=["mechanic", "head_mechanic"]
        )
    )

    kart = serializers.PrimaryKeyRelatedField(
        queryset=Kart.objects.filter(is_archived=False),
        required=False,
        allow_null=True
    )

    assigned_to_email = serializers.EmailField(
        source="assigned_to.email",
        read_only=True
    )

    assigned_by_email = serializers.EmailField(
        source="assigned_by.email",
        read_only=True
    )

    reviewed_by_email = serializers.EmailField(
        source="reviewed_by.email",
        read_only=True,
        allow_null=True
    )

    kart_name = serializers.StringRelatedField(
        source="kart",
        read_only=True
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
        model = Task

        fields = [
            "id",
            "title",
            "description",
            "category",
            "category_display",
            "kart",
            "kart_name",
            "assigned_to",
            "assigned_to_email",
            "assigned_by",
            "assigned_by_email",
            "priority",
            "priority_display",
            "status",
            "status_display",
            "due_date",
            "progress_notes",
            "blocked_reason",
            "cancellation_reason",
            "reviewed_by",
            "reviewed_by_email",
            "started_at",
            "completed_at",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "assigned_by",
            "status",
            "progress_notes",
            "blocked_reason",
            "cancellation_reason",
            "reviewed_by",
            "started_at",
            "completed_at",
            "created_at",
            "updated_at",
        ]
class TaskProgressSerializer(serializers.Serializer):

    status = serializers.ChoiceField(
        choices=[
            ("in_progress", "In Progress"),
            ("blocked", "Blocked"),
            ("pending_review", "Pending Review"),
        ]
    )

    progress_notes = serializers.CharField(
        required=False,
        allow_blank=True,
        max_length=5000
    )

    blocked_reason = serializers.CharField(
        required=False,
        allow_blank=False,
        max_length=1000
    )

    def validate(self, attrs):

        if attrs["status"] == "blocked":
            if not attrs.get("blocked_reason"):
                raise serializers.ValidationError({
                    "blocked_reason":
                    "A reason is required when blocking a task."
                })

        return attrs

class TaskReviewSerializer(serializers.Serializer):

    action = serializers.ChoiceField(
        choices=[
            ("approve", "Approve"),
            ("return", "Return to In Progress"),
            ("cancel", "Cancel"),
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
                    "reason":
                    "A reason is required for this action."
                })

        return attrs