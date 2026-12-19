from django.urls import path
from .views import AllMaintenanceEvents,AMaintenanceEvent,MaintenanceEventCancel,MaintenanceEventRetry

urlpatterns = [
    path("",AllMaintenanceEvents.as_view(),name="all_maintenance_events"),
    path("<int:event_id>/",AMaintenanceEvent.as_view(),name="a_maintenance_event"),
    path("<int:event_id>/cancel/",MaintenanceEventCancel.as_view(),name="maintenance_event_cancel"),
    path("<int:event_id>/retry/",MaintenanceEventRetry.as_view(),name="maintenance_event_retry"),
]