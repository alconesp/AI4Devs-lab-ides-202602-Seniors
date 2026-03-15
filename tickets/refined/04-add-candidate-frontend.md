## [original]

# User story

As a recruiter
I want to be able to add candidates to the system
So that I can manage their data when preparing recruitment processes in an efficient way

# Description

1. Access to the function: The dashboard must have a button or link, clearly visible, to add a new candidate.

2. Insert data form: When selecting the option of adding a new candidate, it must show a form with al the fields needed to get the candidate info, like name, surname, email, phone number, address, education and work experiences.

3. Data validation: The form should validate the data entered to ensure the data is complete and valid. E.g.: the email should have a valid format and the mandatory fields should have a value.

4. Uploading documents: The recruiter should have the option of uploading the CV in PDF or DOCX format.

5. Confirmation of adding the candidate: Once the form has been completed and sent, it must appear a message indicating that the candidate has been successfuly added to the system.

6. Errors and exception management: If something goes wrong (e.g. server connection failure), the system should show the proper message to the user, to let him/her know about the issue.

7. Accesibility and compatibility: The functionality should be accesible and compatible with different devices and web browsers.

Notes:

The user interface should be intuitive and easy to use to reduce to the minimum the learning time needed for the new recruiters.

Consider the option of integrate functionalities like fields' auto filling, for those fields from education and work experices, based on previous data included into the system.

Technical work to do:

Implement the user interface of the form to add candidates.
Update the general user interface to have the same style, not only in the new form page but also in the dashboard and login page.
The user interface should be elegant and professional.

## [enhanced]

# User story

As a recruiter
I want a guided candidate creation flow in the frontend
So that I can add candidate profiles, work experience, and CV files from a professional dashboard experience

# Product assessment

The original ticket is not implementation-ready. It defines a UI goal, but it does not specify the actual frontend route structure, the submission flow, the API contract to use, the supported data model, the error handling behavior, or the testing expectations.

It also requests fields that are not currently supported by the backend already present in the project:
- `address` is not available in the current candidate backend contract.
- `education` is not available in the current backend contract.

To keep this ticket deliverable without blocking on new backend work, the scope must align with the existing candidate-management APIs that already support:
- candidate profile creation
- work experience creation
- CV/document upload

Any education or address support should be handled in a separate backend + frontend change.

# Scope

Implement the recruiter-facing frontend flow for creating a candidate from the dashboard, including:
- a visible entry point from the recruiter dashboard
- a dedicated page or view for candidate creation
- a validated form for candidate profile fields supported by the backend
- dynamic work experience entries
- optional CV upload in PDF or DOC/DOCX format
- success, loading, validation, and failure states
- visual alignment across recruiter dashboard, login page, and new candidate screens

Out of scope:
- education fields and persistence
- address fields and persistence
- candidate edit flow
- candidate list/detail pages beyond what is needed for post-create navigation
- autofill from historical data
- drag-and-drop resume parsing or AI enrichment

# Functional requirements

## Navigation and access

1. The recruiter dashboard must include a clearly visible primary action to create a candidate.
2. Only authenticated users with recruiter or admin permissions may access the candidate creation screen.
3. If an unauthenticated user attempts to access the route directly, the existing protected-route behavior must redirect to `/login`.
4. If an authenticated user without the required role reaches the page, the UI must prevent access and show a safe permission message or redirect to the appropriate dashboard.

## Proposed frontend route

Add a dedicated protected recruiter route:

```text
/dashboard/recruiter/candidates/new
```

This route should be reachable from the recruiter dashboard and use the same authenticated layout/styling direction as the rest of the protected area.

## Form structure

The page must present a multi-section form with the following sections.

### Section 1: Candidate profile

Fields mapped to the current backend `POST /api/candidates` contract:
- `first_name` - required
- `last_name` - required
- `email` - required
- `phone` - optional
- `headline` - optional
- `summary` - optional

Important note:
- Do not include `address` or `education` as persisted fields in this ticket because no matching backend endpoints or schema fields exist yet.
- If product wants these fields visible in the future, they must first be added to the backend contract and documented in a separate ticket.

### Section 2: Work experience

The form must allow the recruiter to add zero or more work experience entries before final submission.

Each work experience row must support:
- `company_name` - required for each added entry
- `title` - required for each added entry
- `start_date` - required for each added entry
- `end_date` - optional
- `description` - optional

Required UI behaviors:
- Add new experience row
- Remove an unsaved experience row
- Validate each row independently
- Prevent invalid date ranges before submission

### Section 3: Document upload

The recruiter may optionally attach one CV/document file.

Accepted formats:
- PDF
- DOC
- DOCX

Validation rules:
- reject unsupported mime types
- reject files above backend limit of 10 MB
- show clear client-side guidance before upload

## Submission flow

Because the current backend does not expose a single aggregate endpoint for candidate + work experience + documents, the frontend must orchestrate the flow in this order:

1. Create candidate profile with `POST /api/candidates`
2. If candidate creation succeeds, create each work experience entry using `POST /api/candidates/:candidateId/experience`
3. If a CV file is present, upload it using `POST /api/candidates/:candidateId/documents`
4. Show final success state only when all selected steps complete successfully

## Partial failure behavior

Because these are separate backend operations, partial success is possible.

The frontend must handle this explicitly:
- If candidate profile creation fails, no further request is sent.
- If candidate profile creation succeeds but one or more work experience requests fail, show an error explaining that the candidate was created but some related data was not saved.
- If document upload fails after candidate creation succeeds, show an error explaining that the candidate was created but the document upload failed.
- The UI must never show a false full-success message when only part of the flow succeeded.

## Success behavior

On complete success, the interface must:
- show a success message confirming the candidate was created
- provide a clear next action, such as returning to the recruiter dashboard or starting another candidate

Preferred post-submit behavior:
- show an inline success banner and redirect to `/dashboard/recruiter` after a short delay, or
- redirect immediately with a transient success message carried in navigation state

## Validation requirements

### Candidate profile validation

- `first_name`: 2-100 characters
- `last_name`: 2-100 characters
- `email`: valid email format
- `phone`: optional, but if present must match backend expectations
- `headline`: maximum 200 characters
- `summary`: maximum 2000 characters

### Work experience validation

- `company_name`: 2-255 characters
- `title`: 2-255 characters
- `start_date`: required valid date
- `end_date`: optional, but must be later than `start_date` when present
- `description`: maximum 2000 characters

### File validation

- Accept only PDF, DOC, and DOCX
- Maximum size 10 MB
- Show user-friendly error message before upload attempt where possible

# API contract to use

The frontend implementation must use the existing protected backend endpoints below.

## Candidate profile

### `POST /api/candidates`

Request body:

```json
{
  "first_name": "Jane",
  "last_name": "Doe",
  "email": "jane.doe@example.com",
  "phone": "+34600111222",
  "headline": "Senior Backend Engineer",
  "summary": "Candidate summary"
}
```

Success response:
- `201 Created`

## Work experience

### `POST /api/candidates/:candidateId/experience`

Request body:

```json
{
  "company_name": "Acme Corp",
  "title": "Engineering Lead",
  "start_date": "2022-01-01",
  "end_date": "2024-01-01",
  "description": "Led backend platform work"
}
```

Success response:
- `201 Created`

## Document upload

### `POST /api/candidates/:candidateId/documents`

Request body:
- `multipart/form-data`
- field name: `file`

Success response:
- `201 Created`

## Auth requirement

All requests must include the existing bearer token managed by the current auth flow.

# Frontend files to create or update

Recommended implementation files:
- `frontend/src/App.tsx` - add route for candidate creation
- `frontend/src/pages/RecruiterDashboardPage.tsx` - replace current placeholder dashboard with recruiter-specific entry point, or create a dashboard component with the add-candidate CTA
- `frontend/src/pages/CreateCandidatePage.tsx` - main candidate creation screen
- `frontend/src/components/CandidateForm.tsx` - candidate profile form section
- `frontend/src/components/WorkExperienceFields.tsx` - dynamic work experience list inputs
- `frontend/src/components/FileUploadField.tsx` - CV upload input and validation UI
- `frontend/src/services/candidateService.ts` - frontend API client for candidate, experience, and document requests
- `frontend/src/types/candidate.ts` - TypeScript contracts for form data and API payloads
- `frontend/src/App.css` - update global authenticated styling direction
- `frontend/src/pages/LoginPage.tsx` - visual alignment updates only; do not change login behavior beyond styling unless required for layout consistency

If the implementation remains smaller, the feature may be built with fewer files, but the separation of concerns must remain clear.

# UI and design requirements

The ticket explicitly requires a more polished interface, so the implementation must not stop at a plain form.

## Visual direction

- professional recruiter-oriented UI
- consistent visual language between login, dashboard, and create-candidate page
- responsive layout for desktop and mobile
- clear section hierarchy for profile, experience, and CV upload
- visible primary CTA and clear secondary actions

## Accessibility

- all fields must have visible labels
- validation errors must be associated with fields
- success and error banners must be screen-reader friendly
- keyboard navigation must support the full form flow
- color contrast must remain acceptable for text and actions

# Error handling requirements

The frontend must distinguish between:
- client validation errors
- authentication/session errors (`401`)
- authorization errors (`403`)
- backend validation errors (`400`)
- generic server/network errors

Expected behaviors:
- preserve entered values when safe after recoverable failures
- show clear, non-technical user-facing messages
- do not silently swallow failed nested submissions

# Testing requirements

## Unit/component tests

Create tests for:
- dashboard CTA visibility for recruiter flows
- candidate form required-field validation
- dynamic add/remove work experience rows
- invalid date validation for work experience
- file type/size validation feedback
- loading state during submission
- success banner or redirect behavior on success
- partial failure messaging when candidate is created but later steps fail

Suggested files:
- `frontend/src/tests/CreateCandidatePage.test.tsx`
- `frontend/src/tests/RecruiterDashboardPage.test.tsx`
- `frontend/src/tests/candidateService.test.ts`

## Integration behavior to validate

- profile request sent first
- work experience requests sent after candidate creation
- file upload sent only after candidate creation
- auth token included in requests through existing auth mechanism

# Documentation updates

Update frontend documentation to include:
- new route for candidate creation
- candidate creation flow and API dependency order
- note that address and education are intentionally excluded until backend support exists

Files to update:
- `frontend/README.md`
- optionally root `README.md` if the recruiter workflow section is documented there

# Non-functional requirements

## Security

- rely on existing authenticated API flow
- never log candidate personal data unnecessarily in the browser console
- do not persist temporary candidate draft data in insecure shared storage unless explicitly required

## Performance

- initial page render should remain lightweight
- avoid unnecessary refetches while the form is being edited
- do not upload files until candidate profile creation succeeds

## Reliability

- handle network interruption gracefully
- prevent double-submit while submission is in progress
- surface partial completion clearly when aggregate save is only partially successful

## Maintainability

- TypeScript for all new feature files
- reusable form logic where appropriate
- keep API integration isolated in service functions

# Definition of done

- [ ] Recruiter dashboard contains a clear add-candidate entry point
- [ ] Protected route exists for candidate creation page
- [ ] Candidate profile fields supported by the backend can be created from the UI
- [ ] Recruiter can add zero or more work experience entries before submission
- [ ] Recruiter can optionally upload one CV document in supported formats
- [ ] Validation messages are shown clearly and prevent invalid submission
- [ ] Partial failure states are handled explicitly and accurately
- [ ] Success feedback is shown after complete successful creation
- [ ] Login page, dashboard, and candidate creation page share a consistent visual style
- [ ] Frontend tests cover validation, submission flow, and failure handling
- [ ] Documentation is updated with route and flow details

# Open product dependency

If product still requires `address` and `education` in the first release of this screen, a backend follow-up ticket is mandatory before implementation starts, because the current API does not support storing those fields.