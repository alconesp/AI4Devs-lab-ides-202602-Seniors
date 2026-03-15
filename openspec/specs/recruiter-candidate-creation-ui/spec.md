## Purpose

Provide a comprehensive user interface for recruiters to create candidate profiles with form validation, work experience tracking, and CV document upload capabilities.

## Requirements

### Requirement: Recruiter can create a candidate profile from the dashboard
The frontend application SHALL provide a protected page at `/dashboard/recruiter/candidates/new` accessible from the recruiter dashboard that allows creating a candidate profile, work experience entries, and an optional CV document through a validated multi-section form.

#### Scenario: Recruiter accesses candidate creation from dashboard
- **WHEN** an authenticated recruiter clicks the "Add Candidate" CTA on the recruiter dashboard
- **THEN** the application navigates to `/dashboard/recruiter/candidates/new`

#### Scenario: Recruiter dashboard displays add-candidate entry point
- **WHEN** an authenticated recruiter views the recruiter dashboard
- **THEN** a clearly visible primary action to add a new candidate SHALL be present

### Requirement: Candidate profile form validates and submits profile fields
The frontend SHALL present a form section for candidate profile fields (`first_name`, `last_name`, `email`, `phone`, `headline`, `summary`) with client-side validation enforced before any API call is made.

#### Scenario: Required profile fields prevent submission when empty
- **WHEN** the recruiter submits the form with `first_name`, `last_name`, or `email` left empty
- **THEN** the form SHALL display field-level validation errors and SHALL NOT call the API

#### Scenario: Email field rejects invalid format
- **WHEN** the recruiter enters a value that is not a valid email address in the `email` field
- **THEN** the form SHALL display a validation error for that field

#### Scenario: Field-length limits are enforced
- **WHEN** the recruiter enters a value exceeding the character limit for any field (`first_name`/`last_name` > 100, `headline` > 200, `summary` > 2000)
- **THEN** the form SHALL display a field-level validation error and SHALL NOT submit

#### Scenario: Valid profile fields submit successfully
- **WHEN** the recruiter submits the form with all required profile fields valid
- **THEN** the frontend SHALL call `POST /api/candidates` with the profile payload

### Requirement: Work experience section supports dynamic entries
The frontend SHALL allow the recruiter to add zero or more work experience entries, each independently validated, before form submission.

#### Scenario: Recruiter adds a work experience entry
- **WHEN** the recruiter clicks "Add Experience"
- **THEN** a new row of work experience fields SHALL appear (`company_name`, `title`, `start_date`, `end_date`, `description`)

#### Scenario: Recruiter removes a work experience entry
- **WHEN** the recruiter clicks "Remove" on an experience row
- **THEN** that row SHALL be removed from the form and excluded from submission

#### Scenario: Required work experience fields are validated per entry
- **WHEN** an experience entry is present and `company_name`, `title`, or `start_date` is empty
- **THEN** the form SHALL display field-level validation errors for that entry and SHALL NOT submit

#### Scenario: End date must be after start date
- **WHEN** an experience entry has an `end_date` that is not later than `start_date`
- **THEN** the form SHALL display a date-range validation error for that entry and SHALL NOT submit

#### Scenario: Work experience entries are posted after candidate creation
- **WHEN** the candidate profile is created successfully and experience entries are present
- **THEN** the frontend SHALL sequentially call `POST /api/candidates/:candidateId/experience` for each entry

### Requirement: Optional CV document can be uploaded with the candidate
The frontend SHALL provide a file upload input that accepts PDF, DOC, and DOCX files up to 10 MB and uploads the file to the backend only after candidate profile creation succeeds.

#### Scenario: Recruiter selects a valid CV file
- **WHEN** the recruiter selects a PDF, DOC, or DOCX file smaller than 10 MB
- **THEN** the file SHALL be accepted and queued for upload on form submission

#### Scenario: Unsupported file type is rejected
- **WHEN** the recruiter selects a file with a MIME type other than PDF, DOC, or DOCX
- **THEN** the frontend SHALL display a clear validation error before allowing upload

#### Scenario: File exceeding size limit is rejected
- **WHEN** the recruiter selects a file larger than 10 MB
- **THEN** the frontend SHALL display a clear size validation error before allowing upload

#### Scenario: CV is uploaded after candidate creation
- **WHEN** a valid CV file is selected and the candidate profile is created successfully
- **THEN** the frontend SHALL call `POST /api/candidates/:candidateId/documents` with the file as multipart/form-data

### Requirement: Submission flow orchestrates sequential API calls
The frontend SHALL orchestrate candidate creation in the order: profile -> work experience entries -> document upload, stopping and reporting an error if any phase fails.

#### Scenario: All steps succeed and full success is shown
- **WHEN** profile creation, all experience POSTs, and document upload all succeed
- **THEN** the frontend SHALL display a success message and redirect to `/dashboard/recruiter` after a short delay

#### Scenario: Profile creation failure stops the flow
- **WHEN** `POST /api/candidates` returns an error
- **THEN** the frontend SHALL display an error message and SHALL NOT call any subsequent endpoints

#### Scenario: Work experience failure after profile creation shows partial failure
- **WHEN** profile creation succeeds but one or more `POST /api/candidates/:candidateId/experience` calls fail
- **THEN** the frontend SHALL display a partial-failure message explaining the candidate was created but experience entries were not saved, and SHALL NOT show a full-success message

#### Scenario: Document upload failure after profile creation shows partial failure
- **WHEN** profile creation succeeds but `POST /api/candidates/:candidateId/documents` fails
- **THEN** the frontend SHALL display a partial-failure message explaining the candidate was created but the document upload failed, and SHALL NOT show a full-success message

#### Scenario: Double-submit is prevented while in progress
- **WHEN** a submission is already in progress
- **THEN** the submit action SHALL be disabled and the form SHALL show a loading state

### Requirement: Frontend errors are categorized and displayed with appropriate messages
The frontend SHALL distinguish between client validation errors, authentication errors (401), authorization errors (403), backend validation errors (400), and generic server/network errors, and display user-friendly messages for each.

#### Scenario: Session expired during submission
- **WHEN** any API call during submission returns 401
- **THEN** the frontend SHALL clear the session and redirect the user to `/login`

#### Scenario: Backend validation error surfaces field-level feedback
- **WHEN** any API call during submission returns 400 with validation details
- **THEN** the frontend SHALL display the relevant field or form-level error message

#### Scenario: Generic network or server error shows a safe message
- **WHEN** any API call fails with a 5xx status or network timeout
- **THEN** the frontend SHALL display a generic, non-technical error message and preserve form values
