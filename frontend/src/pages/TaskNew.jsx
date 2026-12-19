import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import TaskForm from "../components/TaskForm";
import Forbidden from "./Forbidden";

// Create a task. Head mechanic only (the backend enforces this too).
function TaskNew() {
    const { user } = useAuth();
    const navigate = useNavigate();

    if (user.role !== "head_mechanic") {
        return <Forbidden />;
    }

    async function createTask(values) {
        const response = await api.post("tasks/", values);
        navigate(`/tasks/${response.data.id}`);
    }

    return (
        <div className="space-y-4">
            <Link to="/tasks" className="text-sm text-primary font-medium hover:underline">
                ← Back to tasks
            </Link>
            <h1 className="text-2xl font-bold">New task</h1>
            <TaskForm submitLabel="Create task" cancelTo="/tasks" onSubmit={createTask} />
        </div>
    );
}

export default TaskNew;
