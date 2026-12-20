import { useEffect, useState } from "react";
import api, { parseApiError } from "../api/axios";

// Loads the photos of one maintenance log.
// 1. GET maintenance/{log}/photos/ gives the list (it has no image URL).
// 2. GET maintenance/{log}/photos/{id}/access/ gives a temporary image URL (valid 5 minutes).
// Returns { photos, loading, error, retry }. Each photo gets an `accessUrl`, or null if its URL
// could not be fetched. Call retry() to reload everything (also refreshes expired URLs).
function usePhotos(logId) {
    const [photos, setPhotos] = useState([]);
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
        // If the page is left before the requests finish, ignore the results.
        let cancelled = false;

        async function load() {
            const listResponse = await api.get(`maintenance/${logId}/photos/`);
            // One failed image URL should not hide the other photos, so use allSettled.
            const results = await Promise.allSettled(
                listResponse.data.map((photo) => api.get(`maintenance/${logId}/photos/${photo.id}/access/`)),
            );
            return listResponse.data.map((photo, index) => ({
                ...photo,
                accessUrl: results[index].status === "fulfilled" ? results[index].value.data.access_url : null,
            }));
        }

        load()
            .then((loaded) => {
                if (!cancelled) setPhotos(loaded);
            })
            .catch((err) => {
                if (!cancelled) setError(parseApiError(err).message || "Could not load the photos.");
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [logId, attempt]);

    return { photos, loading, error, retry };
}

export default usePhotos;
