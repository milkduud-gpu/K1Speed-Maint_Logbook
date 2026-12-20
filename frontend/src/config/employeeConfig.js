// Same values and labels as User.ROLE_CHOICES and User.STATUS_CHOICES in the backend (user_app/models.py).
export const ROLES = [
    { value: "mechanic", label: "Mechanic" },
    { value: "head_mechanic", label: "Head Mechanic" },
    { value: "manager", label: "Manager" },
];

export const ACCOUNT_STATUSES = [
    { value: "pending", label: "Pending" },
    { value: "approved", label: "Approved" },
    { value: "rejected", label: "Rejected" },
    { value: "deactivated", label: "Deactivated" },
];
