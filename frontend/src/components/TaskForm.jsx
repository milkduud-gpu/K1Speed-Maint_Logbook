import { useState } from "react";
import { Link } from "react-router-dom";
import { parseApiError } from "../api/axios";
import useKarts from "../hooks/useKarts";
import useAssignableEmployees from "../hooks/useAssignableEmployees";
import FormField from "./FormField";

// Same values and labels as Task.CATEGORY_CHOICES and PRIORITY_CHOICES in the backend.
const CATEGORIES = [
    { value: "kart_repair", label: "Kart Repair" },
    { value: "preventive_maintenance", label: "Preventive Maintenance" },
    { value: "inspection", label: "Inspection" },
    { value: "shop_maintenance", label: "Shop Maintenance" },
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

const roleLabel = (role) => (role === "head_mechanic" ? "Head Mechanic" : "Mechanic");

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

// Shared form for creating and editing a task. `onSubmit(values)` should return a promise.
// If it throws an Axios error, the backend's messages are shown here.
function TaskForm({ initial, submitLabel, onSubmit, cancelTo }) {
    const karts = useKarts();
    const employees = useAssignableEmployees();
    const [values, setValues] = useState({
        title: initial?.title ?? "",
        description: initial?.description ?? "",
        category: initial?.category ?? "general",
        kart: initial?.kart ?? "",
        assigned_to: initial?.assigned_to ?? "",
        priority: initial?.priority ?? "medium",
        due_date: initial?.due_date ?? "",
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
            await onSubmit({
                ...values,
                // Kart and due date are optional: an empty box means "none".
                kart: values.kart ? Number(values.kart) : null,
                assigned_to: Number(values.assigned_to),
                due_date: values.due_date || null,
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
    if (employees.employees.length === 0) {
        return (
            <p className="bg-white rounded-lg shadow p-4 text-sm text-dark-soft max-w-lg">
                There are no employees who can be assigned tasks yet.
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

            <div className="mb-4">
                <label htmlFor="assigned_to" className="block text-sm font-medium mb-1">
                    Assign to
                </label>
                <select
                    id="assigned_to"
                    name="assigned_to"
                    required
                    value={values.assigned_to}
                    onChange={handleChange}
                    className={inputClass}
                >
                    <option value="">Select an employee</option>
                    {employees.employees.map((employee) => (
                        <option key={employee.id} value={employee.id}>
                            {employee.first_name} {employee.last_name} ({roleLabel(employee.role)})
                        </option>
                    ))}
                </select>
                {fieldErrors.assigned_to && <p className="text-sm text-primary mt-1">{fieldErrors.assigned_to}</p>}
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

            <div className="grid grid-cols-2 gap-4 mb-4">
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

            <div className="mb-6">
                <FormField
                    label="Due date (optional)"
                    name="due_date"
                    type="date"
                    value={values.due_date}
                    onChange={handleChange}
                    error={fieldErrors.due_date}
                />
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

export default TaskForm;
