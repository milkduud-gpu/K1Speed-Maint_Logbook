import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import useKartDetail from "../hooks/useKartDetail";
import KartForm from "../components/KartForm";
import Forbidden from "./Forbidden";

// Edit a kart's number, type and notes. Head mechanic only (the backend enforces this too).
function KartEdit() {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const { kart, loading, error, retry, notFound } = useKartDetail(id);

    if (user.role !== "head_mechanic") {
        return <Forbidden />;
    }

    async function saveKart(values) {
        await api.patch(`karts/${id}/`, values);
        navigate(`/karts/${id}`);
    }

    return (
        <div className="space-y-4">
            <Link to={`/karts/${id}`} className="text-sm text-primary font-medium hover:underline">
                ← Back to kart
            </Link>
            <h1 className="text-2xl font-bold">Edit kart</h1>

            {loading && <p className="text-dark-soft">Loading kart...</p>}

            {error && (
                <div role="alert" className="bg-red-50 text-primary text-sm rounded p-3 flex items-center gap-4">
                    <p>{error}</p>
                    {!notFound && (
                        <button
                            onClick={retry}
                            className="bg-white border border-gray-300 text-dark rounded px-3 py-1 font-medium hover:bg-surface"
                        >
                            Try again
                        </button>
                    )}
                </div>
            )}

            {!loading && !error && kart && kart.is_archived && (
                <p className="text-dark-soft">Archived karts cannot be edited.</p>
            )}

            {!loading && !error && kart && !kart.is_archived && (
                <KartForm initial={kart} submitLabel="Save changes" onSubmit={saveKart} />
            )}
        </div>
    );
}

export default KartEdit;
