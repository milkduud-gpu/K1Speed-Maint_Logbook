# Frontend Plan (Phase 9)

Rules: one phase at a time, wait for approval between phases, no invented endpoints or fields, no backend changes without discussion,
ask before installing dependencies, committing or pushing. Anything not manually tested stays marked "unverified".

## Current state
Vite + React 19 + Tailwind 4 + Axios + React Router 7 installed. Only placeholder Login and Dashboard pages exist.
Axios client at `src/api/axios.js` (baseURL `/api/v1/`, no auth yet). Vite proxies `/api` to the backend.

## Backend API (base `/api/v1/`, JWT Bearer, plain JSON lists, no pagination)
- auth/: register (public), login, token/refresh, logout, account (GET/PATCH), account/password (POST).
- auth/employees/ (manager): list (?status=), employees/{id}/approval, /role, /deactivate (PATCH).
- auth/employees/assignable/ (head mechanic): active approved mechanics and head mechanics, for the task assignee dropdown. Added in Phase 8.
- karts/: list, create (head mechanic); karts/{id}/ GET, PATCH (head mechanic); /status (mechanic, head mechanic; only head mechanic returns to service); /archive (head mechanic); /history.
- maintenance/: logs list, create (mechanic, head mechanic); {id}/ GET, PATCH, DELETE (head mechanic); /progress; /review (head mechanic).
- maintenance/{id}/photos/: list, upload; {photo_id}/ GET, PATCH, DELETE (head mechanic); /access.
- tasks/: list (mechanics see own), create (head mechanic); {id}/ GET, PATCH, DELETE (head mechanic); /progress; /review (head mechanic).
- calendar/: list, create (head mechanic); {id}/ GET, PATCH; /cancel; /retry (head mechanic).
- dashboard/: GET stats for all approved employees.
- reports/{fleet|maintenance|tasks}/ and /export/ (CSV): head mechanic or manager.
Exact request and response fields are confirmed from serializers at the start of each phase.

## Wireframe vs backend conflicts
- Inventory screen: out of scope.
- Dashboard cards must map to real dashboard fields only.
- Kart table "Last Maintenance": not a Kart field. Skip or derive later with approval.
- Kart statuses: backend has 5, wireframe shows simplified labels. Use the backend's.
- Maintenance log columns: use title, category, priority, status.
- Employees "Add Employee": no such endpoint. Use approve/reject, role and deactivate.
- Missing from wireframe: account settings, password change, photos, approval queue. Add them in the same style.
- Calendar month grid: events are a flat list, so group by date in the browser.
- Reports chart: endpoints return rows only. Tables and CSV download first.
- Access token lasts 15 minutes: add refresh-on-401. Logout sends the refresh token.
- Pending, rejected and deactivated accounts get 401 at login (inactive users): the login page shows one combined message.

## Phases
1. Foundation: remove template leftovers, Tailwind theme colors, folder structure, Axios client.
2. Authentication: AuthContext, login, register and pending message, protected routes, token refresh, logout.
3. App shell: sidebar, top header, role-aware links, 403 and 404 pages.
4. Dashboard: stat cards, recent activity, upcoming events.
5. Karts: list, detail, status update, history, create, edit, archive.
6. Maintenance logs: list, create, edit, progress, review and approval.
7. Photos: upload, gallery, view via the access endpoint.
8. Tasks: list, assign, progress, review.
9. Calendar: events, create, cancel, retry Google sync.
10. Reports: filters, tables, CSV export.
11. Employees and account: approval queue, roles, deactivate, account settings, password change.
12. Polish and verification: loading and error states, manual test checklist, README and AI disclosure.

## Status
- [x] Phase 1 Foundation: done and approved. Production build and lint pass. Not yet checked in a browser.
- [x] Phase 2 Authentication: done. Manually tested in a browser: protected-route redirect, register (pending message), pending login message, login after approval, session kept on reload, silent token refresh on an invalid access token, logout (tokens cleared, refresh token blacklisted). Not tested: manager approval through the UI (Phase 11), network-failure paths.
- [x] Phase 3 App shell: done. Manually tested in a browser as mechanic, head mechanic and manager: role-filtered sidebar links, header title/name/role, logout from the header, 403 page for guarded routes (/reports, /employees), 404 page inside the shell. Section pages other than the Dashboard are "Coming in a later phase" placeholders. Known: /karts/5 shows the 404 page until Phase 5 adds the detail route.
- [x] Phase 4 Dashboard: done. Four stat cards (open tasks = tasks.todo, tasks in progress = tasks.in_progress, awaiting approval = maintenance.pending_inspection, karts in service = fleet.operational), recent activity, upcoming events, shared StatusBadge (green, amber, blue, purple approved as badge-only colors), loading/error states with a "Try again" button. Tested in a browser as mechanic and manager against the real backend: cards, "My" labels for mechanics, empty states, error and retry. The dev database had no karts, logs or tasks, so filled lists and badge colors were checked with a mocked response only. Not tested with real data.
- [x] Phase 5 Karts: done. List, detail with status history, status update form, create, edit (separate pages /karts/new and /karts/:id/edit) and archive with confirm. Tested in a browser as mechanic, head mechanic and manager against the real backend: role-based controls, 403 pages, duplicate kart error, status options per role and state, archive redirect, archived kart locked, unknown id. Fixed during testing: parseApiError now shows non_field_errors as the form message. Not tested: head mechanic returning a kart to service (operational), the dashboard "Karts in service" card with a nonzero value. Kart search skipped. Test karts 9001 and 9003 (archived) and 9002 remain in the dev database.
- [x] Phase 6 Maintenance logs: done. List with status filter, detail, create, edit (kart locked once work starts), progress panel (creator only: start work, save notes, submit for inspection), review panel (head mechanic: approve, return, cancel with reasons) and delete (head mechanic, open and unstarted logs, with confirm). Tested in a browser as mechanic (creator), second mechanic, head mechanic and manager against the real backend: full cycle create, edit, start, submit, return, resubmit, approve; cancel; delete; filter; role-based controls and 403 pages. Task link left out until Phase 8. No search. Backend allows a head mechanic to approve their own log (not changed). Not tested: edits to logs of archived karts, the dashboard "Awaiting approval" card with a nonzero value. Test logs 1 (approved) and 2 (cancelled) on kart Junior 9002 remain in the dev database.
- [x] Phase 7 Photos: done. Photos card on the maintenance log detail page: thumbnail grid (each image loaded through the backend access endpoint, links expire after 5 minutes, "Refresh" reloads them), upload form (file picker, type, description, browser checks for type and 5 MB, hidden at 4 photos), inline description edit, delete with confirm (head mechanic). Photos are view only on logs that are not open or in progress. Tested in a browser with real uploads to Cloudinary as mechanic, second mechanic, head mechanic and manager: multipart upload (default JSON header turned off for the upload request), PNG/JPEG/WebP, wrong type, oversize and corrupted files, 4-photo limit, role-based controls, locking on pending inspection. All test photos were deleted through the app afterwards. Fixed during the phase: parseApiError now handles list-style error responses. Not tested: using a photo link after it expires, photos on logs of archived karts. Test log 4 (in progress, no photos) remains in the dev database.
- [x] Phase 8 Tasks: done. List with status filter and overdue marker ("My tasks" for mechanics), detail, create and edit (shared TaskForm), assignee progress panel (start, save notes, block with reason, resume, submit for review), head mechanic review panel (approve, return, cancel with reasons), delete (To Do and never started, with confirm). Backend change approved and made: new read-only endpoint GET /api/v1/auth/employees/assignable/ (head mechanic only) so the create form can list assignable employees; the running backend container had to be restarted to load it. Tested in a browser as mechanic (assignee), second mechanic, head mechanic and manager against the real backend: full cycle create, start, notes, block, resume, submit, return, resubmit, approve; cancel; delete; filter; role-based controls and 403 pages; the endpoint's permissions. Left out by choice: linking a task from the maintenance log form (task link). Not tested: a head mechanic approving their own task, a task whose kart was archived later. Backend allows a head mechanic to assign tasks to themselves and approve them. Test tasks 1 (completed) and 2 (cancelled) remain in the dev database.
- [x] Phase 9 Calendar: done. Month grid (events on their start day, previous/next/today, "Show cancelled" toggle) with an upcoming events table, event detail, retry sync (head mechanic, when not synced), cancel with a required reason, create and edit (shared EventForm, local date/time pickers sent as ISO times). Event status badge colors reuse existing colors (scheduled blue, completed green, cancelled dark gray). Backend change approved and made: assigned_to_name and created_by_name added to the calendar serializer. Tested in a browser against the real backend and the real Google Calendar as head mechanic, mechanic and manager: two TEST events created, one edited, both cancelled (which removed them from Google); grid, month navigation, cancelled toggle, form validation, role-based controls and 403 pages. A failed sync and its retry were checked with mocked responses only (Google cannot be made to fail on purpose). Left out by choice: optional task link on events. Events appear only on their start day. There is no delete and no way to mark an event completed through the API. Test events 5 and 6 (cancelled, synced) remain in the dev database.
- [x] Phase 10 Reports: done. Reports page for head mechanics and managers with Fleet, Maintenance and Tasks tabs, a filter form per report (filters sent only when filled in), a "Generate report" button, a status summary line and a results table, plus a "Download CSV" button that uses the export endpoints (the file is requested with Axios as a blob because it needs the login token; error bodies are converted from blobs back to JSON). Tables show the key columns; the CSV has every column. Tested in a browser with Playwright against the real backend as head mechanic, mechanic and manager: all three reports generate, include-archived and status filters change the results, the Fleet CSV downloads and matches the table, an end date before the start date shows the backend error for both the report and the CSV, a mechanic gets the 403 page and the backend returns 403 for the report and export endpoints. Left out by choice: the backend's employee filter (no employee list for managers), a chart (endpoints return rows only). Reports show emails because the backend returns emails (not changed). Not tested: the Maintenance and Tasks CSV downloads, the 5000-row limit error, reports with large amounts of data. The dev database only has 3 karts, 3 logs and 2 tasks.
