// Label above the input, red focus ring, error text underneath.
function FormField({ label, name, error, ...inputProps }) {
    return (
        <div className="mb-4">
            <label htmlFor={name} className="block text-sm font-medium mb-1">
                {label}
            </label>
            <input
                id={name}
                name={name}
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-hover"
                {...inputProps}
            />
            {error && <p className="text-sm text-primary mt-1">{error}</p>}
        </div>
    );
}

export default FormField;
