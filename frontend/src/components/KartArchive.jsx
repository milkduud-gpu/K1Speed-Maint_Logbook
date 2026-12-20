import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api, { parseApiError } from "../api/axios";

// Archive a kart (retire it). Head mechanic only, and only when the kart is out of service.
// Hiding it here is a convenience: the backend enforces the same rules.
function KartArchive({ kart }) {
    const { user } = useAuth();
    const navigate = useNavigate();
    const [confirming, setConfirming] = useState(false);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState("");

    if (user.role !== "head_mechanic" || kart.is_archived || kart.status !== "out_of_service") {
        return null;
    }

    async function archive() {
        setError("");
        setSubmitting(true);
        try {
            await api.patch(`karts/${kart.id}/archive/`);
            navigate("/karts");
        } catch (err) {
            setError(parseApiError(err).message || "Could not archive the kart.");
            setSubmitting(false);
        }
    }

    return (
        <div className="bg-white rounded-lg shadow p-4">
            <h2 className="font-semibold">Archive kart</h2>
            <p className="mt-1 text-sm text-dark-soft">
                Archiving removes this kart from the kart list. Its history is kept. There is no way to
                undo this from the app.
            </p>
            {error && (
                <p role="alert" className="bg-red-50 text-primary text-sm rounded p-3 mt-3">
                    {error}
                </p>
            )}
            <div className="mt-3 flex items-center gap-3">
                {confirming ? (
                    <>
                        <span className="text-sm font-medium">Archive this kart?</span>
                        <button
                            onClick={archive}
                            disabled={submitting}
                            className="bg-primary hover:bg-primary-hover text-white font-medium rounded px-4 py-2 text-sm disabled:opacity-60"
                        >
                            {submitting ? "Archiving..." : "Confirm archive"}
                        </button>
                        <button
                            onClick={() => setConfirming(false)}
                            disabled={submitting}
                            className="bg-white border border-gray-300 text-dark rounded px-4 py-2 text-sm font-medium hover:bg-surface disabled:opacity-60"
                        >
                            Cancel
                        </button>
                    </>
                ) : (
                    <button
                        onClick={() => setConfirming(true)}
                        className="bg-white border border-gray-300 text-dark rounded px-4 py-2 text-sm font-medium hover:bg-surface"
                    >
                        Archive kart
                    </button>
                )}
            </div>
        </div>
    );
}

export default KartArchive;
