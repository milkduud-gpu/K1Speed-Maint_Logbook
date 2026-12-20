import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import api, { parseApiError } from "../api/axios";

const inputClass =
    "w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-hover";
const primaryButton =
    "bg-primary hover:bg-primary-hover text-white font-medium rounded px-4 py-2 text-sm disabled:opacity-60";
const secondaryButton =
    "bg-white border border-gray-300 text-dark rounded px-4 py-2 text-sm font-medium hover:bg-surface disabled:opacity-60";

// Move a task forward: start, save notes, block, resume, submit for review.
// The backend only lets the person the task is assigned to do this (even for head mechanics),
// so the panel is shown only to the assignee. `onChanged` runs after a successful change.
function TaskProgress({ task, onChanged }) {
    const { user } = useAuth();
    const [notes, setNotes] = useState(task.progress_notes);
    const [blocking, setBlocking] = useState(false);
    const [blockedReason, setBlockedReason] = useState("");
    const [fieldErrors, setFieldErrors] = useState({});
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const isAssignee =
        (user.role === "mechanic" || user.role === "head_mechanic") && task.assigned_to === user.id;
    const canProgress = ["todo", "in_progress", "blocked"].includes(task.status);
    if (!isAssignee || !canProgress) {
        return null;
    }

    async function send(payload) {
        setError("");
        setFieldErrors({});
        setSubmitting(true);
        try {
            await api.patch(`tasks/${task.id}/progress/`, payload);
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
            <h2 className="font-semibold mb-3">My progress</h2>
            {error && (
                <p role="alert" className="bg-red-50 text-primary text-sm rounded p-3 mb-4">
                    {error}
                </p>
            )}

            {task.status === "todo" && (
                <div className="flex items-center gap-4">
                    <p className="text-sm text-dark-soft">You have not started this task.</p>
                    <button onClick={() => send({ status: "in_progress" })} disabled={submitting} className={primaryButton}>
                        {submitting ? "Starting..." : "Start task"}
                    </button>
                </div>
            )}

            {task.status === "blocked" && (
                <div className="flex items-center gap-4">
                    <p className="text-sm text-dark-soft">This task is blocked. Resume it when the problem is solved.</p>
                    <button onClick={() => send({ status: "in_progress" })} disabled={submitting} className={primaryButton}>
                        {submitting ? "Resuming..." : "Resume work"}
                    </button>
                </div>
            )}

            {task.status === "in_progress" && (
                <div>
                    <label htmlFor="progress_notes" className="block text-sm font-medium mb-1">
                        Progress notes
                    </label>
                    <textarea
                        id="progress_notes"
                        rows={4}
                        maxLength={5000}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        className={inputClass}
                    />
                    {fieldErrors.progress_notes && (
                        <p className="text-sm text-primary mt-1">{fieldErrors.progress_notes}</p>
                    )}

                    {blocking ? (
                        <div className="mt-4">
                            <label htmlFor="blocked_reason" className="block text-sm font-medium mb-1">
                                Why is this task blocked?
                            </label>
                            <input
                                id="blocked_reason"
                                type="text"
                                maxLength={1000}
                                value={blockedReason}
                                onChange={(e) => setBlockedReason(e.target.value)}
                                className={inputClass}
                            />
                            {fieldErrors.blocked_reason && (
                                <p className="text-sm text-primary mt-1">{fieldErrors.blocked_reason}</p>
                            )}
                            <div className="mt-3 flex items-center gap-3">
                                <button
                                    onClick={() =>
                                        send({
                                            status: "blocked",
                                            blocked_reason: blockedReason.trim(),
                                            progress_notes: notes,
                                        })
                                    }
                                    disabled={submitting || !blockedReason.trim()}
                                    className={primaryButton}
                                >
                                    Confirm blocked
                                </button>
                                <button
                                    onClick={() => {
                                        setBlocking(false);
                                        setBlockedReason("");
                                    }}
                                    disabled={submitting}
                                    className={secondaryButton}
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    ) : (
                        <div className="mt-4 flex items-center gap-3">
                            <button
                                onClick={() => send({ status: "in_progress", progress_notes: notes })}
                                disabled={submitting}
                                className={secondaryButton}
                            >
                                Save notes
                            </button>
                            <button onClick={() => setBlocking(true)} disabled={submitting} className={secondaryButton}>
                                Mark blocked
                            </button>
                            <button
                                onClick={() => send({ status: "pending_review", progress_notes: notes })}
                                disabled={submitting}
                                className={primaryButton}
                            >
                                Submit for review
                            </button>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export default TaskProgress;
