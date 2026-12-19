import { useState } from "react";
import { Link } from "react-router-dom";
import { parseApiError } from "../api/axios";
import useKarts from "../hooks/useKarts";
import FormField from "./FormField";

// Same values and labels as MaintenanceLog.CATEGORY_CHOICES and PRIORITY_CHOICES in the backend.
const CATEGORIES = [
    { value: "steering", label: "Steering" },
    { value: "brakes", label: "Brakes" },
    { value: "electrical", label: "Electrical" },
    { value: "battery", label: "Battery" },
    { value: "motor", label: "Motor" },
    { value: "wheels_and_tires", label: "Wheels and Tires" },
    { value: "chassis", label: "Chassis" },
    { value: "bodywork", label: "Bodywork" },
    { value: "transponder", label: "Transponder" },
    { value: "preventive_maintenance", label: "Preventive Maintenance" },
    { value: "general", label: "General" },
];

const PRIORITIES = [
    { value: "low", label: "Low" },
    { value: "medium", label: "Medium" },
    { value: "high", label: "High" },
    { value: "urgent", label: "Urgent" },
];

const inputClass =
    "w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-hover";

// Shared form for creating and editing a maintenance log.
// `onSubmit(values)` should return a promise. If it throws an Axios error,
// the backend's messages are shown here.
// `kartLockedLabel`: once repairs have started the kart cannot change, so the edit page passes the
// kart's name here. The kart is then shown as plain text and left out of the request.
function MaintenanceLogForm({ initial, submitLabel, onSubmit, cancelTo, kartLockedLabel }) {
    const { karts, loading: kartsLoading, error: kartsError, retry: retryKarts } = useKarts();
    const [values, setValues] = useState({
        kart: initial?.kart ?? "",
        title: initial?.title ?? "",
        description: initial?.description ?? "",
        category: initial?.category ?? "general",
        priority: initial?.priority ?? "medium",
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
            const { kart, ...rest } = values;
            await onSubmit(kartLockedLabel ? rest : { ...rest, kart: Number(kart) });
        } catch (err) {
            const parsed = parseApiError(err);
            setFieldErrors(parsed.fields);
            setError(parsed.message);
            setSubmitting(false);
        }
    }

    // The kart list is only needed when the kart can be chosen.
    if (!kartLockedLabel && kartsLoading) {
        return <p className="text-dark-soft">Loading karts...</p>;
    }
    if (!kartLockedLabel && kartsError) {
        return (
            <div role="alert" className="bg-red-50 text-primary text-sm rounded p-3 flex items-center gap-4 max-w-lg">
                <p>{kartsError}</p>
                <button
                    onClick={retryKarts}
                    className="bg-white border border-gray-300 text-dark rounded px-3 py-1 font-medium hover:bg-surface"
                >
                    Try again
                </button>
            </div>
        );
    }
    if (!kartLockedLabel && karts.length === 0) {
        return (
            <p className="bg-white rounded-lg shadow p-4 text-sm text-dark-soft max-w-lg">
                There are no karts yet. A head mechanic needs to add a kart before a maintenance log can be created.
            </p>
        );
    }

    return (
        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 max-w-lg">
            {error && (
                <p role="alert" className="bg-red-50 text-primary text-sm rounded p-3 mb-4">
                    {error}
                </p>
            )}

            {kartLockedLabel ? (
                <div className="mb-4">
                    <p className="block text-sm font-medium mb-1">Kart</p>
                    <p className="text-sm">{kartLockedLabel}</p>
                    <p className="text-xs text-dark-soft mt-1">The kart cannot change after repairs have started.</p>
                </div>
            ) : (
                <div className="mb-4">
                    <label htmlFor="kart" className="block text-sm font-medium mb-1">
                        Kart
                    </label>
                    <select id="kart" name="kart" required value={values.kart} onChange={handleChange} className={inputClass}>
                        <option value="">Select a kart</option>
                        {karts.map((kart) => (
                            <option key={kart.id} value={kart.id}>
                                {kart.kart_type_display} {kart.kart_number}
                            </option>
                        ))}
                    </select>
                    {fieldErrors.kart && <p className="text-sm text-primary mt-1">{fieldErrors.kart}</p>}
                </div>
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
                    Description
                </label>
                <textarea
                    id="description"
                    name="description"
                    required
                    rows={4}
                    value={values.description}
                    onChange={handleChange}
                    className={inputClass}
                />
                {fieldErrors.description && <p className="text-sm text-primary mt-1">{fieldErrors.description}</p>}
            </div>

            <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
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
                <div>
                    <label htmlFor="priority" className="block text-sm font-medium mb-1">
                        Priority
                    </label>
                    <select
                        id="priority"
                        name="priority"
                        value={values.priority}
                        onChange={handleChange}
                        className={inputClass}
                    >
                        {PRIORITIES.map((priority) => (
                            <option key={priority.value} value={priority.value}>
                                {priority.label}
                            </option>
                        ))}
                    </select>
                    {fieldErrors.priority && <p className="text-sm text-primary mt-1">{fieldErrors.priority}</p>}
                </div>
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

export default MaintenanceLogForm;
