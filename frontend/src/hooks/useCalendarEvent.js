import { useEffect, useState } from "react";
import api, { parseApiError } from "../api/axios";

// Loads one calendar event: GET /api/v1/calendar/{id}/.
// Returns { event, loading, error, retry }. Call retry() to load it again
// (the retry-sync and cancel panels will use it after a change).
function useCalendarEvent(id) {
    const [event, setEvent] = useState(null);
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

        api.get(`calendar/${id}/`)
            .then((response) => {
                if (!cancelled) setEvent(response.data);
            })
            .catch((err) => {
                if (cancelled) return;
                setNotFound(err.response?.status === 404);
                setError(
                    err.response?.status === 404
                        ? "Event not found."
                        : parseApiError(err).message || "Could not load the event.",
                );
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [id, attempt]);

    return { event, loading, error, retry, notFound };
}

export default useCalendarEvent;
