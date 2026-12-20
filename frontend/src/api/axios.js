import axios from "axios";

const BASE_URL = "/api/v1/";

// Where we keep the JWT tokens in the browser.
export const tokenStorage = {
    getAccess: () => localStorage.getItem("access_token"),
    getRefresh: () => localStorage.getItem("refresh_token"),
    set: ({ access, refresh }) => {
        if (access) localStorage.setItem("access_token", access);
        if (refresh) localStorage.setItem("refresh_token", refresh);
    },
    clear: () => {
        localStorage.removeItem("access_token");
        localStorage.removeItem("refresh_token");
    },
};

const api = axios.create({
    baseURL: BASE_URL,
    // Give up after 30 seconds so a dead server shows an error instead of loading forever.
    timeout: 30000,
    headers: {
        "Content-Type": "application/json",
    },
});

// 1. Attach the access token to every request.
api.interceptors.request.use((config) => {
    const access = tokenStorage.getAccess();
    if (access) {
        config.headers.Authorization = `Bearer ${access}`;
    }
    return config;
});

// 2. If the access token expired (401), refresh it once and retry.
// Only one refresh runs at a time, even if several requests fail together.
let refreshPromise = null;

function refreshAccessToken() {
    if (!refreshPromise) {
        // Plain axios (not `api`) so this call skips our interceptors.
        refreshPromise = axios
            .post(`${BASE_URL}auth/token/refresh/`, {
                refresh: tokenStorage.getRefresh(),
            })
            .then((response) => {
                tokenStorage.set(response.data);
                return response.data.access;
            })
            .finally(() => {
                refreshPromise = null;
            });
    }
    return refreshPromise;
}

api.interceptors.response.use(
    (response) => response,
    async (error) => {
        const original = error.config;
        const isAuthCall = original?.url?.startsWith("auth/login/")
            || original?.url?.startsWith("auth/register/")
            || original?.url?.startsWith("auth/token/refresh/");

        if (
            error.response?.status === 401
            && original
            && !original._retry
            && !isAuthCall
            && tokenStorage.getRefresh()
        ) {
            original._retry = true;
            try {
                const access = await refreshAccessToken();
                original.headers.Authorization = `Bearer ${access}`;
                return api(original);
            } catch (refreshError) {
                // Only end the session if the server rejected the refresh token.
                // If there was no response (network down), keep the tokens.
                if (refreshError.response) {
                    tokenStorage.clear();
                    window.dispatchEvent(new Event("auth:logout"));
                }
            }
        }
        return Promise.reject(error);
    },
);

// Turns a backend error into { fields: {name: "message"}, message: "general text" }.
export function parseApiError(error) {
    const data = error.response?.data;
    if (!data || typeof data !== "object") {
        return { fields: {}, message: "Could not reach the server. Please try again." };
    }
    // A plain validation error can arrive as a list of messages, e.g. ["Photos cannot be modified."].
    if (Array.isArray(data)) {
        return { fields: {}, message: data.join(" ") || "Something went wrong. Please try again." };
    }
    const fields = {};
    let message = data.detail || "";
    for (const [key, value] of Object.entries(data)) {
        if (key === "detail") continue;
        const text = Array.isArray(value) ? value.join(" ") : String(value);
        if (key === "non_field_errors") {
            // Errors about the whole form (not one field), such as "must make a unique set".
            message = message ? `${message} ${text}` : text;
        } else {
            fields[key] = text;
        }
    }
    if (!message && Object.keys(fields).length === 0) {
        message = "Something went wrong. Please try again.";
    }
    return { fields, message };
}

export default api;
