from .models import User
from rest_framework import serializers
from rest_framework.validators import UniqueValidator
from django.contrib.auth.password_validation import validate_password
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

class NormalizedEmailField(serializers.EmailField):

    def to_internal_value(self, data):
        email = super().to_internal_value(data)

        return User.objects.normalize_email(email)


class LoginSerializer(TokenObtainPairSerializer):

    def validate(self, attrs):
        attrs["email"] = User.objects.normalize_email(
            attrs["email"]
        )

        return super().validate(attrs)


class RegisterSerializer(serializers.ModelSerializer):

    email = NormalizedEmailField(
    max_length=254,
    validators=[
        UniqueValidator(
            queryset=User.objects.all(),
            lookup="iexact",
            message="A user with this email already exists."
        )
    ]
)

    password = serializers.CharField(
        write_only=True,
        validators=[validate_password]
    )

    class Meta:
        model = User

        fields = [
            "id",
            "first_name",
            "last_name",
            "email",
            "password",
            "account_status",
        ]

        read_only_fields = ["id", "account_status"]

    def create(self, validated_data):
        return User.objects.create_user(**validated_data)



class EmployeeSerializer(serializers.ModelSerializer):

    class Meta:
        model = User
        fields = [
            "id",
            "first_name",
            "last_name",
            "email",
            "role",
            "account_status",
            "is_active",
            "date_joined",
            "approved_by",
            "approved_at",
        ]
        read_only_fields = fields



class EmployeeApprovalSerializer(serializers.Serializer):

    action = serializers.ChoiceField(
        choices=["approve", "reject"]
    )

    role = serializers.ChoiceField(
        choices=User.ROLE_CHOICES,
        required=False
    )

    def validate(self, data):
        action = data.get("action")
        role = data.get("role")

        if action == "approve" and not role:
            raise serializers.ValidationError(
                {"role": "A role is required to approve an employee."}
            )

        if action == "reject" and role:
            raise serializers.ValidationError(
                {"role": "Cannot assign a role to a rejected employee."}
            )

        return data



class EmployeeRoleSerializer(serializers.Serializer):

    role = serializers.ChoiceField(
        choices=User.ROLE_CHOICES
    )




class AccountSerializer(serializers.ModelSerializer):

    email = NormalizedEmailField(
        max_length=254,
        validators=[
            UniqueValidator(
                queryset=User.objects.all(),
                lookup="iexact",
            message="A user with this email already exists."
            )
        ]
    )

    current_password = serializers.CharField(
        write_only=True,
        required=False,
        trim_whitespace=False
    )

    class Meta:
        model = User

        fields = [
            "id",
            "first_name",
            "last_name",
            "email",
            "current_password",
            "role",
            "account_status",
            "is_active",
            "date_joined",
            "approved_by",
            "approved_at"
        ]

        read_only_fields = [
            "id",
            "role",
            "account_status",
            "is_active",
            "date_joined",
            "approved_by",
            "approved_at"
        ]

    def validate(self, data):
        user = self.instance
        new_email = data.get("email", user.email)

        if new_email != user.email:
            current_password = data.get("current_password")

            if not current_password:
                raise serializers.ValidationError({
                    "current_password":
                        "Current password is required to change your email."
                })

            if not user.check_password(current_password):
                raise serializers.ValidationError({
                    "current_password":
                        "Current password is incorrect."
                })

        return data

    def update(self, instance, validated_data):
        validated_data.pop("current_password", None)

        return super().update(instance, validated_data)


class PasswordChangeSerializer(serializers.Serializer):
    current_password = serializers.CharField(
        write_only=True,
        trim_whitespace=False
    )

    new_password = serializers.CharField(
        write_only=True,
        trim_whitespace=False
    )

    confirm_password = serializers.CharField(
        write_only=True,
        trim_whitespace=False
    )

    def validate(self, data):
        user = self.context["request"].user

        if not user.check_password(data["current_password"]):
            raise serializers.ValidationError({
                "current_password": "Current password is incorrect."
            })

        if data["new_password"] != data["confirm_password"]:
            raise serializers.ValidationError({
                "confirm_password": "Passwords do not match."
            })

        if user.check_password(data["new_password"]):
            raise serializers.ValidationError({
                "new_password": "New password must be different."
            })

        validate_password(data["new_password"], user=user)

        return data



class AssignableEmployeeSerializer(serializers.ModelSerializer):
    """Minimal employee info for task assignment dropdowns."""

    class Meta:
        model = User
        fields = [
            "id",
            "first_name",
            "last_name",
            "email",
            "role",
        ]
        read_only_fields = fields
