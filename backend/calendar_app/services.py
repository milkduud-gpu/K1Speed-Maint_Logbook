import os
import requests
from uuid import uuid4
from urllib.parse import quote


GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token"
GOOGLE_CALENDAR_URL = "https://www.googleapis.com/calendar/v3"

class GoogleCalendarError(Exception):

    def __init__(self, message, status_code=None):
        super().__init__(message)
        self.status_code = status_code


def get_access_token():

    credentials = {
        "client_id": os.getenv("GOOGLE_CLIENT_ID"),
        "client_secret": os.getenv("GOOGLE_CLIENT_SECRET"),
        "refresh_token": os.getenv("GOOGLE_REFRESH_TOKEN"),
        "grant_type": "refresh_token",
    }

    if not all(credentials.values()):
        raise GoogleCalendarError(
            "Google Calendar credentials are missing."
        )

    try:
        response = requests.post(
            GOOGLE_TOKEN_URL,
            data=credentials,
            timeout=15
        )

        response.raise_for_status()

        access_token = response.json().get("access_token")

        if not access_token:
            raise GoogleCalendarError(
                "Google did not return an access token."
            )

        return access_token

    except requests.RequestException:
        raise GoogleCalendarError(
            "Unable to authenticate with Google Calendar."
        ) from None


def calendar_request(method, endpoint="", data=None, params=None):

    calendar_id = os.getenv("GOOGLE_CALENDAR_ID")

    if not calendar_id:
        raise GoogleCalendarError(
            "Google Calendar ID is missing."
        )

    encoded_id = quote(calendar_id, safe="")

    url = (
        f"{GOOGLE_CALENDAR_URL}/calendars/"
        f"{encoded_id}/events{endpoint}"
    )

    headers = {
        "Authorization": f"Bearer {get_access_token()}",
        "Content-Type": "application/json",
    }

    try:
        response = requests.request(
            method=method,
            url=url,
            headers=headers,
            json=data,
            params=params,
            timeout=15
        )

        response.raise_for_status()

        if response.status_code == 204:
            return None

        return response.json()

    except requests.HTTPError as error:
        raise GoogleCalendarError(
            "Google Calendar request failed.",
            status_code=error.response.status_code
        ) from None

    except requests.RequestException:
        raise GoogleCalendarError(
            "Unable to communicate with Google Calendar."
        ) from None


def get_calendar_events():

    return calendar_request(method="GET")


def create_calendar_event(event):

    if not event.google_event_id:
        event.google_event_id = uuid4().hex
        event.save(update_fields=["google_event_id"])

    event_data = {
        "id": event.google_event_id,
        "summary": event.title,
        "description": event.description,
        "start": {
            "dateTime": event.start_time.isoformat(),
        },
        "end": {
            "dateTime": event.end_time.isoformat(),
        },
    }

    return calendar_request(
        method="POST",
        data=event_data
    )


def update_calendar_event(event):

    if not event.google_event_id:
        raise GoogleCalendarError(
            "This event does not have a Google Calendar ID."
        )

    event_data = {
        "summary": event.title,
        "description": event.description,
        "start": {
            "dateTime": event.start_time.isoformat(),
        },
        "end": {
            "dateTime": event.end_time.isoformat(),
        },
    }

    return calendar_request(
        method="PATCH",
        endpoint=f"/{quote(event.google_event_id, safe='')}",
        data=event_data
    )


def cancel_calendar_event(event):

    if not event.google_event_id:
        return None

    try:
        return calendar_request(
            method="DELETE",
            endpoint=f"/{quote(event.google_event_id, safe='')}"
        )

    except GoogleCalendarError as error:

        if error.status_code in [404, 410]:
            return None

        raise


def sync_calendar_event(event):

    event.sync_status = "pending"
    event.save(update_fields=["sync_status", "updated_at"])

    try:

        if event.status == "cancelled":
            cancel_calendar_event(event)

        elif not event.google_event_id:
            create_calendar_event(event)

        else:
            try:
                update_calendar_event(event)

            except GoogleCalendarError as error:

                if error.status_code == 404:

                    try:
                        create_calendar_event(event)

                    except GoogleCalendarError as conflict:

                        if conflict.status_code == 409:
                            update_calendar_event(event)
                        else:
                            raise

                else:
                    raise

        event.sync_status = "synced"

    except GoogleCalendarError:
        event.sync_status = "failed"

    event.save(update_fields=["sync_status", "updated_at"])

    return event.sync_status == "synced"