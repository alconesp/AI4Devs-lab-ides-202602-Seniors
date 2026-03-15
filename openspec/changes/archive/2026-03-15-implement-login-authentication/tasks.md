## 1. Backend Auth Foundation

- [x] 1.1 Add auth dependencies and typed auth contracts (`backend/src/types/auth.ts`) for login request/response and authenticated user payload.
- [x] 1.2 Implement `authService` credential verification and JWT issuance in `backend/src/services/authService.ts` using hashed password validation.
- [x] 1.3 Create `backend/src/routes/auth.ts` with `POST /api/auth/login` and `GET /api/auth/me` handlers and payload validation.
- [x] 1.4 Update `backend/src/middleware/auth.ts` to validate bearer tokens and attach authenticated user context to requests.
- [x] 1.5 Mount auth routes under `/api/auth` in `backend/src/index.ts` and ensure error mapping is consistent with existing middleware.
- [x] 1.6 Add login rate-limiting behavior and safe auth logging that excludes password/token values.

## 2. Data Model and Seed Bootstrap

- [x] 2.1 Update `backend/prisma/schema.prisma` to ensure `User` supports role and password hash fields required by auth.
- [x] 2.2 Create or update `backend/prisma/seed.ts` to bootstrap an recruiter user from environment variables with idempotent behavior.
- [x] 2.3 Add/update `backend/.env.example` keys (`JWT_SECRET`, `JWT_EXPIRES_IN`, `RECRUITER_EMAIL`, `RECRUITER_PASSWORD`, `RECRUITER_DISPLAY_NAME`) with clear usage notes.
- [x] 2.4 Verify seed failure behavior for missing required variables and ensure no partial recruiter creation occurs.

## 3. Frontend Authentication Experience

- [x] 3.1 Create `frontend/src/types/auth.ts` and `frontend/src/services/authService.ts` for typed login/me API interactions.
- [x] 3.2 Implement `frontend/src/context/AuthContext.tsx` to manage auth session state and token lifecycle.
- [x] 3.3 Create `frontend/src/components/ProtectedRoute.tsx` to redirect unauthenticated users to `/login`.
- [x] 3.4 Create `frontend/src/pages/LoginPage.tsx` with `email`, `password`, `rememberMe`, validation, loading, and generic error states.
- [x] 3.5 Update `frontend/src/App.tsx` routing for `/login`, role-based dashboard redirects, and authenticated session restoration.
- [x] 3.6 Implement session-expiration handling so backend `401` responses clear session and redirect to `/login`.

## 4. Testing and Verification

- [x] 4.1 Add backend unit tests for `authService` success, invalid credentials, and token validation edge cases.
- [x] 4.2 Add backend integration tests for `POST /api/auth/login` and `GET /api/auth/me` (success, validation errors, unauthorized).
- [x] 4.3 Add frontend tests for login form validation, invalid-credential error handling, and submit/loading behavior.
- [x] 4.4 Add frontend routing tests for protected-route redirects and role-based post-login navigation.
- [x] 4.5 Run backend and frontend test suites and ensure all new auth tests pass reliably.

## 5. Documentation and Release Readiness

- [x] 5.1 Update `backend/README.md` with auth endpoint contracts, error codes, and required environment variables.
- [x] 5.2 Update `frontend/README.md` with login flow, auth context behavior, and protected-route rules.
- [x] 5.3 Update root `README.md` with auth quick start, seed execution, and admin manual QA steps.
- [x] 5.4 Execute manual QA checklist for seeded admin login, protected-route enforcement, and invalid credential behavior.