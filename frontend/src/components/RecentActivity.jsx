import StatusBadge from "./StatusBadge";

// White card listing the latest maintenance log and kart status changes.
// `items` is dashboard.recent_activity from the backend (up to 5).
function RecentActivity({ items }) {
    return (
        <div className="bg-white rounded-lg shadow">
            <h2 className="px-4 py-3 font-semibold border-b border-gray-200">Recent activity</h2>
            {items.length === 0 ? (
                <p className="p-4 text-sm text-dark-soft">No recent activity.</p>
            ) : (
                <ul className="divide-y divide-gray-200">
                    {items.map((item) => (
                        // Ids can repeat across the two item types, so the key uses both.
                        <li key={`${item.type}-${item.id}`} className="px-4 py-3 text-sm">
                            <div className="flex justify-between gap-4">
                                <p className="font-medium">
                                    {item.title} <span className="text-dark-soft">· {item.kart}</span>
                                </p>
                                <p className="text-dark-soft shrink-0">
                                    {new Date(item.timestamp).toLocaleString()}
                                </p>
                            </div>
                            <div className="mt-1 flex items-center gap-2 text-dark-soft">
                                {item.type === "kart_status" ? (
                                    <>
                                        <StatusBadge type="kart" value={item.previous_status} />
                                        <span>→</span>
                                        <StatusBadge type="kart" value={item.status} />
                                    </>
                                ) : (
                                    <StatusBadge type="log" value={item.status} />
                                )}
                                {/* The server caches the dashboard for 60 seconds, so fall back to the email. */}
                                <span title={item.employee}>· {item.employee_name || item.employee}</span>
                            </div>
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

export default RecentActivity;
