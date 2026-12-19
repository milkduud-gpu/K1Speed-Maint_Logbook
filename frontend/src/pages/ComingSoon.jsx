import { useLocation } from "react-router-dom";
import { getPageTitle } from "../config/navItems";

// Temporary page for sections that are built in later phases.
function ComingSoon() {
    const { pathname } = useLocation();

    return (
        <div className="bg-white rounded-lg shadow p-6">
            <h1 className="text-2xl font-bold">{getPageTitle(pathname)}</h1>
            <p className="mt-2 text-dark-soft">Coming in a later phase.</p>
        </div>
    );
}

export default ComingSoon;
