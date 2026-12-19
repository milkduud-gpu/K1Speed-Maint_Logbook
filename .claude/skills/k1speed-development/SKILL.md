---
name: k1speed-development
description: Helps build Django serializers and REST API endpoints for the K1 Speed Maintenance Logbook.
---

K1 Speed Development Skill

Purpose

Help me build and understand the backend for my maintenance logbook project.

Coding Rules

   Keep code simple and easy to understand.
   Use Django REST Framework.
   Use Django ORM for database queries.
   Explain code before making changes.
   Ask for approval before editing files.

Serializers

  Use ModelSerializer when possible.
  Validate incoming data.
  Make passwords write-only.
  Make IDs and timestamps read-only when appropriate.
  Do not allow employees to assign their own roles.

API Views
  Use APIView for our endpoints.
  Use appropriate HTTP methods and status codes.
  Use get_object_or_404 when retrieving individual records.
  Require authentication for protected endpoints.
  Use plural resource names in URLs.

Project Rules

  Mechanics can edit their own maintenance logs.
  Head mechanics can approve repairs, manage karts, and assign maintenance tasks.
  Managers can approve employee accounts and assign roles.
  Only head mechanics can approve kart return to service.
  Preserve maintenance history.

Testing

  Test successful and invalid requests.
  Test employee permissions.
  Test Karts, Maintenance Logs, Tasks and Calendar CRUD operations.
  Explain test failures before attempting to fix them.

Frontend (React)

  Follow docs/design/DESIGN.md and the approved wireframe. Desktop-first, no mobile layouts.
  Parts inventory was removed. Never build inventory screens.
  Do not invent endpoints or response fields. Read the backend code first.
  Use the shared Axios client in src/api. Keep components small and simple.
  Role-based hiding in the UI is a convenience only. The backend enforces permissions.
  Work one phase at a time from docs/FRONTEND_PLAN.md and ask before moving on.
  Ask before installing dependencies, committing, or pushing.

Security

  Never expose passwords or API keys.
  Keep secrets in environment variables.
  Do not commit .env files.
  Do not run migrations until the database and custom user model are ready.