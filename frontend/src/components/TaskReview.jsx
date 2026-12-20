import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import api, { parseApiError } from "../api/axios";

const inputClass =
    "w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-hover";
const primaryButton =
    "bg-primary hover:bg-primary-hover text-white font-medium rounded px-4 py-2 text-sm disabled:opacity-60";
const secondaryButton =
    "bg-white border border-gray-300 text-dark rounded px-4 py-2 text-sm font-medium hover:bg-surface disabled:opacity-60";

// Head mechanic review: approve or return a task that is pending review, or cancel an open task.
// Rules (same as the backend): approve and return need "pending review"; return and cancel need a
// reason; completed and cancelled tasks are final. `onChanged` runs after a successful action.
function TaskReview({ task, onChanged }) {
    const { user } = useAuth();
    const [reason, setReason] = useState("");
    const [fieldErrors, setFieldErrors] = useState({});
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const canReview = ["todo", "in_progress", "blocked", "pending_review"].includes(task.status);
    if (user.role !== "head_mechanic" || !canReview) {
        return null;
    }

    const pending = task.status === "pending_review";
    const hasReason = reason.trim().length > 0;

    async function send(action) {
        setError("");
        setFieldErrors({});
        setSubmitting(true);
        try {
            const payload = { action };
            if (hasReason) payload.reason = reason.trim();
            await api.patch(`tasks/${task.id}/review/`, payload);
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
            <h2 className="font-semibold mb-3">Review</h2>
            {error && (
                <p role="alert" className="bg-red-50 text-primary text-sm rounded p-3 mb-4">
                    {error}
                </p>
            )}

            <label htmlFor="task_review_reason" className="block text-sm font-medium mb-1">
                {pending ? "Reason (optional for approval, required to return or cancel)" : "Reason (required to cancel)"}
            </label>
            <textarea
                id="task_review_reason"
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
                            Return to in progress
                        </button>
                    </>
                )}
                <button onClick={() => send("cancel")} disabled={submitting || !hasReason} className={secondaryButton}>
                    Cancel task
                </button>
            </div>
            {!pending && <p className="mt-3 text-xs text-dark-soft">Cancelling a task cannot be undone.</p>}
        </div>
    );
}

export default TaskReview;
