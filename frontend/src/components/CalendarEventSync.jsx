import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import api, { parseApiError } from "../api/axios";

// Try the Google Calendar sync again. Head mechanic only, and only when the event is not synced
// (same rule as the backend). `onChanged` runs after a successful sync so the page can reload.
function CalendarEventSync({ event, onChanged }) {
    const { user } = useAuth();
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    if (user.role !== "head_mechanic" || event.sync_status === "synced") {
        return null;
    }

    async function retrySync() {
        setError("");
        setSubmitting(true);
        try {
            await api.post(`calendar/${event.id}/retry/`);
            onChanged();
        } catch (err) {
            // A failed sync answers 503 with { detail, event }, so only the message is shown.
            setError(parseApiError(err).message || "Google Calendar synchronization failed.");
            setSubmitting(false);
        }
    }

    return (
        <div className="bg-white rounded-lg shadow p-4">
            <h2 className="font-semibold">Google Calendar sync</h2>
            <p className="mt-1 text-sm text-dark-soft">
                This event is not in sync with Google Calendar. You can try the sync again.
            </p>
            {error && (
                <p role="alert" className="bg-red-50 text-primary text-sm rounded p-3 mt-3">
                    {error}
                </p>
            )}
            <button
                onClick={retrySync}
                disabled={submitting}
                className="mt-3 bg-primary hover:bg-primary-hover text-white font-medium rounded px-4 py-2 text-sm disabled:opacity-60"
            >
                {submitting ? "Syncing..." : "Retry sync"}
            </button>
        </div>
    );
}

export default CalendarEventSync;
