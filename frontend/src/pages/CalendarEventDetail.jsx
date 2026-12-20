import { Link, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import useCalendarEvent from "../hooks/useCalendarEvent";
import StatusBadge from "../components/StatusBadge";
import CalendarEventSync from "../components/CalendarEventSync";
import CalendarEventCancel from "../components/CalendarEventCancel";

// One row of the info card: small gray label above the value.
function Info({ label, children }) {
    return (
        <div>
            <dt className="text-sm text-dark-soft">{label}</dt>
            <dd className="mt-1 font-medium break-all">{children}</dd>
        </div>
    );
}

const formatDateTime = (value) => new Date(value).toLocaleString();

function CalendarEventDetail() {
    const { id } = useParams();
    const { user } = useAuth();
    const { event, loading, error, retry, notFound } = useCalendarEvent(id);

    return (
        <div className="space-y-4">
            <Link to="/calendar" className="text-sm text-primary font-medium hover:underline">
                ← Back to calendar
            </Link>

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

            {!loading && !error && event && (
                <>
                    <div className="flex items-center gap-3">
                        <h1 className="text-2xl font-bold">{event.title}</h1>
                        <StatusBadge type="event" value={event.status} />
                        {user.role === "head_mechanic" && event.status === "scheduled" && (
                            <Link
                                to={`/calendar/${event.id}/edit`}
                                className="ml-auto bg-white border border-gray-300 text-dark rounded px-3 py-1.5 text-sm font-medium hover:bg-surface"
                            >
                                Edit
                            </Link>
                        )}
                    </div>

                    <div className="bg-white rounded-lg shadow p-4">
                        <dl className="grid grid-cols-4 gap-4">
                            <Info label="Starts">{formatDateTime(event.start_time)}</Info>
                            <Info label="Ends">{formatDateTime(event.end_time)}</Info>
                            <Info label="Category">{event.category_display}</Info>
                            <Info label="Google Calendar">
                                <StatusBadge type="sync" value={event.sync_status} />
                            </Info>
                            <Info label="Kart">
                                {event.kart ? (
                                    <Link to={`/karts/${event.kart}`} className="text-primary hover:underline">
                                        {event.kart_name}
                                    </Link>
                                ) : (
                                    "—"
                                )}
                            </Info>
                            <Info label="Task">{event.task ? event.task_title : "—"}</Info>
                            <Info label="Assigned to">
                                {event.assigned_to ? (
                                    <span title={event.assigned_to_email}>
                                        {event.assigned_to_name || event.assigned_to_email}
                                    </span>
                                ) : (
                                    "—"
                                )}
                            </Info>
                            <Info label="Created by">
                                <span title={event.created_by_email}>
                                    {event.created_by_name || event.created_by_email}
                                </span>
                            </Info>
                            <Info label="Created">{formatDateTime(event.created_at)}</Info>
                            <Info label="Last updated">{formatDateTime(event.updated_at)}</Info>
                        </dl>
                        {event.description && (
                            <div className="mt-4">
                                <p className="text-sm text-dark-soft">Description</p>
                                <p className="mt-1 whitespace-pre-wrap">{event.description}</p>
                            </div>
                        )}
                    </div>

                    <CalendarEventSync event={event} onChanged={retry} />
                    <CalendarEventCancel event={event} onChanged={retry} />

                    {event.cancellation_reason && (
                        <div className="bg-white rounded-lg shadow p-4">
                            <h2 className="font-semibold">Cancellation reason</h2>
                            <p className="mt-2 whitespace-pre-wrap">{event.cancellation_reason}</p>
                        </div>
                    )}
                </>
            )}
        </div>
    );
}

export default CalendarEventDetail;
