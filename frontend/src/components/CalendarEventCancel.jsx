import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import api, { parseApiError } from "../api/axios";

const inputClass =
    "w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-hover";

// Cancel a scheduled event with a required reason. Head mechanic only (same rule as the backend).
// The backend also removes the event from Google Calendar. `onChanged` runs after success.
function CalendarEventCancel({ event, onChanged }) {
    const { user } = useAuth();
    const [reason, setReason] = useState("");
    const [fieldErrors, setFieldErrors] = useState({});
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    if (user.role !== "head_mechanic" || event.status !== "scheduled") {
        return null;
    }

    async function cancelEvent() {
        setError("");
        setFieldErrors({});
        setSubmitting(true);
        try {
            await api.patch(`calendar/${event.id}/cancel/`, { reason: reason.trim() });
            onChanged();
        } catch (err) {
            const parsed = parseApiError(err);
            setFieldErrors(parsed.fields);
            setError(parsed.message);
            setSubmitting(false);
        }
    }

    return (
        <div className="bg-white rounded-lg shadow p-4">
            <h2 className="font-semibold mb-1">Cancel event</h2>
            <p className="text-sm text-dark-soft mb-3">
                Cancelling removes the event from Google Calendar. It cannot be undone.
            </p>
            {error && (
                <p role="alert" className="bg-red-50 text-primary text-sm rounded p-3 mb-3">
                    {error}
                </p>
            )}
            <label htmlFor="cancel_reason" className="block text-sm font-medium mb-1">
                Reason (required)
            </label>
            <textarea
                id="cancel_reason"
                rows={3}
                maxLength={1000}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className={inputClass}
            />
            {fieldErrors.reason && <p className="text-sm text-primary mt-1">{fieldErrors.reason}</p>}
            <button
                onClick={cancelEvent}
                disabled={submitting || !reason.trim()}
                className="mt-3 bg-white border border-gray-300 text-dark rounded px-4 py-2 text-sm font-medium hover:bg-surface disabled:opacity-60"
            >
                {submitting ? "Cancelling..." : "Cancel event"}
            </button>
        </div>
    );
}

export default CalendarEventCancel;
