from django.db import models
from django.conf import settings
from django.db.models import Q


class MaintenancePhoto(models.Model):

    PHOTO_TYPE_CHOICES = [
        ("before", "Before"),
        ("after", "After"),
        ("general", "General"),
    ]

    maintenance_log = models.ForeignKey(
        "maintenance_app.MaintenanceLog",
        on_delete=models.PROTECT,
        related_name="photos"
    )

    uploaded_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name="uploaded_photos"
    )

    public_id = models.CharField(
        max_length=255,
        unique=True
    )

    image_url = models.URLField(
        max_length=1000
    )

    photo_type = models.CharField(
        max_length=10,
        choices=PHOTO_TYPE_CHOICES,
        default="general"
    )

    description = models.TextField(
        blank=True
    )

    file_size = models.PositiveIntegerField()

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    class Meta:
        ordering = ["created_at", "id"]

        constraints = [
            models.CheckConstraint(
                condition=Q(
                    file_size__gt=0,
                    file_size__lte=5 * 1024 * 1024
                ),
                name="maintenance_photo_valid_file_size"
            )
        ]

    def __str__(self):
        return (
            f"{self.maintenance_log.title} - "
            f"{self.get_photo_type_display()}"
        )