from django.urls import path
from .views import Register, Login, TokenRefresh, Logout, Employees, AssignableEmployees, EmployeeApproval, EmployeeRole, EmployeeDeactivate, Account, PasswordChange


urlpatterns = [
    path("register/", Register.as_view(), name="register"),
    path("login/", Login.as_view(), name="token_obtain_pair"),
    path("logout/", Logout.as_view(), name="logout"),
    path("employees/", Employees.as_view(), name="employees"),
    path("employees/assignable/", AssignableEmployees.as_view(), name="assignable_employees"),
    path("employees/<int:employee_id>/approval/",EmployeeApproval.as_view(), name="employee_approval"),
    path("employees/<int:employee_id>/role/",EmployeeRole.as_view(),name="employee_role"),
    path("employees/<int:employee_id>/deactivate/",EmployeeDeactivate.as_view(),name="employee_deactivate"),
    path("account/",Account.as_view(),name="account"),
    path("account/password/",PasswordChange.as_view(),name="password_change"),
    path("token/refresh/", TokenRefresh.as_view(), name="token_refresh"),
]
