import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import useEmployees from "../hooks/useEmployees";
import StatusBadge from "../components/StatusBadge";
import EmployeeActions from "../components/EmployeeActions";
import { ROLES, ACCOUNT_STATUSES } from "../config/employeeConfig";

const roleLabel = (role) => ROLES.find((r) => r.value === role)?.label ?? "—";

// Employee management (managers only; the backend enforces it).
// The list is loaded once and the status tabs filter it in the browser.
function Employees() {
    const { user } = useAuth();
    const { employees, loading, error, retry, replaceEmployee } = useEmployees();
    const [tab, setTab] = useState("pending");

    const visible = employees.filter((employee) => employee.account_status === tab);
    const countFor = (status) => employees.filter((employee) => employee.account_status === status).length;

    return (
        <div className="space-y-4">
            <h1 className="text-2xl font-bold">Employees</h1>

            <div className="flex gap-2">
                {ACCOUNT_STATUSES.map((status) => (
                    <button
                        key={status.value}
                        onClick={() => setTab(status.value)}
                        className={`rounded px-4 py-2 text-sm font-medium ${
                            tab === status.value
                                ? "bg-primary text-white"
                                : "bg-white border border-gray-300 text-dark hover:bg-surface"
                        }`}
                    >
                        {status.label}
                        {!loading && !error && ` (${countFor(status.value)})`}
                    </button>
                ))}
            </div>

            {loading && <p className="text-dark-soft">Loading employees...</p>}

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
                    {visible.length === 0 ? (
                        <p className="p-4 text-sm text-dark-soft">
                            No {tab} employees.
                        </p>
                    ) : (
                        <table className="w-full text-sm text-left">
                            <thead className="bg-surface text-dark-soft">
                                <tr>
                                    <th className="px-4 py-3 font-medium">Name</th>
                                    <th className="px-4 py-3 font-medium">Role</th>
                                    <th className="px-4 py-3 font-medium">Status</th>
                                    <th className="px-4 py-3 font-medium">Joined</th>
                                    <th className="px-4 py-3 font-medium">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {visible.map((employee) => {
                                    const name = `${employee.first_name} ${employee.last_name}`.trim();
                                    return (
                                        <tr key={employee.id} className="hover:bg-surface align-top">
                                            <td className="px-4 py-3">
                                                <p className="font-medium">{name || employee.email}</p>
                                                {name && <p className="text-dark-soft">{employee.email}</p>}
                                            </td>
                                            <td className="px-4 py-3">{roleLabel(employee.role)}</td>
                                            <td className="px-4 py-3">
                                                <StatusBadge type="account" value={employee.account_status} />
                                            </td>
                                            <td className="px-4 py-3 whitespace-nowrap text-dark-soft">
                                                {new Date(employee.date_joined).toLocaleDateString()}
                                            </td>
                                            <td className="px-4 py-3">
                                                {/* key resets the row's local state (role choice, confirm) after an update */}
                                                <EmployeeActions
                                                    key={`${employee.id}-${employee.account_status}-${employee.role}`}
                                                    employee={employee}
                                                    isSelf={employee.id === user.id}
                                                    onUpdated={replaceEmployee}
                                                />
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}
                </div>
            )}
        </div>
    );
}

export default Employees;
