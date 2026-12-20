import { Link } from "react-router-dom";

function Forbidden() {
    return (
        <div className="bg-white rounded-lg shadow p-6">
            <h1 className="text-2xl font-bold">Access denied (403)</h1>
            <p className="mt-2 text-dark-soft">You do not have access to this page.</p>
            <Link to="/" className="inline-block mt-4 text-primary font-medium hover:underline text-sm">
                Back to the dashboard
            </Link>
        </div>
    );
}

export default Forbidden;
