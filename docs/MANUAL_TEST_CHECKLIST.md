# Manual Test Checklist (Frontend)

Automated frontend tests are not written. This list records what was checked by hand in a browser and what still has to be checked.

- `[x]` was checked in a browser against the real backend during its phase (details in `docs/FRONTEND_PLAN.md`).
- `[ ]` has not been checked. Do not mark an item `[x]` until it has been run.
- `[-]` was deliberately skipped by the developer as not needed.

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
- [x] Network failure (backend stopped): login shows "Could not reach the server. Please try again." (it takes several seconds, there is no request timeout). In-app navigation to Dashboard, Karts, Maintenance, Tasks and Calendar shows the error with "Try again", and Reports shows the error on "Generate report".
- [x] Reloading a page while the backend is unreachable: after about 8 seconds the app lands on the login page with a red "Could not reach the server. Please try again." message. The tokens are kept, so a reload restores the session once the backend is back (fixed after the final pass).
- [-] The 15-minute access token expiring while a form is open. Decided not needed.

## 2. Dashboard
- [x] Four stat cards, recent activity and upcoming events load. Mechanics see "My" labels.
- [x] Loading, error and "Try again" states.
- [ ] Badge colors with real data (lists were confirmed to load with real data in the final pass; the colors were not looked at).
- [x] "Karts in service" card with a nonzero value (the dashboard numbers are cached for 60 seconds, so they can lag a change).
- [x] "Awaiting approval" card with a nonzero value.

## 3. Karts
- [x] List, detail with status history, create, edit and archive with confirm.
- [x] Role-based controls and 403 pages (mechanic, head mechanic, manager).
- [x] Duplicate kart number error. Archived karts are locked. Unknown id.
- [x] Status options differ by role and state.
- [x] Head mechanic returns a kart to service: Under Repair, then Pending Inspection, then Operational (each step asks for a reason).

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
- [-] A real failed Google sync and the "Retry sync" button. Decided not needed (only checked with mocked responses).
- [ ] Events that span several days (they only show on their start day by design).

## 8. Reports
- [x] Fleet, Maintenance and Tasks reports generate for head mechanic and manager.
- [x] Include-archived and status filters change the results.
- [x] Fleet CSV downloads and matches the table. An end date before the start date shows the backend error for both the report and the CSV.
- [x] A mechanic gets the 403 page. The backend returns 403 on the report and export endpoints.
- [x] Maintenance CSV and Tasks CSV downloads (files open with the full header row).
- [x] Remaining filters: kart type, kart number, category, priority and a valid date range, plus the empty result message.
- [-] A report over 5000 rows shows the "apply additional filters" error. Decided not needed.
- [ ] Opening a CSV in Excel or LibreOffice (cells starting with `=`, `+`, `-` or `@` should show a leading apostrophe).

## 9. Employees (manager)
- [x] Tabs with counts. Approve with a role, reject (cancel and confirm), change role, deactivate (cancel and confirm).
- [x] Deactivated and rejected accounts get 401 at login. Your own row shows "This is you".
- [x] Head mechanic gets the 403 page. The backend returns 403 to head mechanic and mechanic.
- [ ] A server error shown on an Employees row in the browser (the backend messages above were checked directly, but the row display was not triggered).
- [x] The backend blocks on changing your own role or deactivating yourself (direct requests, both 400 with a clear message). Also checked: approving an already approved employee (400), an unknown employee (404), a role change on a deactivated employee (400), an invalid role (400).
- [ ] A long employee list.

## 10. Account
- [x] Header link opens `/account`. A name change updates the header without a logout.
- [x] Wrong current password and mismatched confirmation show field errors.
- [x] Email change asks for the current password, logs you out and shows the notice on the login page. Old email gets 401, new email works.
- [x] Password change logs you out and shows the notice. Old password gets 401, new password works. An access token from before the change returns 401.
- [x] Password strength messages: too short, too common, all numbers, and same as the current password.
- [x] Changing to an email that already exists is rejected with "A user with this email already exists." (message improved after the final pass).
- [x] The Account page loads as head mechanic and as manager (the forms were only used as a mechanic).

## 11. Phase 12 final pass (not run yet)
- [x] Walked 18 routes as each role: no console or page errors other than expected 4xx responses, and 403 pages match the role rules.
- [x] Loading text and the error box with "Try again" on the Dashboard, Karts, Maintenance, Tasks and Calendar lists (backend stopped).
- [ ] A sensible empty state on every list page (only Employees and Reports empty states were seen).
- [x] Desktop widths 1280 and 1920 pixels: no horizontal overflow on any of the 18 routes for any role (layout was not looked at by eye).
- [ ] Colors and badges match `docs/design/DESIGN.md`.
- [x] No inventory screens or features exist (searched the frontend source).
- [x] No API credentials appear in the frontend source (searched for keys, secrets and Google or Cloudinary settings). Network calls were not inspected.

## Found in the final pass
1. FIXED. Reloading a page while the backend is unreachable ended on the login page with no explanation. It now shows an error message.
2. FIXED. The Axios client had no request timeout. It now gives up after 30 seconds. The 30 second limit itself was not tested.
3. FIXED. A duplicate email showed "This field must be unique." Registration and the account page now both say "A user with this email already exists." (backend change, the 147 `user_app` tests still pass when run with `--settings=config.test_settings`).
4. FIXED. On the Account page, an error left in one form stayed on screen while you used the other form. Each form now hides its messages while the other one is in use.
5. Open (by design). The dashboard numbers are cached for 60 seconds and are not cleared when a kart or log changes, so they can lag a change by up to a minute. This is how the backend is built.
6. FIXED. A missing item (or a task that is not yours) showed "not found" with a "Try again" button. The 8 detail and edit pages for karts, logs, tasks and events now hide the button on a 404 and still show it for network errors.
7. FIXED. The dashboard had no page heading. It now has a screen-reader-only one. (The "1 Karts in service" wording was only how the page text read: the number sits above the label on screen, so nothing was changed there.)
8. FIXED. The Tasks CSV was named `tasks_report.csv` by the frontend. All three files now use the backend names (`fleet_report.csv`, `maintenance_report.csv`, `task_report.csv`).

## Still not tested (skipped as not needed: the 5000-row report, a real failed Google sync, the 15-minute token expiry)
- Opening a CSV in Excel or LibreOffice.
- Photo links after they expire, photos on archived karts, and logs or tasks of archived karts.
- Events that span several days.
- A head mechanic approving their own log or task (the backend allows it) and a long employee list.
- Colors and badges compared with `docs/design/DESIGN.md`.
