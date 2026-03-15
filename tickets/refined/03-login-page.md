## [original]

# User story

As a recruiter or user
I want to have a login page
So that I can access my dashboard

# Description

If a user or recruiter open the web page, and he is not still logged in. The system should redirect the user to the login page.

After logging in, the user/recruiter should be redirected to his dashboard. At this point, the dash board will be empty.

To be able to add users to the system, we need to have a seed created. This seed will create the admin user that, in the future, will be able to add more user. The admin user will have access to the recruiters functionality plus the option of create users. Add the admin user's data to the env file in the backend folder to know what are the values we should to use for testing the platform manually.

## [enhanced]

# User story

As a recruiter, admin, or standard user
I want to authenticate through a login page
So that I can securely access my dashboard and role-based features

# Product assessment

The original story is not implementation-ready. It describes the goal but misses key technical details required for autonomous delivery:
- No explicit authentication mechanism or token lifecycle.
- No endpoint contract (request/response/error format).
- No role model and authorization behavior.
- No concrete frontend routing and guarded navigation behavior.
- No definition of seed data structure, password policy, or env keys.
- No acceptance tests, non-functional targets, or documentation updates.

# Scope

Implement the first authentication slice for the platform:
- Login UI and routing guard in frontend.
- Auth endpoints and role-aware response in backend.
- Admin seed creation for manual QA.
- Basic dashboard redirection behavior by role.

Out of scope:
- Registration UI.
- Password reset/forgot password.
- Multi-factor authentication.
- Full user management screens (only seed admin is required now).

# Functional requirements

## Authentication flow

1. Unauthenticated access to protected routes redirects to `/login`.
2. User submits credentials on login page.
3. Backend validates credentials and returns access token + user context.
4. Frontend stores token in memory and persistent storage strategy selected below.
5. Frontend redirects user to dashboard:
- `admin` -> `/dashboard/admin`
- `recruiter` -> `/dashboard/recruiter`
- `user` -> `/dashboard`
6. If credentials are invalid, show a generic error message.
7. If token is expired/invalid on any protected API call, user is redirected to `/login`.

## Login form fields and validation

- `email` (required)
- Type: string
- Validation: RFC-like email format
- Max length: 254
- Trim spaces before submit

- `password` (required)
- Type: string
- Validation: non-empty
- Max length: 128 (client-side guard)

- `rememberMe` (optional)
- Type: boolean
- Behavior: if true, keep session for extended TTL within configured limits

## User and role model (minimum)

- Roles supported now: `admin`, `recruiter`, `user`.
- Admin can access recruiter capabilities plus user-management capability in future tickets.
- Role is included in authentication response and used for redirect/guard decisions.

# API contract

Base URL: `http://localhost:3010`

## `POST /api/auth/login`

Request:

```json
{
  "email": "admin@example.com",
  "password": "ChangeMe123!",
  "rememberMe": false
}
```

Success response (`200`):

```json
{
  "accessToken": "<jwt>",
  "tokenType": "Bearer",
  "expiresIn": 3600,
  "user": {
    "id": 1,
    "email": "admin@example.com",
    "role": "admin",
    "displayName": "Platform Admin"
  }
}
```

Error responses:
- `400` invalid payload
- `401` invalid credentials (same response for unknown email and wrong password)
- `429` too many attempts
- `500` unexpected server error

Standard error body:

```json
{
  "error": {
    "code": "INVALID_CREDENTIALS",
    "message": "Invalid email or password"
  }
}
```

## `GET /api/auth/me`

Headers:
- `Authorization: Bearer <jwt>`

Success response (`200`):

```json
{
  "id": 1,
  "email": "admin@example.com",
  "role": "admin",
  "displayName": "Platform Admin"
}
```

Error responses:
- `401` missing/invalid/expired token

# Security and non-functional requirements

## Security

- Passwords must be stored hashed (bcrypt/argon2, never plaintext).
- JWT secret must come from environment variables.
- Use constant-time password verification through library primitives.
- Do not expose whether email exists.
- Rate-limit login attempts (for example: 5 attempts per 15 minutes per IP/email tuple).
- Sanitize and validate all auth inputs.
- Do not log raw passwords or tokens.

## Performance

- `POST /api/auth/login` P95 < 400 ms in local baseline without DB contention.
- `GET /api/auth/me` P95 < 150 ms in local baseline.

## Reliability

- Graceful handling of DB errors and unavailable dependencies.
- Deterministic error codes for UI handling.

## Observability

- Log auth events with safe metadata: success/failure, user id when available, request id.
- Exclude sensitive fields from logs.

# Technical implementation details

## Backend changes

Files to create/update:
- `backend/src/routes/auth.ts` (new): login and profile routes.
- `backend/src/middleware/auth.ts` (update): JWT verification middleware for protected endpoints.
- `backend/src/services/authService.ts` (new): credential validation and token generation.
- `backend/src/types/auth.ts` (new): request/response types.
- `backend/src/index.ts` (update): mount auth routes under `/api/auth`.
- `backend/prisma/schema.prisma` (update): ensure `User` model supports role and password hash.
- `backend/prisma/seed.ts` (new or update): seed admin user.
- `backend/.env.example` (update): document admin seed and JWT environment keys.

Suggested environment variables:
- `JWT_SECRET`
- `JWT_EXPIRES_IN`
- `RECRUITER_EMAIL`
- `RECRUITER_PASSWORD`
- `RECRUITER_DISPLAY_NAME`

## Frontend changes

Files to create/update:
- `frontend/src/pages/LoginPage.tsx` (new): login form and UX states.
- `frontend/src/services/authService.ts` (new): login/me API calls.
- `frontend/src/context/AuthContext.tsx` (new): auth state and token lifecycle.
- `frontend/src/components/ProtectedRoute.tsx` (new): route guard.
- `frontend/src/App.tsx` (update): routes and redirects.
- `frontend/src/types/auth.ts` (new): typed auth contracts.
- `frontend/src/tests/LoginPage.test.tsx` (new): UI behavior tests.

Routing behavior:
- Protected paths require valid session.
- `/login` redirects to role dashboard if user already authenticated.

# Seed and manual QA requirements

Seed must create one admin user for manual validation:
- Email from `ADMIN_EMAIL`
- Password from `ADMIN_PASSWORD` (hashed on seed)
- Role: `admin`
- Display name from `ADMIN_DISPLAY_NAME`

Manual QA checklist:
1. Start DB, backend, and frontend.
2. Run seed command.
3. Login with seeded admin credentials.
4. Validate redirect to admin dashboard.
5. Validate that protected routes redirect to login when token is missing.
6. Validate invalid credentials show generic error.

# Testing requirements

## Backend tests

- Unit tests for `authService`:
- valid credentials -> token returned
- invalid credentials -> 401 mapping
- expired token handling

- Integration tests for auth routes:
- `POST /api/auth/login` success and failure cases
- `GET /api/auth/me` with valid and invalid token

## Frontend tests

- Component tests for login page:
- required field validation
- error message rendering
- submit disabled/loading state

- Routing tests:
- unauthenticated redirect to `/login`
- authenticated redirect to role dashboard

# Documentation updates

Update the following documentation:
- `backend/README.md`: new auth endpoints and env vars.
- `frontend/README.md`: login flow and route guard behavior.
- Root `README.md`: authentication quick-start and seeded admin usage.

# Definition of done

- [ ] Login page implemented with validation and error states.
- [ ] Auth API endpoints implemented and documented.
- [ ] JWT-based protected routing works end-to-end.
- [ ] Admin seed implemented and verified.
- [ ] Tests added and passing in backend and frontend.
- [ ] Documentation updated in all required README files.
- [ ] Security, performance, and logging requirements verified.