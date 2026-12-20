import { useEffect, useState } from "react";
import api, { parseApiError } from "../api/axios";

// Loads GET /api/v1/calendar/ (all maintenance events, oldest first) when the component mounts.
// The server caches this list for 5 minutes and clears the cache after any change.
// Returns { events, loading, error, retry }.
function useCalendarEvents() {
    const [events, setEvents] = useState([]);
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

        api.get("calendar/")
            .then((response) => {
                if (!cancelled) setEvents(response.data);
            })
            .catch((err) => {
                if (!cancelled) {
                    setError(parseApiError(err).message || "Could not load the calendar.");
                }
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [attempt]);

    return { events, loading, error, retry };
}

export default useCalendarEvents;
