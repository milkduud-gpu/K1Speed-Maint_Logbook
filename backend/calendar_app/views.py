from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status as s
from django.shortcuts import get_object_or_404
from django.db import transaction
from .models import MaintenanceEvent
from .serializers import MaintenanceEventSerializer,MaintenanceEventCancelSerializer
from .services import sync_calendar_event
from user_app.permissions import IsApprovedEmployee,IsHeadMechanic
from django.core.cache import cache


CALENDAR_CACHE_KEY = "maintenance_calendar_events"
CALENDAR_CACHE_TIMEOUT = 300
def invalidate_calendar_cache():
    cache.delete(CALENDAR_CACHE_KEY)

class AllMaintenanceEvents(APIView):

    def get_permissions(self):

        if self.request.method == "POST":
            return [IsHeadMechanic()]

        return [IsApprovedEmployee()]

    def get(self, request):

        cached_events = cache.get(CALENDAR_CACHE_KEY)

        if cached_events is not None:
            return Response(
                cached_events,
                status=s.HTTP_200_OK
            )

        events = MaintenanceEvent.objects.select_related(
            "kart",
            "task",
            "assigned_to",
            "created_by"
        ).all()

        serialized_events = MaintenanceEventSerializer(
            events,
            many=True
        ).data

        cache.set(
            CALENDAR_CACHE_KEY,
            serialized_events,
            timeout=CALENDAR_CACHE_TIMEOUT
        )

        return Response(
            serialized_events,
            status=s.HTTP_200_OK
        )

    def post(self, request):

        serializer = MaintenanceEventSerializer(
            data=request.data
        )

        serializer.is_valid(raise_exception=True)

        event = serializer.save(
            created_by=request.user
        )

        sync_calendar_event(event)

        invalidate_calendar_cache()

        return Response(
            MaintenanceEventSerializer(event).data,
            status=s.HTTP_201_CREATED
        )
class AMaintenanceEvent(APIView):

    def get_permissions(self):

        if self.request.method == "PATCH":
            return [IsHeadMechanic()]

        return [IsApprovedEmployee()]

    def get(self, request, event_id):

        event = get_object_or_404(
            MaintenanceEvent.objects.select_related(
                "kart",
                "task",
                "assigned_to",
                "created_by"
            ),
            id=event_id
        )

        return Response(
            MaintenanceEventSerializer(event).data,
            status=s.HTTP_200_OK
        )

    def patch(self, request, event_id):

        with transaction.atomic():

            event = get_object_or_404(
                MaintenanceEvent.objects.select_for_update(),
                id=event_id
            )

            if event.status != "scheduled":
                return Response(
                    {
                        "detail": "Only scheduled events can be updated."
                    },
                    status=s.HTTP_400_BAD_REQUEST
                )

            serializer = MaintenanceEventSerializer(
                event,
                data=request.data,
                partial=True
            )

            serializer.is_valid(raise_exception=True)

            event = serializer.save(
                sync_status="pending"
            )

        sync_calendar_event(event)
        invalidate_calendar_cache()

        return Response(
            MaintenanceEventSerializer(event).data,
            status=s.HTTP_200_OK
        )
class MaintenanceEventCancel(APIView):

    permission_classes = [IsHeadMechanic]

    def patch(self, request, event_id):

        serializer = MaintenanceEventCancelSerializer(
            data=request.data
        )

        serializer.is_valid(raise_exception=True)

        with transaction.atomic():

            event = get_object_or_404(
                MaintenanceEvent.objects.select_for_update(),
                id=event_id
            )

            if event.status != "scheduled":
                return Response(
                    {
                        "detail": "Only scheduled events can be cancelled."
                    },
                    status=s.HTTP_400_BAD_REQUEST
                )

            event.status = "cancelled"

            event.cancellation_reason = (
                serializer.validated_data["reason"]
            )

            event.sync_status = "pending"

            event.save(update_fields=[
                "status",
                "cancellation_reason",
                "sync_status",
                "updated_at"
            ])

        sync_calendar_event(event)
        invalidate_calendar_cache()

        return Response(
            MaintenanceEventSerializer(event).data,
            status=s.HTTP_200_OK
        )

class MaintenanceEventRetry(APIView):

    permission_classes = [IsHeadMechanic]

    def post(self, request, event_id):

        event = get_object_or_404(
            MaintenanceEvent,
            id=event_id
        )

        if event.sync_status == "synced":
            return Response(
                {
                    "detail": "This event is already synchronized."
                },
                status=s.HTTP_400_BAD_REQUEST
            )

        success = sync_calendar_event(event)
        invalidate_calendar_cache()

        if not success:
            return Response(
                {
                    "detail": "Google Calendar synchronization failed.",
                    "event": MaintenanceEventSerializer(event).data
                },
                status=s.HTTP_503_SERVICE_UNAVAILABLE
            )

        return Response(
            MaintenanceEventSerializer(event).data,
            status=s.HTTP_200_OK
        )