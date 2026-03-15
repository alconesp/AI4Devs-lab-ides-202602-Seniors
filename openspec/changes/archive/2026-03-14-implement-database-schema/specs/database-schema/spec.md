## ADDED Requirements

### Requirement: Database schema SHALL implement all tables from data-model.md
The database schema SHALL include all tables specified in ai-specs/data-model.md with exact column names, types, constraints, and relationships.

#### Scenario: Users table created with correct structure
- **WHEN** database migration is applied
- **THEN** users table exists with columns: id (UUID), email (VARCHAR UNIQUE), password_hash (TEXT), role (ENUM), created_at (TIMESTAMP)

#### Scenario: Companies table supports JSONB metadata
- **WHEN** database schema is initialized
- **THEN** companies table has industry_metadata column of type JSONB

#### Scenario: Foreign key relationships established
- **WHEN** schema is applied
- **THEN** candidate_profiles.id references users.id
- **AND** jobs.company_id references companies.id

### Requirement: Database SHALL use PostgreSQL-specific types
The schema SHALL utilize PostgreSQL advanced types for optimal performance and functionality.

#### Scenario: UUID primary keys with auto-generation
- **WHEN** new records are inserted
- **THEN** id fields are automatically populated with gen_random_uuid()

#### Scenario: Salary ranges use INT4RANGE type
- **WHEN** job salary_range is stored
- **THEN** it uses PostgreSQL INT4RANGE for min/max values

#### Scenario: JSONB fields support flexible querying
- **WHEN** querying documents.parsed_content
- **THEN** GIN indexes enable fast JSON path queries

### Requirement: Schema SHALL enforce data integrity
The database SHALL maintain referential integrity and business rules through constraints.

#### Scenario: Unique email constraint
- **WHEN** attempting to create user with existing email
- **THEN** database rejects the insertion with unique constraint violation

#### Scenario: Required fields enforced
- **WHEN** inserting job without title
- **THEN** database rejects with NOT NULL constraint violation

#### Scenario: Foreign key constraints prevent orphans
- **WHEN** deleting company with existing jobs
- **THEN** database prevents deletion or cascades appropriately