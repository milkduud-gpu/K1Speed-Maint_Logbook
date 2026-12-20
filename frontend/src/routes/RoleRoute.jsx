import { Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { findNavItem } from "../config/navItems";
import Forbidden from "../pages/Forbidden";

// Shows the 403 page if the user's role is not allowed for this section.
// Allowed roles come from navItems.js. Convenience only: the backend still enforces permissions.
function RoleRoute() {
    const { user } = useAuth();
    const { pathname } = useLocation();
    const item = findNavItem(pathname);

    if (item && !item.roles.includes(user.role)) {
        return <Forbidden />;
    }
    return <Outlet />;
}

export default RoleRoute;
