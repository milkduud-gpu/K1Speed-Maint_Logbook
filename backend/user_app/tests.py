from django.db import IntegrityError, transaction
from django.urls import reverse
from django.conf import settings
from django.core.cache import cache
from django.contrib.auth.models import AnonymousUser
from types import SimpleNamespace
from rest_framework.exceptions import ValidationError
from rest_framework.test import APITestCase
from rest_framework import status
from user_app.models import User
from unittest.mock import Mock
from user_app.views import save_user_with_email_validation
from .permissions import (IsManager,IsApprovedEmployee,IsHeadMechanic,IsMechanicOrHeadMechanic,IsHeadMechanicOrManager,)


# ==========================================
# REGISTRATION TESTS (11 TESTS)
# ==========================================
class BaseAPITestCase(APITestCase):

    def setUp(self):
        super().setUp()

        if settings.CACHES["default"]["BACKEND"] != (
            "django.core.cache.backends.locmem.LocMemCache"
        ):
            self.fail("Tests must use the isolated test cache.")

        cache.clear()
        self.addCleanup(cache.clear)


class RegistrationTests(BaseAPITestCase):

    def setUp(self):
        super().setUp()
        self.url = reverse("register")

        self.data = {
            "first_name": "Test",
            "last_name": "Mechanic",
            "email": "test@example.com",
            "password": "TestPassword2026!"
        }

    def test_register_success(self):
        response = self.client.post(
            self.url, self.data, format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        self.assertTrue(
            User.objects.filter(
                email=self.data["email"]
            ).exists()
        )

    def test_default_pending_status(self):
        self.client.post(
            self.url, self.data, format="json"
        )

        user = User.objects.get(email=self.data["email"])

        self.assertEqual(user.account_status, "pending")

    def test_default_inactive_account(self):
        self.client.post(
            self.url, self.data, format="json"
        )

        user = User.objects.get(email=self.data["email"])

        self.assertFalse(user.is_active)

    def test_password_is_hashed(self):
        self.client.post(
            self.url, self.data, format="json"
        )

        user = User.objects.get(email=self.data["email"])

        self.assertNotEqual(
            user.password, self.data["password"]
        )

        self.assertTrue(
            user.check_password(self.data["password"])
        )

    def test_password_not_in_response(self):
        response = self.client.post(
            self.url, self.data, format="json"
        )

        self.assertNotIn("password", response.data)

    def test_registration_duplicate_email(self):
        self.client.post(
            self.url, self.data, format="json"
        )

        response = self.client.post(
            self.url, self.data, format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn("email", response.data)

        self.assertEqual(
            User.objects.filter(
                email=self.data["email"]
            ).count(),
            1
        )
    def test_missing_email(self):
        self.data.pop("email")

        response = self.client.post(
            self.url, self.data, format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_missing_password(self):
        self.data.pop("password")

        response = self.client.post(
            self.url, self.data, format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )
    def test_registration_invalid_email(self):
        self.data["email"] = "invalid-email"

        response = self.client.post(
            self.url, self.data, format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn("email", response.data)

        self.assertFalse(
            User.objects.filter(
                email=self.data["email"]
            ).exists()
        )
    def test_weak_password(self):
        self.data["password"] = "123"

        response = self.client.post(
            self.url, self.data, format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_prevent_self_assigned_role(self):
        self.data["role"] = "manager"
        self.data["account_status"] = "approved"
        self.data["is_active"] = True
        self.data["is_staff"] = True
        self.data["is_superuser"] = True

        response = self.client.post(
            self.url, self.data, format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        user = User.objects.get(email=self.data["email"])

        self.assertIsNone(user.role)
        self.assertEqual(user.account_status, "pending")
        self.assertFalse(user.is_active)
        self.assertFalse(user.is_staff)
        self.assertFalse(user.is_superuser)


# ==========================================
# AUTHENTICATION TESTS (13 TESTS)
# ==========================================

class AuthenticationTests(BaseAPITestCase):

    def setUp(self):
        super().setUp()
        self.login_url = reverse("token_obtain_pair")
        self.refresh_url = reverse("token_refresh")
        self.logout_url = reverse("logout")

        self.password = "TestPassword2026!"

        self.user = User.objects.create_user(
            email="mechanic@example.com",
            password=self.password,
            first_name="Test",
            last_name="Mechanic",
            role="mechanic",
            account_status="approved",
            is_active=True
        )

        self.login_data = {
            "email": self.user.email,
            "password": self.password
        }

    def get_tokens(self):
        response = self.client.post(
            self.login_url,
            self.login_data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        return response.data

    def test_login_success(self):
        tokens = self.get_tokens()

        self.assertIn("access", tokens)
        self.assertIn("refresh", tokens)
    def test_login_uppercase_email(self):
        response = self.client.post(
            self.login_url,
            {
                "email": self.user.email.upper(),
                "password": self.password
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)

    def test_login_mixed_case_email(self):
        response = self.client.post(
            self.login_url,
            {
                "email": "Mechanic@Example.COM",
                "password": self.password
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)

    def test_login_email_with_spaces(self):
        response = self.client.post(
            self.login_url,
            {
                "email": "  mechanic@example.com  ",
                "password": self.password
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)

    def test_login_uppercase_email_wrong_password(self):
        response = self.client.post(
            self.login_url,
            {
                "email": self.user.email.upper(),
                "password": "WrongPassword123!"
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

        self.assertNotIn("access", response.data)
        self.assertNotIn("refresh", response.data)

    def test_incorrect_password(self):
        self.login_data["password"] = "WrongPassword!"

        response = self.client.post(
            self.login_url,
            self.login_data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_nonexistent_employee(self):
        self.login_data["email"] = "unknown@example.com"

        response = self.client.post(
            self.login_url,
            self.login_data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_pending_employee_login(self):
        self.user.account_status = "pending"
        self.user.is_active = False
        self.user.role = None
        self.user.save()

        response = self.client.post(
            self.login_url,
            self.login_data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_rejected_employee_login(self):
        self.user.account_status = "rejected"
        self.user.is_active = False
        self.user.role = None
        self.user.save()

        response = self.client.post(
            self.login_url,
            self.login_data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_deactivated_employee_login(self):
        self.user.account_status = "deactivated"
        self.user.is_active = False
        self.user.save()

        response = self.client.post(
            self.login_url,
            self.login_data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_refresh_token(self):
        tokens = self.get_tokens()

        response = self.client.post(
            self.refresh_url,
            {"refresh": tokens["refresh"]},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertIn("access", response.data)

    def test_invalid_refresh_token(self):
        response = self.client.post(
            self.refresh_url,
            {"refresh": "invalid-token"},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_logout_success(self):
        tokens = self.get_tokens()

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {tokens['access']}"
        )

        response = self.client.post(
            self.logout_url,
            {"refresh": tokens["refresh"]},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_205_RESET_CONTENT
        )

    def test_blacklisted_refresh_token(self):
        tokens = self.get_tokens()

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {tokens['access']}"
        )

        logout_response = self.client.post(
            self.logout_url,
            {"refresh": tokens["refresh"]},
            format="json"
        )

        self.assertEqual(
            logout_response.status_code,
            status.HTTP_205_RESET_CONTENT
        )

        self.client.credentials()

        response = self.client.post(
            self.refresh_url,
            {"refresh": tokens["refresh"]},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_unauthenticated_logout(self):
        tokens = self.get_tokens()

        response = self.client.post(
            self.logout_url,
            {"refresh": tokens["refresh"]},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_logout_missing_refresh_token(self):
        tokens = self.get_tokens()

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {tokens['access']}"
        )

        response = self.client.post(
            self.logout_url,
            {},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_logout_another_employee_token(self):
        tokens = self.get_tokens()

        other_user = User.objects.create_user(
            email="other@example.com",
            password=self.password,
            role="mechanic",
            account_status="approved",
            is_active=True
        )

        other_response = self.client.post(
            self.login_url,
            {
                "email": other_user.email,
                "password": self.password
            },
            format="json"
        )

        self.assertEqual(
            other_response.status_code,
            status.HTTP_200_OK
        )

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {tokens['access']}"
        )

        response = self.client.post(
            self.logout_url,
            {"refresh": other_response.data["refresh"]},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )


# ==========================================
# EMPLOYEE MANAGEMENT TESTS (18 TESTS)
# ==========================================

class EmployeeManagementTests(BaseAPITestCase):

    def setUp(self):
        super().setUp()
        self.password = "TestPassword2026!"

        self.manager = User.objects.create_user(
            email="manager@example.com",
            password=self.password,
            role="manager",
            account_status="approved",
            is_active=True
        )

        self.mechanic = User.objects.create_user(
            email="mechanic@example.com",
            password=self.password,
            role="mechanic",
            account_status="approved",
            is_active=True
        )

        self.head_mechanic = User.objects.create_user(
            email="head@example.com",
            password=self.password,
            role="head_mechanic",
            account_status="approved",
            is_active=True
        )

        self.pending = User.objects.create_user(
            email="pending@example.com",
            password=self.password
        )

        self.employees_url = reverse("employees")

        self.approval_url = reverse(
            "employee_approval",
            args=[self.pending.id]
        )

        self.role_url = reverse(
            "employee_role",
            args=[self.mechanic.id]
        )

        self.deactivate_url = reverse(
            "employee_deactivate",
            args=[self.mechanic.id]
        )

    def test_manager_views_employees(self):
        self.client.force_authenticate(user=self.manager)

        response = self.client.get(self.employees_url)

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 4)

    def test_filter_pending_employees(self):
        self.client.force_authenticate(user=self.manager)

        response = self.client.get(
            self.employees_url,
            {"status": "pending"}
        )

        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.data), 1)
        self.assertEqual(
            response.data[0]["id"],
            self.pending.id
        )

    def test_mechanic_cannot_view_employees(self):
        self.client.force_authenticate(user=self.mechanic)

        response = self.client.get(self.employees_url)

        self.assertEqual(response.status_code, 403)

    def test_head_mechanic_cannot_view_employees(self):
        self.client.force_authenticate(
            user=self.head_mechanic
        )

        response = self.client.get(self.employees_url)

        self.assertEqual(response.status_code, 403)

    def test_unauthenticated_employee_list(self):
        response = self.client.get(self.employees_url)

        self.assertEqual(response.status_code, 401)

    def test_manager_approves_employee(self):
        self.client.force_authenticate(user=self.manager)

        response = self.client.patch(
            self.approval_url,
            {
                "action": "approve",
                "role": "mechanic"
            },
            format="json"
        )

        self.assertEqual(response.status_code, 200)

        self.pending.refresh_from_db()

        self.assertEqual(
            self.pending.account_status, "approved"
        )
        self.assertEqual(self.pending.role, "mechanic")
        self.assertTrue(self.pending.is_active)
        self.assertEqual(
            self.pending.approved_by, self.manager
        )
        self.assertIsNotNone(self.pending.approved_at)

    def test_approval_without_role(self):
        self.client.force_authenticate(user=self.manager)

        response = self.client.patch(
            self.approval_url,
            {"action": "approve"},
            format="json"
        )

        self.assertEqual(response.status_code, 400)

    def test_manager_rejects_employee(self):
        self.client.force_authenticate(user=self.manager)

        response = self.client.patch(
            self.approval_url,
            {"action": "reject"},
            format="json"
        )

        self.assertEqual(response.status_code, 200)

        self.pending.refresh_from_db()

        self.assertEqual(
            self.pending.account_status, "rejected"
        )
        self.assertFalse(self.pending.is_active)
        self.assertIsNone(self.pending.role)

    def test_duplicate_approval(self):
        self.client.force_authenticate(user=self.manager)

        url = reverse(
            "employee_approval",
            args=[self.mechanic.id]
        )

        response = self.client.patch(
            url,
            {
                "action": "approve",
                "role": "mechanic"
            },
            format="json"
        )

        self.assertEqual(response.status_code, 400)

    def test_manager_changes_employee_role(self):
        self.client.force_authenticate(user=self.manager)

        response = self.client.patch(
            self.role_url,
            {"role": "head_mechanic"},
            format="json"
        )

        self.assertEqual(response.status_code, 200)

        self.mechanic.refresh_from_db()

        self.assertEqual(
            self.mechanic.role, "head_mechanic"
        )

    def test_invalid_employee_role(self):
        self.client.force_authenticate(user=self.manager)

        response = self.client.patch(
            self.role_url,
            {"role": "supervisor"},
            format="json"
        )

        self.assertEqual(response.status_code, 400)

    def test_manager_cannot_change_own_role(self):
        self.client.force_authenticate(user=self.manager)

        url = reverse(
            "employee_role",
            args=[self.manager.id]
        )

        response = self.client.patch(
            url,
            {"role": "mechanic"},
            format="json"
        )

        self.assertEqual(response.status_code, 400)

    def test_manager_deactivates_employee(self):
        self.client.force_authenticate(user=self.manager)

        response = self.client.patch(
            self.deactivate_url,
            {},
            format="json"
        )

        self.assertEqual(response.status_code, 200)

        self.mechanic.refresh_from_db()

        self.assertEqual(
            self.mechanic.account_status, "deactivated"
        )
        self.assertFalse(self.mechanic.is_active)
        self.assertEqual(self.mechanic.role, "mechanic")

    def test_manager_cannot_deactivate_self(self):
        self.client.force_authenticate(user=self.manager)

        url = reverse(
            "employee_deactivate",
            args=[self.manager.id]
        )

        response = self.client.patch(
            url,
            {},
            format="json"
        )

        self.assertEqual(response.status_code, 400)

    def test_mechanic_cannot_approve_employee(self):
        self.client.force_authenticate(user=self.mechanic)

        response = self.client.patch(
            self.approval_url,
            {
                "action": "approve",
                "role": "mechanic"
            },
            format="json"
        )

        self.assertEqual(response.status_code, 403)

    def test_mechanic_cannot_change_role(self):
        self.client.force_authenticate(user=self.mechanic)

        response = self.client.patch(
            self.role_url,
            {"role": "manager"},
            format="json"
        )

        self.assertEqual(response.status_code, 403)

    def test_mechanic_cannot_deactivate_employee(self):
        self.client.force_authenticate(user=self.mechanic)

        response = self.client.patch(
            self.deactivate_url,
            {},
            format="json"
        )

        self.assertEqual(response.status_code, 403)

    def test_employee_not_found(self):
        self.client.force_authenticate(user=self.manager)

        url = reverse(
            "employee_role",
            args=[999999]
        )

        response = self.client.patch(
            url,
            {"role": "mechanic"},
            format="json"
        )

        self.assertEqual(response.status_code, 404)



class RolePermissionTests(BaseAPITestCase):

    def setUp(self):
        super().setUp()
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

        self.pending = User.objects.create_user(
            email="pending@example.com",
            password="TestPassword2026!"
        )

        self.rejected = User.objects.create_user(
            email="rejected@example.com",
            password="TestPassword2026!",
            account_status="rejected",
            is_active=False
        )

        self.deactivated = User.objects.create_user(
            email="deactivated@example.com",
            password="TestPassword2026!",
            role="mechanic",
            account_status="deactivated",
            is_active=False
        )

    # ==========================================
    # IsApprovedEmployee Tests
    # ==========================================

    def test_approved_mechanic_has_permission(self):
        request = SimpleNamespace(user=self.mechanic)
        permission = IsApprovedEmployee()

        self.assertTrue(
            permission.has_permission(request, None)
        )

    def test_approved_head_mechanic_has_permission(self):
        request = SimpleNamespace(user=self.head_mechanic)
        permission = IsApprovedEmployee()

        self.assertTrue(
            permission.has_permission(request, None)
        )

    def test_approved_manager_has_permission(self):
        request = SimpleNamespace(user=self.manager)
        permission = IsApprovedEmployee()

        self.assertTrue(
            permission.has_permission(request, None)
        )

    # ==========================================
    # IsManager Tests
    # ==========================================

    def test_manager_has_manager_permission(self):
        request = SimpleNamespace(user=self.manager)
        permission = IsManager()

        self.assertTrue(
            permission.has_permission(request, None)
        )

    def test_mechanic_has_no_manager_permission(self):
        request = SimpleNamespace(user=self.mechanic)
        permission = IsManager()

        self.assertFalse(
            permission.has_permission(request, None)
        )

    def test_head_mechanic_has_no_manager_permission(self):
        request = SimpleNamespace(user=self.head_mechanic)
        permission = IsManager()

        self.assertFalse(
            permission.has_permission(request, None)
        )

    # ==========================================
    # IsHeadMechanic Tests
    # ==========================================

    def test_head_mechanic_has_permission(self):
        request = SimpleNamespace(user=self.head_mechanic)
        permission = IsHeadMechanic()

        self.assertTrue(
            permission.has_permission(request, None)
        )

    def test_mechanic_has_no_head_mechanic_permission(self):
        request = SimpleNamespace(user=self.mechanic)
        permission = IsHeadMechanic()

        self.assertFalse(
            permission.has_permission(request, None)
        )

    def test_manager_has_no_head_mechanic_permission(self):
        request = SimpleNamespace(user=self.manager)
        permission = IsHeadMechanic()

        self.assertFalse(
            permission.has_permission(request, None)
        )

    # ==========================================
    # IsMechanicOrHeadMechanic Tests
    # ==========================================

    def test_mechanic_has_mechanic_or_head_permission(self):
        request = SimpleNamespace(user=self.mechanic)
        permission = IsMechanicOrHeadMechanic()

        self.assertTrue(
            permission.has_permission(request, None)
        )

    def test_head_has_mechanic_or_head_permission(self):
        request = SimpleNamespace(user=self.head_mechanic)
        permission = IsMechanicOrHeadMechanic()

        self.assertTrue(
            permission.has_permission(request, None)
        )

    def test_manager_has_no_mechanic_or_head_permission(self):
        request = SimpleNamespace(user=self.manager)
        permission = IsMechanicOrHeadMechanic()

        self.assertFalse(
            permission.has_permission(request, None)
        )

    # ==========================================
    # IsHeadMechanicOrManager Tests
    # ==========================================

    def test_head_has_head_or_manager_permission(self):
        request = SimpleNamespace(user=self.head_mechanic)
        permission = IsHeadMechanicOrManager()

        self.assertTrue(
            permission.has_permission(request, None)
        )

    def test_manager_has_head_or_manager_permission(self):
        request = SimpleNamespace(user=self.manager)
        permission = IsHeadMechanicOrManager()

        self.assertTrue(
            permission.has_permission(request, None)
        )

    def test_mechanic_has_no_head_or_manager_permission(self):
        request = SimpleNamespace(user=self.mechanic)
        permission = IsHeadMechanicOrManager()

        self.assertFalse(
            permission.has_permission(request, None)
        )

    # ==========================================
    # Unauthorized Employee Tests
    # ==========================================

    def test_pending_employee_has_no_permission(self):
        request = SimpleNamespace(user=self.pending)

        for permission in [
            IsApprovedEmployee(),
            IsManager(),
            IsHeadMechanic(),
            IsMechanicOrHeadMechanic(),
            IsHeadMechanicOrManager()
        ]:
            self.assertFalse(
                permission.has_permission(request, None)
            )

    def test_rejected_employee_has_no_permission(self):
        request = SimpleNamespace(user=self.rejected)

        for permission in [
            IsApprovedEmployee(),
            IsManager(),
            IsHeadMechanic(),
            IsMechanicOrHeadMechanic(),
            IsHeadMechanicOrManager()
        ]:
            self.assertFalse(
                permission.has_permission(request, None)
            )

    def test_deactivated_employee_has_no_permission(self):
        request = SimpleNamespace(user=self.deactivated)

        for permission in [
            IsApprovedEmployee(),
            IsManager(),
            IsHeadMechanic(),
            IsMechanicOrHeadMechanic(),
            IsHeadMechanicOrManager()
        ]:
            self.assertFalse(
                permission.has_permission(request, None)
            )

    def test_anonymous_user_has_no_permission(self):
        request = SimpleNamespace(user=AnonymousUser())

        for permission in [
            IsApprovedEmployee(),
            IsManager(),
            IsHeadMechanic(),
            IsMechanicOrHeadMechanic(),
            IsHeadMechanicOrManager()
        ]:
            self.assertFalse(
                permission.has_permission(request, None)
            )

    def test_inactive_approved_employee_has_no_permission(self):
        self.manager.is_active = False

        request = SimpleNamespace(user=self.manager)

        for permission in [
            IsApprovedEmployee(),
            IsManager(),
            IsHeadMechanic(),
            IsMechanicOrHeadMechanic(),
            IsHeadMechanicOrManager()
        ]:
            self.assertFalse(
                permission.has_permission(request, None)
            )

    def test_unapproved_active_employee_has_no_permission(self):
        self.manager.account_status = "pending"

        request = SimpleNamespace(user=self.manager)

        for permission in [
            IsApprovedEmployee(),
            IsManager(),
            IsHeadMechanic(),
            IsMechanicOrHeadMechanic(),
            IsHeadMechanicOrManager()
        ]:
            self.assertFalse(
                permission.has_permission(request, None)
            )

    def test_invalid_role_has_no_permission(self):
        self.mechanic.role = "supervisor"

        request = SimpleNamespace(user=self.mechanic)

        for permission in [
            IsApprovedEmployee(),
            IsManager(),
            IsHeadMechanic(),
            IsMechanicOrHeadMechanic(),
            IsHeadMechanicOrManager()
        ]:
            self.assertFalse(
                permission.has_permission(request, None)
            )


class AccountTests(BaseAPITestCase):

    def setUp(self):
        super().setUp()
        self.url = reverse("account")

        self.user = User.objects.create_user(
            email="mechanic@example.com",
            password="TestPassword2026!",
            first_name="John",
            last_name="Smith",
            role="mechanic",
            account_status="approved",
            is_active=True
        )

        self.other_user = User.objects.create_user(
            email="other@example.com",
            password="TestPassword2026!",
            role="mechanic",
            account_status="approved",
            is_active=True
        )

    # View personal account

    def test_view_own_account(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.get(self.url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(response.data["id"], self.user.id)
        self.assertEqual(response.data["email"], self.user.email)

    def test_password_not_in_account_response(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.get(self.url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertNotIn("password", response.data)
        self.assertNotIn("current_password", response.data)

    # Update personal information

    def test_update_first_name(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.patch(
            self.url,
            {"first_name": "James"},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.user.refresh_from_db()

        self.assertEqual(self.user.first_name, "James")

    def test_update_last_name(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.patch(
            self.url,
            {"last_name": "Williams"},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.user.refresh_from_db()

        self.assertEqual(self.user.last_name, "Williams")

    def test_update_email(self):
        self.client.force_authenticate(user=self.user)

        original_password_hash = self.user.password

        response = self.client.patch(
            self.url,
            {
                "email": "updated@example.com",
                "current_password": "TestPassword2026!"
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.user.refresh_from_db()

        self.assertEqual(
            self.user.email,
            "updated@example.com"
        )

        self.assertNotIn("current_password", response.data)

        self.assertEqual(
            self.user.password,
            original_password_hash
        )

        self.assertTrue(
            self.user.check_password("TestPassword2026!")
        )

    def test_account_duplicate_email(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.patch(
            self.url,
            {
                "email": self.other_user.email,
                "current_password": "TestPassword2026!"
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn("email", response.data)

        self.user.refresh_from_db()

        self.assertEqual(
            self.user.email,
            "mechanic@example.com"
        )

    def test_account_invalid_email(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.patch(
            self.url,
            {
                "email": "invalid-email",
                "current_password": "TestPassword2026!"
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn("email", response.data)

        self.user.refresh_from_db()

        self.assertEqual(
            self.user.email,
            "mechanic@example.com"
        )

    # Email password confirmation

    def test_email_change_without_password(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.patch(
            self.url,
            {"email": "updated@example.com"},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn("current_password", response.data)

        self.user.refresh_from_db()

        self.assertEqual(
            self.user.email,
            "mechanic@example.com"
        )

    def test_email_change_with_incorrect_password(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.patch(
            self.url,
            {
                "email": "updated@example.com",
                "current_password": "WrongPassword123!"
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn("current_password", response.data)

        self.user.refresh_from_db()

        self.assertEqual(
            self.user.email,
            "mechanic@example.com"
        )

    def test_unchanged_email_without_password(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.patch(
            self.url,
            {
                "email": self.user.email,
                "first_name": "James"
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.user.refresh_from_db()

        self.assertEqual(self.user.first_name, "James")

        self.assertEqual(
            self.user.email,
            "mechanic@example.com"
        )

    # Protected account fields

    def test_cannot_change_own_role(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.patch(
            self.url,
            {"role": "manager"},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.user.refresh_from_db()

        self.assertEqual(self.user.role, "mechanic")

    def test_cannot_change_account_status(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.patch(
            self.url,
            {
                "account_status": "deactivated",
                "is_active": False
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.user.refresh_from_db()

        self.assertEqual(
            self.user.account_status,
            "approved"
        )

        self.assertTrue(self.user.is_active)

    def test_cannot_modify_another_account(self):
        self.client.force_authenticate(user=self.user)

        original_name = self.other_user.first_name

        response = self.client.patch(
            self.url,
            {
                "id": self.other_user.id,
                "first_name": "Updated"
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.user.refresh_from_db()
        self.other_user.refresh_from_db()

        self.assertEqual(
            self.user.first_name,
            "Updated"
        )

        self.assertEqual(
            self.other_user.first_name,
            original_name
        )

    def test_cannot_grant_admin_privileges(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.patch(
            self.url,
            {
                "is_staff": True,
                "is_superuser": True
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.user.refresh_from_db()

        self.assertFalse(self.user.is_staff)
        self.assertFalse(self.user.is_superuser)

    # Unauthorized access

    def test_unauthenticated_account_view(self):
        response = self.client.get(self.url)

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_unauthenticated_account_update(self):
        response = self.client.patch(
            self.url,
            {"first_name": "Unauthorized"},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_pending_employee_cannot_view_account(self):
        pending = User.objects.create_user(
            email="pending@example.com",
            password="TestPassword2026!"
        )

        self.client.force_authenticate(user=pending)

        response = self.client.get(self.url)

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )






class PasswordChangeTests(BaseAPITestCase):

    def setUp(self):
        super().setUp()
        self.url = reverse("password_change")
        self.login_url = reverse("token_obtain_pair")
        self.refresh_url = reverse("token_refresh")

        self.old_password = "TestPassword2026!"
        self.new_password = "NewKartRepair2026!"

        self.user = User.objects.create_user(
            email="mechanic@example.com",
            password=self.old_password,
            role="mechanic",
            account_status="approved",
            is_active=True
        )

        self.password_data = {
            "current_password": self.old_password,
            "new_password": self.new_password,
            "confirm_password": self.new_password
        }

    # Helper method for obtaining JWT tokens

    def get_tokens(self):
        response = self.client.post(
            self.login_url,
            {
                "email": self.user.email,
                "password": self.old_password
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        return response.data

    # ==========================================
    # Successful Password Change
    # ==========================================

    def test_password_change_success(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            self.url,
            self.password_data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.user.refresh_from_db()

        self.assertTrue(
            self.user.check_password(self.new_password)
        )

        self.assertFalse(
            self.user.check_password(self.old_password)
        )

    def test_new_password_is_hashed(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            self.url,
            self.password_data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.user.refresh_from_db()

        self.assertNotEqual(
            self.user.password,
            self.new_password
        )

        self.assertTrue(
            self.user.check_password(self.new_password)
        )

    # ==========================================
    # Password Validation
    # ==========================================

    def test_incorrect_current_password(self):
        self.client.force_authenticate(user=self.user)

        self.password_data["current_password"] = "WrongPassword!"

        response = self.client.post(
            self.url,
            self.password_data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.user.refresh_from_db()

        self.assertTrue(
            self.user.check_password(self.old_password)
        )

    def test_passwords_do_not_match(self):
        self.client.force_authenticate(user=self.user)

        self.password_data["confirm_password"] = "DifferentPassword!"

        response = self.client.post(
            self.url,
            self.password_data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_weak_password(self):
        self.client.force_authenticate(user=self.user)

        self.password_data["new_password"] = "123"
        self.password_data["confirm_password"] = "123"

        response = self.client.post(
            self.url,
            self.password_data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_cannot_reuse_current_password(self):
        self.client.force_authenticate(user=self.user)

        self.password_data["new_password"] = self.old_password
        self.password_data["confirm_password"] = self.old_password

        response = self.client.post(
            self.url,
            self.password_data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_missing_current_password(self):
        self.client.force_authenticate(user=self.user)

        self.password_data.pop("current_password")

        response = self.client.post(
            self.url,
            self.password_data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_missing_new_password(self):
        self.client.force_authenticate(user=self.user)

        self.password_data.pop("new_password")

        response = self.client.post(
            self.url,
            self.password_data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_missing_confirm_password(self):
        self.client.force_authenticate(user=self.user)

        self.password_data.pop("confirm_password")

        response = self.client.post(
            self.url,
            self.password_data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    # ==========================================
    # Unauthorized Access
    # ==========================================

    def test_unauthenticated_password_change(self):
        response = self.client.post(
            self.url,
            self.password_data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_pending_employee_cannot_change_password(self):
        pending = User.objects.create_user(
            email="pending@example.com",
            password=self.old_password
        )

        self.client.force_authenticate(user=pending)

        response = self.client.post(
            self.url,
            self.password_data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

    # ==========================================
    # JWT Token Security
    # ==========================================

    def test_old_access_token_is_invalidated(self):
        tokens = self.get_tokens()

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {tokens['access']}"
        )

        response = self.client.post(
            self.url,
            self.password_data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        response = self.client.get(reverse("account"))

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_old_refresh_token_is_blacklisted(self):
        tokens = self.get_tokens()

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {tokens['access']}"
        )

        response = self.client.post(
            self.url,
            self.password_data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.client.credentials()

        response = self.client.post(
            self.refresh_url,
            {"refresh": tokens["refresh"]},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    # ==========================================
    # Login After Password Change
    # ==========================================

    def test_old_password_cannot_login(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            self.url,
            self.password_data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.client.force_authenticate(user=None)

        response = self.client.post(
            self.login_url,
            {
                "email": self.user.email,
                "password": self.old_password
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_new_password_can_login(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.post(
            self.url,
            self.password_data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.client.force_authenticate(user=None)

        response = self.client.post(
            self.login_url,
            {
                "email": self.user.email,
                "password": self.new_password
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)


class SuperuserProtectionTests(BaseAPITestCase):

    def setUp(self):
        super().setUp()
        self.manager = User.objects.create_user(
            email="manager@example.com",
            password="TestPassword2026!",
            role="manager",
            account_status="approved",
            is_active=True
        )

        self.superuser = User.objects.create_superuser(
            email="admin@example.com",
            password="TestPassword2026!"
        )

        self.role_url = reverse(
            "employee_role",
            args=[self.superuser.id]
        )

        self.deactivate_url = reverse(
            "employee_deactivate",
            args=[self.superuser.id]
        )

    def test_manager_cannot_change_superuser_role(self):
        self.client.force_authenticate(user=self.manager)

        response = self.client.patch(
            self.role_url,
            {"role": "mechanic"},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

        self.superuser.refresh_from_db()

        self.assertEqual(self.superuser.role, "manager")
        self.assertTrue(self.superuser.is_superuser)

    def test_manager_cannot_deactivate_superuser(self):
        self.client.force_authenticate(user=self.manager)

        response = self.client.patch(
            self.deactivate_url,
            {},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

        self.superuser.refresh_from_db()

        self.assertTrue(self.superuser.is_active)

        self.assertEqual(
            self.superuser.account_status,
            "approved"
        )

class RateLimitTests(BaseAPITestCase):

    def setUp(self):
        super().setUp()

        self.register_url = reverse("register")
        self.login_url = reverse("token_obtain_pair")
        self.refresh_url = reverse("token_refresh")

    def test_registration_rate_limit(self):
        for i in range(5):
            response = self.client.post(
                self.register_url,
                {},
                format="json"
            )

            self.assertEqual(
                response.status_code,
                status.HTTP_400_BAD_REQUEST
            )

        response = self.client.post(
            self.register_url,
            {},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_429_TOO_MANY_REQUESTS
        )

    def test_login_rate_limit(self):
        for i in range(5):
            response = self.client.post(
                self.login_url,
                {},
                format="json"
            )

            self.assertEqual(
                response.status_code,
                status.HTTP_400_BAD_REQUEST
            )

        response = self.client.post(
            self.login_url,
            {},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_429_TOO_MANY_REQUESTS
        )

    def test_token_refresh_rate_limit(self):
        for i in range(30):
            response = self.client.post(
                self.refresh_url,
                {},
                format="json"
            )

            self.assertEqual(
                response.status_code,
                status.HTTP_400_BAD_REQUEST
            )

        response = self.client.post(
            self.refresh_url,
            {},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_429_TOO_MANY_REQUESTS
        )

class ManagerProtectionTests(BaseAPITestCase):

    def setUp(self):
        super().setUp()

        self.manager = User.objects.create_user(
            email="manager@example.com",
            password="TestPassword2026!",
            role="manager",
            account_status="approved",
            is_active=True
        )

        self.employee = User.objects.create_user(
            email="employee@example.com",
            password="TestPassword2026!",
            role="mechanic",
            account_status="approved",
            is_active=True
        )

        self.client.force_authenticate(user=self.manager)

    def test_demoted_manager_cannot_change_employee_role(self):
        User.objects.filter(id=self.manager.id).update(
            role="mechanic"
        )

        response = self.client.patch(
            reverse(
                "employee_role",
                args=[self.employee.id]
            ),
            {"role": "manager"},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

        self.employee.refresh_from_db()

        self.assertEqual(self.employee.role, "mechanic")

    def test_deactivated_manager_cannot_deactivate_employee(self):
        User.objects.filter(id=self.manager.id).update(
            account_status="deactivated",
            is_active=False
        )

        response = self.client.patch(
            reverse(
                "employee_deactivate",
                args=[self.employee.id]
            ),
            {},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

        self.employee.refresh_from_db()

        self.assertTrue(self.employee.is_active)

        self.assertEqual(
            self.employee.account_status,
            "approved"
        )
    def test_demoted_manager_cannot_approve_employee(self):
        pending_employee = User.objects.create_user(
            email="pending@example.com",
            password="TestPassword2026!",
            account_status="pending",
            is_active=False
        )

        User.objects.filter(id=self.manager.id).update(
            role="mechanic"
        )

        response = self.client.patch(
            reverse(
                "employee_approval",
                args=[pending_employee.id]
            ),
            {
                "action": "approve",
                "role": "mechanic"
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

        pending_employee.refresh_from_db()

        self.assertEqual(
            pending_employee.account_status,
            "pending"
        )

        self.assertFalse(pending_employee.is_active)
        self.assertIsNone(pending_employee.role)

    def test_last_manager_cannot_demote_self(self):
        response = self.client.patch(
            reverse(
                "employee_role",
                args=[self.manager.id]
            ),
            {"role": "mechanic"},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.manager.refresh_from_db()

        self.assertEqual(self.manager.role, "manager")
        self.assertTrue(self.manager.is_active)

    def test_last_manager_cannot_deactivate_self(self):
        response = self.client.patch(
            reverse(
                "employee_deactivate",
                args=[self.manager.id]
            ),
            {},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.manager.refresh_from_db()

        self.assertTrue(self.manager.is_active)

        self.assertEqual(
            self.manager.account_status,
            "approved"
        )



class EmailChangeSecurityTests(BaseAPITestCase):

    def setUp(self):
        super().setUp()

        self.account_url = reverse("account")
        self.login_url = reverse("token_obtain_pair")
        self.refresh_url = reverse("token_refresh")

        self.password = "TestPassword2026!"
        self.original_email = "mechanic@example.com"
        self.new_email = "updated@example.com"

        self.user = User.objects.create_user(
            email=self.original_email,
            password=self.password,
            role="mechanic",
            account_status="approved",
            is_active=True
        )

        response = self.client.post(
            self.login_url,
            {
                "email": self.original_email,
                "password": self.password
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.access = response.data["access"]
        self.refresh = response.data["refresh"]

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {self.access}"
        )

    def test_email_change_revokes_refresh_token(self):
        response = self.client.patch(
            self.account_url,
            {
                "email": self.new_email,
                "current_password": self.password
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.user.refresh_from_db()

        self.assertEqual(
            self.user.email,
            self.new_email
        )

        self.client.credentials()

        response = self.client.post(
            self.refresh_url,
            {"refresh": self.refresh},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

    def test_name_change_preserves_refresh_token(self):
        response = self.client.patch(
            self.account_url,
            {"first_name": "James"},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.client.credentials()

        response = self.client.post(
            self.refresh_url,
            {"refresh": self.refresh},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

    def test_unchanged_email_preserves_refresh_token(self):
        response = self.client.patch(
            self.account_url,
            {"email": self.original_email.upper()},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.client.credentials()

        response = self.client.post(
            self.refresh_url,
            {"refresh": self.refresh},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

    def test_failed_email_change_preserves_refresh_token(self):
        response = self.client.patch(
            self.account_url,
            {
                "email": self.new_email,
                "current_password": "WrongPassword123!"
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.user.refresh_from_db()

        self.assertEqual(
            self.user.email,
            self.original_email
        )

        self.client.credentials()

        response = self.client.post(
            self.refresh_url,
            {"refresh": self.refresh},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

    def test_login_after_email_change(self):
        response = self.client.patch(
            self.account_url,
            {
                "email": self.new_email,
                "current_password": self.password
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.client.credentials()

        response = self.client.post(
            self.login_url,
            {
                "email": self.original_email,
                "password": self.password
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )

        response = self.client.post(
            self.login_url,
            {
                "email": self.new_email,
                "password": self.password
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertIn("access", response.data)
        self.assertIn("refresh", response.data)



class EmailUniquenessTests(BaseAPITestCase):

    def setUp(self):
        super().setUp()

        self.register_url = reverse("register")
        self.account_url = reverse("account")
        self.password = "TestPassword2026!"

        self.user = User.objects.create_user(
            email="mechanic@example.com",
            password=self.password,
            role="mechanic",
            account_status="approved",
            is_active=True
        )

    def test_manager_normalizes_email(self):
        user = User.objects.create_user(
            email="  NEW@Example.COM  ",
            password=self.password
        )

        self.assertEqual(
            user.email,
            "new@example.com"
        )

    def test_registration_normalizes_email(self):
        response = self.client.post(
            self.register_url,
            {
                "first_name": "New",
                "last_name": "Mechanic",
                "email": "NEW@Example.COM",
                "password": self.password
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_201_CREATED
        )

        self.assertTrue(
            User.objects.filter(
                email="new@example.com"
            ).exists()
        )

    def test_registration_rejects_mixed_case_duplicate(self):
        response = self.client.post(
            self.register_url,
            {
                "first_name": "New",
                "last_name": "Mechanic",
                "email": "MECHANIC@EXAMPLE.COM",
                "password": self.password
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn("email", response.data)

        self.assertEqual(
            User.objects.filter(
                email__iexact=self.user.email
            ).count(),
            1
        )

    def test_account_normalizes_new_email(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.patch(
            self.account_url,
            {
                "email": "UPDATED@Example.COM",
                "current_password": self.password
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.user.refresh_from_db()

        self.assertEqual(
            self.user.email,
            "updated@example.com"
        )

    def test_account_rejects_mixed_case_duplicate(self):
        User.objects.create_user(
            email="other@example.com",
            password=self.password
        )

        self.client.force_authenticate(user=self.user)

        response = self.client.patch(
            self.account_url,
            {
                "email": "OTHER@EXAMPLE.COM",
                "current_password": self.password
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn("email", response.data)

        self.user.refresh_from_db()

        self.assertEqual(
            self.user.email,
            "mechanic@example.com"
        )

    def test_database_rejects_mixed_case_duplicate(self):
        with self.assertRaises(IntegrityError):
            with transaction.atomic():
                User.objects.create(
                    email="MECHANIC@EXAMPLE.COM"
                )

        self.assertEqual(
            User.objects.filter(
                email__iexact=self.user.email
            ).count(),
            1
        )



class EmailDatabaseErrorTests(BaseAPITestCase):

    def setUp(self):
        super().setUp()

        self.user = User.objects.create_user(
            email="mechanic@example.com",
            password="TestPassword2026!"
        )

    def test_duplicate_email_database_error(self):
        serializer = Mock()

        serializer.save.side_effect = lambda: (
            User.objects.create(
                email="mechanic@example.com"
            )
        )

        with self.assertRaises(ValidationError) as error:
            save_user_with_email_validation(serializer)

        self.assertIn("email", error.exception.detail)
        self.assertEqual(error.exception.status_code, 400)

        self.assertEqual(User.objects.count(), 1)

    def test_case_insensitive_database_error(self):
        serializer = Mock()

        serializer.save.side_effect = lambda: (
            User.objects.create(
                email="MECHANIC@EXAMPLE.COM"
            )
        )

        with self.assertRaises(ValidationError) as error:
            save_user_with_email_validation(serializer)

        self.assertIn("email", error.exception.detail)
        self.assertEqual(error.exception.status_code, 400)

        self.assertEqual(User.objects.count(), 1)

    def test_unrelated_database_error(self):
        serializer = Mock()

        serializer.save.side_effect = lambda: (
            User.objects.create(
                id=self.user.id,
                email="different@example.com"
            )
        )

        with self.assertRaises(IntegrityError):
            save_user_with_email_validation(serializer)

        self.assertEqual(User.objects.count(), 1)



class EmailLengthTests(BaseAPITestCase):

    def setUp(self):
        super().setUp()

        self.password = "TestPassword2026!"

        self.user = User.objects.create_user(
            email="mechanic@example.com",
            password=self.password,
            role="mechanic",
            account_status="approved",
            is_active=True
        )

        self.long_email = (
            "a" * 64 + "@"
            + "b" * 63 + "."
            + "c" * 63 + "."
            + "d" * 63 + ".com"
        )

    def test_registration_rejects_long_email(self):
        response = self.client.post(
            reverse("register"),
            {
                "first_name": "Test",
                "last_name": "Mechanic",
                "email": self.long_email,
                "password": self.password
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn("email", response.data)

        self.assertEqual(
            response.data["email"][0].code,
            "max_length"
        )

    def test_account_rejects_long_email(self):
        self.client.force_authenticate(user=self.user)

        response = self.client.patch(
            reverse("account"),
            {
                "email": self.long_email,
                "current_password": self.password
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertIn("email", response.data)

        self.assertEqual(
            response.data["email"][0].code,
            "max_length"
        )

        self.user.refresh_from_db()

        self.assertEqual(
            self.user.email,
            "mechanic@example.com"
        )



class LogoutValidationTests(BaseAPITestCase):

    def setUp(self):
        super().setUp()

        self.url = reverse("logout")

        self.user = User.objects.create_user(
            email="mechanic@example.com",
            password="TestPassword2026!",
            role="mechanic",
            account_status="approved",
            is_active=True
        )

        self.client.force_authenticate(user=self.user)

    def test_logout_rejects_numeric_token(self):
        response = self.client.post(
            self.url,
            {"refresh": 12345},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_logout_rejects_list_token(self):
        response = self.client.post(
            self.url,
            {"refresh": ["invalid-token"]},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_logout_rejects_dictionary_token(self):
        response = self.client.post(
            self.url,
            {"refresh": {"token": "invalid"}},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_logout_rejects_null_token(self):
        response = self.client.post(
            self.url,
            {"refresh": None},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_logout_rejects_empty_token(self):
        response = self.client.post(
            self.url,
            {"refresh": ""},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_logout_rejects_whitespace_token(self):
        response = self.client.post(
            self.url,
            {"refresh": "   "},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_logout_rejects_invalid_token_string(self):
        response = self.client.post(
            self.url,
            {"refresh": "invalid-token"},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_logout_rejects_list_request_body(self):
        response = self.client.post(
            self.url,
            ["invalid-token"],
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_logout_rejects_string_request_body(self):
        response = self.client.post(
            self.url,
            "invalid-token",
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

class AccountSecurityRegressionTests(BaseAPITestCase):

    def setUp(self):
        super().setUp()

        self.account_url = reverse("account")
        self.password_url = reverse("password_change")
        self.login_url = reverse("token_obtain_pair")

        self.password = "TestPassword2026!"
        self.new_password = "NewKartRepair2026!"

        self.user = User.objects.create_user(
            email="mechanic@example.com",
            password=self.password,
            first_name="John",
            role="mechanic",
            account_status="approved",
            is_active=True
        )

    def test_deactivated_employee_cannot_update_account(self):
        self.client.force_authenticate(user=self.user)

        User.objects.filter(id=self.user.id).update(
            account_status="deactivated",
            is_active=False
        )

        response = self.client.patch(
            self.account_url,
            {"first_name": "James"},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

        self.user.refresh_from_db()

        self.assertEqual(self.user.first_name, "John")
        self.assertEqual(
            self.user.account_status,
            "deactivated"
        )
        self.assertFalse(self.user.is_active)

    def test_account_update_preserves_current_role(self):
        self.client.force_authenticate(user=self.user)

        User.objects.filter(id=self.user.id).update(
            role="head_mechanic"
        )

        response = self.client.patch(
            self.account_url,
            {"first_name": "James"},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.user.refresh_from_db()

        self.assertEqual(self.user.first_name, "James")
        self.assertEqual(self.user.role, "head_mechanic")

    def test_account_update_preserves_current_password(self):
        self.client.force_authenticate(user=self.user)

        updated_user = User.objects.get(id=self.user.id)

        updated_user.set_password(self.new_password)
        updated_user.save(update_fields=["password"])

        response = self.client.patch(
            self.account_url,
            {"first_name": "James"},
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.user.refresh_from_db()

        self.assertEqual(self.user.first_name, "James")

        self.assertTrue(
            self.user.check_password(self.new_password)
        )

        self.assertFalse(
            self.user.check_password(self.password)
        )

    def test_deactivated_employee_cannot_change_password(self):
        self.client.force_authenticate(user=self.user)

        User.objects.filter(id=self.user.id).update(
            account_status="deactivated",
            is_active=False
        )

        response = self.client.post(
            self.password_url,
            {
                "current_password": self.password,
                "new_password": self.new_password,
                "confirm_password": self.new_password
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_403_FORBIDDEN
        )

        self.user.refresh_from_db()

        self.assertTrue(
            self.user.check_password(self.password)
        )

        self.assertFalse(self.user.is_active)

    def test_deactivated_employee_old_access_token_rejected(self):
        response = self.client.post(
            self.login_url,
            {
                "email": self.user.email,
                "password": self.password
            },
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        access_token = response.data["access"]

        self.client.credentials(
            HTTP_AUTHORIZATION=f"Bearer {access_token}"
        )

        User.objects.filter(id=self.user.id).update(
            account_status="deactivated",
            is_active=False
        )

        response = self.client.get(self.account_url)

        self.assertEqual(
            response.status_code,
            status.HTTP_401_UNAUTHORIZED
        )



class PasswordChangeThrottleTests(BaseAPITestCase):

    def setUp(self):
        super().setUp()

        self.url = reverse("password_change")

        self.user = User.objects.create_user(
            email="mechanic@example.com",
            password="TestPassword2026!",
            role="mechanic",
            account_status="approved",
            is_active=True
        )

        self.other_user = User.objects.create_user(
            email="other@example.com",
            password="TestPassword2026!",
            role="mechanic",
            account_status="approved",
            is_active=True
        )

        self.client.force_authenticate(user=self.user)

        self.data = {
            "current_password": "WrongPassword2026!",
            "new_password": "NewKartRepair2026!",
            "confirm_password": "NewKartRepair2026!"
        }

    def test_first_five_attempts_are_allowed(self):
        for _ in range(5):
            response = self.client.post(
                self.url,
                self.data,
                format="json"
            )

            self.assertEqual(
                response.status_code,
                status.HTTP_400_BAD_REQUEST
            )

    def test_sixth_attempt_is_throttled(self):
        for _ in range(5):
            response = self.client.post(
                self.url,
                self.data,
                format="json"
            )

            self.assertEqual(
                response.status_code,
                status.HTTP_400_BAD_REQUEST
            )

        response = self.client.post(
            self.url,
            self.data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_429_TOO_MANY_REQUESTS
        )

    def test_employees_have_separate_rate_limits(self):
        for _ in range(5):
            self.client.post(
                self.url,
                self.data,
                format="json"
            )

        response = self.client.post(
            self.url,
            self.data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_429_TOO_MANY_REQUESTS
        )

        self.client.force_authenticate(
            user=self.other_user
        )

        response = self.client.post(
            self.url,
            self.data,
            format="json"
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )



class EmployeeStatusFilterTests(BaseAPITestCase):

    def setUp(self):
        super().setUp()

        self.url = reverse("employees")

        self.manager = User.objects.create_user(
            email="manager@example.com",
            password="TestPassword2026!",
            role="manager",
            account_status="approved",
            is_active=True
        )

        self.pending_user = User.objects.create_user(
            email="pending@example.com",
            password="TestPassword2026!"
        )

        self.client.force_authenticate(user=self.manager)

    def test_invalid_status_returns_400(self):
        response = self.client.get(
            self.url,
            {"status": "banana"}
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

        self.assertEqual(
            response.data["status"],
            "Invalid account status."
        )

    def test_empty_status_returns_400(self):
        response = self.client.get(
            self.url,
            {"status": ""}
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_400_BAD_REQUEST
        )

    def test_valid_status_returns_filtered_employees(self):
        response = self.client.get(
            self.url,
            {"status": "pending"}
        )

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(len(response.data), 1)

        self.assertEqual(
            response.data[0]["id"],
            self.pending_user.id
        )

    def test_no_status_returns_all_employees(self):
        response = self.client.get(self.url)

        self.assertEqual(
            response.status_code,
            status.HTTP_200_OK
        )

        self.assertEqual(len(response.data), 2)
