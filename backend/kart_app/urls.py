from django.urls import path
from .views import (AllKarts,AnKart,KartStatusUpdate,KartArchive,KartHistory,)

urlpatterns = [
    path("", AllKarts.as_view(), name="all_karts"),

    path("<int:kart_id>/", AnKart.as_view(), name="an_kart"),

    path("<int:kart_id>/status/", KartStatusUpdate.as_view(), name="kart_status"),

    path("<int:kart_id>/archive/", KartArchive.as_view(), name="kart_archive"),

    path("<int:kart_id>/history/", KartHistory.as_view(), name="kart_history"),
]