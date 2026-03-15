## 1. TypeScript Types and Service Layer

- [x] 1.1 Create `frontend/src/types/candidate.ts` with interfaces: `CandidateFormData`, `WorkExperienceEntry`, `CandidateCreatePayload`, `WorkExperiencePayload`, `CandidateApiResponse`, `WorkExperienceApiResponse`
- [x] 1.2 Create `frontend/src/services/candidateService.ts` with `createCandidate(payload, token)` function calling `POST /api/candidates`
- [x] 1.3 Add `createWorkExperience(candidateId, payload, token)` function to `candidateService.ts` calling `POST /api/candidates/:candidateId/experience`
- [x] 1.4 Add `uploadDocument(candidateId, file, token)` function to `candidateService.ts` calling `POST /api/candidates/:candidateId/documents` with multipart/form-data
- [x] 1.5 Write `frontend/src/tests/candidateService.test.ts` testing all three service functions: correct endpoint, correct auth header, error propagation

## 2. ProtectedRoute Role-Based Access

- [x] 2.1 Extend `frontend/src/components/ProtectedRoute.tsx` to accept an optional `allowedRoles?: string[]` prop
- [x] 2.2 When `allowedRoles` is provided and the authenticated user's role is not in the list, render a permission-denied message (do not redirect to login)
- [x] 2.3 Update `frontend/src/tests/ProtectedRoute.test.tsx` to cover: no `allowedRoles` (existing behavior), allowed role renders content, disallowed role shows permission message

## 3. FileUploadField Component

- [x] 3.1 Create `frontend/src/components/FileUploadField.tsx` with a file input that accepts PDF, DOC, DOCX only
- [x] 3.2 Add client-side validation: reject unsupported MIME types with a visible error message
- [x] 3.3 Add client-side validation: reject files larger than 10 MB with a visible error message
- [x] 3.4 Display the selected filename and a clear button when a file is selected

## 4. WorkExperienceFields Component

- [x] 4.1 Create `frontend/src/components/WorkExperienceFields.tsx` that renders a list of work experience entry rows
- [x] 4.2 Each row includes: `company_name`, `title`, `start_date`, `end_date`, `description` fields with visible labels
- [x] 4.3 Add "Add Experience" button that appends a new blank entry row
- [x] 4.4 Add "Remove" button per row that removes that entry from the list
- [x] 4.5 Implement per-row validation: `company_name`, `title`, `start_date` required; `end_date` must be later than `start_date` when present
- [x] 4.6 Expose validation errors per row so the parent can prevent submission on invalid entries

## 5. CandidateForm Component

- [x] 5.1 Create `frontend/src/components/CandidateForm.tsx` with fields: `first_name`, `last_name`, `email` (required), `phone`, `headline`, `summary` (optional)
- [x] 5.2 Implement field-level validation: `first_name` and `last_name` 2-100 chars, `email` valid format, `headline` ≤ 200 chars, `summary` ≤ 2000 chars
- [x] 5.3 Display field-level validation errors next to each field, associated via `aria-describedby` for accessibility
- [x] 5.4 All fields must have visible `<label>` elements

## 6. CreateCandidatePage

- [x] 6.1 Create `frontend/src/pages/CreateCandidatePage.tsx` as the top-level page composing `CandidateForm`, `WorkExperienceFields`, and `FileUploadField`
- [x] 6.2 Implement form submission handler that runs client-side validation across all sections before calling any API
- [x] 6.3 Phase 1: call `createCandidate` and handle failure (show error, stop flow, enable re-submit)
- [x] 6.4 Phase 2: sequentially call `createWorkExperience` for each entry; on any failure, show partial-failure message ("Candidate was saved but work experience could not be saved")
- [x] 6.5 Phase 3: if a file is selected, call `uploadDocument`; on failure show partial-failure message ("Candidate was saved but document upload failed")
- [x] 6.6 On complete success, show a success banner and redirect to `/dashboard/recruiter` after 2 seconds
- [x] 6.7 Disable the submit button and show a loading state while any submission is in progress (prevent double-submit)
- [x] 6.8 Handle 401 responses during submission by clearing session and redirecting to `/login`
- [x] 6.9 Handle 400 responses by surfacing backend validation messages to the user
- [x] 6.10 Handle 5xx/network errors with a generic non-technical error message while preserving form values
- [x] 6.11 Write `frontend/src/tests/CreateCandidatePage.test.tsx` covering: required field validation, add/remove work experience rows, invalid date range, file type rejection, file size rejection, loading state, success redirect, partial failure for experience, partial failure for document, 401 session clear

## 7. Recruiter Dashboard Page

- [x] 7.1 Create `frontend/src/pages/RecruiterDashboardPage.tsx` with a clearly visible "Add Candidate" primary CTA button/link
- [x] 7.2 CTA navigates to `/dashboard/recruiter/candidates/new`
- [x] 7.3 Write `frontend/src/tests/RecruiterDashboardPage.test.tsx` verifying the CTA is visible and linked correctly for authenticated recruiter sessions

## 8. Routing and App Integration

- [x] 8.1 Add the `/dashboard/recruiter` route in `frontend/src/App.tsx` pointing to `RecruiterDashboardPage`, wrapped in `ProtectedRoute` with `allowedRoles={['recruiter', 'admin']}`
- [x] 8.2 Add the `/dashboard/recruiter/candidates/new` route in `App.tsx` pointing to `CreateCandidatePage`, wrapped in `ProtectedRoute` with `allowedRoles={['recruiter', 'admin']}`
- [x] 8.3 Verify unauthenticated access to both new routes redirects to `/login`
- [x] 8.4 Verify authenticated access with a role not in `allowedRoles` shows the permission-denied message

## 9. Visual Styling

- [x] 9.1 Extend `frontend/src/App.css` with CSS custom properties (color palette, spacing, typography tokens) covering all shared UI states
- [x] 9.2 Apply consistent visual style to `RecruiterDashboardPage` and `CreateCandidatePage` matching the login page aesthetic
- [x] 9.3 Ensure responsive layout works on desktop and mobile viewports for both new pages
- [x] 9.4 Verify color contrast meets accessible standards for text, labels, and CTAs
- [x] 9.5 Apply any required visual alignment updates to `frontend/src/pages/LoginPage.tsx` (style only, no behavioral changes)

## 10. Documentation

- [x] 10.1 Update `frontend/README.md` to document the new `/dashboard/recruiter/candidates/new` route
- [x] 10.2 Document the candidate creation submission flow and API dependency order in `frontend/README.md`
- [x] 10.3 Add a note in `frontend/README.md` that `address` and `education` fields are intentionally excluded until backend support exists
