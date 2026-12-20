import { Link, useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../api/axios";
import useCalendarEvent from "../hooks/useCalendarEvent";
import EventForm from "../components/EventForm";
import Forbidden from "./Forbidden";

// Edit a calendar event. Head mechanic only, and only while the event is scheduled (the backend
// enforces both). The backend also updates the event in Google Calendar, so the sync status can change.
function CalendarEventEdit() {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const { event, loading, error, retry, notFound } = useCalendarEvent(id);

    if (user.role !== "head_mechanic") {
        return <Forbidden />;
    }

    async function saveEvent(values) {
        await api.patch(`calendar/${id}/`, values);
        navigate(`/calendar/${id}`);
    }

    return (
        <div className="space-y-4">
            <Link to={`/calendar/${id}`} className="text-sm text-primary font-medium hover:underline">
                ← Back to event
            </Link>
            <h1 className="text-2xl font-bold">Edit event</h1>

            {loading && <p className="text-dark-soft">Loading event...</p>}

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

            {!loading && !error && event && event.status !== "scheduled" && (
                <p className="text-dark-soft">Only scheduled events can be edited.</p>
            )}

            {!loading && !error && event && event.status === "scheduled" && (
                <EventForm initial={event} submitLabel="Save changes" cancelTo={`/calendar/${id}`} onSubmit={saveEvent} />
            )}
        </div>
    );
}

export default CalendarEventEdit;
