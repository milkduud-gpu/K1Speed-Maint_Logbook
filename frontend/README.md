# K1 Speed Maintenance Logbook: Frontend

React 19, Vite, Tailwind CSS 4, Axios and React Router 7. Desktop-first.

## Folders (in `src`)
- `pages/`: one file per screen.
- `components/`: shared pieces (forms, badges, layout, action panels).
- `hooks/`: data loading hooks (loading, error and retry).
- `config/`: navigation items and fixed values that mirror the backend choices.
- `context/`: `AuthContext` (login, logout, current user).
- `routes/`: protected and role-based routes.
- `api/axios.js`: the Axios client, token refresh and `parseApiError`.

## Commands
- `npm run dev`: dev server on port 5173. It proxies `/api` to the backend.
- `npm run lint`: Oxlint.
- `npm run build`: production build.

Normally the app runs through Docker Compose from the project root (see the main README).

## Rules
- Hiding buttons by role is only a convenience. The backend enforces every permission.
- The visual rules are in `docs/design/DESIGN.md` and the phase plan is in `docs/FRONTEND_PLAN.md`.
