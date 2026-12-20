// Small colored pill for a status. Colors follow the status map in docs/design/DESIGN.md.
// Usage: <StatusBadge type="kart" value="under_repair" />
// Full class names are written out so Tailwind can find them.
const COLORS = {
    gray: "bg-gray-100 text-gray-700",
    darkGray: "bg-gray-300 text-gray-800",
    green: "bg-green-100 text-green-800",
    amber: "bg-amber-100 text-amber-800",
    blue: "bg-blue-100 text-blue-800",
    purple: "bg-purple-100 text-purple-800",
    red: "bg-red-100 text-red-800",
};

const STATUS_COLORS = {
    kart: {
        operational: "green",
        needs_maintenance: "amber",
        under_repair: "blue",
        pending_inspection: "purple",
        out_of_service: "red",
    },
    log: {
        open: "gray",
        in_progress: "blue",
        pending_inspection: "purple",
        approved: "green",
        cancelled: "darkGray",
    },
    task: {
        todo: "gray",
        in_progress: "blue",
        blocked: "red",
        pending_review: "purple",
        completed: "green",
        cancelled: "darkGray",
    },
    priority: {
        low: "gray",
        medium: "blue",
        high: "amber",
        urgent: "red",
    },
    // Calendar event status (reuses existing badge colors).
    event: {
        scheduled: "blue",
        completed: "green",
        cancelled: "darkGray",
    },
    sync: {
        pending: "amber",
        synced: "green",
        failed: "red",
    },
    account: {
        pending: "amber",
        approved: "green",
        rejected: "red",
        deactivated: "gray",
    },
};

function StatusBadge({ type, value }) {
    // Unknown values fall back to gray instead of breaking the page.
    const color = STATUS_COLORS[type]?.[value] ?? "gray";

    return (
        <span
            className={`inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium capitalize ${COLORS[color]}`}
        >
            {value.replace(/_/g, " ")}
        </span>
    );
}

export default StatusBadge;
