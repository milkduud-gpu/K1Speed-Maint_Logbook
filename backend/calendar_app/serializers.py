from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import MaintenanceEvent
from kart_app.models import Kart
from task_app.models import Task
User = get_user_model()

class MaintenanceEventSerializer(serializers.ModelSerializer):

    kart = serializers.PrimaryKeyRelatedField(
        queryset=Kart.objects.filter(is_archived=False),
        required=False,
        allow_null=True
    )

    task = serializers.PrimaryKeyRelatedField(
        queryset=Task.objects.all(),
        required=False,
        allow_null=True
    )

    assigned_to = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.filter(
            is_active=True,
            account_status="approved",
            role__in=["mechanic", "head_mechanic"]
        ),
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

    assigned_to_email = serializers.EmailField(
        source="assigned_to.email",
        read_only=True,
        allow_null=True
    )

    created_by_email = serializers.EmailField(
        source="created_by.email",
        read_only=True
    )

    assigned_to_name = serializers.CharField(
        source="assigned_to.get_full_name",
        read_only=True,
        allow_null=True
    )

    created_by_name = serializers.CharField(
        source="created_by.get_full_name",
        read_only=True
    )

    category_display = serializers.CharField(
        source="get_category_display",
        read_only=True
    )

    status_display = serializers.CharField(
        source="get_status_display",
        read_only=True
    )

    sync_status_display = serializers.CharField(
        source="get_sync_status_display",
        read_only=True
    )

    class Meta:
        model = MaintenanceEvent

        fields = [
            "id",
            "title",
            "description",
            "category",
            "category_display",
            "kart",
            "kart_name",
            "task",
            "task_title",
            "assigned_to",
            "assigned_to_email",
            "assigned_to_name",
            "created_by",
            "created_by_email",
            "created_by_name",
            "start_time",
            "end_time",
            "google_event_id",
            "status",
            "status_display",
            "sync_status",
            "sync_status_display",
            "cancellation_reason",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "created_by",
            "google_event_id",
            "status",
            "sync_status",
            "cancellation_reason",
            "created_at",
            "updated_at",
        ]
    def validate(self, attrs):

        start_time = attrs.get(
            "start_time",
            getattr(self.instance, "start_time", None)
        )

        end_time = attrs.get(
            "end_time",
            getattr(self.instance, "end_time", None)
        )

        kart = attrs.get(
            "kart",
            getattr(self.instance, "kart", None)
        )

        task = attrs.get(
            "task",
            getattr(self.instance, "task", None)
        )

        if start_time and end_time:
            if end_time <= start_time:
                raise serializers.ValidationError({
                    "end_time": "End time must be after start time."
                })

        if kart and kart.is_archived:
            raise serializers.ValidationError({
                "kart": "Cannot schedule maintenance for an archived kart."
            })

        if task:
            if task.kart_id != (kart.id if kart else None):
                raise serializers.ValidationError({
                    "task": "The task must match the selected kart."
                })

            if task.status in ["completed", "cancelled"]:
                raise serializers.ValidationError({
                    "task": "Cannot schedule maintenance for a completed or cancelled task."
                })

        return attrs
class MaintenanceEventCancelSerializer(serializers.Serializer):

    reason = serializers.CharField(
        required=True,
        allow_blank=False,
        max_length=1000
    )