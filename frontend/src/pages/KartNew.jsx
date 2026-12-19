import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import KartForm from "../components/KartForm";
import Forbidden from "./Forbidden";

// Create a kart. Head mechanic only (the backend enforces this too).
function KartNew() {
    const { user } = useAuth();
    const navigate = useNavigate();

    if (user.role !== "head_mechanic") {
        return <Forbidden />;
    }

    async function createKart(values) {
        const response = await api.post("karts/", values);
        navigate(`/karts/${response.data.id}`);
    }

    return (
        <div className="space-y-4">
            <Link to="/karts" className="text-sm text-primary font-medium hover:underline">
                ← Back to karts
            </Link>
            <h1 className="text-2xl font-bold">Add kart</h1>
            <KartForm submitLabel="Add kart" onSubmit={createKart} />
        </div>
    );
}

export default KartNew;
