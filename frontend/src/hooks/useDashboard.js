import { useEffect, useState } from "react";
import api, { parseApiError } from "../api/axios";

// Loads GET /api/v1/dashboard/ when the component mounts. Call retry() to load it again.
// Returns { data, loading, error, retry }. `data` has: fleet, maintenance, tasks,
// upcoming_events and recent_activity (see backend dashboard_app/services.py).
function useDashboard() {
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    // Bumping this number makes the effect below run again (used by retry).
    const [attempt, setAttempt] = useState(0);

    function retry() {
        setError("");
        setLoading(true);
        setAttempt((n) => n + 1);
    }

    useEffect(() => {
        // If the page is left before the request finishes, ignore the result.
        let cancelled = false;

        api.get("dashboard/")
            .then((response) => {
                if (!cancelled) setData(response.data);
            })
            .catch((err) => {
                if (!cancelled) {
                    setError(parseApiError(err).message || "Could not load the dashboard.");
                }
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [attempt]);

    return { data, loading, error, retry };
}

export default useDashboard;
