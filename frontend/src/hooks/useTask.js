import { useEffect, useState } from "react";
import api, { parseApiError } from "../api/axios";

// Loads one task: GET /api/v1/tasks/{id}/.
// Mechanics only get tasks assigned to them. For any other task the backend answers 404.
// Returns { task, loading, error, retry }. Call retry() to load it again
// (the progress and review panels will use it after a change).
function useTask(id) {
    const [task, setTask] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    // True when the backend answered 404 (missing, or not yours). Trying again cannot help then.
    const [notFound, setNotFound] = useState(false);
    // Bumping this number makes the effect below run again.
    const [attempt, setAttempt] = useState(0);

    function retry() {
        setError("");
        setNotFound(false);
        setLoading(true);
        setAttempt((n) => n + 1);
    }

    useEffect(() => {
        // If the page is left before the request finishes, ignore the result.
        let cancelled = false;

        api.get(`tasks/${id}/`)
            .then((response) => {
                if (!cancelled) setTask(response.data);
            })
            .catch((err) => {
                if (cancelled) return;
                setNotFound(err.response?.status === 404);
                setError(
                    err.response?.status === 404
                        ? "Task not found."
                        : parseApiError(err).message || "Could not load the task.",
                );
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [id, attempt]);

    return { task, loading, error, retry, notFound };
}

export default useTask;
