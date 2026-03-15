## Purpose

Define recruiter-facing API expectations for creating, viewing, updating, and deleting candidate work experience records with validation safeguards.

## Requirements

### Requirement: System SHALL provide work experience CRUD operations
The API SHALL allow recruiters to manage candidate work experience records through nested endpoints.

#### Scenario: Add work experience
- **WHEN** authenticated recruiter sends POST /api/candidates/:candidateId/experience with valid data
- **THEN** system creates work experience record linked to candidate
- **AND** returns created record with 201 status

#### Scenario: List work experiences
- **WHEN** authenticated recruiter requests GET /api/candidates/:candidateId/experience
- **THEN** system returns all work experiences for the candidate
- **AND** returns 200 status with experience array

#### Scenario: Update work experience
- **WHEN** authenticated recruiter sends PUT /api/candidates/:candidateId/experience/:id with valid updates
- **THEN** system updates the work experience record
- **AND** returns updated record with 200 status

#### Scenario: Delete work experience
- **WHEN** authenticated recruiter sends DELETE /api/candidates/:candidateId/experience/:id
- **THEN** system removes the work experience record
- **AND** returns 204 status

### Requirement: Work experience data SHALL be validated
The system SHALL enforce business rules for work experience data integrity.

#### Scenario: Date validation
- **WHEN** end_date is provided and before start_date
- **THEN** system returns 400 status with date validation error

#### Scenario: Required fields validation
- **WHEN** company_name or title is missing
- **THEN** system returns 400 status with required field errors

#### Scenario: Foreign key integrity
- **WHEN** candidate ID does not exist
- **THEN** system returns 404 status for invalid candidate