import { Link } from "react-router-dom";

function NotFound() {
    return (
        <div className="bg-white rounded-lg shadow p-6">
            <h1 className="text-2xl font-bold">Page not found (404)</h1>
            <p className="mt-2 text-dark-soft">This page does not exist.</p>
            <Link to="/" className="inline-block mt-4 text-primary font-medium hover:underline text-sm">
                Back to the dashboard
            </Link>
        </div>
    );
}

export default NotFound;
