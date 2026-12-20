import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import useMaintenanceLog from "../hooks/useMaintenanceLog";
import MaintenanceLogForm from "../components/MaintenanceLogForm";
import { canEditLog } from "../utils/maintenanceRules";
import Forbidden from "./Forbidden";

// Edit a maintenance log. The backend enforces who may edit and when.
function MaintenanceLogEdit() {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const { log, loading, error, retry, notFound } = useMaintenanceLog(id);

    if (user.role === "manager") {
        return <Forbidden />;
    }

    async function saveLog(values) {
        await api.patch(`maintenance/${id}/`, values);
        navigate(`/maintenance/${id}`);
    }

    return (
        <div className="space-y-4">
            <Link to={`/maintenance/${id}`} className="text-sm text-primary font-medium hover:underline">
                ← Back to log
            </Link>
            <h1 className="text-2xl font-bold">Edit maintenance log</h1>

            {loading && <p className="text-dark-soft">Loading maintenance log...</p>}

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

            {!loading && !error && log && !canEditLog(user, log) && (
                <p className="text-dark-soft">
                    {log.status === "open" || log.status === "in_progress"
                        ? "You can only edit your own maintenance logs."
                        : "This maintenance log can no longer be edited."}
                </p>
            )}

            {!loading && !error && log && canEditLog(user, log) && (
                <MaintenanceLogForm
                    initial={log}
                    submitLabel="Save changes"
                    cancelTo={`/maintenance/${id}`}
                    onSubmit={saveLog}
                    kartLockedLabel={log.status === "open" ? undefined : log.kart_name}
                />
            )}
        </div>
    );
}

export default MaintenanceLogEdit;
