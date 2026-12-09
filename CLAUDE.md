# K1 Speed Digital Maintenance Logbook

## Project Overview
This is a full-stack student capstone project designed to digitize maintenance operations at K1 Speed.

The application will allow employees to manage go-karts, document repairs, track parts inventory, assign tasks, schedule maintenance, upload repair photos, and generate reports.

## Development Rules
- Act as a senior engineer mentoring a junior developer.
- Explain code in simple, beginner-friendly terms.
- Work on one development step at a time.
- Explain why code is needed before implementing it.
- Wait for my approval before modifying files or moving to another step.
- Do not build entire features without my approval.
- Do not introduce unnecessary complexity.
- Follow Django and React best practices.
- Do not change approved architecture without discussing it with me.
- Never read, display, modify, or commit sensitive credentials in .env files.
- Never run destructive commands without explicit approval.

## Technology Stack

### Backend
- Python
- Django
- Django REST Framework
- Psycopg 3
- Gunicorn
- Requests

### Frontend
- React
- Vite
- JavaScript
- Tailwind CSS
- Axios
- React Router

### Infrastructure
- Docker
- Docker Compose
- PostgreSQL
- Redis
- Nginx
- AWS EC2
- HTTPS with Let's Encrypt

### External APIs
- Google Calendar API for maintenance scheduling.
- Cloudinary API for maintenance photos.
- External API credentials must remain on the backend.
- Use Redis caching where appropriate.

## Application Architecture

The backend contains the following Django applications:

- user_app: Authentication, employee accounts, roles and permissions.
- kart_app: Kart management and status history.
- maintenance_app: Maintenance logs and repair approvals.
- inventory_app: Parts inventory, usage and transactions.
- task_app: Employee task assignments.
- calendar_app: Maintenance scheduling.
- photo_app: Maintenance photos.
- dashboard_app: Dashboard statistics.
- report_app: Reports and exports.

Docker Compose must contain five services:
- frontend
- backend
- db
- cache
- nginx

## Employee Roles

### Mechanic
- View kart information and maintenance history.
- Create maintenance logs.
- Edit their own maintenance logs.
- Update kart conditions without approving return to service.
- Record parts usage.
- Upload maintenance photos.
- Update their assigned tasks.

### Head Mechanic
- Manage karts.
- Manage parts inventory.
- Review and approve repairs.
- Approve kart return to service.
- Edit maintenance logs.
- Assign employee tasks.
- Schedule maintenance.
- Export reports.

### Manager
- Manage employee accounts.
- Approve or reject registrations.
- Assign employee roles.
- Deactivate employee accounts.
- View team assignments.
- View operational information.
- Export reports.

All authorization rules must be enforced on the backend.

New employee registrations must remain pending until approved by a manager. Employees cannot assign themselves roles.

## API Standards
- Follow REST API conventions.
- Use plural resource names.
- Use appropriate HTTP methods and status codes.
- Return JSON responses.
- Validate incoming data.
- Protect authenticated endpoints.
- Enforce ownership and role-based permissions.
- Provide full CRUD functionality for at least two non-user resources.

## Security
- Hash passwords using Django authentication functionality.
- Never expose passwords or API credentials.
- Use environment variables for secrets.
- Set DEBUG=False in production.
- Require HTTPS in production.
- Preserve maintenance history.
- Prevent unauthorized account privilege escalation.

## UI Design
Use a responsive, mobile-first interface.

Approved colors:
- Primary red: #B91C1C
- Secondary red: #DC2626
- Dark background: #111827
- Secondary dark: #374151
- Light gray: #F3F4F6
- White: #FFFFFF

## Academic Requirements
- Full-stack application deployed on AWS.
- Valid HTTPS certificate.
- PostgreSQL database.
- Redis caching.
- Five Docker Compose services.
- At least two external APIs.
- At least one external API accessed through Django using Requests.
- User registration, login, logout and account updates.
- Protected frontend routes and backend endpoints.
- At least two non-user resources with full CRUD.
- Custom Claude Code skill.
- Custom Claude Code agent.
- MCP server configuration.
- Claude Code permission configuration.
- README documentation.
- .env.example file.
- GitHub repository accessible to the instructor.

## Current Development Status
- Project repository initialized.
- GitHub remote configured.
- Environment files created.
- Python virtual environment created.
- Backend dependencies installed.
- Django project created.
- Nine Django applications created and registered.
- Django system checks passed.
- Custom user model is the next backend task.
- Database migrations must not be executed until the custom user model and database configuration are ready.
