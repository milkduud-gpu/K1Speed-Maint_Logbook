import { createContext, useCallback, useContext, useEffect, useState } from "react";
import api, { tokenStorage } from "../api/axios";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    // A message for the login page, as { text, error }, such as "please log in again".
    // It lives here (not in the URL) because logging out makes ProtectedRoute redirect to /login on its own.
    const [notice, setNotice] = useState(null);
    // True while we check whether a saved token is still valid on page load.
    const [loading, setLoading] = useState(() => Boolean(tokenStorage.getAccess()));

    const loadUser = useCallback(async () => {
        const response = await api.get("auth/account/");
        setUser(response.data);
        return response.data;
    }, []);

    // Restore the session when the page loads.
    useEffect(() => {
        if (!tokenStorage.getAccess()) return;
        // If the page is left before the request finishes, ignore the result.
        let cancelled = false;
        api.get("auth/account/")
            .then((response) => {
                if (!cancelled) setUser(response.data);
            })
            .catch((error) => {
                if (cancelled) return;
                const status = error.response?.status;
                if (status === 401 || status === 403) {
                    // The server rejected the tokens, so drop them.
                    tokenStorage.clear();
                } else {
                    // A network or server error should not log the user out for good: the tokens stay,
                    // but the user lands on the login page, so tell them why.
                    setNotice({ text: "Could not reach the server. Please try again.", error: true });
                }
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });
        return () => {
            cancelled = true;
        };
    }, []);

    // The Axios client fires this when a token refresh fails.
    useEffect(() => {
        const handleLogout = () => setUser(null);
        window.addEventListener("auth:logout", handleLogout);
        return () => window.removeEventListener("auth:logout", handleLogout);
    }, []);

    async function login(email, password) {
        const response = await api.post("auth/login/", { email, password });
        tokenStorage.set(response.data);
        try {
            return await loadUser();
        } catch (error) {
            tokenStorage.clear();
            throw error;
        }
    }

    async function register(values) {
        const response = await api.post("auth/register/", values);
        return response.data;
    }

    async function logout(message = "") {
        try {
            await api.post("auth/logout/", { refresh: tokenStorage.getRefresh() });
        } catch {
            // Even if the server call fails, we still log out locally.
        }
        tokenStorage.clear();
        setNotice(typeof message === "string" && message ? { text: message, error: false } : null);
        setUser(null);
    }

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser: loadUser, notice, clearNotice: () => setNotice(null) }}>
            {children}
        </AuthContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
    return useContext(AuthContext);
}
