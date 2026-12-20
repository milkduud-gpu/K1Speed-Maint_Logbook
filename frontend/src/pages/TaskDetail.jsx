import { Link, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import useTask from "../hooks/useTask";
import StatusBadge from "../components/StatusBadge";
import TaskProgress from "../components/TaskProgress";
import TaskReview from "../components/TaskReview";
import TaskDelete from "../components/TaskDelete";

// One row of the info card: small gray label above the value.
function Info({ label, children }) {
    return (
        <div>
            <dt className="text-sm text-dark-soft">{label}</dt>
            <dd className="mt-1 font-medium break-all">{children}</dd>
        </div>
    );
}

// A notes section. Only shown when the backend has text for it.
function Notes({ title, text }) {
    if (!text) return null;
    return (
        <div className="bg-white rounded-lg shadow p-4">
            <h2 className="font-semibold">{title}</h2>
            <p className="mt-2 whitespace-pre-wrap">{text}</p>
        </div>
    );
}

const formatDateTime = (value) => new Date(value).toLocaleString();
// due_date is "YYYY-MM-DD". Adding a time avoids a one-day shift from time zones.
const formatDate = (value) => new Date(`${value}T00:00:00`).toLocaleDateString();

function TaskDetail() {
    const { id } = useParams();
    const { user } = useAuth();
    const { task, loading, error, retry, notFound } = useTask(id);

    return (
        <div className="space-y-4">
            <Link to="/tasks" className="text-sm text-primary font-medium hover:underline">
                ← Back to tasks
            </Link>

            {loading && <p className="text-dark-soft">Loading task...</p>}

            {error && (
                <div role="alert" className="bg-red-50 text-primary text-sm rounded p-3 flex items-center gap-4">
                    <p>{error}</p>
                    {!notFound && (
                        <button
                            onClick={retry}
                            className="bg-white border border-gray-300 text-dark rounded px-3 py-1 font-medium hover:bg-surface"
                        >
                            Try again
                        </button>
                    )}
                </div>
            )}

            {!loading && !error && task && (
                <>
                    <div className="flex items-center gap-3">
                        <h1 className="text-2xl font-bold">{task.title}</h1>
                        <StatusBadge type="task" value={task.status} />
                        <StatusBadge type="priority" value={task.priority} />
                        {user.role === "head_mechanic" && task.status === "todo" && (
                            <Link
                                to={`/tasks/${task.id}/edit`}
                                className="ml-auto bg-white border border-gray-300 text-dark rounded px-3 py-1.5 text-sm font-medium hover:bg-surface"
                            >
                                Edit
                            </Link>
                        )}
                    </div>

                    <div className="bg-white rounded-lg shadow p-4">
                        <dl className="grid grid-cols-4 gap-4">
                            <Info label="Kart">
                                {task.kart ? (
                                    <Link to={`/karts/${task.kart}`} className="text-primary hover:underline">
                                        {task.kart_name}
                                    </Link>
                                ) : (
                                    "—"
                                )}
                            </Info>
                            <Info label="Category">{task.category_display}</Info>
                            <Info label="Assigned to">
                                <span title={task.assigned_to_email}>{task.assigned_to_name}</span>
                            </Info>
                            <Info label="Assigned by">
                                <span title={task.assigned_by_email}>{task.assigned_by_name}</span>
                            </Info>
                            <Info label="Due date">{task.due_date ? formatDate(task.due_date) : "—"}</Info>
                            <Info label="Created">{formatDateTime(task.created_at)}</Info>
                            <Info label="Last updated">{formatDateTime(task.updated_at)}</Info>
                            {task.started_at && <Info label="Started">{formatDateTime(task.started_at)}</Info>}
                            {task.completed_at && (
                                <Info label="Completed">
                                    {formatDateTime(task.completed_at)} by{" "}
                                    <span title={task.reviewed_by_email}>{task.reviewed_by_name}</span>
                                </Info>
                            )}
                        </dl>
                        <div className="mt-4">
                            <p className="text-sm text-dark-soft">Description</p>
                            <p className="mt-1 whitespace-pre-wrap">{task.description}</p>
                        </div>
                    </div>

                    <TaskProgress task={task} onChanged={retry} />
                    <TaskReview task={task} onChanged={retry} />
                    <TaskDelete task={task} />

                    <Notes title="Blocked reason" text={task.blocked_reason} />
                    <Notes title="Progress notes" text={task.progress_notes} />
                    <Notes title="Cancellation reason" text={task.cancellation_reason} />
                </>
            )}
        </div>
    );
}

export default TaskDetail;
