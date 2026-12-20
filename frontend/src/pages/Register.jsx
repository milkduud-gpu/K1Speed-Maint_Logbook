import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { parseApiError } from "../api/axios";
import AuthLayout from "../components/AuthLayout";
import FormField from "../components/FormField";

function Register() {
    const { register } = useAuth();
    const [values, setValues] = useState({
        first_name: "",
        last_name: "",
        email: "",
        password: "",
    });
    const [fieldErrors, setFieldErrors] = useState({});
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [done, setDone] = useState(false);

    function handleChange(event) {
        setValues({ ...values, [event.target.name]: event.target.value });
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setFieldErrors({});
        setSubmitting(true);
        try {
            await register(values);
            setDone(true);
        } catch (err) {
            const parsed = parseApiError(err);
            setFieldErrors(parsed.fields);
            setError(parsed.message);
        } finally {
            setSubmitting(false);
        }
    }

    if (done) {
        return (
            <AuthLayout title="Registration received">
                <p className="text-sm mb-6">
                    Your account is pending approval. A manager must approve it and
                    assign your role before you can log in.
                </p>
                <Link to="/login" className="text-primary font-medium hover:underline text-sm">
                    Back to log in
                </Link>
            </AuthLayout>
        );
    }

    return (
        <AuthLayout title="Register">
            <form onSubmit={handleSubmit}>
                {error && (
                    <p role="alert" className="bg-red-50 text-primary text-sm rounded p-3 mb-4">
                        {error}
                    </p>
                )}
                <FormField
                    label="First name"
                    name="first_name"
                    required
                    value={values.first_name}
                    onChange={handleChange}
                    error={fieldErrors.first_name}
                />
                <FormField
                    label="Last name"
                    name="last_name"
                    required
                    value={values.last_name}
                    onChange={handleChange}
                    error={fieldErrors.last_name}
                />
                <FormField
                    label="Email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={values.email}
                    onChange={handleChange}
                    error={fieldErrors.email}
                />
                <FormField
                    label="Password"
                    name="password"
                    type="password"
                    autoComplete="new-password"
                    required
                    value={values.password}
                    onChange={handleChange}
                    error={fieldErrors.password}
                />
                <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-primary hover:bg-primary-hover text-white font-medium rounded py-2 disabled:opacity-60"
                >
                    {submitting ? "Submitting..." : "Register"}
                </button>
            </form>
            <p className="text-sm text-dark-soft mt-6 text-center">
                Already registered?{" "}
                <Link to="/login" className="text-primary font-medium hover:underline">
                    Log in
                </Link>
            </p>
        </AuthLayout>
    );
}

export default Register;
