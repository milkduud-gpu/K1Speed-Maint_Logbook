import { useEffect, useState } from "react";
import api, { parseApiError } from "../api/axios";

// Loads one maintenance log: GET /api/v1/maintenance/{id}/.
// Returns { log, loading, error, retry }. Call retry() to load it again
// (the progress and review panels will use it after a change).
function useMaintenanceLog(id) {
    const [log, setLog] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    // Bumping this number makes the effect below run again.
    const [attempt, setAttempt] = useState(0);

    function retry() {
        setError("");
        setLoading(true);
        setAttempt((n) => n + 1);
    }

    useEffect(() => {
        // If the page is left before the request finishes, ignore the result.
        let cancelled = false;

        api.get(`maintenance/${id}/`)
            .then((response) => {
                if (!cancelled) setLog(response.data);
            })
            .catch((err) => {
                if (cancelled) return;
                setError(
                    err.response?.status === 404
                        ? "Maintenance log not found."
                        : parseApiError(err).message || "Could not load the maintenance log.",
                );
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [id, attempt]);

    return { log, loading, error, retry };
}

export default useMaintenanceLog;
