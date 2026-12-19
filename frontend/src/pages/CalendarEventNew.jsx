import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import EventForm from "../components/EventForm";
import Forbidden from "./Forbidden";

// Create a calendar event. Head mechanic only (the backend enforces this too).
// The backend also adds the event to Google Calendar. If that fails, the event is still saved and
// its detail page shows the failed sync with a "Retry sync" button.
function CalendarEventNew() {
    const { user } = useAuth();
    const navigate = useNavigate();

    if (user.role !== "head_mechanic") {
        return <Forbidden />;
    }

    async function createEvent(values) {
        const response = await api.post("calendar/", values);
        navigate(`/calendar/${response.data.id}`);
    }

    return (
        <div className="space-y-4">
            <Link to="/calendar" className="text-sm text-primary font-medium hover:underline">
                ← Back to calendar
            </Link>
            <h1 className="text-2xl font-bold">New event</h1>
            <EventForm submitLabel="Create event" cancelTo="/calendar" onSubmit={createEvent} />
        </div>
    );
}

export default CalendarEventNew;
