from rest_framework import serializers
from kart_app.models import Kart
from maintenance_app.models import MaintenanceLog
from task_app.models import Task

class BaseReportFilterSerializer(serializers.Serializer):

    kart_type = serializers.ChoiceField(
        choices=Kart._meta.get_field("kart_type").choices,
        required=False
    )

    kart_number = serializers.IntegerField(
        min_value=1,
        max_value=2147483647,
        required=False
    )
class FleetReportFilterSerializer(BaseReportFilterSerializer):

    status = serializers.ChoiceField(
        choices=Kart._meta.get_field("status").choices,
        required=False
    )

    include_archived = serializers.BooleanField(
        required=False,
        default=False
    )

class DatedReportFilterSerializer(BaseReportFilterSerializer):

    start_date = serializers.DateField(
        required=False
    )

    end_date = serializers.DateField(
        required=False
    )

    employee = serializers.IntegerField(
        min_value=1,
        required=False
    )

    def validate(self, attrs):

        start_date = attrs.get("start_date")
        end_date = attrs.get("end_date")

        if start_date and end_date:

            if start_date > end_date:
                raise serializers.ValidationError({
                    "end_date": "End date must be on or after start date."
                })

        return attrs

class MaintenanceReportFilterSerializer(DatedReportFilterSerializer):

    status = serializers.ChoiceField(
        choices=MaintenanceLog._meta.get_field("status").choices,
        required=False
    )

    category = serializers.ChoiceField(
        choices=MaintenanceLog._meta.get_field("category").choices,
        required=False
    )

    priority = serializers.ChoiceField(
        choices=MaintenanceLog._meta.get_field("priority").choices,
        required=False
    )

class TaskReportFilterSerializer(DatedReportFilterSerializer):

    status = serializers.ChoiceField(
        choices=Task._meta.get_field("status").choices,
        required=False
    )

    category = serializers.ChoiceField(
        choices=Task._meta.get_field("category").choices,
        required=False
    )

    priority = serializers.ChoiceField(
        choices=Task._meta.get_field("priority").choices,
        required=False
    )

