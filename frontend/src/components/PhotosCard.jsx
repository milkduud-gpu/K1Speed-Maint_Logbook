import usePhotos from "../hooks/usePhotos";
import PhotoItem from "./PhotoItem";
import PhotoUpload from "./PhotoUpload";

// Photos of a maintenance log: thumbnail grid. Click a photo to open the full image in a new tab.
// Image links are temporary (5 minutes), so "Refresh" reloads them.
function PhotosCard({ log }) {
    const { photos, loading, error, retry } = usePhotos(log.id);

    return (
        <div className="bg-white rounded-lg shadow">
            <div className="px-4 py-3 border-b border-gray-200 flex items-center justify-between">
                <h2 className="font-semibold">Photos{!loading && !error ? ` (${photos.length})` : ""}</h2>
                {!loading && !error && photos.length > 0 && (
                    <button onClick={retry} className="text-sm text-primary font-medium hover:underline">
                        Refresh
                    </button>
                )}
            </div>

            {loading && <p className="p-4 text-sm text-dark-soft">Loading photos...</p>}

            {error && (
                <div role="alert" className="m-4 bg-red-50 text-primary text-sm rounded p-3 flex items-center gap-4">
                    <p>{error}</p>
                    <button
                        onClick={retry}
                        className="bg-white border border-gray-300 text-dark rounded px-3 py-1 font-medium hover:bg-surface"
                    >
                        Try again
                    </button>
                </div>
            )}

            {!loading && !error && photos.length === 0 && (
                <p className="p-4 text-sm text-dark-soft">No photos yet.</p>
            )}

            {!loading && !error && photos.length > 0 && (
                <ul className="p-4 grid grid-cols-4 gap-4">
                    {photos.map((photo) => (
                        <PhotoItem key={photo.id} photo={photo} log={log} onChanged={retry} />
                    ))}
                </ul>
            )}

            {!loading && !error && <PhotoUpload log={log} photoCount={photos.length} onUploaded={retry} />}
        </div>
    );
}

export default PhotosCard;
