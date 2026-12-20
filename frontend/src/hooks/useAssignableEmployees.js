import { useEffect, useState } from "react";
import api, { parseApiError } from "../api/axios";

// Loads GET /api/v1/auth/employees/assignable/: the active, approved mechanics and head mechanics
// a task can be assigned to. Head mechanics only (the backend answers 403 to everyone else).
// Returns { employees, loading, error, retry }.
function useAssignableEmployees() {
    const [employees, setEmployees] = useState([]);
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

        api.get("auth/employees/assignable/")
            .then((response) => {
                if (!cancelled) setEmployees(response.data);
            })
            .catch((err) => {
                if (!cancelled) {
                    setError(parseApiError(err).message || "Could not load the employee list.");
                }
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [attempt]);

    return { employees, loading, error, retry };
}

export default useAssignableEmployees;
