import StatusBadge from "./StatusBadge";

// White card listing the next scheduled maintenance events.
// `events` is dashboard.upcoming_events from the backend (up to 5).
function UpcomingEvents({ events }) {
    return (
        <div className="bg-white rounded-lg shadow">
            <h2 className="px-4 py-3 font-semibold border-b border-gray-200">Upcoming events</h2>
            {events.length === 0 ? (
                <p className="p-4 text-sm text-dark-soft">No upcoming events.</p>
            ) : (
                <ul className="divide-y divide-gray-200">
                    {events.map((event) => (
                        <li key={event.id} className="px-4 py-3 text-sm">
                            <div className="flex justify-between gap-4">
                                <p className="font-medium">
                                    {event.title}
                                    {event.kart && <span className="text-dark-soft"> · {event.kart}</span>}
                                </p>
                                <p className="text-dark-soft shrink-0">
                                    {new Date(event.start_time).toLocaleString()}
                                </p>
                            </div>
                            <div className="mt-1 flex items-center gap-2 text-dark-soft">
                                <span>Google Calendar:</span>
                                <StatusBadge type="sync" value={event.sync_status} />
                                {event.assigned_to && (
                                    <span title={event.assigned_to}>· {event.assigned_to_name || event.assigned_to}</span>
                                )}
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

export default UpcomingEvents;
