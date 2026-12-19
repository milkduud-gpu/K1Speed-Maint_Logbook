import { useAuth } from "../context/AuthContext";

// Temporary placeholder. The real dashboard is Phase 4.
function Dashboard() {
    const { user } = useAuth();

    return (
        <div className="bg-white rounded-lg shadow p-6">
            <h1 className="text-2xl font-bold">Dashboard</h1>
            <p className="mt-2 text-dark-soft">
                Signed in as {user.first_name} {user.last_name} ({user.role}). Stat cards come in Phase 4.
            </p>
        </div>
    );
}

export default Dashboard;
