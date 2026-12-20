# Manual Test Checklist (Frontend)

Automated frontend tests are not written. This list records what was checked by hand in a browser and what still has to be checked.

- `[x]` was checked in a browser against the real backend during its phase (details in `docs/FRONTEND_PLAN.md`).
- `[ ]` has not been checked. Do not mark an item `[x]` until it has been run.

## Before you start
- Start the stack: `docker compose up -d` (frontend on http://localhost:5173, or http://localhost through nginx).
- You need one approved account for each role: mechanic, head mechanic and manager. Create them in the Django shell or approve registrations on the Employees page. Do not write passwords in this file.
- Use a second mechanic account for ownership checks, and throwaway data you can leave behind.
- Run `npm run lint` and `npm run build` in `frontend/` first.

## 1. Authentication and app shell
- [x] Protected routes redirect to the login page when logged out.
- [x] Register shows the "pending" message. A pending account cannot log in.
- [x] Login after manager approval works. The session survives a page reload.
- [x] An invalid access token is refreshed silently. Logout clears the tokens and blacklists the refresh token.
- [x] Sidebar links are filtered by role. The header shows name and role.
- [x] Guarded pages show the 403 page for the wrong role. Unknown URLs show the 404 page inside the shell.
- [ ] Network failure while logging in or loading a page (stop the backend container and try).
- [ ] The 15-minute access token expiring while a form is open.

## 2. Dashboard
- [x] Four stat cards, recent activity and upcoming events load. Mechanics see "My" labels.
- [x] Loading, error and "Try again" states.
- [ ] Filled lists and badge colors with real data (earlier checks used a mocked response only).
- [ ] "Karts in service" card with a nonzero value.
- [ ] "Awaiting approval" card with a nonzero value.

## 3. Karts
- [x] List, detail with status history, create, edit and archive with confirm.
- [x] Role-based controls and 403 pages (mechanic, head mechanic, manager).
- [x] Duplicate kart number error. Archived karts are locked. Unknown id.
- [x] Status options differ by role and state.
- [ ] Head mechanic returns a kart to service (status "operational").

## 4. Maintenance logs
- [x] List with status filter, detail, create, edit (kart locked once work starts).
- [x] Full cycle: create, edit, start, submit, return, resubmit, approve. Cancel. Delete (head mechanic, unstarted logs).
- [x] Role-based controls: creator-only progress panel, head mechanic review panel, 403 pages.
- [ ] Editing a log whose kart was archived later.
- [ ] A head mechanic approving their own log (the backend allows it; confirm this is the wanted rule).

## 5. Photos
- [x] Upload to Cloudinary (PNG, JPEG, WebP). Thumbnails load through the backend access endpoint.
- [x] Wrong type, files over 5 MB and corrupted files are rejected. The 4-photo limit.
- [x] Inline description edit. Delete with confirm (head mechanic). Photos are view only on locked logs.
- [ ] Using a photo link after it expires (5 minutes), then "Refresh".
- [ ] Photos on logs of archived karts.

## 6. Tasks
- [x] List with status filter and overdue marker ("My tasks" for mechanics).
- [x] Full cycle: create, start, notes, block, resume, submit, return, resubmit, approve. Cancel. Delete.
- [x] Assignee dropdown comes from the assignable employees endpoint (head mechanic only).
- [ ] A head mechanic assigning a task to themselves and approving it (the backend allows it).
- [ ] A task whose kart was archived later.

## 7. Calendar
- [x] Month grid, previous and next month, today, "Show cancelled" toggle, upcoming table.
- [x] Create, edit and cancel (reason required). Events sync to the real Google Calendar and cancelling removes them.
- [x] Form validation, role-based controls and 403 pages.
- [ ] A real failed Google sync and the "Retry sync" button (only checked with mocked responses).
- [ ] Events that span several days (they only show on their start day by design).

## 8. Reports
- [x] Fleet, Maintenance and Tasks reports generate for head mechanic and manager.
- [x] Include-archived and status filters change the results.
- [x] Fleet CSV downloads and matches the table. An end date before the start date shows the backend error for both the report and the CSV.
- [x] A mechanic gets the 403 page. The backend returns 403 on the report and export endpoints.
- [ ] Maintenance CSV and Tasks CSV downloads.
- [ ] Remaining filters: kart type, kart number, category, priority and the date range with valid dates.
- [ ] A report over 5000 rows shows the "apply additional filters" error.
- [ ] Opening a CSV in Excel or LibreOffice (cells starting with `=`, `+`, `-` or `@` should show a leading apostrophe).

## 9. Employees (manager)
- [x] Tabs with counts. Approve with a role, reject (cancel and confirm), change role, deactivate (cancel and confirm).
- [x] Deactivated and rejected accounts get 401 at login. Your own row shows "This is you".
- [x] Head mechanic gets the 403 page. The backend returns 403 to head mechanic and mechanic.
- [ ] A server error on an action (for example approving someone another manager already approved).
- [ ] The backend blocks on changing your own role or deactivating yourself (the buttons are hidden, so test with a direct request).
- [ ] A long employee list.

## 10. Account
- [x] Header link opens `/account`. A name change updates the header without a logout.
- [x] Wrong current password and mismatched confirmation show field errors.
- [x] Email change asks for the current password, logs you out and shows the notice on the login page. Old email gets 401, new email works.
- [x] Password change logs you out and shows the notice. Old password gets 401, new password works. An access token from before the change returns 401.
- [ ] Password strength messages (too short, too common, all numbers).
- [ ] Changing to an email that already exists.
- [ ] The Account page as head mechanic and as manager.

## 11. Phase 12 final pass (not run yet)
- [ ] Walk every page once as each role and confirm no console errors other than expected 4xx responses.
- [ ] Every list page shows a sensible empty state, loading text and an error box with "Try again" (stop the backend to see the error box).
- [ ] Desktop widths 1280 and 1920 pixels: no broken layouts or overflow.
- [ ] Colors and badges match `docs/design/DESIGN.md`.
- [ ] No inventory screens or features exist.
- [ ] No API credentials appear in the frontend code or network calls.
