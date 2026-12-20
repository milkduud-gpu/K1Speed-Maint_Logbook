// Compact white card: big number on top, small label underneath.
function StatCard({ label, value }) {
    return (
        <div className="bg-white rounded-lg shadow p-4">
            <p className="text-3xl font-bold">{value}</p>
            <p className="mt-1 text-sm text-dark-soft">{label}</p>
        </div>
    );
}

export default StatCard;
