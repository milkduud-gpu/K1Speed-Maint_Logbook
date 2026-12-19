import { useState } from "react";
import { Link } from "react-router-dom";
import { parseApiError } from "../api/axios";
import useKarts from "../hooks/useKarts";
import useAssignableEmployees from "../hooks/useAssignableEmployees";
import FormField from "./FormField";

// Same values and labels as MaintenanceEvent.CATEGORY_CHOICES in the backend.
const CATEGORIES = [
    { value: "preventive_maintenance", label: "Preventive Maintenance" },
    { value: "kart_repair", label: "Kart Repair" },
    { value: "inspection", label: "Inspection" },
    { value: "shop_maintenance", label: "Shop Maintenance" },
    { value: "general", label: "General" },
];

const inputClass =
    "w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-hover";

const roleLabel = (role) => (role === "head_mechanic" ? "Head Mechanic" : "Mechanic");

// The API gives ISO times like "2026-12-19T15:00:00Z". A datetime-local box needs the browser's
// local time as "YYYY-MM-DDTHH:mm".
function toLocalInputValue(isoString) {
    if (!isoString) return "";
    const date = new Date(isoString);
    const pad = (n) => String(n).padStart(2, "0");
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

// Small "Try again" box used when one of the lists fails to load.
function LoadError({ message, onRetry }) {
    return (
        <div role="alert" className="bg-red-50 text-primary text-sm rounded p-3 flex items-center gap-4 max-w-lg">
            <p>{message}</p>
            <button
                onClick={onRetry}
                className="bg-white border border-gray-300 text-dark rounded px-3 py-1 font-medium hover:bg-surface"
            >
                Try again
            </button>
        </div>
    );
}

// Shared form for creating and editing a calendar event. `onSubmit(values)` should return a promise.
// If it throws an Axios error, the backend's messages are shown here.
function EventForm({ initial, submitLabel, onSubmit, cancelTo }) {
    const karts = useKarts();
    const employees = useAssignableEmployees();
    const [values, setValues] = useState({
        title: initial?.title ?? "",
        description: initial?.description ?? "",
        category: initial?.category ?? "general",
        kart: initial?.kart ?? "",
        assigned_to: initial?.assigned_to ?? "",
        start_time: toLocalInputValue(initial?.start_time),
        end_time: toLocalInputValue(initial?.end_time),
    });
    const [fieldErrors, setFieldErrors] = useState({});
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    function handleChange(event) {
        setValues({ ...values, [event.target.name]: event.target.value });
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setFieldErrors({});

        const start = new Date(values.start_time);
        const end = new Date(values.end_time);
        if (end <= start) {
            setFieldErrors({ end_time: "End time must be after start time." });
            return;
        }

        setSubmitting(true);
        try {
            await onSubmit({
                ...values,
                kart: values.kart ? Number(values.kart) : null,
                assigned_to: values.assigned_to ? Number(values.assigned_to) : null,
                // The browser's local time becomes a full ISO time with the correct offset.
                start_time: start.toISOString(),
                end_time: end.toISOString(),
            });
        } catch (err) {
            const parsed = parseApiError(err);
            setFieldErrors(parsed.fields);
            setError(parsed.message);
            setSubmitting(false);
        }
    }

    if (karts.loading || employees.loading) {
        return <p className="text-dark-soft">Loading form...</p>;
    }
    if (karts.error) {
        return <LoadError message={karts.error} onRetry={karts.retry} />;
    }
    if (employees.error) {
        return <LoadError message={employees.error} onRetry={employees.retry} />;
    }

    return (
        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 max-w-lg">
            {error && (
                <p role="alert" className="bg-red-50 text-primary text-sm rounded p-3 mb-4">
                    {error}
                </p>
            )}

            <FormField
                label="Title"
                name="title"
                required
                maxLength={200}
                value={values.title}
                onChange={handleChange}
                error={fieldErrors.title}
            />

            <div className="mb-4">
                <label htmlFor="description" className="block text-sm font-medium mb-1">
                    Description (optional)
                </label>
                <textarea
                    id="description"
                    name="description"
                    rows={3}
                    value={values.description}
                    onChange={handleChange}
                    className={inputClass}
                />
                {fieldErrors.description && <p className="text-sm text-primary mt-1">{fieldErrors.description}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4">
                <FormField
                    label="Starts"
                    name="start_time"
                    type="datetime-local"
                    required
                    value={values.start_time}
                    onChange={handleChange}
                    error={fieldErrors.start_time}
                />
                <FormField
                    label="Ends"
                    name="end_time"
                    type="datetime-local"
                    required
                    value={values.end_time}
                    onChange={handleChange}
                    error={fieldErrors.end_time}
                />
            </div>

            <div className="mb-4">
                <label htmlFor="category" className="block text-sm font-medium mb-1">
                    Category
                </label>
                <select
                    id="category"
                    name="category"
                    value={values.category}
                    onChange={handleChange}
                    className={inputClass}
                >
                    {CATEGORIES.map((category) => (
                        <option key={category.value} value={category.value}>
                            {category.label}
                        </option>
                    ))}
                </select>
                {fieldErrors.category && <p className="text-sm text-primary mt-1">{fieldErrors.category}</p>}
            </div>

            <div className="mb-4">
                <label htmlFor="kart" className="block text-sm font-medium mb-1">
                    Kart (optional)
                </label>
                <select id="kart" name="kart" value={values.kart} onChange={handleChange} className={inputClass}>
                    <option value="">No kart</option>
                    {karts.karts.map((kart) => (
                        <option key={kart.id} value={kart.id}>
                            {kart.kart_type_display} {kart.kart_number}
                        </option>
                    ))}
                </select>
                {fieldErrors.kart && <p className="text-sm text-primary mt-1">{fieldErrors.kart}</p>}
            </div>

            <div className="mb-6">
                <label htmlFor="assigned_to" className="block text-sm font-medium mb-1">
                    Assigned to (optional)
                </label>
                <select
                    id="assigned_to"
                    name="assigned_to"
                    value={values.assigned_to}
                    onChange={handleChange}
                    className={inputClass}
                >
                    <option value="">Nobody</option>
                    {employees.employees.map((employee) => (
                        <option key={employee.id} value={employee.id}>
                            {employee.first_name} {employee.last_name} ({roleLabel(employee.role)})
                        </option>
                    ))}
                </select>
                {fieldErrors.assigned_to && <p className="text-sm text-primary mt-1">{fieldErrors.assigned_to}</p>}
            </div>

            <div className="flex items-center gap-4">
                <button
                    type="submit"
                    disabled={submitting}
                    className="bg-primary hover:bg-primary-hover text-white font-medium rounded px-4 py-2 text-sm disabled:opacity-60"
                >
                    {submitting ? "Saving..." : submitLabel}
                </button>
                <Link to={cancelTo} className="text-sm text-dark-soft hover:underline">
                    Cancel
                </Link>
            </div>
        </form>
    );
}

export default EventForm;
