import { Link, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import useKartDetail from "../hooks/useKartDetail";
import StatusBadge from "../components/StatusBadge";
import KartStatusForm from "../components/KartStatusForm";
import KartArchive from "../components/KartArchive";

// One row of the info card: small gray label above the value.
function Info({ label, children }) {
    return (
        <div>
            <dt className="text-sm text-dark-soft">{label}</dt>
            <dd className="mt-1 font-medium">{children}</dd>
        </div>
    );
}

function KartDetail() {
    const { id } = useParams();
    const { user } = useAuth();
    const { kart, history, loading, error, retry, notFound } = useKartDetail(id);

    return (
        <div className="space-y-4">
            <Link to="/karts" className="text-sm text-primary font-medium hover:underline">
                ← Back to karts
            </Link>

            {loading && <p className="text-dark-soft">Loading kart...</p>}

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

            {!loading && !error && kart && (
                <>
                    <div className="flex items-center gap-3">
                        <h1 className="text-2xl font-bold">
                            {kart.kart_type_display} {kart.kart_number}
                        </h1>
                        <StatusBadge type="kart" value={kart.status} />
                        {kart.is_archived && <span className="text-sm text-dark-soft">(Archived)</span>}
                        {user.role === "head_mechanic" && !kart.is_archived && (
                            <Link
                                to={`/karts/${kart.id}/edit`}
                                className="ml-auto bg-white border border-gray-300 text-dark rounded px-3 py-1.5 text-sm font-medium hover:bg-surface"
                            >
                                Edit
                            </Link>
                        )}
                    </div>

                    <div className="bg-white rounded-lg shadow p-4">
                        <dl className="grid grid-cols-4 gap-4">
                            <Info label="Kart number">{kart.kart_number}</Info>
                            <Info label="Type">{kart.kart_type_display}</Info>
                            <Info label="Created by">
                                <span title={kart.created_by_email}>{kart.created_by_name}</span>
                            </Info>
                            <Info label="Created">{new Date(kart.created_at).toLocaleDateString()}</Info>
                        </dl>
                        <div className="mt-4">
                            <p className="text-sm text-dark-soft">Notes</p>
                            <p className="mt-1 whitespace-pre-wrap">{kart.notes || "—"}</p>
                        </div>
                    </div>

                    <KartStatusForm kart={kart} onChanged={retry} />
                    <KartArchive kart={kart} />

                    <div className="bg-white rounded-lg shadow overflow-hidden">
                        <h2 className="px-4 py-3 font-semibold border-b border-gray-200">Status history</h2>
                        {history.length === 0 ? (
                            <p className="p-4 text-sm text-dark-soft">No status changes yet.</p>
                        ) : (
                            <table className="w-full text-sm text-left">
                                <thead className="bg-surface text-dark-soft">
                                    <tr>
                                        <th className="px-4 py-3 font-medium">Date</th>
                                        <th className="px-4 py-3 font-medium">Change</th>
                                        <th className="px-4 py-3 font-medium">Changed by</th>
                                        <th className="px-4 py-3 font-medium">Reason</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {history.map((change) => (
                                        <tr key={change.id}>
                                            <td className="px-4 py-3 whitespace-nowrap">
                                                {new Date(change.changed_at).toLocaleString()}
                                            </td>
                                            <td className="px-4 py-3">
                                                <div className="flex items-center gap-2">
                                                    <StatusBadge type="kart" value={change.previous_status} />
                                                    <span>→</span>
                                                    <StatusBadge type="kart" value={change.new_status} />
                                                </div>
                                            </td>
                                            <td className="px-4 py-3" title={change.changed_by_email}>
                                                {change.changed_by_name}
                                            </td>
                                            <td className="px-4 py-3 text-dark-soft">{change.reason}</td>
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

export default KartDetail;
