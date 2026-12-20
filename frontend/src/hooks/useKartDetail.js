import { useEffect, useState } from "react";
import api, { parseApiError } from "../api/axios";

// Loads one kart and its status history together:
// GET /api/v1/karts/{id}/ and GET /api/v1/karts/{id}/history/.
// Returns { kart, history, loading, error, retry }. Call retry() to load again
// (the status form will use it after a change).
function useKartDetail(id) {
    const [kart, setKart] = useState(null);
    const [history, setHistory] = useState([]);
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
        // If the page is left before the requests finish, ignore the results.
        let cancelled = false;

        Promise.all([api.get(`karts/${id}/`), api.get(`karts/${id}/history/`)])
            .then(([kartResponse, historyResponse]) => {
                if (cancelled) return;
                setKart(kartResponse.data);
                setHistory(historyResponse.data);
            })
            .catch((err) => {
                if (cancelled) return;
                setNotFound(err.response?.status === 404);
                setError(
                    err.response?.status === 404
                        ? "Kart not found."
                        : parseApiError(err).message || "Could not load the kart.",
                );
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [id, attempt]);

    return { kart, history, loading, error, retry, notFound };
}

export default useKartDetail;
