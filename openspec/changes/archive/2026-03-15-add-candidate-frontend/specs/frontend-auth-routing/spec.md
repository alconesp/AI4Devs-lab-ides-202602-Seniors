## MODIFIED Requirements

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
