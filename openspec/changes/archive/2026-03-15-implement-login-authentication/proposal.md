## Why

The platform currently lacks authentication and route protection, which blocks secure access to recruiter workflows and admin functionality. This change is needed now to establish a secure entry point and role-based access baseline for all subsequent features.

## What Changes

- Add backend authentication APIs for login and current-user resolution.
- Add token-based route protection and role-aware authorization primitives.
- Add frontend login page, authenticated session handling, and protected route navigation.
- Add seeded admin user configuration for manual QA and early environment setup.
- Add authentication-focused tests and documentation updates for backend, frontend, and project root guides.

## Capabilities

### New Capabilities
- `user-authentication`: Authenticate users with email/password, issue JWT access tokens, and expose current-user session context.
- `frontend-auth-routing`: Protect frontend routes, enforce login redirects, and route authenticated users to role-appropriate dashboards.
- `admin-bootstrap-seeding`: Provide deterministic admin bootstrap via seed script and environment-driven credentials.

### Modified Capabilities
- None.

## Impact

- Backend API surface: new `/api/auth/login` and `/api/auth/me` endpoints.
- Backend middleware and services: JWT validation, credential verification, login throttling, and auth error handling.
- Frontend application flow: login form UX, auth context/state, protected routes, and redirect behavior.
- Database and seed process: ensure `User` model supports role and password hash; add/adjust seed script.
- Test suites: new backend auth unit/integration tests and frontend login/routing tests.
- Documentation: update [README.md](README.md), [backend/README.md](backend/README.md), and [frontend/README.md](frontend/README.md).