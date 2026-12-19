from django.db import models
from django.conf import settings
from django.db.models import F, Q


class MaintenanceEvent(models.Model):

    CATEGORY_CHOICES = [
        ("preventive_maintenance", "Preventive Maintenance"),
        ("kart_repair", "Kart Repair"),
        ("inspection", "Inspection"),
        ("shop_maintenance", "Shop Maintenance"),
        ("general", "General"),
    ]

    STATUS_CHOICES = [
        ("scheduled", "Scheduled"),
        ("completed", "Completed"),
        ("cancelled", "Cancelled"),
    ]

    SYNC_STATUS_CHOICES = [
        ("pending", "Pending"),
        ("synced", "Synced"),
        ("failed", "Failed"),
    ]

    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)

    category = models.CharField(
        max_length=30,
        choices=CATEGORY_CHOICES,
        default="general"
    )

    kart = models.ForeignKey(
        "kart_app.Kart",
        on_delete=models.PROTECT,
        related_name="maintenance_events",
        null=True,
        blank=True
    )

    task = models.ForeignKey(
        "task_app.Task",
        on_delete=models.PROTECT,
        related_name="maintenance_events",
        null=True,
        blank=True
    )

    assigned_to = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="assigned_maintenance_events",
        null=True,
        blank=True
    )

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="created_maintenance_events"
    )

    start_time = models.DateTimeField()
    end_time = models.DateTimeField()

    google_event_id = models.CharField(
        max_length=255,
        unique=True,
        null=True,
        blank=True
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="scheduled"
    )

    sync_status = models.CharField(
        max_length=10,
        choices=SYNC_STATUS_CHOICES,
        default="pending"
    )

    cancellation_reason = models.TextField(blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["start_time", "id"]

        constraints = [
            models.CheckConstraint(
                condition=Q(end_time__gt=F("start_time")),

                name="maintenance_event_end_after_start"
            )
        ]

    def __str__(self):
        return self.title