import { useAuth } from "../context/AuthContext";
import useDashboard from "../hooks/useDashboard";
import StatCard from "../components/StatCard";
import RecentActivity from "../components/RecentActivity";
import UpcomingEvents from "../components/UpcomingEvents";

function Dashboard() {
    const { user } = useAuth();
    const { data, loading, error, retry } = useDashboard();

    if (loading) {
        return <p className="text-dark-soft">Loading dashboard...</p>;
    }
    if (error) {
        return (
            <div role="alert" className="bg-red-50 text-primary text-sm rounded p-3 flex items-center gap-4">
                <p>{error}</p>
                <button
                    onClick={retry}
                    className="bg-white border border-gray-300 text-dark rounded px-3 py-1 font-medium hover:bg-surface"
                >
                    Try again
                </button>
            </div>
        );
    }

    // Mechanics only see their own tasks (the backend does this), so say so in the label.
    const mine = user.role === "mechanic" ? "My " : "";

    return (
        <div className="space-y-6">
            <h1 className="sr-only">Dashboard</h1>
            <div className="grid grid-cols-4 gap-4">
                <StatCard label={`${mine}open tasks`} value={data.tasks.todo} />
                <StatCard label={`${mine}tasks in progress`} value={data.tasks.in_progress} />
                <StatCard label="Awaiting approval" value={data.maintenance.pending_inspection} />
                <StatCard label="Karts in service" value={data.fleet.operational} />
            </div>
            <div className="grid grid-cols-2 gap-4">
                <RecentActivity items={data.recent_activity} />
                <UpcomingEvents events={data.upcoming_events} />
            </div>
        </div>
    );
}

export default Dashboard;
