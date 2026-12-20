from django.db.models import Count, Q
from kart_app.models import Kart, KartStatusHistory
from maintenance_app.models import MaintenanceLog
from django.utils import timezone
from task_app.models import Task
from calendar_app.models import MaintenanceEvent
from django.core.cache import cache

DASHBOARD_CACHE_TIMEOUT = 60

def get_fleet_statistics():

    karts = Kart.objects.filter(is_archived=False)

    statistics = karts.aggregate(
        total=Count("id"),

        operational=Count(
            "id",
            filter=Q(status="operational")
        ),

        needs_maintenance=Count(
            "id",
            filter=Q(status="needs_maintenance")
        ),

        under_repair=Count(
            "id",
            filter=Q(status="under_repair")
        ),

        out_of_service=Count(
            "id",
            filter=Q(status="out_of_service")
        ),

        pending_inspection=Count(
            "id",
            filter=Q(status="pending_inspection")
        ),

        adult=Count(
            "id",
            filter=Q(kart_type="adult")
        ),

        junior=Count(
            "id",
            filter=Q(kart_type="junior")
        ),

        super_leggero=Count(
            "id",
            filter=Q(kart_type="super_leggero")
        )
    )

    return statistics


def get_maintenance_statistics():

    logs = MaintenanceLog.objects.all()

    statistics = logs.aggregate(
        total=Count("id"),

        open=Count(
            "id",
            filter=Q(status="open")
        ),

        in_progress=Count(
            "id",
            filter=Q(status="in_progress")
        ),

        pending_inspection=Count(
            "id",
            filter=Q(status="pending_inspection")
        ),

        approved=Count(
            "id",
            filter=Q(status="approved")
        ),

        cancelled=Count(
            "id",
            filter=Q(status="cancelled")
        ),

        urgent=Count(
            "id",
            filter=Q(
                priority="urgent",
                status__in=[
                    "open",
                    "in_progress",
                    "pending_inspection"
                ]
            )
        )
    )

    return statistics


def get_task_statistics(user):

    tasks = Task.objects.all()

    if user.role == "mechanic":
        tasks = tasks.filter(assigned_to=user)

    today = timezone.localdate()

    statistics = tasks.aggregate(
        total=Count("id"),

        todo=Count(
            "id",
            filter=Q(status="todo")
        ),

        in_progress=Count(
            "id",
            filter=Q(status="in_progress")
        ),

        blocked=Count(
            "id",
            filter=Q(status="blocked")
        ),

        pending_review=Count(
            "id",
            filter=Q(status="pending_review")
        ),

        completed=Count(
            "id",
            filter=Q(status="completed")
        ),

        cancelled=Count(
            "id",
            filter=Q(status="cancelled")
        ),

        overdue=Count(
            "id",
            filter=Q(
                due_date__lt=today,
                status__in=[
                    "todo",
                    "in_progress",
                    "blocked",
                    "pending_review"
                ]
            )
        )
    )

    return statistics

def get_upcoming_events():

    events = MaintenanceEvent.objects.filter(
        status="scheduled",
        start_time__gte=timezone.now()
    ).select_related(
        "kart",
        "assigned_to"
    ).order_by(
        "start_time",
        "id"
    )[:5]

    upcoming_events = []

    for event in events:

        upcoming_events.append({
            "id": event.id,
            "title": event.title,
            "category": event.category,
            "start_time": event.start_time.isoformat(),
            "end_time": event.end_time.isoformat(),
            "kart": str(event.kart) if event.kart else None,
            "assigned_to": (
                event.assigned_to.email
                if event.assigned_to else None
            ),
            "assigned_to_name": (
                event.assigned_to.get_full_name()
                if event.assigned_to else None
            ),
            "sync_status": event.sync_status
        })

    return upcoming_events


def get_recent_activity():

    recent_logs = MaintenanceLog.objects.select_related(
        "kart",
        "updated_by"
    ).order_by(
        "-updated_at",
        "-id"
    )[:5]

    recent_status_changes = KartStatusHistory.objects.select_related(
        "kart",
        "changed_by"
    ).order_by(
        "-changed_at",
        "-id"
    )[:5]

    activity = []

    for log in recent_logs:

        activity.append({
            "id": log.id,
            "type": "maintenance_log",
            "title": log.title,
            "kart": str(log.kart),
            "status": log.status,
            "employee": log.updated_by.email,
            "employee_name": log.updated_by.get_full_name(),
            "timestamp": log.updated_at
        })

    for change in recent_status_changes:

        activity.append({
            "id": change.id,
            "type": "kart_status",
            "title": "Kart status updated",
            "kart": str(change.kart),
            "previous_status": change.previous_status,
            "status": change.new_status,
            "employee": change.changed_by.email,
            "employee_name": change.changed_by.get_full_name(),
            "timestamp": change.changed_at
        })

    activity.sort(
        key=lambda item: item["timestamp"],
        reverse=True
    )

    activity = activity[:5]

    for item in activity:
        item["timestamp"] = item["timestamp"].isoformat()

    return activity

def get_shared_dashboard():

    cache_key = "dashboard:shared"

    dashboard = cache.get(cache_key)

    if dashboard is not None:
        return dashboard

    dashboard = {
        "fleet": get_fleet_statistics(),
        "maintenance": get_maintenance_statistics(),
        "upcoming_events": get_upcoming_events(),
        "recent_activity": get_recent_activity()
    }

    cache.set(
        cache_key,
        dashboard,
        timeout=DASHBOARD_CACHE_TIMEOUT
    )

    return dashboard

def get_cached_task_statistics(user):

    if user.role == "mechanic":
        cache_key = f"dashboard:tasks:mechanic:{user.id}"

    elif user.role in ["head_mechanic", "manager"]:
        cache_key = "dashboard:tasks:team"

    else:
        raise PermissionError("Invalid employee role.")

    statistics = cache.get(cache_key)

    if statistics is not None:
        return statistics

    statistics = get_task_statistics(user)

    cache.set(
        cache_key,
        statistics,
        timeout=DASHBOARD_CACHE_TIMEOUT
    )

    return statistics

def get_dashboard_data(user):

    return {
        **get_shared_dashboard(),
        "tasks": get_cached_task_statistics(user)
    }