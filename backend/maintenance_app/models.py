from django.db import models
from django.conf import settings


class MaintenanceLog(models.Model):

    CATEGORY_CHOICES = [
        ("steering", "Steering"),
        ("brakes", "Brakes"),
        ("electrical", "Electrical"),
        ("battery", "Battery"),
        ("motor", "Motor"),
        ("wheels_and_tires", "Wheels and Tires"),
        ("chassis", "Chassis"),
        ("bodywork", "Bodywork"),
        ("transponder", "Transponder"),
        ("preventive_maintenance", "Preventive Maintenance"),
        ("general", "General"),
    ]

    PRIORITY_CHOICES = [
        ("low", "Low"),
        ("medium", "Medium"),
        ("high", "High"),
        ("urgent", "Urgent"),
    ]

    STATUS_CHOICES = [
        ("open", "Open"),
        ("in_progress", "In Progress"),
        ("pending_inspection", "Pending Inspection"),
        ("approved", "Approved"),
        ("cancelled", "Cancelled"),
    ]

    kart = models.ForeignKey(
        "kart_app.Kart",
        on_delete=models.PROTECT,
        related_name="maintenance_logs"
    )

    task = models.ForeignKey(
        "task_app.Task",
        on_delete=models.PROTECT,
        related_name="maintenance_logs",
        null=True,
        blank=True
    )

    title = models.CharField(max_length=200)
    description = models.TextField()

    category = models.CharField(
        max_length=30,
        choices=CATEGORY_CHOICES,
        default="general"
    )

    priority = models.CharField(
        max_length=10,
        choices=PRIORITY_CHOICES,
        default="medium"
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="open"
    )

    repair_notes = models.TextField(blank=True)
    inspection_notes = models.TextField(blank=True)
    cancellation_reason = models.TextField(blank=True)

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="created_maintenance_logs"
    )

    updated_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="updated_maintenance_logs"
    )

    approved_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="approved_maintenance_logs",
        null=True,
        blank=True
    )

    started_at = models.DateTimeField(
        null=True,
        blank=True
    )

    completed_at = models.DateTimeField(
        null=True,
        blank=True
    )

    approved_at = models.DateTimeField(
        null=True,
        blank=True
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at", "-id"]

    def __str__(self):
        return f"{self.kart} - {self.title}"