from django.urls import path
from .views import (FleetReportView,FleetReportExportView,MaintenanceReportView,MaintenanceReportExportView,TaskReportView,TaskReportExportView)

urlpatterns = [
    path("fleet/",FleetReportView.as_view(),name="fleet_report"),
    path("fleet/export/",FleetReportExportView.as_view(),name="fleet_report_export"),
    path("maintenance/",MaintenanceReportView.as_view(),name="maintenance_report"),
    path("maintenance/export/",MaintenanceReportExportView.as_view(),name="maintenance_report_export"),
    path("tasks/",TaskReportView.as_view(),name="task_report"),
    path("tasks/export/",TaskReportExportView.as_view(),name="task_report_export"),
]
