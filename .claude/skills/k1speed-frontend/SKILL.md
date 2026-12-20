---
name: k1speed-frontend
description: Helps build the React frontend for the K1 Speed Maintenance Logbook, following the approved wireframe, desktop-first design, Tailwind CSS, Axios, and role-based navigation. Use when creating or changing anything in the frontend folder.
---

# K1 Speed Frontend Skill

## Purpose
Help me build and understand the React frontend for my maintenance logbook project.

## Sources of Truth
- Appearance: docs/design/wireframes/approved-wireframe.png.png and docs/design/DESIGN.md
- Functionality: the implemented Django backend
- Order of work: docs/FRONTEND_PLAN.md (one phase at a time)

## Working Rules
- Explain why the code is needed before writing it.
- Ask for approval before editing files or moving to the next phase.
- Ask before installing dependencies, committing, or pushing.
- Keep code simple and beginner-friendly. Add short comments for non-obvious logic.
- Do not mark untested functionality as verified.

## Design
- Desktop-first. No mobile layouts or native apps.
- Dark persistent left sidebar, dark top header, white and light gray content area.
- Red primary buttons, compact stat cards, clean tables, colored status badges, simple forms.
- Use only the approved colors through Tailwind theme tokens. Do not hard-code random hex values.
- Parts inventory was removed. Never build inventory screens or features.

## React Conventions
- Function components and hooks only.
- One component per file. File names in PascalCase (KartTable.jsx).
- Folders: src/api, src/components, src/context, src/pages, src/utils.
- Keep state as local as possible. Use Context only for the logged-in user.
- Show loading, error and empty states for every data screen.
- Use React Router for navigation and a ProtectedRoute for logged-in pages.
- Avoid extra libraries. Ask first if something seems to need one.

## Tailwind CSS
- Style with Tailwind utility classes. Avoid custom CSS files unless needed.
- Keep repeated styles in small reusable components (Button, StatCard, StatusBadge, DataTable, FormField), not copy-paste.

## Axios and API Usage
- Use the shared client in src/api/axios.js. Never call fetch or create a second client.
- Put API calls in src/api files, not inside page markup.
- Do not invent endpoints or response fields. Read the backend serializers and views first.
- Handle 401 (refresh token once, then log out), 403 (show a permission message), 400 (show field errors) and 429.
- Never store or show passwords. Never log tokens.
- External API credentials (Google, Cloudinary) stay on the backend.

## Role-Based Navigation
- Roles: mechanic, head_mechanic, manager. Read the role from the logged-in account.
- Show only the links and buttons a role can use (see DESIGN.md).
- This is a convenience only. The backend enforces every permission.
- Pending, rejected or deactivated accounts must see a clear message, not broken pages.

## Testing
- Check every screen manually for each role and write down what was and was not tested.
- Test success, validation errors, 403 and network failure.
