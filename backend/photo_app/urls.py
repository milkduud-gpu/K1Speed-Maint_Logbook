from django.urls import path
from .views import (AllMaintenancePhotos,AMaintenancePhoto,MaintenancePhotoAccess)


urlpatterns = [
    path("<int:maintenance_log_id>/photos/",AllMaintenancePhotos.as_view(),name="all_maintenance_photos"),
    path("<int:maintenance_log_id>/photos/<int:photo_id>/",AMaintenancePhoto.as_view(),name="a_maintenance_photo"),
    path("<int:maintenance_log_id>/photos/<int:photo_id>/access/",MaintenancePhotoAccess.as_view(),name="maintenance_photo_access"),
]
