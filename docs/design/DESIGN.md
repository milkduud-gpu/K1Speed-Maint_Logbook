# K1 Speed Maintenance Logbook: Design Guide

Source of truth for appearance: `docs/design/wireframes/approved-wireframe.png.png`.
Source of truth for functionality: the implemented Django backend.

## Scope
- Desktop-first web app. No mobile-specific layouts, no native apps.
- No parts inventory (removed from the project).

## Colors (Tailwind theme tokens)
- brand-primary `#B91C1C`: primary buttons, active sidebar item, key accents.
- brand-accent `#DC2626`: hover state, alerts, urgent markers.
- surface-dark `#111827`: sidebar and top header.
- surface-slate `#374151`: borders on dark areas, secondary text on dark, table header text.
- surface-light `#F3F4F6`: page background.
- white `#FFFFFF`: cards, tables, forms.

## App shell
- Persistent dark left sidebar with the logo at the top and one link per section. The active link is red.
- Dark top header with the page area name on the left and the user's name, role and a logout button on the right.
- Content area on light gray with a page title, then white cards.
- Sidebar links are filtered by role (convenience only; the backend enforces permissions):
  - All roles: Dashboard, Karts, Maintenance, Tasks, Calendar.
  - Head mechanic and manager: Reports.
  - Manager: Employees.

## Components
- Primary button: red background, white text, small rounded corners. Secondary button: white with a gray border.
- Stat card: compact white card, big number, small label, small icon. Used in a row on the dashboard.
- Data table: white card, light gray header row, thin row dividers, row hover highlight, actions at the right.
- Status badge: small rounded pill with colored background and text (see map below).
- Forms: single column, label above input, gray border, red focus ring, inline error text under the field.
- Empty, loading and error states for every list (plain text is fine).

## Status color map
Kart status: operational green, needs_maintenance amber, under_repair blue, pending_inspection purple, out_of_service red.
Maintenance log status: open gray, in_progress blue, pending_inspection purple, approved green, cancelled dark gray.
Task status: todo gray, in_progress blue, blocked red, pending_review purple, completed green, cancelled dark gray.
Priority: low gray, medium blue, high amber, urgent red.
Calendar sync: pending amber, synced green, failed red.
Account status: pending amber, approved green, rejected red, deactivated gray.

(Green, amber, blue and purple are badge-only colors. They are additions to the approved palette and need your sign-off.)

## Typography and spacing
- System sans-serif font (Tailwind default). Page title large and bold. Table text small.
- Consistent spacing with Tailwind steps (4, 6, 8). Keep cards and tables compact.

## Screens (from the wireframe, adapted to the backend)
Login, Register (with "pending approval" message), Dashboard, Karts list, Kart detail (with status history),
Maintenance logs list and detail (with photos), Tasks, Calendar, Reports, Employees (manager), Account settings.
Screens the wireframe has that we skip: Inventory.

## Known wireframe/backend differences
See "Wireframe vs backend conflicts" in `docs/FRONTEND_PLAN.md`.
