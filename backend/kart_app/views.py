from .models import Kart, KartStatusHistory
from .serializers import (KartSerializer,KartStatusUpdateSerializer,KartStatusHistorySerializer)
from rest_framework import status as s
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.exceptions import ValidationError
from django.db import IntegrityError, transaction
from django.shortcuts import get_object_or_404
from user_app.permissions import (IsApprovedEmployee,IsHeadMechanic,IsMechanicOrHeadMechanic)


class AllKarts(APIView):

    def get_permissions(self):
        if self.request.method == "POST":
            return [IsHeadMechanic()]

        return [IsApprovedEmployee()]

    def get(self, request):

        karts = Kart.objects.filter(
            is_archived=False
        ).select_related("created_by")

        serializer = KartSerializer(karts, many=True)

        return Response(
            serializer.data,
            status=s.HTTP_200_OK
        )

    def post(self, request):

        serializer = KartSerializer(data=request.data)

        serializer.is_valid(raise_exception=True)

        try:
            with transaction.atomic():
                serializer.save(created_by=request.user)

        except IntegrityError as error:
            cause = error.__cause__

            constraint_name = getattr(
                getattr(cause, "diag", None),
                "constraint_name",
                None
            )

            if constraint_name == "unique_kart_type_number":
                raise ValidationError({
                    "detail": "A kart with this type and number already exists."
                }) from error

            raise

        return Response(
            serializer.data,
            status=s.HTTP_201_CREATED
        )

class AnKart(APIView):

    def get_permissions(self):
        if self.request.method == "PATCH":
            return [IsHeadMechanic()]

        return [IsApprovedEmployee()]

    def get(self, request, kart_id):

        kart = get_object_or_404(
            Kart.objects.select_related("created_by"),
            id=kart_id
        )

        return Response(
            KartSerializer(kart).data,
            status=s.HTTP_200_OK
        )

    def patch(self, request, kart_id):

        try:
            with transaction.atomic():

                kart = get_object_or_404(
                    Kart.objects.select_for_update(),
                    id=kart_id,
                    is_archived=False
                )

                serializer = KartSerializer(
                    kart,
                    data=request.data,
                    partial=True
                )

                serializer.is_valid(raise_exception=True)

                serializer.save()

        except IntegrityError as error:
            cause = error.__cause__

            constraint_name = getattr(
                getattr(cause, "diag", None),
                "constraint_name",
                None
            )

            if constraint_name == "unique_kart_type_number":
                raise ValidationError({
                    "detail": "A kart with this type and number already exists."
                }) from error

            raise

        return Response(
            serializer.data,
            status=s.HTTP_200_OK
        )

class KartStatusUpdate(APIView):

    permission_classes = [IsMechanicOrHeadMechanic]

    @transaction.atomic
    def patch(self, request, kart_id):

        kart = get_object_or_404(
            Kart.objects.select_for_update(),
            id=kart_id,
            is_archived=False
        )

        serializer = KartStatusUpdateSerializer(
            data=request.data
        )

        serializer.is_valid(raise_exception=True)

        new_status = serializer.validated_data["status"]
        reason = serializer.validated_data["reason"]

        if kart.status == new_status:
            return Response(
                {"detail": "The kart already has this status."},
                status=s.HTTP_400_BAD_REQUEST
            )

        if new_status == "operational":

            if request.user.role != "head_mechanic":
                return Response(
                    {"detail": "Only a Head Mechanic can return a kart to service."},
                    status=s.HTTP_403_FORBIDDEN
                )

            if kart.status != "pending_inspection":
                return Response(
                    {"detail": "The kart must be pending inspection before returning to service."},
                    status=s.HTTP_400_BAD_REQUEST
                )

        previous_status = kart.status

        kart.status = new_status

        kart.save(
            update_fields=["status", "updated_at"]
        )

        KartStatusHistory.objects.create(
            kart=kart,
            previous_status=previous_status,
            new_status=new_status,
            changed_by=request.user,
            reason=reason
        )

        return Response(
            KartSerializer(kart).data,
            status=s.HTTP_200_OK
        )

class KartArchive(APIView):

    permission_classes = [IsHeadMechanic]

    @transaction.atomic
    def patch(self, request, kart_id):

        kart = get_object_or_404(
            Kart.objects.select_for_update(),
            id=kart_id
        )

        if kart.is_archived:
            return Response(
                {"detail": "This kart is already archived."},
                status=s.HTTP_400_BAD_REQUEST
            )

        if kart.status != "out_of_service":
            return Response(
                {"detail": "The kart must be out of service before archiving."},
                status=s.HTTP_400_BAD_REQUEST
            )

        kart.is_archived = True

        kart.save(
            update_fields=["is_archived", "updated_at"]
        )

        return Response(
            KartSerializer(kart).data,
            status=s.HTTP_200_OK
        )
class KartHistory(APIView):

    permission_classes = [IsApprovedEmployee]

    def get(self, request, kart_id):

        kart = get_object_or_404(
            Kart,
            id=kart_id
        )

        history = KartStatusHistory.objects.filter(
            kart=kart
        ).select_related("changed_by").order_by(
            "-changed_at", "-id"
        )

        return Response(
            KartStatusHistorySerializer(
                history,
                many=True
            ).data,
            status=s.HTTP_200_OK
        )