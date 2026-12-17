from django.urls import path
from .views import (AllMaintenanceLogs,AMaintenanceLog,MaintenanceProgress,MaintenanceReview,)

urlpatterns = [
    path("",AllMaintenanceLogs.as_view(),name="all_maintenance_logs"),
    
    path("<int:log_id>/",AMaintenanceLog.as_view(),name="a_maintenance_log"),

    path("<int:log_id>/progress/",MaintenanceProgress.as_view(),name="maintenance_progress"),

    path("<int:log_id>/review/",MaintenanceReview.as_view(),name="maintenance_review"),
]