import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import api, { parseApiError } from "../api/axios";
import FormField from "../components/FormField";

const buttonClass =
    "bg-primary hover:bg-primary-hover text-white font-medium rounded px-4 py-2 text-sm disabled:opacity-60";

// Account settings for the logged-in employee: profile (name, email) and password change.
// Role and account status are read only. Employees cannot change their own role (the backend blocks it).
function Account() {
    const { user, logout, refreshUser } = useAuth();
    // The form you last clicked into. The other form hides its old messages so they do not look current.
    const [activeForm, setActiveForm] = useState("");

    // The backend signs you out of every device after an email or password change
    // (it blacklists all your refresh tokens), so we log out here. Clearing the user makes the
    // protected route send you to the login page, which shows the message.
    function signOutWithMessage(message) {
        return logout(message);
    }

    return (
        <div className="space-y-6">
            <h1 className="text-2xl font-bold">Account</h1>
            <ProfileForm
                user={user}
                refreshUser={refreshUser}
                onSignOut={signOutWithMessage}
                showMessages={activeForm !== "password"}
                onActivate={() => setActiveForm("profile")}
            />
            <PasswordForm
                onSignOut={signOutWithMessage}
                showMessages={activeForm !== "profile"}
                onActivate={() => setActiveForm("password")}
            />
        </div>
    );
}

function ProfileForm({ user, refreshUser, onSignOut, showMessages, onActivate }) {
    const [values, setValues] = useState({
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
        // Named differently from the password form's field so the two inputs get different ids.
        email_password: "",
    });
    const [fieldErrors, setFieldErrors] = useState({});
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [submitting, setSubmitting] = useState(false);

    // The backend asks for the current password only when the email changes.
    const emailChanged = values.email.trim() !== user.email;

    function handleChange(event) {
        setValues({ ...values, [event.target.name]: event.target.value });
        setSuccess("");
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setSuccess("");
        setFieldErrors({});
        setSubmitting(true);

        const body = {
            first_name: values.first_name.trim(),
            last_name: values.last_name.trim(),
            email: values.email.trim(),
        };
        if (emailChanged) body.current_password = values.email_password;

        try {
            await api.patch("auth/account/", body);
            if (emailChanged) {
                await onSignOut("Your email was changed. Please log in again with the new email.");
                return;
            }
            await refreshUser();
            setSuccess("Profile saved.");
        } catch (err) {
            const parsed = parseApiError(err);
            setFieldErrors(parsed.fields);
            setError(parsed.message);
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} onFocus={onActivate} className="bg-white rounded-lg shadow p-6 max-w-lg">
            <h2 className="font-semibold mb-4">Profile</h2>
            {showMessages && error && (
                <p role="alert" className="bg-red-50 text-primary text-sm rounded p-3 mb-4">
                    {error}
                </p>
            )}
            {showMessages && success && (
                <p role="status" className="bg-green-50 text-green-800 text-sm rounded p-3 mb-4">
                    {success}
                </p>
            )}
            <FormField
                label="First name"
                name="first_name"
                required
                value={values.first_name}
                onChange={handleChange}
                error={showMessages ? fieldErrors.first_name : undefined}
            />
            <FormField
                label="Last name"
                name="last_name"
                required
                value={values.last_name}
                onChange={handleChange}
                error={showMessages ? fieldErrors.last_name : undefined}
            />
            <FormField
                label="Email"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={values.email}
                onChange={handleChange}
                error={showMessages ? fieldErrors.email : undefined}
            />
            {emailChanged && (
                <>
                    <p className="text-sm text-dark-soft mb-3">
                        Changing your email signs you out everywhere. Enter your current password to confirm.
                    </p>
                    <FormField
                        label="Current password"
                        name="email_password"
                        type="password"
                        autoComplete="current-password"
                        required
                        value={values.email_password}
                        onChange={handleChange}
                        error={showMessages ? fieldErrors.current_password : undefined}
                    />
                </>
            )}
            <p className="text-sm text-dark-soft mb-4 capitalize">
                Role: {user.role.replace("_", " ")} (only a manager can change it)
            </p>
            <button type="submit" disabled={submitting} className={buttonClass}>
                {submitting ? "Saving..." : "Save profile"}
            </button>
        </form>
    );
}

function PasswordForm({ onSignOut, showMessages, onActivate }) {
    const [values, setValues] = useState({ current_password: "", new_password: "", confirm_password: "" });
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
            await api.post("auth/account/password/", values);
            await onSignOut("Your password was changed. Please log in again with the new password.");
        } catch (err) {
            const parsed = parseApiError(err);
            setFieldErrors(parsed.fields);
            setError(parsed.message);
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} onFocus={onActivate} className="bg-white rounded-lg shadow p-6 max-w-lg">
            <h2 className="font-semibold mb-1">Change password</h2>
            <p className="text-sm text-dark-soft mb-4">You will be signed out everywhere after changing it.</p>
            {showMessages && error && (
                <p role="alert" className="bg-red-50 text-primary text-sm rounded p-3 mb-4">
                    {error}
                </p>
            )}
            <FormField
                label="Current password"
                name="current_password"
                type="password"
                autoComplete="current-password"
                required
                value={values.current_password}
                onChange={handleChange}
                error={showMessages ? fieldErrors.current_password : undefined}
            />
            <FormField
                label="New password"
                name="new_password"
                type="password"
                autoComplete="new-password"
                required
                value={values.new_password}
                onChange={handleChange}
                error={showMessages ? fieldErrors.new_password : undefined}
            />
            <FormField
                label="Confirm new password"
                name="confirm_password"
                type="password"
                autoComplete="new-password"
                required
                value={values.confirm_password}
                onChange={handleChange}
                error={showMessages ? fieldErrors.confirm_password : undefined}
            />
            <button type="submit" disabled={submitting} className={buttonClass}>
                {submitting ? "Saving..." : "Change password"}
            </button>
        </form>
    );
}

export default Account;
