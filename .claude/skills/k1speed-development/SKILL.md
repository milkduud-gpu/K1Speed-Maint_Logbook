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
  Head mechanics can approve repairs and manage inventory.
  Managers can approve employee accounts and assign roles.
  Only head mechanics can approve kart return to service.
  Parts inventory cannot have negative quantities.
  Record parts usage and inventory changes together in a database transaction.
  Preserve maintenance history.

Testing

  Test successful and invalid requests.
  Test employee permissions.
  Test Parts and Tasks CRUD operations.
  Explain test failures before attempting to fix them.

Security

  Never expose passwords or API keys.
  Keep secrets in environment variables.
  Do not commit .env files.
  Do not run migrations until the database and custom user model are ready.