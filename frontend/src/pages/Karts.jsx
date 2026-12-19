import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import useKarts from "../hooks/useKarts";
import StatusBadge from "../components/StatusBadge";

// Kart directory. Only head mechanics see "Add kart" (the backend enforces it too).
function Karts() {
    const { user } = useAuth();
    const { karts, loading, error, retry } = useKarts();

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold">Karts</h1>
                {user.role === "head_mechanic" && (
                    <Link
                        to="/karts/new"
                        className="bg-primary hover:bg-primary-hover text-white rounded px-4 py-2 text-sm font-medium"
                    >
                        Add kart
                    </Link>
                )}
            </div>

            {loading && <p className="text-dark-soft">Loading karts...</p>}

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
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    {karts.length === 0 ? (
                        <p className="p-4 text-sm text-dark-soft">No karts yet.</p>
                    ) : (
                        <table className="w-full text-sm text-left">
                            <thead className="bg-surface text-dark-soft">
                                <tr>
                                    <th className="px-4 py-3 font-medium">Kart</th>
                                    <th className="px-4 py-3 font-medium">Type</th>
                                    <th className="px-4 py-3 font-medium">Status</th>
                                    <th className="px-4 py-3 font-medium">Notes</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {karts.map((kart) => (
                                    <tr key={kart.id} className="hover:bg-surface">
                                        <td className="px-4 py-3 font-medium">
                                            <Link to={`/karts/${kart.id}`} className="text-primary hover:underline">
                                                {kart.kart_number}
                                            </Link>
                                        </td>
                                        <td className="px-4 py-3">{kart.kart_type_display}</td>
                                        <td className="px-4 py-3">
                                            <StatusBadge type="kart" value={kart.status} />
                                        </td>
                                        <td className="px-4 py-3 text-dark-soft max-w-xs truncate">
                                            {kart.notes || "—"}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            )}
        </div>
    );
}

export default Karts;
