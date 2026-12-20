import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { parseApiError } from "../api/axios";
import AuthLayout from "../components/AuthLayout";
import FormField from "../components/FormField";

function Login() {
    const { user, login, notice, clearNotice } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    if (user) {
        return <Navigate to="/" replace />;
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        clearNotice();
        setSubmitting(true);
        try {
            await login(email, password);
            navigate("/", { replace: true });
        } catch (err) {
            if (err.response?.status === 401) {
                // The backend gives the same 401 for a wrong password and a pending account.
                setError(
                    "Invalid email or password, or your account has not been approved by a manager yet.",
                );
            } else {
                setError(parseApiError(err).message || "Login failed. Please try again.");
            }
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <AuthLayout title="Log in">
            <form onSubmit={handleSubmit}>
                {notice && (
                    <p
                        role={notice.error ? "alert" : "status"}
                        className={`text-sm rounded p-3 mb-4 ${
                            notice.error ? "bg-red-50 text-primary" : "bg-green-50 text-green-800"
                        }`}
                    >
                        {notice.text}
                    </p>
                )}
                {error && (
                    <p role="alert" className="bg-red-50 text-primary text-sm rounded p-3 mb-4">
                        {error}
                    </p>
                )}
                <FormField
                    label="Email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                />
                <FormField
                    label="Password"
                    name="password"
                    type="password"
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                />
                <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-primary hover:bg-primary-hover text-white font-medium rounded py-2 disabled:opacity-60"
                >
                    {submitting ? "Logging in..." : "Log in"}
                </button>
            </form>
            <p className="text-sm text-dark-soft mt-6 text-center">
                New employee?{" "}
                <Link to="/register" className="text-primary font-medium hover:underline">
                    Register
                </Link>
            </p>
        </AuthLayout>
    );
}

export default Login;
