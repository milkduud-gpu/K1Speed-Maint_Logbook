from django.contrib.auth import get_user_model
from django.urls import reverse
from django.core.cache import cache, caches
from django.core.cache.backends.locmem import LocMemCache
from rest_framework.test import APITestCase
from rest_framework import status as s

from .models import Kart, KartStatusHistory


User = get_user_model()


class BaseKartTestCase(APITestCase):

    def setUp(self):
        super().setUp()

        self.assertIsInstance(
            caches["default"],
            LocMemCache
        )

        cache.clear()
        self.addCleanup(cache.clear)

        self.mechanic = User.objects.create_user(
            email="mechanic@example.com",
            password="TestPassword2026!",
            role="mechanic",
            account_status="approved",
            is_active=True
        )

        self.head_mechanic = User.objects.create_user(
            email="head@example.com",
            password="TestPassword2026!",
            role="head_mechanic",
            account_status="approved",
            is_active=True
        )

        self.manager = User.objects.create_user(
            email="manager@example.com",
            password="TestPassword2026!",
            role="manager",
            account_status="approved",
            is_active=True
        )

        self.pending_employee = User.objects.create_user(
            email="pending@example.com",
            password="TestPassword2026!",
            account_status="pending",
            is_active=False
        )

        self.adult_kart = Kart.objects.create(
            kart_number=41,
            kart_type="adult",
            status="operational",
            created_by=self.head_mechanic
        )

        self.junior_kart = Kart.objects.create(
            kart_number=41,
            kart_type="junior",
            status="operational",
            created_by=self.head_mechanic
        )

        self.archived_kart = Kart.objects.create(
            kart_number=12,
            kart_type="adult",
            status="out_of_service",
            is_archived=True,
            created_by=self.head_mechanic
        )

        self.all_karts_url = reverse("all_karts")

    def authenticate(self, user):
        self.client.force_authenticate(user=user)
class KartSetupTests(BaseKartTestCase):

    def test_setup_creates_employees(self):
        self.assertEqual(User.objects.count(), 4)

    def test_setup_creates_karts(self):
        self.assertEqual(Kart.objects.count(), 3)

    def test_overlapping_kart_numbers(self):
        self.assertEqual(
            self.adult_kart.kart_number,
            self.junior_kart.kart_number
        )

        self.assertNotEqual(
            self.adult_kart.kart_type,
            self.junior_kart.kart_type
        )

    def test_archived_kart_exists(self):
        self.assertTrue(self.archived_kart.is_archived)

    def test_no_initial_status_history(self):
        self.assertEqual(
            KartStatusHistory.objects.count(),
            0
        )