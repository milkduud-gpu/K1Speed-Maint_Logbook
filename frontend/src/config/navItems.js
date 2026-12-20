// Single list of sidebar links. `roles` says who sees the link.
// Convenience only: the backend still enforces every permission.
// Role values match the backend User.role choices.
const ALL_ROLES = ["mechanic", "head_mechanic", "manager"];

export const navItems = [
    { label: "Dashboard", path: "/", roles: ALL_ROLES },
    { label: "Karts", path: "/karts", roles: ALL_ROLES },
    { label: "Maintenance", path: "/maintenance", roles: ALL_ROLES },
    { label: "Tasks", path: "/tasks", roles: ALL_ROLES },
    { label: "Calendar", path: "/calendar", roles: ALL_ROLES },
    { label: "Reports", path: "/reports", roles: ["head_mechanic", "manager"] },
    { label: "Employees", path: "/employees", roles: ["manager"] },
];

// The nav item a URL belongs to. Nested pages like /karts/5 belong to /karts.
export function findNavItem(pathname) {
    return navItems.find((item) =>
        item.path === "/"
            ? pathname === "/"
            : pathname === item.path || pathname.startsWith(`${item.path}/`),
    );
}

// Header title for a URL.
export function getPageTitle(pathname) {
    // The account page is reached from the header, not the sidebar.
    if (pathname === "/account") return "Account";
    const match = findNavItem(pathname);
    return match ? match.label : "K1 Speed";
}

// Returns only the links this role may see.
export function navItemsForRole(role) {
    return navItems.filter((item) => item.roles.includes(role));
}
