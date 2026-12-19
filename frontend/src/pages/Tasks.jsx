import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import useTasks from "../hooks/useTasks";
import StatusBadge from "../components/StatusBadge";

// Same values and labels as Task.STATUS_CHOICES in the backend.
const STATUSES = [
    { value: "todo", label: "To Do" },
    { value: "in_progress", label: "In Progress" },
    { value: "blocked", label: "Blocked" },
    { value: "pending_review", label: "Pending Review" },
    { value: "completed", label: "Completed" },
    { value: "cancelled", label: "Cancelled" },
];

// Same meaning as "overdue" on the backend dashboard: past due and not finished or cancelled.
const OPEN_STATUSES = ["todo", "in_progress", "blocked", "pending_review"];

function todayString() {
    const now = new Date();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${now.getFullYear()}-${month}-${day}`;
}

// due_date is "YYYY-MM-DD". Adding a time avoids a one-day shift from time zones.
function formatDueDate(value) {
    return new Date(`${value}T00:00:00`).toLocaleDateString();
}

// Task list. Mechanics see only their own tasks (the backend filters them).
// Only head mechanics see "New task" (the backend enforces it too).
function Tasks() {
    const { user } = useAuth();
    const { tasks, loading, error, retry } = useTasks();
    // The API has no filters, so we filter the loaded list in the browser.
    const [statusFilter, setStatusFilter] = useState("");

    const visibleTasks = statusFilter ? tasks.filter((task) => task.status === statusFilter) : tasks;
    const today = todayString();

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold">{user.role === "mechanic" ? "My tasks" : "Tasks"}</h1>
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
                    {user.role === "head_mechanic" && (
                        <Link
                            to="/tasks/new"
                            className="bg-primary hover:bg-primary-hover text-white rounded px-4 py-2 text-sm font-medium"
                        >
                            New task
                        </Link>
                    )}
                </div>
            </div>

            {loading && <p className="text-dark-soft">Loading tasks...</p>}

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
                    {visibleTasks.length === 0 ? (
                        <p className="p-4 text-sm text-dark-soft">
                            {tasks.length === 0 ? "No tasks yet." : "No tasks match this status."}
                        </p>
                    ) : (
                        <table className="w-full text-sm text-left">
                            <thead className="bg-surface text-dark-soft">
                                <tr>
                                    <th className="px-4 py-3 font-medium">Title</th>
                                    <th className="px-4 py-3 font-medium">Kart</th>
                                    <th className="px-4 py-3 font-medium">Assigned to</th>
                                    <th className="px-4 py-3 font-medium">Priority</th>
                                    <th className="px-4 py-3 font-medium">Status</th>
                                    <th className="px-4 py-3 font-medium">Due</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {visibleTasks.map((task) => {
                                    const overdue =
                                        task.due_date && task.due_date < today && OPEN_STATUSES.includes(task.status);
                                    return (
                                        <tr key={task.id} className="hover:bg-surface">
                                            <td className="px-4 py-3 font-medium">
                                                <Link to={`/tasks/${task.id}`} className="text-primary hover:underline">
                                                    {task.title}
                                                </Link>
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap">{task.kart_name || "—"}</td>
                                            <td className="px-4 py-3" title={task.assigned_to_email}>
                                                {task.assigned_to_name}
                                            </td>
                                            <td className="px-4 py-3">
                                                <StatusBadge type="priority" value={task.priority} />
                                            </td>
                                            <td className="px-4 py-3">
                                                <StatusBadge type="task" value={task.status} />
                                            </td>
                                            <td
                                                className={`px-4 py-3 whitespace-nowrap ${
                                                    overdue ? "text-primary font-medium" : "text-dark-soft"
                                                }`}
                                            >
                                                {task.due_date ? formatDueDate(task.due_date) : "—"}
                                                {overdue && " (overdue)"}
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}
                </div>
            )}
        </div>
    );
}

export default Tasks;
