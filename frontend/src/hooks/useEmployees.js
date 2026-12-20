import { useEffect, useState } from "react";
import api, { parseApiError } from "../api/axios";

// Loads GET /api/v1/auth/employees/ (manager only) when the component mounts.
// Returns { employees, loading, error, retry, replaceEmployee }.
// replaceEmployee swaps in the updated employee the backend sends back after an approve, role or deactivate action.
function useEmployees() {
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

    function replaceEmployee(updated) {
        setEmployees((list) => list.map((employee) => (employee.id === updated.id ? updated : employee)));
    }

    useEffect(() => {
        // If the page is left before the request finishes, ignore the result.
        let cancelled = false;

        api.get("auth/employees/")
            .then((response) => {
                if (!cancelled) setEmployees(response.data);
            })
            .catch((err) => {
                if (!cancelled) {
                    setError(parseApiError(err).message || "Could not load the employees.");
                }
            })
            .finally(() => {
                if (!cancelled) setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, [attempt]);

    return { employees, loading, error, retry, replaceEmployee };
}

export default useEmployees;
