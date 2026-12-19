import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import useCalendarEvents from "../hooks/useCalendarEvents";
import StatusBadge from "../components/StatusBadge";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MAX_CHIPS_PER_DAY = 3;
const UPCOMING_LIMIT = 10;

// Chip colors match the event status badge colors.
const CHIP_COLORS = {
    scheduled: "bg-blue-100 text-blue-800",
    completed: "bg-green-100 text-green-800",
    cancelled: "bg-gray-200 text-gray-500 line-through",
};

// "2026-12-19" in the browser's local time. Used to put events on the right day.
function dayKey(date) {
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${date.getFullYear()}-${month}-${day}`;
}

const formatTime = (value) => new Date(value).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });

// The 6 weeks (42 days) shown for a month, starting on the Sunday on or before the 1st.
function monthDays(monthStart) {
    const first = new Date(monthStart.getFullYear(), monthStart.getMonth(), 1);
    const gridStart = new Date(first.getFullYear(), first.getMonth(), 1 - first.getDay());
    return Array.from({ length: 42 }, (_, i) => new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + i));
}

// Calendar of maintenance events: a month grid plus a list of upcoming events.
// Events appear on their start day only. Only head mechanics see "New event" (the backend enforces it too).
function Calendar() {
    const { user } = useAuth();
    const { events, loading, error, retry } = useCalendarEvents();
    const [monthStart, setMonthStart] = useState(() => {
        const now = new Date();
        return new Date(now.getFullYear(), now.getMonth(), 1);
    });
    const [showCancelled, setShowCancelled] = useState(false);
    // "Now" is read once when the page opens (calling Date during render is not allowed in React).
    const [now] = useState(() => new Date());

    const shownEvents = showCancelled ? events : events.filter((event) => event.status !== "cancelled");

    // The API gives a flat list, so group the events by start day in the browser.
    const eventsByDay = {};
    for (const event of shownEvents) {
        const key = dayKey(new Date(event.start_time));
        (eventsByDay[key] ||= []).push(event);
    }

    const todayKey = dayKey(now);
    const upcoming = events
        .filter((event) => event.status === "scheduled" && new Date(event.start_time) >= now)
        .slice(0, UPCOMING_LIMIT);

    function moveMonth(offset) {
        setMonthStart(new Date(monthStart.getFullYear(), monthStart.getMonth() + offset, 1));
    }

    const days = monthDays(monthStart);
    const buttonClass =
        "bg-white border border-gray-300 text-dark rounded px-3 py-1.5 text-sm font-medium hover:bg-surface";

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold">Calendar</h1>
                {user.role === "head_mechanic" && (
                    <Link
                        to="/calendar/new"
                        className="bg-primary hover:bg-primary-hover text-white rounded px-4 py-2 text-sm font-medium"
                    >
                        New event
                    </Link>
                )}
            </div>

            {loading && <p className="text-dark-soft">Loading calendar...</p>}

            {error && (
                <div role="alert" className="bg-red-50 text-primary text-sm rounded p-3 flex items-center gap-4">
                    <p>{error}</p>
                    <button
                        onClick={retry}
                        className="bg-white border border-gray-300 text-dark rounded px-3 py-1 font-medium hover:bg-surface"
                    >
                        Try again
                    </button>
                </div>
            )}

            {!loading && !error && (
                <>
                    <div className="bg-white rounded-lg shadow">
                        <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
                            <h2 className="font-semibold">
                                {monthStart.toLocaleDateString(undefined, { month: "long", year: "numeric" })}
                            </h2>
                            <div className="flex items-center gap-3">
                                <label className="flex items-center gap-2 text-sm text-dark-soft">
                                    <input
                                        type="checkbox"
                                        checked={showCancelled}
                                        onChange={(e) => setShowCancelled(e.target.checked)}
                                    />
                                    Show cancelled
                                </label>
                                <button onClick={() => moveMonth(-1)} className={buttonClass} aria-label="Previous month">
                                    ←
                                </button>
                                <button
                                    onClick={() => {
                                        const today = new Date();
                                        setMonthStart(new Date(today.getFullYear(), today.getMonth(), 1));
                                    }}
                                    className={buttonClass}
                                >
                                    Today
                                </button>
                                <button onClick={() => moveMonth(1)} className={buttonClass} aria-label="Next month">
                                    →
                                </button>
                            </div>
                        </div>

                        <div className="grid grid-cols-7 text-xs font-medium text-dark-soft bg-surface">
                            {WEEKDAYS.map((weekday) => (
                                <div key={weekday} className="px-2 py-2 text-center">
                                    {weekday}
                                </div>
                            ))}
                        </div>
                        <div className="grid grid-cols-7">
                            {days.map((date) => {
                                const key = dayKey(date);
                                const dayEvents = eventsByDay[key] || [];
                                const inMonth = date.getMonth() === monthStart.getMonth();
                                return (
                                    <div
                                        key={key}
                                        className={`min-h-24 border-t border-l border-gray-200 p-1.5 ${
                                            inMonth ? "bg-white" : "bg-surface"
                                        }`}
                                    >
                                        <p
                                            className={`text-xs mb-1 ${
                                                key === todayKey
                                                    ? "inline-block bg-primary text-white rounded-full px-1.5 font-medium"
                                                    : inMonth
                                                      ? "text-dark"
                                                      : "text-gray-400"
                                            }`}
                                        >
                                            {date.getDate()}
                                        </p>
                                        <ul className="space-y-1">
                                            {dayEvents.slice(0, MAX_CHIPS_PER_DAY).map((event) => (
                                                <li key={event.id}>
                                                    <Link
                                                        to={`/calendar/${event.id}`}
                                                        title={event.title}
                                                        className={`block truncate rounded px-1.5 py-0.5 text-xs ${
                                                            CHIP_COLORS[event.status] || CHIP_COLORS.scheduled
                                                        }`}
                                                    >
                                                        {formatTime(event.start_time)} {event.title}
                                                    </Link>
                                                </li>
                                            ))}
                                            {dayEvents.length > MAX_CHIPS_PER_DAY && (
                                                <li className="text-xs text-dark-soft px-1.5">
                                                    +{dayEvents.length - MAX_CHIPS_PER_DAY} more
                                                </li>
                                            )}
                                        </ul>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow overflow-hidden">
                        <h2 className="px-4 py-3 font-semibold border-b border-gray-200">Upcoming events</h2>
                        {upcoming.length === 0 ? (
                            <p className="p-4 text-sm text-dark-soft">No upcoming events.</p>
                        ) : (
                            <table className="w-full text-sm text-left">
                                <thead className="bg-surface text-dark-soft">
                                    <tr>
                                        <th className="px-4 py-3 font-medium">When</th>
                                        <th className="px-4 py-3 font-medium">Event</th>
                                        <th className="px-4 py-3 font-medium">Kart</th>
                                        <th className="px-4 py-3 font-medium">Category</th>
                                        <th className="px-4 py-3 font-medium">Google Calendar</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {upcoming.map((event) => (
                                        <tr key={event.id} className="hover:bg-surface">
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                {new Date(event.start_time).toLocaleString()}
                                            </td>
                                            <td className="px-4 py-3 font-medium">
                                                <Link to={`/calendar/${event.id}`} className="text-primary hover:underline">
                                                    {event.title}
                                                </Link>
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap">{event.kart_name || "—"}</td>
                                            <td className="px-4 py-3">{event.category_display}</td>
                                            <td className="px-4 py-3">
                                                <StatusBadge type="sync" value={event.sync_status} />
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}

export default Calendar;
