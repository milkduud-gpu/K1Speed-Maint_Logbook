import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import useTask from "../hooks/useTask";
import TaskForm from "../components/TaskForm";
import Forbidden from "./Forbidden";

// Edit a task. Head mechanic only, and only while the task is To Do (the backend enforces both).
function TaskEdit() {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const { task, loading, error, retry, notFound } = useTask(id);

    if (user.role !== "head_mechanic") {
        return <Forbidden />;
    }

    async function saveTask(values) {
        await api.patch(`tasks/${id}/`, values);
        navigate(`/tasks/${id}`);
    }

    return (
        <div className="space-y-4">
            <Link to={`/tasks/${id}`} className="text-sm text-primary font-medium hover:underline">
                ← Back to task
            </Link>
            <h1 className="text-2xl font-bold">Edit task</h1>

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

            {!loading && !error && task && task.status !== "todo" && (
                <p className="text-dark-soft">Only To Do tasks can be edited.</p>
            )}

            {!loading && !error && task && task.status === "todo" && (
                <TaskForm initial={task} submitLabel="Save changes" cancelTo={`/tasks/${id}`} onSubmit={saveTask} />
            )}
        </div>
    );
}

export default TaskEdit;
