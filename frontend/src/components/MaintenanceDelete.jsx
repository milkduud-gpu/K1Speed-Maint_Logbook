import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api, { parseApiError } from "../api/axios";

// Delete a maintenance log. Head mechanic only, and only for logs that are still open and never
// started (same rule as the backend). Maintenance history is kept for everything else.
function MaintenanceDelete({ log }) {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [confirming, setConfirming] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    if (user.role !== "head_mechanic" || log.status !== "open" || log.started_at) {
        return null;
    }

    async function deleteLog() {
        setError("");
        setSubmitting(true);
        try {
            await api.delete(`maintenance/${log.id}/`);
            navigate("/maintenance");
        } catch (err) {
            setError(parseApiError(err).message || "Could not delete the maintenance log.");
            setSubmitting(false);
        }
    }

    return (
        <div className="bg-white rounded-lg shadow p-4">
            <h2 className="font-semibold">Delete log</h2>
            <p className="mt-1 text-sm text-dark-soft">
                Only logs where work has not started can be deleted. This cannot be undone.
            </p>
            {error && (
                <p role="alert" className="bg-red-50 text-primary text-sm rounded p-3 mt-3">
                    {error}
                </p>
            )}
            <div className="mt-3 flex items-center gap-3">
                {confirming ? (
                    <>
                        <span className="text-sm font-medium">Delete this log?</span>
                        <button
                            onClick={deleteLog}
                            disabled={submitting}
                            className="bg-primary hover:bg-primary-hover text-white font-medium rounded px-4 py-2 text-sm disabled:opacity-60"
                        >
                            {submitting ? "Deleting..." : "Confirm delete"}
                        </button>
                        <button
                            onClick={() => setConfirming(false)}
                            disabled={submitting}
                            className="bg-white border border-gray-300 text-dark rounded px-4 py-2 text-sm font-medium hover:bg-surface disabled:opacity-60"
                        >
                            Cancel
                        </button>
                    </>
                ) : (
                    <button
                        onClick={() => setConfirming(true)}
                        className="bg-white border border-gray-300 text-dark rounded px-4 py-2 text-sm font-medium hover:bg-surface"
                    >
                        Delete log
                    </button>
                )}
            </div>
        </div>
    );
}

export default MaintenanceDelete;
