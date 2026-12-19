import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import api, { parseApiError } from "../api/axios";
import { canEditLog } from "../utils/maintenanceRules";

// Same limits as the backend (photo_app/services.py). The backend still validates everything.
const MAX_PHOTOS = 4;
const MAX_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

const inputClass =
    "w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary-hover";

// Upload a photo to a maintenance log. Shown only to people the backend allows: a head mechanic
// on any log, or a mechanic on their own log, while the log is open or in progress.
function PhotoUpload({ log, photoCount, onUploaded }) {
    const { user } = useAuth();
    const [file, setFile] = useState(null);
    const [photoType, setPhotoType] = useState("general");
    const [description, setDescription] = useState("");
    const [fieldErrors, setFieldErrors] = useState({});
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    // Changing this key clears the file picker after an upload.
    const [pickerKey, setPickerKey] = useState(0);

    if (!canEditLog(user, log)) {
        return null;
    }
    if (photoCount >= MAX_PHOTOS) {
        return (
            <p className="px-4 pb-4 text-sm text-dark-soft">
                This log has the maximum of {MAX_PHOTOS} photos.
            </p>
        );
    }

    function handleFileChange(event) {
        setFile(event.target.files[0] || null);
        setFieldErrors({});
        setError("");
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setFieldErrors({});

        if (!file) {
            setFieldErrors({ image: "Choose a photo to upload." });
            return;
        }
        if (!ALLOWED_TYPES.includes(file.type)) {
            setFieldErrors({ image: "Only JPEG, PNG and WebP images are allowed." });
            return;
        }
        if (file.size > MAX_SIZE) {
            setFieldErrors({ image: "Image cannot exceed 5 MB." });
            return;
        }

        const formData = new FormData();
        formData.append("image", file);
        formData.append("photo_type", photoType);
        if (description.trim()) formData.append("description", description.trim());

        setSubmitting(true);
        try {
            // Content-Type false: let the browser add the multipart boundary itself.
            await api.post(`maintenance/${log.id}/photos/`, formData, {
                headers: { "Content-Type": false },
            });
            setFile(null);
            setDescription("");
            setPhotoType("general");
            setPickerKey((n) => n + 1);
            onUploaded();
        } catch (err) {
            const parsed = parseApiError(err);
            setFieldErrors(parsed.fields);
            setError(parsed.message);
        } finally {
            setSubmitting(false);
        }
    }

    return (
        <form onSubmit={handleSubmit} className="p-4 border-t border-gray-200">
            <h3 className="text-sm font-semibold mb-3">Add a photo</h3>
            {error && (
                <p role="alert" className="bg-red-50 text-primary text-sm rounded p-3 mb-4">
                    {error}
                </p>
            )}
            <div className="grid grid-cols-3 gap-4">
                <div>
                    <label htmlFor="photo_image" className="block text-sm font-medium mb-1">
                        Photo
                    </label>
                    <input
                        key={pickerKey}
                        id="photo_image"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        onChange={handleFileChange}
                        className="block w-full text-sm"
                    />
                    <p className="text-xs text-dark-soft mt-1">JPEG, PNG or WebP, up to 5 MB.</p>
                    {fieldErrors.image && <p className="text-sm text-primary mt-1">{fieldErrors.image}</p>}
                </div>
                <div>
                    <label htmlFor="photo_type" className="block text-sm font-medium mb-1">
                        Type
                    </label>
                    <select
                        id="photo_type"
                        value={photoType}
                        onChange={(e) => setPhotoType(e.target.value)}
                        className={inputClass}
                    >
                        <option value="before">Before</option>
                        <option value="after">After</option>
                        <option value="general">General</option>
                    </select>
                    {fieldErrors.photo_type && <p className="text-sm text-primary mt-1">{fieldErrors.photo_type}</p>}
                </div>
                <div>
                    <label htmlFor="photo_description" className="block text-sm font-medium mb-1">
                        Description (optional)
                    </label>
                    <input
                        id="photo_description"
                        type="text"
                        maxLength={1000}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        className={inputClass}
                    />
                    {fieldErrors.description && <p className="text-sm text-primary mt-1">{fieldErrors.description}</p>}
                </div>
            </div>
            <button
                type="submit"
                disabled={submitting}
                className="mt-4 bg-primary hover:bg-primary-hover text-white font-medium rounded px-4 py-2 text-sm disabled:opacity-60"
            >
                {submitting ? "Uploading..." : "Upload photo"}
            </button>
        </form>
    );
}

export default PhotoUpload;
