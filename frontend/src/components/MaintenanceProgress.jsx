import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import api, { parseApiError } from "../api/axios";

const inputClass =
    "w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-hover";

// Move a log forward: start work, save repair notes, submit for inspection.
// The backend only lets the person who created the log do this (even for head mechanics),
// so the panel is shown only to the creator. `onChanged` runs after a successful change.
function MaintenanceProgress({ log, onChanged }) {
    const { user } = useAuth();
    const [notes, setNotes] = useState(log.repair_notes);
    const [fieldErrors, setFieldErrors] = useState({});
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const isCreator =
        (user.role === "mechanic" || user.role === "head_mechanic") && log.created_by === user.id;
    if (!isCreator || (log.status !== "open" && log.status !== "in_progress")) {
        return null;
    }

    async function send(payload) {
        setError("");
        setFieldErrors({});
        setSubmitting(true);
        try {
            await api.patch(`maintenance/${log.id}/progress/`, payload);
            onChanged();
        } catch (err) {
            const parsed = parseApiError(err);
            setFieldErrors(parsed.fields);
            setError(parsed.message);
            setSubmitting(false);
        }
    }

    const secondaryButton =
        "bg-white border border-gray-300 text-dark rounded px-4 py-2 text-sm font-medium hover:bg-surface disabled:opacity-60";
    const primaryButton =
        "bg-primary hover:bg-primary-hover text-white font-medium rounded px-4 py-2 text-sm disabled:opacity-60";

    return (
        <div className="bg-white rounded-lg shadow p-4">
            <h2 className="font-semibold mb-3">Repair progress</h2>
            {error && (
                <p role="alert" className="bg-red-50 text-primary text-sm rounded p-3 mb-4">
                    {error}
                </p>
            )}

            {log.status === "open" ? (
                <div className="flex items-center gap-4">
                    <p className="text-sm text-dark-soft">Work has not started on this log.</p>
                    <button
                        onClick={() => send({ status: "in_progress" })}
                        disabled={submitting}
                        className={primaryButton}
                    >
                        {submitting ? "Starting..." : "Start work"}
                    </button>
                </div>
            ) : (
                <div>
                    <label htmlFor="repair_notes" className="block text-sm font-medium mb-1">
                        Repair notes
                    </label>
                    <textarea
                        id="repair_notes"
                        rows={4}
                        maxLength={5000}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className={inputClass}
                    />
                    {fieldErrors.repair_notes && (
                        <p className="text-sm text-primary mt-1">{fieldErrors.repair_notes}</p>
                    )}
                    <div className="mt-4 flex items-center gap-3">
                        <button
                            onClick={() => send({ status: "in_progress", repair_notes: notes })}
                            disabled={submitting}
                            className={secondaryButton}
                        >
                            Save notes
                        </button>
                        <button
                            onClick={() => send({ status: "pending_inspection", repair_notes: notes })}
                            disabled={submitting || !notes.trim()}
                            className={primaryButton}
                        >
                            Submit for inspection
                        </button>
                        {!notes.trim() && (
                            <span className="text-xs text-dark-soft">Repair notes are required before inspection.</span>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

export default MaintenanceProgress;
