## Context

The current codebase exposes candidate-related APIs and a scaffold frontend, but it has no authentication boundary. Any future recruiter or admin workflow requires a secure session model, role awareness, and consistent redirect behavior across API and UI layers. The backend uses Express + Prisma + TypeScript and already has middleware patterns that can be extended for auth validation and error mapping. The frontend currently uses a simple CRA structure and needs an auth state layer and route guards.

Constraints:
- Keep architecture aligned with existing route/service/middleware organization.
- Preserve deterministic behavior for testing.
- Implement minimum viable authentication now, leaving registration and user management UI for later changes.

## Goals / Non-Goals

**Goals:**
- Provide secure login via email/password and JWT access token.
- Provide authenticated user resolution (`/api/auth/me`) for session bootstrap.
- Enforce protected-route redirection to `/login` when unauthenticated.
- Route authenticated users to role-specific dashboards (`admin`, `recruiter`, `user`).
- Seed one admin user from environment-provided credentials for manual QA.
- Add backend and frontend tests covering auth success/failure and navigation behavior.

**Non-Goals:**
- Self-registration, password reset, or MFA.
- Refresh-token rotation and distributed session revocation.
- Full admin user management UI.
- Fine-grained permission matrix beyond role-based redirect and basic authorization primitive.

## Decisions

1. Decision: Use stateless JWT access tokens for initial auth slice.
- Rationale: Matches lightweight architecture, minimizes persistence complexity, and is sufficient for current MVP scope.
- Alternatives considered:
  - Server-side session store: stronger revocation control but more infrastructure and state management overhead.
  - Opaque token + introspection: more secure control plane but unnecessary complexity for first slice.

2. Decision: Add `POST /api/auth/login` and `GET /api/auth/me` as minimal auth API contract.
- Rationale: These two endpoints cover credential exchange and session restoration without premature API expansion.
- Alternatives considered:
  - Add logout endpoint now: deferred because current stateless token model can rely on client token removal.

3. Decision: Store password hashes only and verify with bcrypt.
- Rationale: Mature library ecosystem and predictable integration in Node.js projects.
- Alternatives considered:
  - Argon2: strong option, but bcrypt is simpler to adopt with fewer integration changes in this codebase.

4. Decision: Implement login throttling at route level (IP/email tuple).
- Rationale: Immediate brute-force mitigation with small implementation footprint.
- Alternatives considered:
  - External rate-limiting gateway: better for scale but not available in current local/dev architecture.

5. Decision: Use frontend `AuthContext` + `ProtectedRoute` pattern.
- Rationale: Clear separation between auth state and navigation guards; easy to test.
- Alternatives considered:
  - Per-page guard logic: faster initially but duplicates logic and increases regression risk.

6. Decision: Keep role-based redirect mapping in frontend and return role from backend token payload and `/me`.
- Rationale: Reduces API calls and ensures deterministic route decisions.
- Alternatives considered:
  - Backend-driven redirect URL: less frontend logic but couples UI routing to API response conventions.

## Risks / Trade-offs

- [Risk] JWT access token only (no refresh tokens) may force frequent re-login for short TTL. -> Mitigation: configurable expiry and optional `rememberMe` TTL policy within allowed bounds.
- [Risk] In-memory + persisted token storage can increase XSS impact if compromised. -> Mitigation: strict input handling, no dangerous HTML rendering, and future migration to httpOnly cookies when broader auth hardening is scheduled.
- [Risk] Login throttling in-process may be ineffective across horizontally scaled instances. -> Mitigation: document limitation and plan centralized limiter when infrastructure evolves.
- [Risk] New auth middleware may change error behavior in existing APIs. -> Mitigation: keep error contract consistent and add integration tests for unauthorized flows.

## Migration Plan

1. Update/verify Prisma `User` fields for role and password hash.
2. Add or update seed script to create admin bootstrap user from environment variables.
3. Implement backend auth service, routes, middleware wiring, and error mapping.
4. Implement frontend auth service, auth context, protected routes, and login page.
5. Add tests (backend unit/integration + frontend component/routing).
6. Update README documentation for env setup and auth endpoints.

Rollback strategy:
- Remove `/api/auth` route mount and frontend protected route wiring.
- Revert seed changes if admin bootstrap causes environment issues.
- Keep candidate-related routes untouched to minimize rollback blast radius.

## Open Questions

- Should `rememberMe` map to a separate JWT expiry value or only affect client-side persistence with same token TTL?
- Do we need role claims in token only, or should every protected backend route re-fetch user for authorization-sensitive operations?
- Is bcrypt cost factor fixed by environment or hard-coded for now?
- Should admin dashboard route exist as placeholder now or reuse a common dashboard page with role-specific content?