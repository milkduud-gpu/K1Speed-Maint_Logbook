import { useState } from "react";
import api, { parseApiError } from "../api/axios";
import { ROLES } from "../config/employeeConfig";

const selectClass =
    "border border-gray-300 rounded px-2 py-1 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-hover";
const primaryButton =
    "bg-primary hover:bg-primary-hover text-white font-medium rounded px-3 py-1 text-sm disabled:opacity-60";
const plainButton =
    "bg-white border border-gray-300 text-dark font-medium rounded px-3 py-1 text-sm hover:bg-surface disabled:opacity-60";

// The buttons for one row of the Employees table. Each button calls one backend endpoint
// (approval, role or deactivate) and passes the updated employee back to the list.
// The backend enforces the rules (for example, you cannot change your own role); this only hides buttons.
function EmployeeActions({ employee, isSelf, onUpdated }) {
    const [role, setRole] = useState(employee.role || "");
    // Which action is waiting for "Confirm": "reject", "deactivate" or "".
    const [confirming, setConfirming] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    async function send(path, body, fallbackMessage) {
        setError("");
        setSubmitting(true);
        try {
            const response = await api.patch(`auth/employees/${employee.id}/${path}/`, body);
            setConfirming("");
            onUpdated(response.data);
        } catch (err) {
            const parsed = parseApiError(err);
            setError(parsed.message || Object.values(parsed.fields).join(" ") || fallbackMessage);
        } finally {
            setSubmitting(false);
        }
    }

    const roleSelect = (
        <select
            aria-label={`Role for ${employee.email}`}
            value={role}
            onChange={(e) => setRole(e.target.value)}
            disabled={submitting}
            className={selectClass}
        >
            {employee.account_status === "pending" && <option value="">Choose role</option>}
            {ROLES.map((r) => (
                <option key={r.value} value={r.value}>
                    {r.label}
                </option>
            ))}
        </select>
    );

    function confirmRow(action, label, onConfirm) {
        return confirming === action ? (
            <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{label}</span>
                <button onClick={onConfirm} disabled={submitting} className={primaryButton}>
                    {submitting ? "Saving..." : "Confirm"}
                </button>
                <button onClick={() => setConfirming("")} disabled={submitting} className={plainButton}>
                    Cancel
                </button>
            </div>
        ) : null;
    }

    let controls = null;

    if (employee.account_status === "pending") {
        controls =
            confirming === "reject" ? (
                confirmRow("reject", "Reject this registration?", () =>
                    send("approval", { action: "reject" }, "Could not reject the employee.")
                )
            ) : (
                <div className="flex items-center gap-2">
                    {roleSelect}
                    <button
                        onClick={() => send("approval", { action: "approve", role }, "Could not approve the employee.")}
                        disabled={submitting || !role}
                        className={primaryButton}
                    >
                        {submitting ? "Saving..." : "Approve"}
                    </button>
                    <button onClick={() => setConfirming("reject")} disabled={submitting} className={plainButton}>
                        Reject
                    </button>
                </div>
            );
    } else if (employee.account_status === "approved" && employee.is_active) {
        if (isSelf) {
            controls = <span className="text-sm text-dark-soft">This is you</span>;
        } else if (confirming === "deactivate") {
            controls = confirmRow("deactivate", "Deactivate this account?", () =>
                send("deactivate", undefined, "Could not deactivate the employee.")
            );
        } else {
            controls = (
                <div className="flex items-center gap-2">
                    {roleSelect}
                    <button
                        onClick={() => send("role", { role }, "Could not change the role.")}
                        disabled={submitting || role === employee.role}
                        className={plainButton}
                    >
                        {submitting ? "Saving..." : "Save role"}
                    </button>
                    <button onClick={() => setConfirming("deactivate")} disabled={submitting} className={plainButton}>
                        Deactivate
                    </button>
                </div>
            );
        }
    } else {
        // Rejected and deactivated accounts cannot be changed (the backend has no endpoint for it).
        controls = <span className="text-sm text-dark-soft">No actions</span>;
    }

    return (
        <div className="space-y-1">
            {controls}
            {error && (
                <p role="alert" className="text-primary text-xs">
                    {error}
                </p>
            )}
        </div>
    );
}

export default EmployeeActions;
