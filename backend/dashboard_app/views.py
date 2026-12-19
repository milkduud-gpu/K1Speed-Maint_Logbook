from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status as s
from .services import get_dashboard_data
from user_app.permissions import IsApprovedEmployee



class DashboardView(APIView):

    permission_classes = [IsApprovedEmployee]

    def get(self, request):

        dashboard = get_dashboard_data(request.user)

        response = Response(
            dashboard,
            status=s.HTTP_200_OK
        )

        response["Cache-Control"] = "private, no-store"

        return response