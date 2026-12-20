from rest_framework import serializers
from .models import Kart, KartStatusHistory


class KartSerializer(serializers.ModelSerializer):

    kart_number = serializers.IntegerField(
    min_value=1,
    max_value=2147483647
    )

    kart_type_display = serializers.CharField(
        source="get_kart_type_display",
        read_only=True
    )

    status_display = serializers.CharField(
        source="get_status_display",
        read_only=True
    )

    created_by_email = serializers.EmailField(
        source="created_by.email",
        read_only=True
    )

    created_by_name = serializers.CharField(
        source="created_by.get_full_name",
        read_only=True
    )

    class Meta:
        model = Kart

        fields = [
            "id",
            "kart_number",
            "kart_type",
            "kart_type_display",
            "status",
            "status_display",
            "notes",
            "image_url",
            "image_public_id",
            "is_archived",
            "created_by",
            "created_by_email",
            "created_by_name",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "status",
            "image_url",
            "image_public_id",
            "is_archived",
            "created_by",
            "created_at",
            "updated_at",
        ]

class KartStatusUpdateSerializer(serializers.Serializer):

    status = serializers.ChoiceField(
        choices=Kart.STATUS_CHOICES
    )

    reason = serializers.CharField(
        required=True,
        allow_blank=False,
        max_length=1000
    )

class KartStatusHistorySerializer(serializers.ModelSerializer):

    previous_status_display = serializers.CharField(
        source="get_previous_status_display",
        read_only=True
    )

    new_status_display = serializers.CharField(
        source="get_new_status_display",
        read_only=True
    )

    changed_by_email = serializers.EmailField(
        source="changed_by.email",
        read_only=True
    )

    changed_by_name = serializers.CharField(
        source="changed_by.get_full_name",
        read_only=True
    )

    class Meta:
        model = KartStatusHistory

        fields = [
            "id",
            "kart",
            "previous_status",
            "previous_status_display",
            "new_status",
            "new_status_display",
            "changed_by",
            "changed_by_email",
            "changed_by_name",
            "reason",
            "changed_at",
        ]

        read_only_fields = fields