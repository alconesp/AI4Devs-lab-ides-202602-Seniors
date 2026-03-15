## Purpose

Define frontend authentication routing behavior for protected pages, login redirects, and session-expiration handling.

## Requirements

### Requirement: Protected route access control
The frontend application SHALL restrict protected routes to authenticated users and redirect unauthenticated users to the login page. For routes that require a specific role, the application SHALL enforce role-based access control and display a permission-denied message to authenticated users who lack the required role.

#### Scenario: Unauthenticated user is redirected to login
- **WHEN** an unauthenticated user attempts to access a protected route
- **THEN** the application redirects the user to `/login`

#### Scenario: Authenticated user can access protected routes
- **WHEN** an authenticated user with a valid session accesses a protected route
- **THEN** the application renders the requested protected content

#### Scenario: Authenticated user with insufficient role sees permission message
- **WHEN** an authenticated user whose role is not in the allowed roles for a protected route accesses that route
- **THEN** the application SHALL display a permission-denied message and SHALL NOT redirect to login

### Requirement: Login page authentication flow
The frontend application SHALL provide a login page that submits credentials, displays errors safely, and transitions users to authenticated navigation on success.

#### Scenario: Valid login redirects by role
- **WHEN** a user submits valid credentials and authentication succeeds
- **THEN** the application redirects by role (`admin` to `/dashboard/admin`, `recruiter` to `/dashboard/recruiter`, `user` to `/dashboard`)

#### Scenario: Invalid login displays generic error
- **WHEN** authentication fails due to invalid credentials
- **THEN** the application shows a generic login error and keeps the user on `/login`

#### Scenario: Existing authenticated session bypasses login page
- **WHEN** an authenticated user navigates to `/login`
- **THEN** the application redirects to the role-appropriate dashboard

### Requirement: Session expiration handling
The frontend application MUST handle token expiration or invalid token responses by ending the session and redirecting to login.

#### Scenario: API unauthorized response clears session
- **WHEN** a protected API call returns `401` due to invalid or expired token
- **THEN** the application clears auth session state and redirects the user to `/login`