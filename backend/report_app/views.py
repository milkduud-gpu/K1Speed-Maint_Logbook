from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status as s
from user_app.permissions import IsHeadMechanicOrManager
from .serializers import FleetReportFilterSerializer,MaintenanceReportFilterSerializer,TaskReportFilterSerializer
from .services import get_fleet_report,get_maintenance_report,get_task_report,generate_csv_report,FLEET_REPORT_COLUMNS,MAINTENANCE_REPORT_COLUMNS,TASK_REPORT_COLUMNS

class BaseReportView(APIView):

    permission_classes = [IsHeadMechanicOrManager]

    filter_serializer = None
    report_service = None
    report_columns = None
    filename = None
    export_csv = False

    def get(self, request):

        serializer = self.filter_serializer(
            data=request.query_params
        )

        serializer.is_valid(raise_exception=True)

        try:
            report = self.report_service(
                serializer.validated_data
            )

        except ValueError as error:
            return Response(
                {"detail": str(error)},
                status=s.HTTP_400_BAD_REQUEST
            )

        if self.export_csv:
            return generate_csv_report(
                report,
                self.report_columns,
                self.filename
            )

        response = Response(
            {
                "count": len(report),
                "results": report
            },
            status=s.HTTP_200_OK
        )

        response["Cache-Control"] = "private, no-store"

        return response

class FleetReportView(BaseReportView):

    filter_serializer = FleetReportFilterSerializer
    report_service = staticmethod(get_fleet_report)
    report_columns = FLEET_REPORT_COLUMNS
    filename = "fleet_report.csv"


class FleetReportExportView(FleetReportView):

    export_csv = True

class MaintenanceReportView(BaseReportView):

    filter_serializer = MaintenanceReportFilterSerializer
    report_service = staticmethod(get_maintenance_report)
    report_columns = MAINTENANCE_REPORT_COLUMNS
    filename = "maintenance_report.csv"


class MaintenanceReportExportView(MaintenanceReportView):

    export_csv = True

class TaskReportView(BaseReportView):

    filter_serializer = TaskReportFilterSerializer
    report_service = staticmethod(get_task_report)
    report_columns = TASK_REPORT_COLUMNS
    filename = "task_report.csv"


class TaskReportExportView(TaskReportView):

    export_csv = True