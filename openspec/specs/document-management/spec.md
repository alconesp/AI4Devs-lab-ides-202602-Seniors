## Purpose

Define secure document upload, retrieval, and deletion behavior for candidate documents, including file validation and storage constraints.

## Requirements

### Requirement: System SHALL support document upload and management
The API SHALL provide secure file upload and retrieval for candidate documents.

#### Scenario: Upload document
- **WHEN** authenticated recruiter sends POST /api/candidates/:candidateId/documents with file
- **THEN** system stores file securely and creates document record
- **AND** returns document metadata with 201 status

#### Scenario: List documents
- **WHEN** authenticated recruiter requests GET /api/candidates/:candidateId/documents
- **THEN** system returns list of candidate's documents
- **AND** returns 200 status with document array

#### Scenario: Download document
- **WHEN** authenticated recruiter requests GET /api/candidates/:candidateId/documents/:id
- **THEN** system returns file with proper headers
- **AND** returns 200 status with file content

#### Scenario: Delete document
- **WHEN** authenticated recruiter sends DELETE /api/candidates/:candidateId/documents/:id
- **THEN** system removes document record and file
- **AND** returns 204 status

### Requirement: File uploads SHALL be secure and validated
The system SHALL enforce security restrictions on file uploads.

#### Scenario: File type validation
- **WHEN** upload contains unsupported file type
- **THEN** system returns 400 status with file type error

#### Scenario: File size limits
- **WHEN** upload exceeds 10MB limit
- **THEN** system returns 413 status with size error

#### Scenario: Secure file storage
- **WHEN** file is uploaded successfully
- **THEN** file is stored with secure path and permissions
- **AND** direct filesystem access is prevented