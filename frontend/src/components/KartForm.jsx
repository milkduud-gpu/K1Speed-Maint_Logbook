import { useState } from "react";
import { Link } from "react-router-dom";
import { parseApiError } from "../api/axios";
import FormField from "./FormField";

const TYPES = [
    { value: "adult", label: "Adult" },
    { value: "junior", label: "Junior" },
    { value: "super_leggero", label: "Super Leggero" },
];

const inputClass =
    "w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-hover";

// Shared form for creating and editing a kart (number, type, notes).
// `onSubmit(values)` should return a promise. If it throws an Axios error,
// the backend's messages are shown here. Used by the create page now and the edit page later.
function KartForm({ initial, submitLabel, onSubmit }) {
    const [values, setValues] = useState({
        kart_number: initial?.kart_number ?? "",
        kart_type: initial?.kart_type ?? "",
        notes: initial?.notes ?? "",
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
        setSubmitting(true);
        try {
            await onSubmit({ ...values, kart_number: Number(values.kart_number) });
        } catch (err) {
            const parsed = parseApiError(err);
            setFieldErrors(parsed.fields);
            setError(parsed.message);
            setSubmitting(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 max-w-lg">
            {error && (
                <p role="alert" className="bg-red-50 text-primary text-sm rounded p-3 mb-4">
                    {error}
                </p>
            )}
            <FormField
                label="Kart number"
                name="kart_number"
                type="number"
                min="1"
                required
                value={values.kart_number}
                onChange={handleChange}
                error={fieldErrors.kart_number}
            />
            <div className="mb-4">
                <label htmlFor="kart_type" className="block text-sm font-medium mb-1">
                    Type
                </label>
                <select
                    id="kart_type"
                    name="kart_type"
                    required
                    value={values.kart_type}
                    onChange={handleChange}
                    className={inputClass}
                >
                    <option value="">Select a type</option>
                    {TYPES.map((type) => (
                        <option key={type.value} value={type.value}>
                            {type.label}
                        </option>
                    ))}
                </select>
                {fieldErrors.kart_type && <p className="text-sm text-primary mt-1">{fieldErrors.kart_type}</p>}
            </div>
            <div className="mb-6">
                <label htmlFor="notes" className="block text-sm font-medium mb-1">
                    Notes (optional)
                </label>
                <textarea
                    id="notes"
                    name="notes"
                    rows={3}
                    value={values.notes}
                    onChange={handleChange}
                    className={inputClass}
                />
                {fieldErrors.notes && <p className="text-sm text-primary mt-1">{fieldErrors.notes}</p>}
            </div>
            <div className="flex items-center gap-4">
                <button
                    type="submit"
                    disabled={submitting}
                    className="bg-primary hover:bg-primary-hover text-white font-medium rounded px-4 py-2 text-sm disabled:opacity-60"
                >
                    {submitting ? "Saving..." : submitLabel}
                </button>
                <Link to="/karts" className="text-sm text-dark-soft hover:underline">
                    Cancel
                </Link>
            </div>
        </form>
    );
}

export default KartForm;
