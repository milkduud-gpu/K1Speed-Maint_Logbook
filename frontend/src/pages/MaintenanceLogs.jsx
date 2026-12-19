import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import useMaintenanceLogs from "../hooks/useMaintenanceLogs";
import StatusBadge from "../components/StatusBadge";

// Same values and labels as MaintenanceLog.STATUS_CHOICES in the backend.
const STATUSES = [
    { value: "open", label: "Open" },
    { value: "in_progress", label: "In Progress" },
    { value: "pending_inspection", label: "Pending Inspection" },
    { value: "approved", label: "Approved" },
    { value: "cancelled", label: "Cancelled" },
];

// Maintenance log list. Mechanics and head mechanics can create logs (the backend enforces it too).
function MaintenanceLogs() {
    const { user } = useAuth();
    const { logs, loading, error, retry } = useMaintenanceLogs();
    // The API has no filters, so we filter the loaded list in the browser.
    const [statusFilter, setStatusFilter] = useState("");

    const canCreate = user.role === "mechanic" || user.role === "head_mechanic";
    const visibleLogs = statusFilter ? logs.filter((log) => log.status === statusFilter) : logs;

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold">Maintenance logs</h1>
                <div className="flex items-center gap-3">
                    <select
                        aria-label="Filter by status"
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="border border-gray-300 rounded px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-hover"
                    >
                        <option value="">All statuses</option>
                        {STATUSES.map((status) => (
                            <option key={status.value} value={status.value}>
                                {status.label}
                            </option>
                        ))}
                    </select>
                    {canCreate && (
                        <Link
                            to="/maintenance/new"
                            className="bg-primary hover:bg-primary-hover text-white rounded px-4 py-2 text-sm font-medium"
                        >
                            New log
                        </Link>
                    )}
                </div>
            </div>

            {loading && <p className="text-dark-soft">Loading maintenance logs...</p>}

            {error && (
                <div role="alert" className="bg-red-50 text-primary text-sm rounded p-3 flex items-center gap-4">
                    <p>{error}</p>
                    <button
                        onClick={retry}
                        className="bg-white border border-gray-300 text-dark rounded px-3 py-1 font-medium hover:bg-surface"
                    >
                        Try again
                    </button>
                </div>
            )}

            {!loading && !error && (
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    {visibleLogs.length === 0 ? (
                        <p className="p-4 text-sm text-dark-soft">
                            {logs.length === 0 ? "No maintenance logs yet." : "No logs match this status."}
                        </p>
                    ) : (
                        <table className="w-full text-sm text-left">
                            <thead className="bg-surface text-dark-soft">
                                <tr>
                                    <th className="px-4 py-3 font-medium">Kart</th>
                                    <th className="px-4 py-3 font-medium">Title</th>
                                    <th className="px-4 py-3 font-medium">Category</th>
                                    <th className="px-4 py-3 font-medium">Priority</th>
                                    <th className="px-4 py-3 font-medium">Status</th>
                                    <th className="px-4 py-3 font-medium">Created</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {visibleLogs.map((log) => (
                                    <tr key={log.id} className="hover:bg-surface">
                                        <td className="px-4 py-3 whitespace-nowrap">{log.kart_name}</td>
                                        <td className="px-4 py-3 font-medium">
                                            <Link to={`/maintenance/${log.id}`} className="text-primary hover:underline">
                                                {log.title}
                                            </Link>
                                        </td>
                                        <td className="px-4 py-3">{log.category_display}</td>
                                        <td className="px-4 py-3">
                                            <StatusBadge type="priority" value={log.priority} />
                                        </td>
                                        <td className="px-4 py-3">
                                            <StatusBadge type="log" value={log.status} />
                                        </td>
                                        <td className="px-4 py-3 whitespace-nowrap text-dark-soft">
                                            {new Date(log.created_at).toLocaleDateString()}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            )}
        </div>
    );
}

export default MaintenanceLogs;
