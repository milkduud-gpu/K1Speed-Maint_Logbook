from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status as s
from django.shortcuts import get_object_or_404
from django.db import transaction
from django.utils import timezone
from django.db.models.deletion import ProtectedError

from .models import Task
from .serializers import (
    TaskSerializer,
    TaskProgressSerializer,
    TaskReviewSerializer,
)

from user_app.permissions import (
    IsApprovedEmployee,
    IsHeadMechanic,
    IsMechanicOrHeadMechanic,
)


class AllTasks(APIView):

    def get_permissions(self):
        if self.request.method == "POST":
            return [IsHeadMechanic()]

        return [IsApprovedEmployee()]

    def get(self, request):

        tasks = Task.objects.select_related(
            "kart",
            "assigned_to",
            "assigned_by",
            "reviewed_by"
        )

        if request.user.role == "mechanic":
            tasks = tasks.filter(
                assigned_to=request.user
            )

        serializer = TaskSerializer(tasks, many=True)

        return Response(
            serializer.data,
            status=s.HTTP_200_OK
        )

    def post(self, request):

        serializer = TaskSerializer(data=request.data)

        serializer.is_valid(raise_exception=True)

        serializer.save(assigned_by=request.user)

        return Response(
            serializer.data,
            status=s.HTTP_201_CREATED
        )

class AnTask(APIView):

    def get_permissions(self):
        if self.request.method in ["PATCH", "DELETE"]:
            return [IsHeadMechanic()]

        return [IsApprovedEmployee()]

    def get(self, request, task_id):

        tasks = Task.objects.select_related(
            "kart",
            "assigned_to",
            "assigned_by",
            "reviewed_by"
        )

        if request.user.role == "mechanic":
            tasks = tasks.filter(
                assigned_to=request.user
            )

        task = get_object_or_404(tasks, id=task_id)

        return Response(
            TaskSerializer(task).data,
            status=s.HTTP_200_OK
        )

    @transaction.atomic
    def patch(self, request, task_id):

        task = get_object_or_404(
            Task.objects.select_for_update(),
            id=task_id
        )

        if task.status != "todo":
            return Response(
                {"detail": "Only To Do tasks can be edited."},
                status=s.HTTP_400_BAD_REQUEST
            )

        serializer = TaskSerializer(
            task,
            data=request.data,
            partial=True
        )

        serializer.is_valid(raise_exception=True)

        if (
            task.maintenance_logs.exists()
            or task.maintenance_events.exists()
        ):

            new_kart = serializer.validated_data.get(
                "kart",
                task.kart
            )

            if new_kart != task.kart:

                return Response(
                    {
                        "detail": (
                            "Cannot change the kart of a task "
                            "with associated maintenance logs "
                            "or calendar events."
                        )
                    },
                    status=s.HTTP_400_BAD_REQUEST
                )

        serializer.save()

        return Response(
            serializer.data,
            status=s.HTTP_200_OK
        )

    @transaction.atomic
    def delete(self, request, task_id):
        task = get_object_or_404(
            Task.objects.select_for_update(),
            id=task_id
        )

        if task.status != "todo" or task.started_at is not None:
            return Response(
                {"detail": "Only tasks that have not been started can be deleted."},
                status=s.HTTP_400_BAD_REQUEST
            )

        try:
            task.delete()

        except ProtectedError:
            return Response(
                {"detail": "This task is referenced by other records and cannot be deleted."},
                status=s.HTTP_400_BAD_REQUEST
            )

        return Response(
            status=s.HTTP_204_NO_CONTENT
        )

class TaskProgress(APIView):

    permission_classes = [IsMechanicOrHeadMechanic]

    @transaction.atomic
    def patch(self, request, task_id):

        task = get_object_or_404(
            Task.objects.select_for_update(),
            id=task_id,
            assigned_to=request.user
        )

        serializer = TaskProgressSerializer(
            data=request.data
        )

        serializer.is_valid(raise_exception=True)

        new_status = serializer.validated_data["status"]

        allowed_transitions = {
            "todo": ["in_progress"],
            "in_progress": ["in_progress", "blocked", "pending_review"],
            "blocked": ["blocked", "in_progress"],
            "pending_review": [],
            "completed": [],
            "cancelled": [],
        }

        if new_status not in allowed_transitions[task.status]:
            return Response(
                {"detail": "Invalid task status transition."},
                status=s.HTTP_400_BAD_REQUEST
            )

        if new_status == "in_progress" and task.started_at is None:
            task.started_at = timezone.now()

        if "progress_notes" in serializer.validated_data:
            task.progress_notes = serializer.validated_data[
                "progress_notes"
            ]

        if new_status == "blocked":
            task.blocked_reason = serializer.validated_data[
                "blocked_reason"
            ]
        else:
            task.blocked_reason = ""

        task.status = new_status

        task.save()

        return Response(
            TaskSerializer(task).data,
            status=s.HTTP_200_OK
        )

class TaskReview(APIView):

    permission_classes = [IsHeadMechanic]

    @transaction.atomic
    def patch(self, request, task_id):

        task = get_object_or_404(
            Task.objects.select_for_update(),
            id=task_id
        )

        serializer = TaskReviewSerializer(
            data=request.data
        )

        serializer.is_valid(raise_exception=True)

        action = serializer.validated_data["action"]
        reason = serializer.validated_data.get("reason", "")

        if action in ["approve", "return"]:

            if task.status != "pending_review":
                return Response(
                    {"detail": "Task must be pending review."},
                    status=s.HTTP_400_BAD_REQUEST
                )

            if action == "approve":
                task.status = "completed"
                task.reviewed_by = request.user
                task.completed_at = timezone.now()

            elif action == "return":
                task.status = "in_progress"
                task.reviewed_by = None
                task.completed_at = None

                task.progress_notes = (
                    f"{task.progress_notes}\n"
                    f"Review feedback: {reason}"
                ).strip()

        elif action == "cancel":

            if task.status in ["completed", "cancelled"]:
                return Response(
                    {"detail": "This task cannot be cancelled."},
                    status=s.HTTP_400_BAD_REQUEST
                )

            task.status = "cancelled"
            task.cancellation_reason = reason
            task.blocked_reason = ""

        task.save()

        return Response(
            TaskSerializer(task).data,
            status=s.HTTP_200_OK
        )   