import { useState } from "react";
import api, { parseApiError } from "../api/axios";
import { REPORTS } from "../config/reportConfig";

const inputClass =
    "w-full border border-gray-300 rounded px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary-hover";

// "12 results: 5 Open, 4 Approved, 3 Cancelled", counted in the browser from the status column.
function summarize(rows) {
    const counts = {};
    for (const row of rows) {
        counts[row.status] = (counts[row.status] || 0) + 1;
    }
    const parts = Object.entries(counts).map(([status, count]) => `${count} ${status}`);
    return `${rows.length} ${rows.length === 1 ? "result" : "results"}: ${parts.join(", ")}`;
}

// Reports for head mechanics and managers (the backend allows only those two roles).
// The report runs when you press "Generate report", not on every filter change.
function Reports() {
    const [reportType, setReportType] = useState("fleet");
    const [filters, setFilters] = useState({});
    // The result remembers which report it belongs to, so the table always uses the right columns.
    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [downloading, setDownloading] = useState(false);

    const report = REPORTS[reportType];

    function chooseReport(type) {
        setReportType(type);
        setFilters({});
        setResult(null);
        setError("");
    }

    function handleChange(filter, event) {
        const value = filter.type === "checkbox" ? event.target.checked : event.target.value;
        setFilters({ ...filters, [filter.name]: value });
    }

    // Only send the filters that were filled in.
    function buildParams() {
        const params = {};
        for (const [name, value] of Object.entries(filters)) {
            if (value !== "" && value !== false && value != null) params[name] = value;
        }
        return params;
    }

    // The CSV needs the login token, so a plain link will not work. We request the file with Axios,
    // then save it through a temporary link.
    async function downloadCsv() {
        setError("");
        setDownloading(true);
        try {
            const response = await api.get(`reports/${reportType}/export/`, {
                params: buildParams(),
                responseType: "blob",
            });
            const url = URL.createObjectURL(response.data);
            const link = document.createElement("a");
            link.href = url;
            link.download = REPORTS[reportType].filename;
            document.body.appendChild(link);
            link.click();
            link.remove();
            URL.revokeObjectURL(url);
        } catch (err) {
            // With responseType "blob", error bodies are blobs too. Turn them back into JSON first.
            if (err.response?.data instanceof Blob) {
                try {
                    err.response.data = JSON.parse(await err.response.data.text());
                } catch {
                    err.response.data = null;
                }
            }
            const parsed = parseApiError(err);
            setError(parsed.message || Object.values(parsed.fields).join(" ") || "Could not download the CSV.");
        } finally {
            setDownloading(false);
        }
    }

    async function generate(event) {
        event.preventDefault();
        setError("");
        setResult(null);

        const params = buildParams();

        setLoading(true);
        try {
            const response = await api.get(`reports/${reportType}/`, { params });
            setResult({ type: reportType, count: response.data.count, rows: response.data.results });
        } catch (err) {
            const parsed = parseApiError(err);
            setError(parsed.message || Object.values(parsed.fields).join(" ") || "Could not generate the report.");
        } finally {
            setLoading(false);
        }
    }

    const resultReport = result ? REPORTS[result.type] : null;

    return (
        <div className="space-y-4">
            <h1 className="text-2xl font-bold">Reports</h1>

            <div className="flex gap-2">
                {Object.entries(REPORTS).map(([type, config]) => (
                    <button
                        key={type}
                        onClick={() => chooseReport(type)}
                        className={`rounded px-4 py-2 text-sm font-medium ${
                            type === reportType
                                ? "bg-primary text-white"
                                : "bg-white border border-gray-300 text-dark hover:bg-surface"
                        }`}
                    >
                        {config.label}
                    </button>
                ))}
            </div>

            <form onSubmit={generate} className="bg-white rounded-lg shadow p-4">
                <h2 className="font-semibold mb-3">{report.label} report filters</h2>
                <div className="grid grid-cols-4 gap-4">
                    {report.filters.map((filter) => (
                        <div key={filter.name}>
                            {filter.type === "checkbox" ? (
                                <label className="flex items-center gap-2 text-sm mt-7">
                                    <input
                                        type="checkbox"
                                        checked={Boolean(filters[filter.name])}
                                        onChange={(e) => handleChange(filter, e)}
                                    />
                                    {filter.label}
                                </label>
                            ) : (
                                <>
                                    <label htmlFor={`filter_${filter.name}`} className="block text-sm font-medium mb-1">
                                        {filter.label}
                                    </label>
                                    {filter.type === "select" ? (
                                        <select
                                            id={`filter_${filter.name}`}
                                            value={filters[filter.name] ?? ""}
                                            onChange={(e) => handleChange(filter, e)}
                                            className={inputClass}
                                        >
                                            <option value="">Any</option>
                                            {filter.options.map((option) => (
                                                <option key={option.value} value={option.value}>
                                                    {option.label}
                                                </option>
                                            ))}
                                        </select>
                                    ) : (
                                        <input
                                            id={`filter_${filter.name}`}
                                            type={filter.type}
                                            min={filter.type === "number" ? 1 : undefined}
                                            value={filters[filter.name] ?? ""}
                                            onChange={(e) => handleChange(filter, e)}
                                            className={inputClass}
                                        />
                                    )}
                                </>
                            )}
                        </div>
                    ))}
                </div>
                <button
                    type="submit"
                    disabled={loading}
                    className="mt-4 bg-primary hover:bg-primary-hover text-white font-medium rounded px-4 py-2 text-sm disabled:opacity-60"
                >
                    {loading ? "Generating..." : "Generate report"}
                </button>
                <button
                    type="button"
                    onClick={downloadCsv}
                    disabled={downloading}
                    className="mt-4 ml-2 bg-white border border-gray-300 text-dark hover:bg-surface font-medium rounded px-4 py-2 text-sm disabled:opacity-60"
                >
                    {downloading ? "Downloading..." : "Download CSV"}
                </button>
            </form>

            {error && (
                <p role="alert" className="bg-red-50 text-primary text-sm rounded p-3">
                    {error}
                </p>
            )}

            {result && (
                <div className="bg-white rounded-lg shadow overflow-hidden">
                    <div className="px-4 py-3 border-b border-gray-200">
                        <h2 className="font-semibold">{resultReport.label} report</h2>
                        <p className="text-sm text-dark-soft mt-1">
                            {result.count === 0 ? "No results for these filters." : summarize(result.rows)}
                        </p>
                    </div>
                    {result.count > 0 && (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                                <thead className="bg-surface text-dark-soft">
                                    <tr>
                                        {resultReport.columns.map((column) => (
                                            <th key={column.header} className="px-4 py-3 font-medium whitespace-nowrap">
                                                {column.header}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200">
                                    {result.rows.map((row) => (
                                        <tr key={row.id} className="hover:bg-surface">
                                            {resultReport.columns.map((column) => (
                                                <td key={column.header} className="px-4 py-3">
                                                    {column.render(row)}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}

export default Reports;
