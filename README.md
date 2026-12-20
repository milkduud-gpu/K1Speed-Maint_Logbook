# K1 Speed Digital Maintenance Logbook

## Project Overview

A full-stack maintenance management application designed to replace traditional paper maintenance logs and spreadsheets with a centralized digital platform.

The application helps mechanics track kart conditions, document repairs, assign maintenance tasks, and schedule preventive maintenance.
## Planned Features

- User authentication and role-based permissions
- Kart directory and status tracking
- Digital maintenance logs
- Maintenance history
- Mechanic task assignments
- Maintenance scheduling
- Before-and-after repair photos
- Dashboard statistics
- Maintenance reports

## User Roles

- Mechanic
- Head Mechanic
- Manager

## Technology Stack

### Frontend

- React
- Vite
- Tailwind CSS
- Axios
- React Router

### Backend

- Python
- Django
- Django REST Framework
- Psycopg 3
- Requests
- Gunicorn

### Infrastructure

- Docker
- Docker Compose
- PostgreSQL
- Redis
- Nginx
- AWS
- HTTPS

## External APIs

### Google Calendar API

Used to schedule and manage preventive maintenance events.

### Cloudinary API

Used to upload, store, and retrieve kart and maintenance photos.

## Development Status

Currently under development as a full-stack student capstone project.

- Backend: all nine Django apps are implemented. Authentication tests pass (147/147 in `user_app`); tests for the other apps are deferred.
- Frontend: all screens are built (login and register, dashboard, karts, maintenance logs with photos, tasks, calendar, reports with CSV export, employee management, account settings). Each was tested by hand in a browser; automated frontend tests are not written yet.
- Deferred: AWS deployment, HTTPS and production security hardening (project Phase 12, see the security sections below).

## Local Installation

Requires Docker and Docker Compose.

1. Create a `.env` file from the project's `.env.example` and fill in the values. Never commit `.env`.
2. Start the services: `docker compose up -d` (services: `nginx`, `db`, `backend`, `frontend`, `cache`).
3. Open the app at http://localhost (through nginx) or http://localhost:5173 (the Vite dev server, which proxies `/api` to the backend on port 8000).
4. New employees register on the site and stay pending until a manager approves them. Create the first manager account from the Django shell (`docker compose exec backend python manage.py shell`).

Frontend checks, from the `frontend` folder: `npm run lint` and `npm run build`.

Backend tests (authentication, 147 tests), with the stack running. The test settings give the tests their own cache; without them every test fails on purpose:

```
docker compose exec backend python manage.py test user_app --settings=config.test_settings
```

The frontend has no automated tests. What was checked by hand, and what was not, is listed in `docs/MANUAL_TEST_CHECKLIST.md`.

## Security

Sensitive credentials are stored in environment variables and are excluded from version control.

This is an educational project inspired by kart maintenance operations.


## Security Considerations

### Email Enumeration — Accepted Risk (H5)

The registration endpoint returns a validation error when
an email address already exists. This may allow an
unauthenticated individual to determine whether an email
address is registered.

This risk is accepted for the current scope of the
K1 Speed Digital Maintenance Logbook.

#### Existing Mitigations

- Registration rate limit: 5 requests per hour per client IP.
- Login rate limit: 5 requests per minute per client IP.
- Manager approval required before employees can access
  protected resources.
- Generic invalid-credentials responses during login.
- Case-insensitive email uniqueness enforced by PostgreSQL.

#### Known Limitations

- Rate limiting reduces but does not eliminate enumeration.
- Distributed requests may bypass per-IP rate limits.
- Email ownership verification is not currently implemented.

#### Future Improvements

- Implement email ownership verification.
- Return indistinguishable registration responses for
  existing and new email addresses.
- Implement additional abuse monitoring and prevention.




Status: Accepted and documented.

### JWT Token Security

Access tokens expire after 15 minutes.
Refresh tokens expire after 24 hours.

- Logout blacklists the submitted refresh token.
- Password changes invalidate previously issued access
  tokens through SimpleJWT's CHECK_REVOKE_TOKEN setting
  and blacklist existing refresh tokens.
- Email changes blacklist existing refresh tokens.
- Employee deactivation prevents further authenticated
  access and blacklists existing refresh tokens.
- Role changes are enforced using current database
  permissions.

#### Known Limitations

- Existing access tokens may remain valid until expiration
  following logout or an email change.
- Email ownership verification is not implemented.
- Simultaneous token issuance and revocation scenarios
  have not been fully tested.

### Password Change Rate Limiting

- Password change requests are limited to 5 per minute
  per authenticated employee.
- Requests exceeding this limit return HTTP 429.
- Concurrent rate limiting across production workers
  remains to be tested.

### Deferred Security Improvements — Phase 12


#### M2 — Reverse Proxy Rate Limiting

- Configure DRF NUM_PROXIES for the production proxy setup.
- Configure Nginx to prevent spoofed forwarded IP addresses.
- Verify that clients have independent IP-based rate limits.
- Test rate limiting across multiple Gunicorn workers using Redis.

#### L4 — Browsable API

- Retain the DRF browsable API during local development.
- Restrict production API responses to JSON.

#### Production Security

- Configure HTTPS and SSL redirects.
- Configure secure cookies and HSTS.
- Configure trusted proxy headers.
- Restrict direct access to backend services.
- Verify production environment variables and DEBUG=False.

Status: Deferred until Phase 12 — AWS Deployment.

## AI Assistance Disclosure

All automated tests in `backend/user_app/tests.py` were
written using AI assistance.

AI was also used for code explanations, debugging,
security reviews, and development guidance.

The automated tests were executed by the developer
to verify the authentication and authorization system.

Test results: 147/147 passed.

Frontend code in `frontend/src` (pages, components, configuration and
Axios setup), including the Phase 10 Reports page and CSV download and the Phase 11
Employees and Account pages,
was written with AI assistance, following the approved wireframe and
the implemented backend. Each frontend phase was checked manually in a
browser by the developer and with browser automation (Playwright)
against the running backend, including a final pass over every screen
and role in Phase 12 (the results are in `docs/MANUAL_TEST_CHECKLIST.md`).
Automated frontend tests have not been written yet. AI also helped fix the
problems that final pass found, including one small backend change (the
duplicate email message).
