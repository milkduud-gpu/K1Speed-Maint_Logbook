from rest_framework import serializers
from PIL import Image
from .models import MaintenancePhoto
from .services import MAX_PHOTO_SIZE


class MaintenancePhotoSerializer(serializers.ModelSerializer):

    uploaded_by_email = serializers.EmailField(
        source="uploaded_by.email",
        read_only=True
    )

    uploaded_by_name = serializers.CharField(
        source="uploaded_by.get_full_name",
        read_only=True
    )

    photo_type_display = serializers.CharField(
        source="get_photo_type_display",
        read_only=True
    )

    class Meta:
        model = MaintenancePhoto

        fields = [
            "id",
            "maintenance_log",
            "uploaded_by",
            "uploaded_by_email",
            "uploaded_by_name",
            "photo_type",
            "photo_type_display",
            "description",
            "file_size",
            "created_at",
        ]

        read_only_fields = fields


class PhotoUploadSerializer(serializers.Serializer):

    image = serializers.FileField()

    photo_type = serializers.ChoiceField(
        choices=MaintenancePhoto.PHOTO_TYPE_CHOICES,
        default="general"
    )

    description = serializers.CharField(
        required=False,
        allow_blank=True,
        max_length=1000
    )

    def validate_image(self, image):

        if image.size > MAX_PHOTO_SIZE:
            raise serializers.ValidationError(
                "Image cannot exceed 5 MB."
            )

        if image.size == 0:
            raise serializers.ValidationError(
                "Image cannot be empty."
            )

        try:
            with Image.open(image) as photo:

                if photo.format not in ["JPEG", "PNG", "WEBP"]:
                    raise serializers.ValidationError(
                        "Only JPEG, PNG and WebP images are allowed."
                    )

                if photo.width * photo.height > 25_000_000:
                    raise serializers.ValidationError(
                        "Image dimensions are too large."
                    )

                if getattr(photo, "is_animated", False):
                    raise serializers.ValidationError(
                        "Animated images are not allowed."
                    )

                photo.verify()

            image.seek(0)

            with Image.open(image) as photo:
                photo.load()

        except (
            OSError,
            ValueError,
            SyntaxError,
            Image.DecompressionBombError
        ):
            raise serializers.ValidationError(
                "Invalid or corrupted image."
            )

        finally:
            image.seek(0)

        return image


class PhotoUpdateSerializer(serializers.Serializer):

    description = serializers.CharField(
        allow_blank=True,
        max_length=1000
    )