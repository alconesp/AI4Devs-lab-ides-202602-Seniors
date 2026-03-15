## Why

Recruiters currently have no frontend UI to add candidates to the system. The backend APIs for candidate creation, work experience, and document upload exist, but are unreachable from the recruiter dashboard. This change closes that gap by delivering the complete recruiter-facing candidate creation flow.

## What Changes

- Add a protected recruiter route at `/dashboard/recruiter/candidates/new`
- Replace the placeholder recruiter dashboard with a page that includes a visible "Add Candidate" CTA
- Add a multi-section candidate creation form covering profile fields, dynamic work experience entries, and optional CV upload
- Implement frontend submission orchestration: profile → experience → document upload in strict order
- Add explicit partial-failure handling for cases where profile creation succeeds but subsequent steps fail
- Enforce client-side validation for all fields before submission
- Apply consistent visual styling across login, recruiter dashboard, and candidate creation pages
- Add frontend tests for validation, submission flow, partial failures, and success states

Out of scope: `address`, `education` fields; candidate edit; candidate list/detail pages beyond post-create navigation.

## Capabilities

### New Capabilities

- `recruiter-candidate-creation-ui`: Multi-section frontend form that creates a candidate profile, work experience entries, and an optional CV document via sequential API calls, with validation, partial-failure messaging, and success feedback.

### Modified Capabilities

- `frontend-auth-routing`: Add role-based access control for the new `/dashboard/recruiter/candidates/new` route, blocking users without `recruiter` or `admin` roles and showing a permission message rather than redirecting to login.

## Impact

- **Frontend files**: `App.tsx`, `App.css`, `LoginPage.tsx`, `RecruiterDashboardPage.tsx` (new), `CreateCandidatePage.tsx` (new), `CandidateForm.tsx` (new), `WorkExperienceFields.tsx` (new), `FileUploadField.tsx` (new), `candidateService.ts` (new), `types/candidate.ts` (new)
- **Backend**: No changes required; existing `POST /api/candidates`, `POST /api/candidates/:id/experience`, and `POST /api/candidates/:id/documents` endpoints are consumed as-is
- **Auth**: Bearer token from existing auth context is forwarded automatically; no auth contract changes
- **Tests**: New test files `CreateCandidatePage.test.tsx`, `RecruiterDashboardPage.test.tsx`, `candidateService.test.ts`
- **Docs**: `frontend/README.md` updated with new route and flow details
