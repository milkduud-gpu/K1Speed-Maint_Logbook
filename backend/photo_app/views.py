import logging
from django.db import transaction
from django.shortcuts import get_object_or_404
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status as s
from rest_framework.exceptions import (PermissionDenied,ValidationError)
from rest_framework.parsers import (MultiPartParser,FormParser)
from maintenance_app.models import MaintenanceLog
from user_app.permissions import (IsApprovedEmployee,IsMechanicOrHeadMechanic,IsHeadMechanic)
from .models import MaintenancePhoto
from .serializers import (MaintenancePhotoSerializer,PhotoUploadSerializer,PhotoUpdateSerializer)
from .services import (upload_photo,delete_photo,get_photo_access_url,CloudinaryError,MAX_PHOTOS_PER_LOG)


logger = logging.getLogger(__name__)

def check_log_ownership(user, maintenance_log):

    if (
        user.role == "mechanic"
        and maintenance_log.created_by_id != user.id
    ):
        raise PermissionDenied(
            "You can only modify photos on your own maintenance logs."
        )


def check_photo_ownership(user, photo):

    if (
        user.role == "mechanic"
        and photo.uploaded_by_id != user.id
    ):
        raise PermissionDenied(
            "You can only modify your own photos."
        )

def check_log_status(maintenance_log):

    if maintenance_log.kart.is_archived:
        raise ValidationError(
            "Photos cannot be modified for archived karts."
        )

    if maintenance_log.status not in [
        "open",
        "in_progress"
    ]:
        raise ValidationError(
            "Photos can only be modified on open or in-progress maintenance logs."
        )

class AllMaintenancePhotos(APIView):

    parser_classes = [MultiPartParser, FormParser]

    def get_permissions(self):

        if self.request.method == "POST":
            return [IsMechanicOrHeadMechanic()]

        return [IsApprovedEmployee()]

    def get(self, request, maintenance_log_id):

        maintenance_log = get_object_or_404(
            MaintenanceLog,
            id=maintenance_log_id
        )

        photos = maintenance_log.photos.select_related(
            "uploaded_by"
        ).all()

        return Response(
            MaintenancePhotoSerializer(
                photos,
                many=True
            ).data,
            status=s.HTTP_200_OK
        )

    def post(self, request, maintenance_log_id):

        serializer = PhotoUploadSerializer(
            data=request.data
        )

        serializer.is_valid(raise_exception=True)

        uploaded_photo = None

        try:
            with transaction.atomic():

                maintenance_log = get_object_or_404(
                    MaintenanceLog.objects.select_for_update(),
                    id=maintenance_log_id
                )

                check_log_ownership(
                    request.user,
                    maintenance_log
                )

                check_log_status(maintenance_log)

                if maintenance_log.photos.count() >= MAX_PHOTOS_PER_LOG:
                    raise ValidationError(
                        "A maintenance log can only have four photos."
                    )

                uploaded_photo = upload_photo(
                    serializer.validated_data["image"],
                    maintenance_log.id
                )

                photo = MaintenancePhoto.objects.create(
                    maintenance_log=maintenance_log,
                    uploaded_by=request.user,
                    public_id=uploaded_photo["public_id"],
                    image_url=uploaded_photo["image_url"],
                    file_size=uploaded_photo["file_size"],
                    photo_type=serializer.validated_data["photo_type"],
                    description=serializer.validated_data.get(
                        "description", ""
                    )
                )

        except CloudinaryError:
            return Response(
                {"detail": "Unable to upload photo. Please try again."},
                status=s.HTTP_503_SERVICE_UNAVAILABLE
            )

        except Exception:

            if uploaded_photo is not None:
                try:
                    delete_photo(uploaded_photo["public_id"])

                except CloudinaryError:
                    logger.error(
                        "Failed to clean up Cloudinary photo: %s",
                        uploaded_photo["public_id"]
                    )

            raise

        return Response(
            MaintenancePhotoSerializer(photo).data,
            status=s.HTTP_201_CREATED
        )

class AMaintenancePhoto(APIView):

    def get_permissions(self):

        if self.request.method == "DELETE":
            return [IsHeadMechanic()]

        if self.request.method == "PATCH":
            return [IsMechanicOrHeadMechanic()]

        return [IsApprovedEmployee()]

    def get(self, request, maintenance_log_id, photo_id):

        photo = get_object_or_404(
            MaintenancePhoto.objects.select_related("uploaded_by"),
            id=photo_id,
            maintenance_log_id=maintenance_log_id
        )

        return Response(
            MaintenancePhotoSerializer(photo).data,
            status=s.HTTP_200_OK
        )

    def patch(self, request, maintenance_log_id, photo_id):

        serializer = PhotoUpdateSerializer(
            data=request.data
        )

        serializer.is_valid(raise_exception=True)

        with transaction.atomic():

            maintenance_log = get_object_or_404(
                MaintenanceLog.objects.select_for_update(),
                id=maintenance_log_id
            )

            photo = get_object_or_404(
                MaintenancePhoto,
                id=photo_id,
                maintenance_log=maintenance_log
            )

            check_log_ownership(
                request.user,
                maintenance_log
            )

            check_photo_ownership(
                request.user,
                photo
            )

            check_log_status(maintenance_log)

            photo.description = serializer.validated_data[
                "description"
            ]

            photo.save(update_fields=["description"])

        return Response(
            MaintenancePhotoSerializer(photo).data,
            status=s.HTTP_200_OK
        )

    def delete(self, request, maintenance_log_id, photo_id):

        try:
            with transaction.atomic():

                maintenance_log = get_object_or_404(
                    MaintenanceLog.objects.select_for_update(),
                    id=maintenance_log_id
                )

                photo = get_object_or_404(
                    MaintenancePhoto,
                    id=photo_id,
                    maintenance_log=maintenance_log
                )

                check_log_status(maintenance_log)

                delete_photo(photo.public_id)

                photo.delete()

        except CloudinaryError:
            return Response(
                {"detail": "Unable to delete photo. Please try again."},
                status=s.HTTP_503_SERVICE_UNAVAILABLE
            )

        return Response(
            status=s.HTTP_204_NO_CONTENT
        )
class MaintenancePhotoAccess(APIView):

    permission_classes = [IsApprovedEmployee]

    def get(self, request, maintenance_log_id, photo_id):

        photo = get_object_or_404(
            MaintenancePhoto,
            id=photo_id,
            maintenance_log_id=maintenance_log_id
        )

        try:
            access_url = get_photo_access_url(
                photo.public_id
            )

        except CloudinaryError:
            return Response(
                {
                    "detail": "Unable to access photo. Please try again."
                },
                status=s.HTTP_503_SERVICE_UNAVAILABLE
            )

        response = Response(
            {
                "photo_id": photo.id,
                "access_url": access_url,
                "expires_in": 300
            },
            status=s.HTTP_200_OK
        )

        response["Cache-Control"] = "private, no-store"

        return response