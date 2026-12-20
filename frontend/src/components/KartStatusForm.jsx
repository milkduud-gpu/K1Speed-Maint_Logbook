import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import api, { parseApiError } from "../api/axios";

// Same values and labels as Kart.STATUS_CHOICES in the backend.
const STATUSES = [
    { value: "operational", label: "Operational" },
    { value: "needs_maintenance", label: "Needs Maintenance" },
    { value: "under_repair", label: "Under Repair" },
    { value: "out_of_service", label: "Out of Service" },
    { value: "pending_inspection", label: "Pending Inspection" },
];

const inputClass =
    "w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-hover";

// Change a kart's status with a required reason. `onChanged` runs after a successful change.
// Hiding things here is only a convenience: the backend enforces the same rules.
function KartStatusForm({ kart, onChanged }) {
    const { user } = useAuth();
    const [status, setStatus] = useState("");
    const [reason, setReason] = useState("");
    const [fieldErrors, setFieldErrors] = useState({});
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    // Managers cannot change status, and archived karts are locked.
    if (user.role === "manager" || kart.is_archived) {
        return null;
    }

    // "Operational" (return to service) is head mechanic only, and only from pending inspection.
    const canReturnToService = user.role === "head_mechanic" && kart.status === "pending_inspection";
    const options = STATUSES.filter((option) => {
        if (option.value === kart.status) return false;
        if (option.value === "operational") return canReturnToService;
        return true;
    });

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setFieldErrors({});
        setSubmitting(true);
        try {
            await api.patch(`karts/${kart.id}/status/`, { status, reason });
            onChanged();
        } catch (err) {
            const parsed = parseApiError(err);
            setFieldErrors(parsed.fields);
            setError(parsed.message);
            setSubmitting(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-4">
            <h2 className="font-semibold mb-3">Update status</h2>
            {error && (
                <p role="alert" className="bg-red-50 text-primary text-sm rounded p-3 mb-4">
                    {error}
                </p>
            )}
            <div className="grid grid-cols-3 gap-4">
                <div>
                    <label htmlFor="status" className="block text-sm font-medium mb-1">
                        New status
                    </label>
                    <select
                        id="status"
                        required
                        value={status}
                        onChange={(e) => setStatus(e.target.value)}
                        className={inputClass}
                    >
                        <option value="">Select a status</option>
                        {options.map((option) => (
                            <option key={option.value} value={option.value}>
                                {option.label}
                            </option>
                        ))}
                    </select>
                    {fieldErrors.status && <p className="text-sm text-primary mt-1">{fieldErrors.status}</p>}
                </div>
                <div className="col-span-2">
                    <label htmlFor="reason" className="block text-sm font-medium mb-1">
                        Reason
                    </label>
                    <textarea
                        id="reason"
                        required
                        rows={2}
                        maxLength={1000}
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        className={inputClass}
                    />
                    {fieldErrors.reason && <p className="text-sm text-primary mt-1">{fieldErrors.reason}</p>}
                </div>
            </div>
            <button
                type="submit"
                disabled={submitting}
                className="mt-4 bg-primary hover:bg-primary-hover text-white font-medium rounded px-4 py-2 text-sm disabled:opacity-60"
            >
                {submitting ? "Saving..." : "Update status"}
            </button>
        </form>
    );
}

export default KartStatusForm;
