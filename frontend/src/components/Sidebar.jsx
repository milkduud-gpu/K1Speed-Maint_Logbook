import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { navItemsForRole } from "../config/navItems";
import Logo from "./Logo";

// Persistent dark left sidebar. Links are filtered by role (convenience only).
function Sidebar() {
    const { user } = useAuth();
    const items = navItemsForRole(user.role);

    return (
        <aside className="w-56 shrink-0 bg-dark text-white flex flex-col">
            <div className="px-4 py-5 border-b border-dark-soft">
                <Logo className="h-8" />
            </div>
            <nav className="flex flex-col gap-1 p-3">
                {items.map((item) => (
                    <NavLink
                        key={item.path}
                        to={item.path}
                        // "end" so the Dashboard link ("/") is not active on every page.
                        end={item.path === "/"}
                        className={({ isActive }) =>
                            `rounded px-3 py-2 text-sm font-medium ${
                                isActive
                                    ? "bg-primary text-white"
                                    : "text-gray-300 hover:bg-dark-soft hover:text-white"
                            }`
                        }
                    >
                        {item.label}
                    </NavLink>
                ))}
            </nav>
        </aside>
    );
}

export default Sidebar;
