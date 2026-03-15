## Purpose

Define the expected behavior for secure, validated RESTful candidate profile management APIs used by recruiters.

## Requirements

### Requirement: System SHALL provide RESTful API for candidate profile management
The API SHALL support complete CRUD operations for candidate profiles with proper authentication and validation.

#### Scenario: Create candidate profile
- **WHEN** authenticated recruiter sends POST /api/candidates with valid profile data
- **THEN** system creates new candidate profile and user account
- **AND** returns profile data with 201 status

#### Scenario: Retrieve candidate profile
- **WHEN** authenticated recruiter requests GET /api/candidates/:id
- **THEN** system returns complete profile data including related information
- **AND** returns 200 status

#### Scenario: Update candidate profile
- **WHEN** authenticated recruiter sends PUT /api/candidates/:id with valid updates
- **THEN** system updates profile fields
- **AND** returns updated profile data with 200 status

#### Scenario: Delete candidate profile
- **WHEN** authenticated recruiter sends DELETE /api/candidates/:id
- **THEN** system performs soft delete of profile
- **AND** returns 204 status

#### Scenario: List candidates
- **WHEN** authenticated recruiter requests GET /api/candidates
- **THEN** system returns paginated list of candidate profiles
- **AND** returns 200 status with pagination metadata

### Requirement: API SHALL enforce data validation and security
All endpoints SHALL validate input data and require proper authentication.

#### Scenario: Invalid data rejection
- **WHEN** request contains invalid email format
- **THEN** system returns 400 status with validation errors

#### Scenario: Unauthorized access blocked
- **WHEN** unauthenticated user attempts candidate operations
- **THEN** system returns 401 status

#### Scenario: Insufficient permissions blocked
- **WHEN** candidate user attempts recruiter operations
- **THEN** system returns 403 status