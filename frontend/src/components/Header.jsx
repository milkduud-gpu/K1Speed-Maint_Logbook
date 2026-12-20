import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getPageTitle } from "../config/navItems";

// Dark top header: page area name on the left, user info and logout on the right.
function Header() {
    const { user, logout } = useAuth();
    const { pathname } = useLocation();

    return (
        <header className="bg-dark text-white flex items-center justify-between px-6 py-4 border-b border-dark-soft">
            <h2 className="text-lg font-semibold">{getPageTitle(pathname)}</h2>
            <div className="flex items-center gap-4">
                <Link to="/account" title="Account settings" className="text-right text-sm leading-tight hover:underline">
                    <p className="font-medium">
                        {user.first_name} {user.last_name}
                    </p>
                    <p className="text-gray-400 capitalize">{user.role.replace("_", " ")}</p>
                </Link>
                <button
                    onClick={() => logout()}
                    className="bg-primary hover:bg-primary-hover text-white rounded px-3 py-1.5 text-sm font-medium"
                >
                    Log out
                </button>
            </div>
        </header>
    );
}

export default Header;
