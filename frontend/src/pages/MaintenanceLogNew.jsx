import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import MaintenanceLogForm from "../components/MaintenanceLogForm";
import Forbidden from "./Forbidden";

// Create a maintenance log. Mechanics and head mechanics only (the backend enforces this too).
function MaintenanceLogNew() {
    const { user } = useAuth();
    const navigate = useNavigate();

    if (user.role !== "mechanic" && user.role !== "head_mechanic") {
        return <Forbidden />;
    }

    async function createLog(values) {
        const response = await api.post("maintenance/", values);
        navigate(`/maintenance/${response.data.id}`);
    }

    return (
        <div className="space-y-4">
            <Link to="/maintenance" className="text-sm text-primary font-medium hover:underline">
                ← Back to maintenance
            </Link>
            <h1 className="text-2xl font-bold">New maintenance log</h1>
            <MaintenanceLogForm submitLabel="Create log" cancelTo="/maintenance" onSubmit={createLog} />
        </div>
    );
}

export default MaintenanceLogNew;
