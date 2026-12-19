import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Convenience only: the backend still enforces every permission.
function ProtectedRoute() {
    const { user, loading } = useAuth();

    if (loading) {
        return <p className="p-6 text-dark-soft">Loading...</p>;
    }
    if (!user) {
        return <Navigate to="/login" replace />;
    }
    return <Outlet />;
}

export default ProtectedRoute;
