from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status as s
from rest_framework.exceptions import PermissionDenied, ValidationError
from django.shortcuts import get_object_or_404
from django.db import transaction
from django.db.models.deletion import ProtectedError
from django.utils import timezone
from .models import MaintenanceLog
from .serializers import MaintenanceLogSerializer,MaintenanceProgressSerializer,MaintenanceReviewSerializer
from user_app.permissions import IsApprovedEmployee,IsHeadMechanic,IsMechanicOrHeadMechanic

class AllMaintenanceLogs(APIView):

    def get_permissions(self):
        if self.request.method == "POST":
            return [IsMechanicOrHeadMechanic()]

        return [IsApprovedEmployee()]

    def get(self, request):

        logs = MaintenanceLog.objects.select_related(
            "kart",
            "task",
            "created_by",
            "updated_by",
            "approved_by",
        )

        return Response(
            MaintenanceLogSerializer(logs, many=True).data,
            status=s.HTTP_200_OK
        )

    def post(self, request):

        serializer = MaintenanceLogSerializer(
            data=request.data
        )

        serializer.is_valid(raise_exception=True)

        task = serializer.validated_data.get("task")

        if task:
            if task.status in ["completed", "cancelled"]:
                raise ValidationError({
                    "task": "Completed or cancelled tasks cannot be linked to new maintenance logs."
                })

            if (
                request.user.role == "mechanic"
                and task.assigned_to_id != request.user.id
            ):
                raise PermissionDenied(
                    "You can only link tasks assigned to you."
                )

        serializer.save(
            created_by=request.user,
            updated_by=request.user
        )

        return Response(
            serializer.data,
            status=s.HTTP_201_CREATED
        )

class AMaintenanceLog(APIView):

    def get_permissions(self):
        if self.request.method == "DELETE":
            return [IsHeadMechanic()]

        if self.request.method == "PATCH":
            return [IsMechanicOrHeadMechanic()]

        return [IsApprovedEmployee()]

    def get(self, request, log_id):

        log = get_object_or_404(
            MaintenanceLog.objects.select_related(
                "kart",
                "task",
                "created_by",
                "updated_by",
                "approved_by",
            ),
            id=log_id
        )

        return Response(
            MaintenanceLogSerializer(log).data,
            status=s.HTTP_200_OK
        )

    @transaction.atomic
    def patch(self, request, log_id):

        log = get_object_or_404(
            MaintenanceLog.objects.select_for_update(),
            id=log_id
        )

        if (
            request.user.role == "mechanic"
            and log.created_by_id != request.user.id
        ):
            raise PermissionDenied(
                "You can only edit your own maintenance logs."
            )

        if log.status not in ["open", "in_progress"]:
            return Response(
                {"detail": "This maintenance log cannot be edited."},
                status=s.HTTP_400_BAD_REQUEST
            )

        if log.kart.is_archived:
            return Response(
                {"detail": "Archived kart maintenance logs cannot be edited."},
                status=s.HTTP_400_BAD_REQUEST
            )

        serializer = MaintenanceLogSerializer(
            log,
            data=request.data,
            partial=True
        )

        serializer.is_valid(raise_exception=True)

        if log.status != "open":
            for field in ["kart", "task"]:
                if field in serializer.validated_data:
                    if serializer.validated_data[field] != getattr(log, field):
                        raise ValidationError({
                            field: "This relationship cannot change after repairs have started."
                        })

        task = serializer.validated_data.get("task", log.task)

        if task and task != log.task:

            if task.status in ["completed", "cancelled"]:
                raise ValidationError({
                    "task": "Completed or cancelled tasks cannot be linked."
                })

            if (
                request.user.role == "mechanic"
                and task.assigned_to_id != request.user.id
            ):
                raise PermissionDenied(
                    "You can only link tasks assigned to you."
                )

        serializer.save(updated_by=request.user)

        return Response(
            serializer.data,
            status=s.HTTP_200_OK
        )

    @transaction.atomic
    def delete(self, request, log_id):

        log = get_object_or_404(
            MaintenanceLog.objects.select_for_update(),
            id=log_id
        )

        if log.status != "open" or log.started_at is not None:
            return Response(
                {"detail": "Only unstarted maintenance logs can be deleted."},
                status=s.HTTP_400_BAD_REQUEST
            )

        try:
            log.delete()

        except ProtectedError:
            return Response(
                {"detail": "This maintenance log is referenced by other records."},
                status=s.HTTP_400_BAD_REQUEST
            )

        return Response(
            status=s.HTTP_204_NO_CONTENT
        )
class MaintenanceProgress(APIView):

    permission_classes = [IsMechanicOrHeadMechanic]

    @transaction.atomic
    def patch(self, request, log_id):

        log = get_object_or_404(
            MaintenanceLog.objects.select_for_update(),
            id=log_id,
            created_by=request.user
        )

        if log.kart.is_archived:
            return Response(
                {"detail": "Archived kart maintenance logs cannot be updated."},
                status=s.HTTP_400_BAD_REQUEST
            )

        serializer = MaintenanceProgressSerializer(
            data=request.data
        )

        serializer.is_valid(raise_exception=True)

        new_status = serializer.validated_data["status"]

        allowed_transitions = {
            "open": ["in_progress"],
            "in_progress": ["in_progress", "pending_inspection"],
            "pending_inspection": [],
            "approved": [],
            "cancelled": [],
        }

        if new_status not in allowed_transitions[log.status]:
            return Response(
                {"detail": "Invalid maintenance status transition."},
                status=s.HTTP_400_BAD_REQUEST
            )

        if new_status == "in_progress" and log.started_at is None:
            log.started_at = timezone.now()

        if "repair_notes" in serializer.validated_data:
            log.repair_notes = serializer.validated_data["repair_notes"]

        if new_status == "pending_inspection":
            log.completed_at = timezone.now()

        log.status = new_status
        log.updated_by = request.user

        log.save()

        return Response(
            MaintenanceLogSerializer(log).data,
            status=s.HTTP_200_OK
        )  
class MaintenanceReview(APIView):

    permission_classes = [IsHeadMechanic]

    @transaction.atomic
    def patch(self, request, log_id):

        log = get_object_or_404(
            MaintenanceLog.objects.select_for_update(),
            id=log_id
        )

        serializer = MaintenanceReviewSerializer(
            data=request.data
        )

        serializer.is_valid(raise_exception=True)

        action = serializer.validated_data["action"]
        reason = serializer.validated_data.get("reason", "")

        if action in ["approve", "return"]:

            if log.kart.is_archived:
                raise ValidationError({
                    "detail": "Archived kart repairs cannot be approved or returned."
                })

            if log.status != "pending_inspection":
                return Response(
                    {"detail": "Repair must be pending inspection."},
                    status=s.HTTP_400_BAD_REQUEST
                )

            if action == "approve":

                log.status = "approved"
                log.approved_by = request.user
                log.approved_at = timezone.now()

                if reason:
                    log.inspection_notes = (
                        f"{log.inspection_notes}\n"
                        f"Approval notes: {reason}"
                    ).strip()

            elif action == "return":

                log.status = "in_progress"
                log.approved_by = None
                log.approved_at = None
                log.completed_at = None

                log.inspection_notes = (
                    f"{log.inspection_notes}\n"
                    f"Returned for further work: {reason}"
                ).strip()

        elif action == "cancel":

            if log.status in ["approved", "cancelled"]:
                return Response(
                    {"detail": "This maintenance log cannot be cancelled."},
                    status=s.HTTP_400_BAD_REQUEST
                )

            log.status = "cancelled"
            log.cancellation_reason = reason

        log.updated_by = request.user

        log.save()

        return Response(
            MaintenanceLogSerializer(log).data,
            status=s.HTTP_200_OK
        )