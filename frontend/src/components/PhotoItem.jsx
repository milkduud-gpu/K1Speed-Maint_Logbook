import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import api, { parseApiError } from "../api/axios";
import { canEditLog } from "../utils/maintenanceRules";

// One photo in the grid: thumbnail, type, date, description (editable) and uploader.
// `onChanged` runs after a successful change so the card can reload.
function PhotoItem({ photo, log, onChanged }) {
    const { user } = useAuth();
    const [editing, setEditing] = useState(false);
    const [description, setDescription] = useState(photo.description);
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [confirmingDelete, setConfirmingDelete] = useState(false);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState("");

    // Same rule as the backend: a head mechanic can edit any photo, a mechanic only photos they
    // uploaded on their own log, and only while the log is open or in progress.
    const canEditDescription =
        canEditLog(user, log) && (user.role === "head_mechanic" || photo.uploaded_by === user.id);

    async function saveDescription(event) {
        event.preventDefault();
        setError("");
        setSubmitting(true);
        try {
            await api.patch(`maintenance/${log.id}/photos/${photo.id}/`, { description });
            setEditing(false);
            onChanged();
        } catch (err) {
            const parsed = parseApiError(err);
            setError(parsed.fields.description || parsed.message);
        } finally {
            setSubmitting(false);
        }
    }

    // Only a head mechanic can delete, and only while the log is open or in progress (same as the backend).
    const canDelete = user.role === "head_mechanic" && canEditLog(user, log);

    async function deletePhoto() {
        setDeleteError("");
        setDeleting(true);
        try {
            await api.delete(`maintenance/${log.id}/photos/${photo.id}/`);
            onChanged();
        } catch (err) {
            setDeleteError(parseApiError(err).message || "Could not delete the photo.");
            setDeleting(false);
        }
    }

    function cancelEditing() {
        setDescription(photo.description);
        setError("");
        setEditing(false);
    }

    return (
        <li className="text-sm">
            {photo.accessUrl ? (
                <a href={photo.accessUrl} target="_blank" rel="noopener noreferrer">
                    <img
                        src={photo.accessUrl}
                        alt={photo.description || `${photo.photo_type_display} photo`}
                        className="h-32 w-full object-cover rounded border border-gray-200"
                    />
                </a>
            ) : (
                <div className="h-32 w-full rounded border border-gray-200 bg-surface text-dark-soft flex items-center justify-center text-xs">
                    Image unavailable
                </div>
            )}
            <div className="mt-2 flex items-center gap-2">
                <span className="inline-block whitespace-nowrap rounded-full px-2 py-0.5 text-xs font-medium bg-gray-100 text-gray-700">
                    {photo.photo_type_display}
                </span>
                <span className="text-dark-soft text-xs">{new Date(photo.created_at).toLocaleDateString()}</span>
            </div>

            {editing ? (
                <form onSubmit={saveDescription} className="mt-2">
                    <input
                        type="text"
                        aria-label="Photo description"
                        maxLength={1000}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className="w-full border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-primary-hover"
                    />
                    {error && (
                        <p role="alert" className="text-sm text-primary mt-1">
                            {error}
                        </p>
                    )}
                    <div className="mt-2 flex items-center gap-3">
                        <button
                            type="submit"
                            disabled={submitting}
                            className="bg-primary hover:bg-primary-hover text-white font-medium rounded px-3 py-1 text-xs disabled:opacity-60"
                        >
                            {submitting ? "Saving..." : "Save"}
                        </button>
                        <button
                            type="button"
                            onClick={cancelEditing}
                            disabled={submitting}
                            className="text-xs text-dark-soft hover:underline"
                        >
                            Cancel
                        </button>
                    </div>
                </form>
            ) : (
                <>
                    {photo.description && <p className="mt-1">{photo.description}</p>}
                    {canEditDescription && (
                        <button
                            onClick={() => setEditing(true)}
                            className="mt-1 text-xs text-primary font-medium hover:underline"
                        >
                            {photo.description ? "Edit description" : "Add description"}
                        </button>
                    )}
                </>
            )}

            <p className="mt-1 text-xs text-dark-soft" title={photo.uploaded_by_email}>
                {photo.uploaded_by_name}
            </p>

            {canDelete && (
                <div className="mt-2">
                    {deleteError && (
                        <p role="alert" className="text-sm text-primary mb-1">
                            {deleteError}
                        </p>
                    )}
                    {confirmingDelete ? (
                        <div className="flex items-center gap-3">
                            <span className="text-xs font-medium">Delete this photo?</span>
                            <button
                                onClick={deletePhoto}
                                disabled={deleting}
                                className="bg-primary hover:bg-primary-hover text-white font-medium rounded px-3 py-1 text-xs disabled:opacity-60"
                            >
                                {deleting ? "Deleting..." : "Confirm"}
                            </button>
                            <button
                                onClick={() => setConfirmingDelete(false)}
                                disabled={deleting}
                                className="text-xs text-dark-soft hover:underline"
                            >
                                Cancel
                            </button>
                        </div>
                    ) : (
                        <button
                            onClick={() => setConfirmingDelete(true)}
                            className="text-xs text-primary font-medium hover:underline"
                        >
                            Delete photo
                        </button>
                    )}
                </div>
            )}
        </li>
    );
}

export default PhotoItem;
