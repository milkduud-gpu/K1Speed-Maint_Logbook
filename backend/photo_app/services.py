import os
import cloudinary
import cloudinary.uploader
import cloudinary.utils
import re
from uuid import uuid4
from cloudinary.exceptions import Error
import time


MAX_PHOTOS_PER_LOG = 4

MAX_PHOTO_SIZE = 5 * 1024 * 1024

ALLOWED_PHOTO_FORMATS = ["jpg", "jpeg", "png", "webp"]


class CloudinaryError(Exception):
    pass


def configure_cloudinary():

    credentials = {
        "cloud_name": os.getenv("CLOUDINARY_CLOUD_NAME"),
        "api_key": os.getenv("CLOUDINARY_API_KEY"),
        "api_secret": os.getenv("CLOUDINARY_API_SECRET"),
    }

    if not all(credentials.values()):
        raise CloudinaryError(
            "Cloudinary credentials are missing."
        )

    cloudinary.config(
        **credentials,
        secure=True
    )


def upload_photo(image, maintenance_log_id):

    configure_cloudinary()

    public_id = (
        f"k1speed/maintenance/{maintenance_log_id}/"
        f"{uuid4().hex}"
    )

    try:

        image.seek(0)

        result = cloudinary.uploader.upload(
            image,
            public_id=public_id,
            resource_type="image",
            type="authenticated",
            allowed_formats=ALLOWED_PHOTO_FORMATS,
            overwrite=False,
            timeout=15
        )

        return {
            "public_id": result["public_id"],
            "image_url": re.sub(r"/s--[^/]+--/","/",result["secure_url"]),
            #This removes the permanent signature from the URL before we return it for database storage.Employees will instead receive temporary access URLs after Django verifies their permissions.
            "file_size": result["bytes"],
        }

    except Error:
        raise CloudinaryError(
            "Unable to upload photo to Cloudinary."
        ) from None


def delete_photo(public_id):

    configure_cloudinary()

    try:

        result = cloudinary.uploader.destroy(
            public_id,
            resource_type="image",
            type="authenticated",
            invalidate=True,
            timeout=15
        )

        if result.get("result") not in ["ok", "not found"]:
            raise CloudinaryError(
                "Cloudinary could not delete the photo."
            )

        return True

    except Error:
        raise CloudinaryError(
            "Unable to delete photo from Cloudinary."
        ) from None


def get_photo_access_url(public_id):

    configure_cloudinary()

    return cloudinary.utils.private_download_url(
        public_id,
        format="",
        resource_type="image",
        type="authenticated",
        attachment=False,
        expires_at=int(time.time()) + 300
    )