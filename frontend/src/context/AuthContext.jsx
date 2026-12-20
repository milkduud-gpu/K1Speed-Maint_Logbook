import { createContext, useCallback, useContext, useEffect, useState } from "react";
import api, { tokenStorage } from "../api/axios";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    // A message for the login page, such as "please log in again". It lives here (not in the URL)
    // because logging out makes ProtectedRoute redirect to /login on its own.
    const [notice, setNotice] = useState("");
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
        loadUser()
            .catch((error) => {
                // Only drop the tokens if the server rejected them. A network
                // error should not log the user out.
                const status = error.response?.status;
                if (status === 401 || status === 403) tokenStorage.clear();
            })
            .finally(() => setLoading(false));
    }, [loadUser]);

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
        setNotice(typeof message === "string" ? message : "");
        setUser(null);
    }

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout, refreshUser: loadUser, notice, clearNotice: () => setNotice("") }}>
            {children}
        </AuthContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
    return useContext(AuthContext);
}
