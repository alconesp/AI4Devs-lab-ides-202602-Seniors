## Purpose

Define backend credential-based authentication behavior, including login, current-user resolution, and baseline security controls.

## Requirements

### Requirement: User login with credential validation
The system SHALL provide an authentication endpoint that validates email and password credentials and issues a JWT access token when credentials are valid.

#### Scenario: Successful login returns access token
- **WHEN** a client submits valid email and password to `POST /api/auth/login`
- **THEN** the system returns `200` with `accessToken`, `tokenType`, `expiresIn`, and authenticated `user` context

#### Scenario: Invalid credentials return generic unauthorized error
- **WHEN** a client submits an unknown email or wrong password to `POST /api/auth/login`
- **THEN** the system returns `401` with a generic invalid credentials error that does not disclose account existence

#### Scenario: Invalid payload is rejected
- **WHEN** a client submits malformed or incomplete login input
- **THEN** the system returns `400` with validation error details

### Requirement: Authenticated user session resolution
The system SHALL provide an endpoint to resolve the authenticated user's identity and role from a valid bearer token.

#### Scenario: Valid token resolves current user
- **WHEN** a client calls `GET /api/auth/me` with a valid bearer token
- **THEN** the system returns `200` with user `id`, `email`, `role`, and `displayName`

#### Scenario: Missing or invalid token is unauthorized
- **WHEN** a client calls `GET /api/auth/me` without a valid bearer token
- **THEN** the system returns `401` unauthorized

### Requirement: Authentication security controls
The system MUST enforce baseline security controls for credential-based authentication.

#### Scenario: Passwords are never stored in plaintext
- **WHEN** user credentials are persisted or verified
- **THEN** the system uses password hashes and never stores plaintext passwords

#### Scenario: Login attempts are rate limited
- **WHEN** a client exceeds configured login attempts in the allowed window
- **THEN** the system returns `429` and blocks additional attempts until the limit window resets

#### Scenario: Sensitive values are excluded from logs
- **WHEN** authentication requests and responses are logged
- **THEN** raw passwords and access tokens are not included in log output