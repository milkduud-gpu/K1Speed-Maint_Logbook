// Describes the three reports: which filters each one has and which columns the table shows.
// Values and labels match the backend (report_app/serializers.py and services.py).
// The CSV download has every column; the table shows only the key ones.

const KART_TYPES = [
    { value: "adult", label: "Adult" },
    { value: "junior", label: "Junior" },
    { value: "super_leggero", label: "Super Leggero" },
];

const PRIORITIES = [
    { value: "low", label: "Low" },
    { value: "medium", label: "Medium" },
    { value: "high", label: "High" },
    { value: "urgent", label: "Urgent" },
];

const KART_STATUSES = [
    { value: "operational", label: "Operational" },
    { value: "needs_maintenance", label: "Needs Maintenance" },
    { value: "under_repair", label: "Under Repair" },
    { value: "out_of_service", label: "Out of Service" },
    { value: "pending_inspection", label: "Pending Inspection" },
];

const LOG_STATUSES = [
    { value: "open", label: "Open" },
    { value: "in_progress", label: "In Progress" },
    { value: "pending_inspection", label: "Pending Inspection" },
    { value: "approved", label: "Approved" },
    { value: "cancelled", label: "Cancelled" },
];

const TASK_STATUSES = [
    { value: "todo", label: "To Do" },
    { value: "in_progress", label: "In Progress" },
    { value: "blocked", label: "Blocked" },
    { value: "pending_review", label: "Pending Review" },
    { value: "completed", label: "Completed" },
    { value: "cancelled", label: "Cancelled" },
];

const LOG_CATEGORIES = [
    { value: "steering", label: "Steering" },
    { value: "brakes", label: "Brakes" },
    { value: "electrical", label: "Electrical" },
    { value: "battery", label: "Battery" },
    { value: "motor", label: "Motor" },
    { value: "wheels_and_tires", label: "Wheels and Tires" },
    { value: "chassis", label: "Chassis" },
    { value: "bodywork", label: "Bodywork" },
    { value: "transponder", label: "Transponder" },
    { value: "preventive_maintenance", label: "Preventive Maintenance" },
    { value: "general", label: "General" },
];

const TASK_CATEGORIES = [
    { value: "kart_repair", label: "Kart Repair" },
    { value: "preventive_maintenance", label: "Preventive Maintenance" },
    { value: "inspection", label: "Inspection" },
    { value: "shop_maintenance", label: "Shop Maintenance" },
    { value: "general", label: "General" },
];

// Filters that every report has.
const kartFilters = [
    { name: "kart_type", label: "Kart type", type: "select", options: KART_TYPES },
    { name: "kart_number", label: "Kart number", type: "number" },
];

// The maintenance and task reports can also filter by creation date.
const dateFilters = [
    { name: "start_date", label: "Created from", type: "date" },
    { name: "end_date", label: "Created to", type: "date" },
];

const formatDate = (value) => (value ? new Date(value).toLocaleDateString() : "—");
const yesNo = (value) => (value ? "Yes" : "No");
const kartName = (row) => (row.kart_number != null ? `${row.kart_type} ${row.kart_number}` : "—");

export const REPORTS = {
    fleet: {
        filename: "fleet_report.csv",
        label: "Fleet",
        filters: [
            ...kartFilters,
            { name: "status", label: "Status", type: "select", options: KART_STATUSES },
            { name: "include_archived", label: "Include archived karts", type: "checkbox" },
        ],
        columns: [
            { header: "Kart", render: (row) => kartName(row) },
            { header: "Status", render: (row) => row.status },
            { header: "Archived", render: (row) => yesNo(row.is_archived) },
            { header: "Updated", render: (row) => formatDate(row.updated_at) },
        ],
    },
    maintenance: {
        filename: "maintenance_report.csv",
        label: "Maintenance",
        filters: [
            ...kartFilters,
            { name: "status", label: "Status", type: "select", options: LOG_STATUSES },
            { name: "category", label: "Category", type: "select", options: LOG_CATEGORIES },
            { name: "priority", label: "Priority", type: "select", options: PRIORITIES },
            ...dateFilters,
        ],
        columns: [
            { header: "Kart", render: (row) => kartName(row) },
            { header: "Title", render: (row) => row.title },
            { header: "Category", render: (row) => row.category },
            { header: "Priority", render: (row) => row.priority },
            { header: "Status", render: (row) => row.status },
            { header: "Created by", render: (row) => row.created_by },
            { header: "Created", render: (row) => formatDate(row.created_at) },
            { header: "Approved", render: (row) => formatDate(row.approved_at) },
        ],
    },
    tasks: {
        filename: "task_report.csv",
        label: "Tasks",
        filters: [
            ...kartFilters,
            { name: "status", label: "Status", type: "select", options: TASK_STATUSES },
            { name: "category", label: "Category", type: "select", options: TASK_CATEGORIES },
            { name: "priority", label: "Priority", type: "select", options: PRIORITIES },
            ...dateFilters,
        ],
        columns: [
            { header: "Title", render: (row) => row.title },
            { header: "Kart", render: (row) => kartName(row) },
            { header: "Category", render: (row) => row.category },
            { header: "Priority", render: (row) => row.priority },
            { header: "Status", render: (row) => row.status },
            { header: "Assigned to", render: (row) => row.assigned_to },
            { header: "Due", render: (row) => (row.due_date ? new Date(`${row.due_date}T00:00:00`).toLocaleDateString() : "—") },
            { header: "Overdue", render: (row) => yesNo(row.is_overdue) },
            { header: "Created", render: (row) => formatDate(row.created_at) },
        ],
    },
};
