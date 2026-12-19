from kart_app.models import Kart
from maintenance_app.models import MaintenanceLog
from django.utils import timezone
from task_app.models import Task
import csv
from django.http import HttpResponse


MAX_REPORT_ROWS = 5000
FLEET_REPORT_COLUMNS = [
    "id",
    "kart_number",
    "kart_type",
    "status",
    "is_archived",
    "updated_at"
]

MAINTENANCE_REPORT_COLUMNS = [
    "id",
    "kart_number",
    "kart_type",
    "title",
    "description",
    "category",
    "priority",
    "status",
    "repair_notes",
    "inspection_notes",
    "cancellation_reason",
    "created_by",
    "approved_by",
    "created_at",
    "completed_at",
    "approved_at"
]

TASK_REPORT_COLUMNS = [
    "id",
    "title",
    "description",
    "kart_number",
    "kart_type",
    "category",
    "priority",
    "status",
    "assigned_to",
    "assigned_by",
    "reviewed_by",
    "progress_notes",
    "blocked_reason",
    "cancellation_reason",
    "due_date",
    "is_overdue",
    "created_at",
    "completed_at"
]

def get_fleet_report(filters):

    karts = Kart.objects.all()

    if not filters.get("include_archived", False):
        karts = karts.filter(is_archived=False)

    if "kart_type" in filters:
        karts = karts.filter(
            kart_type=filters["kart_type"]
        )

    if "kart_number" in filters:
        karts = karts.filter(
            kart_number=filters["kart_number"]
        )

    if "status" in filters:
        karts = karts.filter(
            status=filters["status"]
        )

    karts = karts.order_by(
        "kart_type",
        "kart_number"
    )

    report = []

    for kart in karts[:MAX_REPORT_ROWS + 1]:

        if len(report) >= MAX_REPORT_ROWS:
            raise ValueError(
                "Report exceeds 5000 records. Apply additional filters."
            )

        report.append({
            "id": kart.id,
            "kart_number": kart.kart_number,
            "kart_type": kart.get_kart_type_display(),
            "status": kart.get_status_display(),
            "is_archived": kart.is_archived,
            "updated_at": kart.updated_at.isoformat()
        })

    return report


def get_maintenance_report(filters):

    logs = MaintenanceLog.objects.select_related(
        "kart",
        "created_by",
        "approved_by"
    )

    if "kart_type" in filters:
        logs = logs.filter(
            kart__kart_type=filters["kart_type"]
        )

    if "kart_number" in filters:
        logs = logs.filter(
            kart__kart_number=filters["kart_number"]
        )

    if "status" in filters:
        logs = logs.filter(
            status=filters["status"]
        )

    if "category" in filters:
        logs = logs.filter(
            category=filters["category"]
        )

    if "priority" in filters:
        logs = logs.filter(
            priority=filters["priority"]
        )

    if "employee" in filters:
        logs = logs.filter(
            created_by_id=filters["employee"]
        )

    if "start_date" in filters:
        logs = logs.filter(
            created_at__date__gte=filters["start_date"]
        )

    if "end_date" in filters:
        logs = logs.filter(
            created_at__date__lte=filters["end_date"]
        )

    logs = logs.order_by("-created_at", "-id")

    report = []

    for log in logs[:MAX_REPORT_ROWS + 1]:

        if len(report) >= MAX_REPORT_ROWS:
            raise ValueError(
                "Report exceeds 5000 records. Apply additional filters."
            )

        report.append({
            "id": log.id,
            "kart_number": log.kart.kart_number,
            "kart_type": log.kart.get_kart_type_display(),
            "title": log.title,
            "description": log.description,
            "category": log.get_category_display(),
            "priority": log.get_priority_display(),
            "status": log.get_status_display(),
            "repair_notes": log.repair_notes,
            "inspection_notes": log.inspection_notes,
            "cancellation_reason": log.cancellation_reason,
            "created_by": log.created_by.email,
            "approved_by": (
                log.approved_by.email
                if log.approved_by else None
            ),
            "created_at": log.created_at.isoformat(),
            "completed_at": (
                log.completed_at.isoformat()
                if log.completed_at else None
            ),
            "approved_at": (
                log.approved_at.isoformat()
                if log.approved_at else None
            )
        })

    return report

def get_task_report(filters):

    tasks = Task.objects.select_related(
        "kart",
        "assigned_to",
        "assigned_by",
        "reviewed_by"
    )

    if "kart_type" in filters:
        tasks = tasks.filter(
            kart__kart_type=filters["kart_type"]
        )

    if "kart_number" in filters:
        tasks = tasks.filter(
            kart__kart_number=filters["kart_number"]
        )

    if "status" in filters:
        tasks = tasks.filter(
            status=filters["status"]
        )

    if "category" in filters:
        tasks = tasks.filter(
            category=filters["category"]
        )

    if "priority" in filters:
        tasks = tasks.filter(
            priority=filters["priority"]
        )

    if "employee" in filters:
        tasks = tasks.filter(
            assigned_to_id=filters["employee"]
        )

    if "start_date" in filters:
        tasks = tasks.filter(
            created_at__date__gte=filters["start_date"]
        )

    if "end_date" in filters:
        tasks = tasks.filter(
            created_at__date__lte=filters["end_date"]
        )

    tasks = tasks.order_by("-created_at", "-id")

    today = timezone.localdate()

    report = []

    for task in tasks[:MAX_REPORT_ROWS + 1]:

        if len(report) >= MAX_REPORT_ROWS:
            raise ValueError(
                "Report exceeds 5000 records. Apply additional filters."
            )

        is_overdue = (
            task.due_date is not None
            and task.due_date < today
            and task.status not in ["completed", "cancelled"]
        )

        report.append({
            "id": task.id,
            "title": task.title,
            "description": task.description,
            "kart_number": (
                task.kart.kart_number
                if task.kart else None
            ),
            "kart_type": (
                task.kart.get_kart_type_display()
                if task.kart else None
            ),
            "category": task.get_category_display(),
            "priority": task.get_priority_display(),
            "status": task.get_status_display(),
            "assigned_to": task.assigned_to.email,
            "assigned_by": task.assigned_by.email,
            "reviewed_by": (
                task.reviewed_by.email
                if task.reviewed_by else None
            ),
            "progress_notes": task.progress_notes,
            "blocked_reason": task.blocked_reason,
            "cancellation_reason": task.cancellation_reason,
            "due_date": (
                task.due_date.isoformat()
                if task.due_date else None
            ),
            "is_overdue": is_overdue,
            "created_at": task.created_at.isoformat(),
            "completed_at": (
                task.completed_at.isoformat()
                if task.completed_at else None
            )
        })

    return report

def sanitize_csv_value(value):

    if value is None:
        return ""

    if isinstance(value, str):

        if (
            value.lstrip().startswith(("=", "+", "-", "@"))
            or value.startswith(("\t", "\r", "\n"))
        ):
            return "'" + value

    return value


def generate_csv_report(report, columns, filename):

    response = HttpResponse(
        content_type="text/csv; charset=utf-8"
    )

    response["Content-Disposition"] = (
        f'attachment; filename="{filename}"'
    )

    response["Cache-Control"] = "private, no-store"

    response.write("\ufeff")

    writer = csv.DictWriter(
        response,
        fieldnames=columns
    )

    writer.writeheader()

    for record in report:

        safe_record = {
            column: sanitize_csv_value(record.get(column))
            for column in columns
        }

        writer.writerow(safe_record)

    return response