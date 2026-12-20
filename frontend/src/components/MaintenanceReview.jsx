import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import api, { parseApiError } from "../api/axios";

const inputClass =
    "w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-hover";

// Head mechanic review: approve or return a repair that is pending inspection, or cancel a log.
// Rules (same as the backend): approve and return need "pending inspection"; return and cancel
// need a reason; approved and cancelled logs are final. `onChanged` runs after a successful action.
function MaintenanceReview({ log, onChanged }) {
    const { user } = useAuth();
    const [reason, setReason] = useState("");
    const [fieldErrors, setFieldErrors] = useState({});
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const canReview = log.status === "open" || log.status === "in_progress" || log.status === "pending_inspection";
    if (user.role !== "head_mechanic" || !canReview) {
        return null;
    }

    const pending = log.status === "pending_inspection";
    const hasReason = reason.trim().length > 0;

    async function send(action) {
        setError("");
        setFieldErrors({});
        setSubmitting(true);
        try {
            const payload = { action };
            if (hasReason) payload.reason = reason.trim();
            await api.patch(`maintenance/${log.id}/review/`, payload);
            onChanged();
        } catch (err) {
            const parsed = parseApiError(err);
            setFieldErrors(parsed.fields);
            setError(parsed.message);
            setSubmitting(false);
        }
    }

    const primaryButton =
        "bg-primary hover:bg-primary-hover text-white font-medium rounded px-4 py-2 text-sm disabled:opacity-60";
    const secondaryButton =
        "bg-white border border-gray-300 text-dark rounded px-4 py-2 text-sm font-medium hover:bg-surface disabled:opacity-60";

    return (
        <div className="bg-white rounded-lg shadow p-4">
            <h2 className="font-semibold mb-3">Review</h2>
            {error && (
                <p role="alert" className="bg-red-50 text-primary text-sm rounded p-3 mb-4">
                    {error}
                </p>
            )}

            <label htmlFor="review_reason" className="block text-sm font-medium mb-1">
                {pending ? "Reason (optional for approval, required to return or cancel)" : "Reason (required to cancel)"}
            </label>
            <textarea
                id="review_reason"
                rows={3}
                maxLength={1000}
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className={inputClass}
            />
            {fieldErrors.reason && <p className="text-sm text-primary mt-1">{fieldErrors.reason}</p>}

            <div className="mt-4 flex items-center gap-3">
                {pending && (
                    <>
                        <button onClick={() => send("approve")} disabled={submitting} className={primaryButton}>
                            Approve
                        </button>
                        <button
                            onClick={() => send("return")}
                            disabled={submitting || !hasReason}
                            className={secondaryButton}
                        >
                            Return for more work
                        </button>
                    </>
                )}
                <button onClick={() => send("cancel")} disabled={submitting || !hasReason} className={secondaryButton}>
                    Cancel log
                </button>
            </div>
            {!pending && <p className="mt-3 text-xs text-dark-soft">Cancelling a log cannot be undone.</p>}
        </div>
    );
}

export default MaintenanceReview;
