# LTI Talent Tracking System

Full-stack recruiting platform with:

- `backend/`: Express + TypeScript + Prisma + PostgreSQL
- `frontend/`: React + TypeScript

## Quick Start

1. Install dependencies:

```bash
cd backend && npm install
cd ../frontend && npm install
```

2. Start PostgreSQL from project root:

```bash
docker-compose up -d
```

3. Configure backend environment:

- Copy `backend/.env.example` to `backend/.env`
- Set required values, especially:
  - `DATABASE_URL`
  - `JWT_SECRET`
  - `JWT_EXPIRES_IN`
  - `RECRUITER_EMAIL`
  - `RECRUITER_PASSWORD`
  - `RECRUITER_DISPLAY_NAME`

4. Run backend setup:

```bash
cd backend
npm run prisma:migrate
npm run prisma:generate
npm run db:seed
npm run dev
```

5. Start frontend in another terminal:

```bash
cd frontend
npm start
```

Application URLs:

- Frontend: http://localhost:3000
- Backend API: http://localhost:3010

## Authentication Overview

- Login endpoint: `POST /api/auth/login`
- Current session endpoint: `GET /api/auth/me`
- Protected frontend routes redirect unauthenticated users to `/login`
- Role-based dashboard redirects:
  - `admin` -> `/dashboard/admin`
  - `recruiter` -> `/dashboard/recruiter`
  - `candidate` -> `/dashboard`

## Test Commands

Backend:
```bash
cd backend
npm test
```

Frontend:
```bash
cd frontend
npm test
```

## Manual QA Checklist (Auth)

1. Start database, backend, and frontend.
2. Run `npm run db:seed` in `backend`.
3. Sign in with seeded recruiter credentials.
4. Verify redirect to `/dashboard/recruiter`.
5. Open a protected route while logged out and verify redirect to `/login`.
6. Try invalid credentials and verify generic login error message.
