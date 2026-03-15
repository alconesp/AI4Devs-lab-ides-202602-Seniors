# Backend

Backend API for the LTI Talent Tracking System, built with Node.js, Express, TypeScript, and Prisma.

## Environment Variables

Create `.env` from `.env.example` and configure the values below.

- `DATABASE_URL`: PostgreSQL connection string
- `JWT_SECRET`: secret key used to sign/verify access tokens
- `JWT_EXPIRES_IN`: token expiration (example: `1h`)
- `RECRUITER_EMAIL`: seeded recruiter user email
- `RECRUITER_PASSWORD`: seeded recruiter user password
- `RECRUITER_DISPLAY_NAME`: seeded recruiter display name
- `PORT` (optional): backend port (default `3010`)

## Setup

1. Install dependencies:
```bash
npm install
```

2. Start database from project root:
```bash
docker-compose up -d
```

3. Apply migrations:
```bash
npm run prisma:migrate
```

4. Generate Prisma client:
```bash
npm run prisma:generate
```

5. Seed recruiter user:
```bash
npm run db:seed
```

6. Run backend:
```bash
npm run dev
```

## Authentication API

### `POST /api/auth/login`

Authenticates a user with email/password and returns a JWT token.

Request body:
```json
{
  "email": "recruiter@example.com",
  "password": "strong-password",
  "rememberMe": true
}
```

Response:
```json
{
  "success": true,
  "data": {
    "accessToken": "<jwt>",
    "tokenType": "Bearer",
    "expiresIn": 3600,
    "user": {
      "id": "user-id",
      "email": "recruiter@example.com",
      "role": "recruiter",
      "displayName": "Recruiter User"
    }
  }
}
```

### `GET /api/auth/me`

Returns the authenticated user profile based on the bearer token.

Header:
```text
Authorization: Bearer <token>
```

## Domain API (Protected)

All candidate, work experience, and document endpoints require a valid bearer token and recruiter/admin role.

- `GET /api/candidates`
- `POST /api/candidates`
- `GET /api/candidates/:id`
- `PUT /api/candidates/:id`
- `DELETE /api/candidates/:id`
- `GET /api/candidates/:candidateId/experience`
- `POST /api/candidates/:candidateId/experience`
- `PUT /api/candidates/:candidateId/experience/:id`
- `DELETE /api/candidates/:candidateId/experience/:id`
- `GET /api/candidates/:candidateId/documents`
- `POST /api/candidates/:candidateId/documents`
- `GET /api/candidates/:candidateId/documents/:id`
- `DELETE /api/candidates/:candidateId/documents/:id`

## Error Format and Codes

Error responses follow this structure:
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human readable message",
    "details": {}
  }
}
```

Common error codes:

- `VALIDATION_ERROR`
- `INVALID_CREDENTIALS`
- `UNAUTHORIZED`
- `FORBIDDEN`
- `NOT_FOUND`
- `TOO_MANY_REQUESTS`
- `INTERNAL_ERROR`

## Testing

Run tests:
```bash
npm test
```

If schema-related tests fail after migration changes, re-apply migrations before re-running tests.