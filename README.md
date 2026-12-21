# K1 Speed Digital Maintenance Logbook
A full-stack maintenance management application designed to replace traditional paper maintenance logs.

## Live Application

https://k1speedlogs.duckdns.org

## Project Overview

The K1 Speed Digital Maintenance Logbook is a student
capstone project inspired by real-world kart maintenance
operations.

The application provides mechanics and management with
a platform for tracking kart conditions,
documenting repairs, assigning maintenance tasks,
scheduling preventive maintenance, and reviewing fleet
performance.
### Project Objectives

- Reduce reliance on paper maintenance logs.
- Centralize maintenance records.
- Improve communication between mechanics and management.
- Track kart conditions and repair history.
- Improve preventive maintenance scheduling.
- Provide accountability through employee permissions.
- Generate maintenance and fleet reports.

## Implemented Features

| Feature | Description |
|---|---|
| Authentication | Employee registration, login, logout, and account management |
| Employee Management | Manager approval and role-based permissions |
| Kart Management | Kart directory, status tracking, and maintenance history |
| Maintenance Logs | Digital repair documentation and inspection workflows |
| Task Management | Task assignments, priorities, progress, and review |
| Calendar | Preventive maintenance scheduling through Google Calendar |
| Photo Management | Maintenance photo storage through Cloudinary |
| Dashboard | Fleet statistics, maintenance activity, and upcoming tasks |
| Reports | Fleet, maintenance, and task reports with CSV export |

## User Roles

### Mechanic

- View kart information and maintenance history.
- Update permitted kart statuses.
- Create maintenance logs.
- Edit eligible personal maintenance records.
- Upload maintenance photos.
- View and update assigned tasks.
- View maintenance schedules and dashboard statistics.

### Head Mechanic

- Manage kart records.
- Review and approve maintenance repairs.
- Approve kart return to service.
- Assign and review maintenance tasks.
- Manage maintenance schedules.
- Manage eligible maintenance photos.
- Generate and export reports.

### Manager

- Approve or reject employee registrations.
- Manage employee roles and account status.
- View fleet and maintenance information.
- View team tasks and maintenance schedules.
- Generate and export reports.
- Monitor operational dashboard statistics.

New employee accounts require manager approval before
accessing protected application resources.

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
- Simple JWT
- Psycopg 3
- Requests
- Gunicorn
- Cloudinary SDK
- Pillow

### Database and Infrastructure

- PostgreSQL
- Redis
- Docker
- Docker Compose
- Nginx
- AWS EC2
- DuckDNS
- Let's Encrypt
- Certbot
- HTTPS




## System Architecture

```mermaid
flowchart TD
    U[Employee Web Browser] -->|HTTPS| N[Nginx]
    N --> F[React Frontend]
    N -->|REST API| B[Django REST Framework / Gunicorn]
    B --> P[(PostgreSQL)]
    B --> R[(Redis)]
    B --> G[Google Calendar API]
    B --> C[Cloudinary API]

    subgraph AWS EC2
        N
        F
        B
        P
        R
    end
```

Nginx serves the production React frontend, terminates
HTTPS connections, and forwards API requests to Django.

Django handles authentication, authorization, business
logic, database operations, and external API integrations.

PostgreSQL stores persistent application records.
Redis provides caching and supports API rate limiting.

## Backend Application Structure

| Django App | Responsibility |
|---|---|
| user_app | Authentication and employee management |
| kart_app | Kart records and status history |
| maintenance_app | Maintenance logs and repair workflows |
| task_app | Maintenance task management |
| calendar_app | Maintenance scheduling and Google Calendar |
| photo_app | Cloudinary photo management |
| dashboard_app | Operational statistics |
| report_app | Reports and CSV exports |

## Database Design

The application uses the Django ORM with PostgreSQL.

Primary database resources include:

- Employees
- Karts
- Kart status history
- Maintenance logs
- Maintenance tasks
- Maintenance events
- Maintenance photos

Relationships between these resources allow employees,
karts, repairs, tasks, and schedules to be associated
with one another.

Kart numbers are identified together with their kart
type, allowing different fleet types to use overlapping
kart numbers.

## External API Integrations

### Google Calendar API

Google Calendar is used to synchronize maintenance
events with a shared maintenance calendar.

The Django backend communicates with Google Calendar
using the Python Requests library.

Features include:

- Maintenance event creation.
- Event updates and cancellation.
- OAuth authentication.
- Synchronization status tracking.
- Retry support for failed synchronization.
- Redis caching of maintenance calendar responses.

### Cloudinary API

Cloudinary provides external storage for maintenance
photos.

Features include:

- Before-and-after repair photos.
- Server-side image uploads.
- Image format and size validation.
- Authenticated image storage.
- Temporary authorized image access.
- Photo descriptions and maintenance log associations.

External API credentials are managed by the backend
and are not exposed to the React frontend.

## Local Installation

### Prerequisites

- Git
- Docker
- Docker Compose

### 1. Clone the Repository

```bash
git clone https://github.com/milkduud-gpu/K1Speed-Maint_Logbook.git
cd K1Speed-Maint_Logbook
```

Repository access is required while the repository
remains private.

### 2. Configure Environment Variables

```bash
cp .env.example .env
```

Update the environment variables with appropriate
development values.

Never commit the `.env` file or share private credentials.

### 3. Start Docker Containers

```bash
docker compose up -d --build
```

### 4. Apply Database Migrations

```bash
docker compose exec backend python manage.py migrate
```

### 5. Create the First Manager Account

```bash
docker compose exec backend python manage.py createsuperuser
```

The custom user manager creates an approved manager
account when creating a superuser.

Additional employees register through the application
and require manager approval.

### 6. Access the Application

- Nginx: http://localhost
- Vite development server: http://localhost:5173
- Django backend: http://localhost:8000

### 7. Stop the Application

```bash
docker compose down
```

PostgreSQL data is preserved in its Docker volume.
Do not use `docker compose down -v` unless intentionally
removing stored development data.

## Environment Variables

The repository includes environment variable templates
for development and production.

| Variable | Purpose |
|---|---|
| SECRET_KEY | Django security key |
| DEBUG | Django debugging configuration |
| ALLOWED_HOSTS | Permitted application hosts |
| CSRF_TRUSTED_ORIGINS | Trusted browser origins |
| POSTGRES_DB | PostgreSQL database name |
| POSTGRES_USER | PostgreSQL database user |
| POSTGRES_PASSWORD | PostgreSQL database password |
| DB_HOST | Database hostname |
| DB_PORT | Database port |
| REDIS_URL | Redis connection URL |
| CLOUDINARY_CLOUD_NAME | Cloudinary cloud name |
| CLOUDINARY_API_KEY | Cloudinary API key |
| CLOUDINARY_API_SECRET | Cloudinary API secret |
| GOOGLE_CALENDAR_ID | Shared Google Calendar identifier |
| GOOGLE_CLIENT_ID | Google OAuth client identifier |
| GOOGLE_CLIENT_SECRET | Google OAuth client secret |
| GOOGLE_REFRESH_TOKEN | Google OAuth refresh token |

See `.env.example` and `.env.production.example`
for configuration templates.

## REST API

The backend uses Django REST Framework and versioned
REST API endpoints.

| Resource | Base Endpoint |
|---|---|
| Authentication | /api/v1/auth/ |
| Karts | /api/v1/karts/ |
| Maintenance | /api/v1/maintenance/ |
| Tasks | /api/v1/tasks/ |
| Calendar | /api/v1/calendar/ |
| Dashboard | /api/v1/dashboard/ |
| Reports | /api/v1/reports/ |

Maintenance photos are managed through nested
maintenance resource endpoints.

The API uses HTTP methods, JSON responses, appropriate
HTTP status codes, JWT authentication, and role-based
authorization.

## Production Deployment

The application is deployed on an AWS EC2 instance
running Ubuntu and Docker Compose.

Production services include:

- Nginx and the compiled React frontend.
- Django REST Framework running through Gunicorn.
- PostgreSQL.
- Redis.

Production configuration files include:

- `docker-compose.prod.yml`
- `docker-compose.prod.https.yml`
- `frontend/Dockerfile.prod`
- `nginx/production.conf`
- `nginx/production.https.conf`
- `backend/config/production_settings.py`
- `.env.production.example`

Production environment credentials are stored on the
server and excluded from Git.

HTTPS is configured using Let's Encrypt certificates.
Certbot handles certificate renewal, with an Nginx
reload hook configured for renewed certificates.

Certificate renewal was tested using Certbot's
dry-run functionality.

## Security

Implemented security measures include:

- JWT authentication.
- Role-based permissions.
- Manager approval of employee accounts.
- Password hashing through Django.
- Environment-based credential management.
- Production DEBUG=False.
- HTTPS encryption.
- HTTP-to-HTTPS redirection.
- Secure session and CSRF cookies.
- HTTP Strict Transport Security (HSTS).
- Browser security headers.
- Trusted reverse proxy configuration.
- Private database and Redis services.
- API rate limiting.
- JSON-only production API responses.

### Email Enumeration — Accepted Risk (H5)

The registration endpoint returns a validation error
when an email address already exists. This may allow
an unauthenticated individual to determine whether
an email address is registered.

This risk is accepted for the current project scope.

Existing mitigations:

- Registration rate limit of 5 requests per hour
  per client IP.
- Login rate limit of 5 requests per minute
  per client IP.
- Manager approval before accessing protected resources.
- Generic invalid-credentials responses during login.
- Case-insensitive email uniqueness in PostgreSQL.

Rate limiting reduces but does not eliminate
enumeration. Distributed requests may bypass
per-IP limits.

Email ownership verification is not implemented.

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

Existing access tokens may remain valid until expiration
following logout or an email change.

Simultaneous token issuance and revocation scenarios
have not been fully tested.

### Password Change Rate Limiting

Password change requests are limited to 5 per minute
per authenticated employee.

Requests exceeding this limit return HTTP 429.

Concurrent rate limiting across production workers
remains to be tested.

### Reverse Proxy Security

Production Nginx replaces forwarded client IP headers
and Django REST Framework is configured for the
production proxy setup.

Independent client rate limiting and concurrent
rate limiting across Gunicorn workers require
additional verification.

## Database Backup and Recovery

PostgreSQL database backups are created using pg_dump
with the custom archive format.

Completed backup and recovery checks:

- Protected backup directory.
- Restricted backup file permissions.
- Timestamped PostgreSQL backup archives.
- SHA-256 checksum generation and verification.
- Backup archive validation.
- Restoration into a temporary recovery database.
- Verification of restored tables and record counts.
- Removal of the temporary recovery database.
- Creation and manual testing of a Bash backup script.

Backups are stored outside the Git repository.

Scheduled execution verification, backup retention,
and off-server backup storage remain pending.

Database backups do not include external Cloudinary
image files, Google Calendar data, or environment
credentials.

## Testing

### Backend Authentication Tests

147 automated authentication and authorization tests
passed during backend development.

Run the tests using:

```bash
docker compose exec backend python manage.py test user_app --settings=config.test_settings
```

Dedicated test settings isolate the test cache from
the application's normal cache configuration.

Comprehensive automated testing of the other backend
applications remains deferred.

### Frontend Testing

Frontend screens were tested manually in a browser
and with Playwright browser automation.

Frontend development checks:

```bash
cd frontend
npm run lint
npm run build
```

Dedicated automated frontend tests have not been
implemented.

See `docs/MANUAL_TEST_CHECKLIST.md` for documented
manual testing results.

### Production Verification

Completed production checks include:

- AWS deployment.
- HTTPS certificate validation.
- HTTP-to-HTTPS redirection.
- Application login and logout.
- Navigation through application screens.
- Employee registration and manager approval.
- Protected API authentication.
- Google Calendar connectivity.
- Production browser security headers.
- Database backup and recovery.

Extended production CRUD testing, comprehensive
role-permission testing, Google Calendar event
modification testing, and production Cloudinary
testing remain deferred.

## Claude Code Integration

Claude Code was used throughout the development
process to support implementation, code review,
debugging, and learning.

Repository configuration includes:

- `CLAUDE.md`
- `.claude/skills/`
- `.claude/agents/`
- `.claude/settings.json`
- `.mcp.json`

Custom skills and agents support development guidance,
maintenance application code review, frontend
development, and educational code explanations.

The Context7 MCP integration provides access to
development documentation.

## Development Status

The core application is implemented and deployed.

This project was developed as a full-stack student
capstone and is intended to demonstrate frontend
development, backend development, database design,
authentication, external API integration, Docker,
and cloud deployment.

Additional testing and operational improvements are
required before relying on the application as a
business-critical maintenance system.

## Future Improvements

- Comprehensive backend automated tests.
- Dedicated automated frontend tests.
- Extended production integration testing.
- Email ownership verification.
- Improved authentication abuse monitoring.
- Expanded maintenance audit history.
- Responsive mobile layouts.
- Backup retention and off-server storage.
- Production monitoring and alerting.
- Verification of long-term Google OAuth token availability.

## AI Assistance Disclosure

All automated tests in `backend/user_app/tests.py`
were written using AI assistance.

AI was also used for code explanations, debugging,
security reviews, and development guidance.

The automated tests were executed by the developer
to verify authentication and authorization.

Authentication test results: 147/147 passed.

Frontend code in `frontend/src`, including pages,
components, configuration, Axios setup, reports,
CSV downloads, employee management, and account
settings, was written with AI assistance following
the approved wireframe and implemented backend.

Frontend phases were checked manually in a browser
by the developer and with Playwright browser
automation against the running backend.

AI also assisted with resolving issues identified
during frontend testing, including a backend
duplicate email validation message.

AI assistance was also used for production deployment
guidance, database backup and recovery guidance,
and project documentation.

## Author

Isaiah Munguia

Full-Stack Software Development Capstone Project

## Disclaimer

This is an independent educational project inspired
by real-world kart maintenance operations.

It is not presented as an official K1 Speed software
product.
