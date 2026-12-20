import { Link, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import useMaintenanceLog from "../hooks/useMaintenanceLog";
import { canEditLog } from "../utils/maintenanceRules";
import StatusBadge from "../components/StatusBadge";
import MaintenanceProgress from "../components/MaintenanceProgress";
import MaintenanceReview from "../components/MaintenanceReview";
import MaintenanceDelete from "../components/MaintenanceDelete";
import PhotosCard from "../components/PhotosCard";

// One row of the info card: small gray label above the value.
function Info({ label, children }) {
    return (
        <div>
            <dt className="text-sm text-dark-soft">{label}</dt>
            <dd className="mt-1 font-medium break-all">{children}</dd>
        </div>
    );
}

// A notes section. Only shown when the backend has text for it.
function Notes({ title, text }) {
    if (!text) return null;
    return (
        <div className="bg-white rounded-lg shadow p-4">
            <h2 className="font-semibold">{title}</h2>
            <p className="mt-2 whitespace-pre-wrap">{text}</p>
        </div>
    );
}

const formatDateTime = (value) => new Date(value).toLocaleString();

function MaintenanceLogDetail() {
    const { id } = useParams();
    const { user } = useAuth();
    const { log, loading, error, retry, notFound } = useMaintenanceLog(id);

    return (
        <div className="space-y-4">
            <Link to="/maintenance" className="text-sm text-primary font-medium hover:underline">
                ← Back to maintenance
            </Link>

            {loading && <p className="text-dark-soft">Loading maintenance log...</p>}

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

            {!loading && !error && log && (
                <>
                    <div className="flex items-center gap-3">
                        <h1 className="text-2xl font-bold">{log.title}</h1>
                        <StatusBadge type="log" value={log.status} />
                        <StatusBadge type="priority" value={log.priority} />
                        {canEditLog(user, log) && (
                            <Link
                                to={`/maintenance/${log.id}/edit`}
                                className="ml-auto bg-white border border-gray-300 text-dark rounded px-3 py-1.5 text-sm font-medium hover:bg-surface"
                            >
                                Edit
                            </Link>
                        )}
                    </div>

                    <div className="bg-white rounded-lg shadow p-4">
                        <dl className="grid grid-cols-4 gap-4">
                            <Info label="Kart">
                                <Link to={`/karts/${log.kart}`} className="text-primary hover:underline">
                                    {log.kart_name}
                                </Link>
                            </Info>
                            <Info label="Category">{log.category_display}</Info>
                            <Info label="Created by">
                                <span title={log.created_by_email}>{log.created_by_name}</span>
                            </Info>
                            <Info label="Created">{formatDateTime(log.created_at)}</Info>
                            <Info label="Last updated by">
                                <span title={log.updated_by_email}>{log.updated_by_name}</span>
                            </Info>
                            <Info label="Last updated">{formatDateTime(log.updated_at)}</Info>
                            {log.started_at && <Info label="Work started">{formatDateTime(log.started_at)}</Info>}
                            {log.completed_at && (
                                <Info label="Submitted for inspection">{formatDateTime(log.completed_at)}</Info>
                            )}
                            {log.approved_at && (
                                <Info label="Approved">
                                    {formatDateTime(log.approved_at)} by{" "}
                                    <span title={log.approved_by_email}>{log.approved_by_name}</span>
                                </Info>
                            )}
                        </dl>
                        <div className="mt-4">
                            <p className="text-sm text-dark-soft">Description</p>
                            <p className="mt-1 whitespace-pre-wrap">{log.description}</p>
                        </div>
                    </div>

                    <MaintenanceProgress log={log} onChanged={retry} />
                    <MaintenanceReview log={log} onChanged={retry} />
                    <MaintenanceDelete log={log} />

                    <Notes title="Repair notes" text={log.repair_notes} />
                    <Notes title="Inspection notes" text={log.inspection_notes} />
                    <Notes title="Cancellation reason" text={log.cancellation_reason} />

                    <PhotosCard log={log} />
                </>
            )}
        </div>
    );
}

export default MaintenanceLogDetail;
