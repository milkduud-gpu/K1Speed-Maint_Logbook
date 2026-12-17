from django.db import models
from django.conf import settings


class Kart(models.Model):

    TYPE_CHOICES = [
        ("adult", "Adult"),
        ("junior", "Junior"),
        ("super_leggero", "Super Leggero"),
    ]

    STATUS_CHOICES = [
        ("operational", "Operational"),
        ("needs_maintenance", "Needs Maintenance"),
        ("under_repair", "Under Repair"),
        ("out_of_service", "Out of Service"),
        ("pending_inspection", "Pending Inspection"),
    ]

    kart_number = models.PositiveIntegerField()

    kart_type = models.CharField(
        max_length=20,
        choices=TYPE_CHOICES
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default="pending_inspection"
    )

    notes = models.TextField(blank=True)

    image_url = models.URLField(blank=True)

    image_public_id = models.CharField(
        max_length=255,
        blank=True
    )

    is_archived = models.BooleanField(default=False)

    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="created_karts"
    )

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["kart_type", "kart_number"],
                name="unique_kart_type_number"
            ),
            models.CheckConstraint(
                condition=models.Q(kart_number__gt=0),
                name="kart_number_greater_than_zero"
            ),
        ]

        ordering = ["kart_type", "kart_number"]

    def __str__(self):
        return f"{self.get_kart_type_display()} {self.kart_number}"


class KartStatusHistory(models.Model):

    kart = models.ForeignKey(
        Kart,
        on_delete=models.PROTECT,
        related_name="status_history"
    )

    previous_status = models.CharField(
        max_length=20,
        choices=Kart.STATUS_CHOICES
    )

    new_status = models.CharField(
        max_length=20,
        choices=Kart.STATUS_CHOICES
    )

    changed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="kart_status_changes"
    )

    reason = models.TextField()

    changed_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-changed_at", "-id"]

        constraints = [
            models.CheckConstraint(
                condition=~models.Q(
                    previous_status=models.F("new_status")
                ),
                name="kart_status_must_change"
            ),
        ]

    def __str__(self):
        return (
            f"{self.kart}: "
            f"{self.previous_status} -> {self.new_status}"
        )