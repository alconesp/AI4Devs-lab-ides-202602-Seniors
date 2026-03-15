# Frontend

Frontend application for the LTI Talent Tracking System, built with React + TypeScript.

## Environment

Use `REACT_APP_API_URL` to configure backend API base URL.

Example:
```bash
REACT_APP_API_URL=http://localhost:3010
```

If omitted, the app defaults to `http://localhost:3010`.

## Available Scripts

- `npm start`: run the development server
- `npm run build`: create a production build
- `npm test`: run Jest test suite

## Authentication Flow

The frontend uses:

- `AuthContext` for global auth state (`user`, `isLoading`, `login`, `logout`)
- `authService` for `POST /api/auth/login` and `GET /api/auth/me`
- `ProtectedRoute` to guard authenticated routes

Login behavior:

1. User submits email and password on `/login`
2. Backend returns JWT and authenticated user payload
3. Token is stored in:
	- `localStorage` when `rememberMe` is `true`
	- `sessionStorage` when `rememberMe` is `false`
4. User is redirected by role:
	- `admin` -> `/dashboard/admin`
	- `recruiter` -> `/dashboard/recruiter`
	- `candidate` -> `/dashboard`

Session expiration behavior:

- Any backend `401` from `authService` triggers `auth:unauthorized`
- `AuthContext` listens to this event and clears the active user session
- Protected routes redirect unauthenticated users back to `/login`

## Routing Rules

- `/login`: public route
- `/dashboard`, `/dashboard/admin`: protected routes (authenticated)
- `/dashboard/recruiter`: protected route (`recruiter` or `admin` role)
- `/dashboard/recruiter/candidates/new`: protected route (`recruiter` or `admin` role)
- Unknown routes redirect to `/dashboard`

## Candidate Creation Flow

The recruiter-facing candidate creation flow is available at:

- `/dashboard/recruiter/candidates/new`

The page implements a guided 3-phase save process against existing backend APIs:

1. Create candidate profile with `POST /api/candidates`
2. Create each work experience entry with `POST /api/candidates/:candidateId/experience`
3. Optionally upload CV with `POST /api/candidates/:candidateId/documents`

Important behavior:

- Full success is only shown when all selected phases succeed
- Partial failures are shown explicitly (for example, candidate saved but work experience or document failed)
- Validation runs client-side before submission for profile fields, work experience date ranges, and file type/size

## Candidate Form Scope Notes

The current candidate creation UI intentionally excludes these fields:

- `address`
- `education`

These fields are excluded because the current backend contract does not support storing them yet. A backend follow-up is required before adding them to the frontend form.

## Tests

The suite includes:

- Login page tests (validation, loading state, invalid credentials)
- Protected route tests (redirect and authenticated rendering)
- App-level auth routing smoke test
