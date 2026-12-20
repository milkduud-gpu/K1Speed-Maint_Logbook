from .models import User
from django.shortcuts import get_object_or_404
from django.utils import timezone
from django.db import IntegrityError, transaction
from .serializers import EmployeeApprovalSerializer, EmployeeRoleSerializer, RegisterSerializer, EmployeeSerializer, AccountSerializer, PasswordChangeSerializer, LoginSerializer, AssignableEmployeeSerializer
from .permissions import IsManager, IsApprovedEmployee, IsHeadMechanic
from .throttles import RegisterThrottle, LoginThrottle, TokenRefreshThrottle, PasswordChangeThrottle
from rest_framework import status as s
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from rest_framework_simplejwt.token_blacklist.models import OutstandingToken, BlacklistedToken
from rest_framework.exceptions import ValidationError
from collections.abc import Mapping






def save_user_with_email_validation(serializer):
    try:
        with transaction.atomic():
            return serializer.save()

    except IntegrityError as error:
        cause = error.__cause__

        constraint_name = getattr(
            getattr(cause, "diag", None),
            "constraint_name",
            None
        )

        if constraint_name in (
            "user_app_user_email_key",
            "unique_user_email_case_insensitive"
        ):
            raise ValidationError({
                "email": "A user with this email already exists."
            }) from error

        raise



class Register(APIView):
    authentication_classes = []
    permission_classes = [AllowAny]
    throttle_classes = [RegisterThrottle]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)

        serializer.is_valid(raise_exception=True)

        save_user_with_email_validation(serializer)

        return Response(
            serializer.data,
            status=s.HTTP_201_CREATED
        )


class Login(TokenObtainPairView):
    serializer_class = LoginSerializer
    throttle_classes = [LoginThrottle]


class TokenRefresh(TokenRefreshView):
    throttle_classes = [TokenRefreshThrottle]



class Logout(APIView):
    permission_classes = [IsAuthenticated]

    def post(self, request):

        if not isinstance(request.data, Mapping):
            return Response(
                {"detail": "Request body must be an object."},
                status=s.HTTP_400_BAD_REQUEST
            )

        refresh_token = request.data.get("refresh")

        if not isinstance(refresh_token, str) or not refresh_token.strip():
            return Response(
                {"detail": "A valid refresh token string is required."},
                status=s.HTTP_400_BAD_REQUEST
            )

        try:
            token = RefreshToken(refresh_token)

            if str(token["user_id"]) != str(request.user.id):
                return Response(
                    {"detail": "Invalid token owner."},
                    status=s.HTTP_403_FORBIDDEN
                )

            token.blacklist()

        except TokenError:
            return Response(
                {"detail": "Invalid or expired refresh token."},
                status=s.HTTP_400_BAD_REQUEST
            )

        return Response(
            status=s.HTTP_205_RESET_CONTENT
        )





class Employees(APIView):
    permission_classes = [IsManager]

    def get(self, request):
        account_status = request.query_params.get("status")

        employees = User.objects.all().order_by("id")

        valid_statuses = [
            choice[0] for choice in User.STATUS_CHOICES
        ]

        if account_status is not None:
            if account_status not in valid_statuses:
                return Response(
                    {
                        "status": "Invalid account status.",
                        "valid_statuses": valid_statuses
                    },
                    status=s.HTTP_400_BAD_REQUEST
                )

            employees = employees.filter(
                account_status=account_status
            )

        return Response(
            EmployeeSerializer(employees, many=True).data,
            status=s.HTTP_200_OK
        )

def lock_employee_management_users(request, employee_id):
    users = {
        user.id: user
        for user in User.objects.select_for_update()
        .filter(id__in=[request.user.id, employee_id])
        .order_by("id")
    }

    request.user = users[request.user.id]

    return users.get(employee_id)


class AssignableEmployees(APIView):
    # Head mechanics assign tasks but cannot use the manager-only employee list.
    # This returns only people a task can be assigned to, with no account status or approval details.
    permission_classes = [IsHeadMechanic]

    def get(self, request):
        employees = User.objects.filter(
            is_active=True,
            account_status="approved",
            role__in=["mechanic", "head_mechanic"],
        ).order_by("first_name", "last_name", "id")

        return Response(
            AssignableEmployeeSerializer(employees, many=True).data,
            status=s.HTTP_200_OK,
        )


class EmployeeApproval(APIView):
    permission_classes = [IsManager]

    @transaction.atomic
    def patch(self, request, employee_id):
        employee = lock_employee_management_users(
            request,
            employee_id
        )

        self.check_permissions(request)

        if employee is None:
            return Response(
                {"detail": "Employee not found."},
                status=s.HTTP_404_NOT_FOUND
            )

        if employee.account_status != "pending":
            return Response(
                {"detail": "Employee is not pending approval."},
                status=s.HTTP_400_BAD_REQUEST
            )

        serializer = EmployeeApprovalSerializer(
            data=request.data
        )
        serializer.is_valid(raise_exception=True)

        action = serializer.validated_data["action"]

        if action == "approve":
            employee.role = serializer.validated_data["role"]
            employee.account_status = "approved"
            employee.is_active = True
            employee.approved_by = request.user
            employee.approved_at = timezone.now()

        else:
            employee.role = None
            employee.account_status = "rejected"
            employee.is_active = False

        employee.save()

        return Response(
            EmployeeSerializer(employee).data,
            status=s.HTTP_200_OK
        )

class EmployeeRole(APIView):
    permission_classes = [IsManager]

    @transaction.atomic
    def patch(self, request, employee_id):
        employee = lock_employee_management_users(
            request,
            employee_id
        )

        self.check_permissions(request)

        if employee is None:
            return Response(
                {"detail": "Employee not found."},
                status=s.HTTP_404_NOT_FOUND
            )

        if employee.id == request.user.id:
            return Response(
                {"detail": "You cannot change your own role."},
                status=s.HTTP_400_BAD_REQUEST
            )

        if employee.is_superuser:
            return Response(
                {"detail": "Cannot change a superuser's role."},
                status=s.HTTP_403_FORBIDDEN
            )

        if employee.account_status != "approved" or not employee.is_active:
            return Response(
                {"detail": "Employee must be approved and active."},
                status=s.HTTP_400_BAD_REQUEST
            )

        serializer = EmployeeRoleSerializer(
            data=request.data
        )
        serializer.is_valid(raise_exception=True)

        employee.role = serializer.validated_data["role"]
        employee.save(update_fields=["role"])

        return Response(
            EmployeeSerializer(employee).data,
            status=s.HTTP_200_OK
        )


class EmployeeDeactivate(APIView):
    permission_classes = [IsManager]

    @transaction.atomic
    def patch(self, request, employee_id):
        employee = lock_employee_management_users(
            request,
            employee_id
        )

        self.check_permissions(request)

        if employee is None:
            return Response(
                {"detail": "Employee not found."},
                status=s.HTTP_404_NOT_FOUND
            )

        if employee.id == request.user.id:
            return Response(
                {"detail": "You cannot deactivate your own account."},
                status=s.HTTP_400_BAD_REQUEST
            )

        if employee.is_superuser:
            return Response(
                {"detail": "Cannot deactivate a superuser."},
                status=s.HTTP_403_FORBIDDEN
            )

        if employee.account_status != "approved" or not employee.is_active:
            return Response(
                {"detail": "Employee must be approved and active."},
                status=s.HTTP_400_BAD_REQUEST
            )

        employee.account_status = "deactivated"
        employee.is_active = False

        employee.save(
            update_fields=["account_status", "is_active"]
        )

        tokens = OutstandingToken.objects.filter(user=employee)

        for token in tokens:
            BlacklistedToken.objects.get_or_create(token=token)

        return Response(
            EmployeeSerializer(employee).data,
            status=s.HTTP_200_OK
        )






class Account(APIView):
    permission_classes = [IsApprovedEmployee]

    def get(self, request):
        user = request.user

        return Response(
            AccountSerializer(user).data,
            status=s.HTTP_200_OK
        )

    @transaction.atomic
    def patch(self, request):
        user = User.objects.select_for_update().get(
            id=request.user.id
        )

        request.user = user

        self.check_permissions(request)

        original_email = user.email

        serializer = AccountSerializer(
            user,
            data=request.data,
            partial=True
        )
        serializer.is_valid(raise_exception=True)

        updated_user = save_user_with_email_validation(
            serializer
        )

        if updated_user.email != original_email:
            tokens = OutstandingToken.objects.filter(
                user=updated_user
            )

            for token in tokens:
                BlacklistedToken.objects.get_or_create(
                    token=token
                )

        return Response(
            serializer.data,
            status=s.HTTP_200_OK
        )




class PasswordChange(APIView):
    permission_classes = [IsApprovedEmployee]
    throttle_classes = [PasswordChangeThrottle]

    @transaction.atomic
    def post(self, request):
        user = User.objects.select_for_update().get(
            id=request.user.id
        )

        request.user = user
        self.check_permissions(request)

        serializer = PasswordChangeSerializer(
            data=request.data,
            context={"request": request}
        )

        serializer.is_valid(raise_exception=True)

        user.set_password(
            serializer.validated_data["new_password"]
        )

        user.save(update_fields=["password"])

        tokens = OutstandingToken.objects.filter(user=user)

        for token in tokens:
            BlacklistedToken.objects.get_or_create(
                token=token
            )

        return Response(
            {"detail": "Password changed successfully."},
            status=s.HTTP_200_OK
        )
