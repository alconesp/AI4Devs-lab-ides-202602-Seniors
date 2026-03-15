# [original]

## User story

As a developer
I want to have the database prepared
So that I can start developing new tickets

## Description

The 'ai-specs/data-model.md' file contains the specifications of the database that we want to use to develop this app. In this ticket we have to create all the configuration files and all the scripts needed to create the data model inside the database to start working.

# [enhanced]

## User story

As a developer
I want to have the complete database schema implemented and initialized
So that I can start developing features on a properly structured data foundation

## Description

The 'ai-specs/data-model.md' file contains the comprehensive database schema specification for our recruitment platform. This ticket requires implementing the full data model using Prisma ORM, including all tables, relationships, constraints, and indexes. The database must be ready for development with proper migrations, environment configuration, and testing setup.

## Technical Details

### Database Schema Implementation

Implement the following PostgreSQL tables with exact specifications:

#### Core Identity & User Management
- **users**: Authentication table with role-based access (candidate, recruiter, admin)
- **companies**: Company information with flexible JSONB metadata

#### Profile Management
- **candidate_profiles**: Detailed candidate information linked to users
- **recruiter_profiles**: Recruiter details with company association

#### Candidate Data
- **work_experience**: Professional history with date ranges
- **documents**: File storage tracking with parsed content

#### Job Board & ATS
- **jobs**: Job postings with status tracking and salary ranges
- **applications**: Application tracking with current stage
- **interviews**: Interview scheduling and feedback

### Files to Modify/Create

#### Backend Configuration
- `backend/prisma/schema.prisma`: Update with complete data model including:
  - All models with proper types and constraints
  - Foreign key relationships
  - Enums for status and roles
  - Indexes for performance (GIN indexes on JSONB fields)
- `backend/.env`: Add `DATABASE_URL` environment variable
- `backend/package.json`: Add migration and database scripts:
  - `prisma:migrate`: Create and run migrations
  - `prisma:reset`: Reset database for development
  - `db:seed`: Populate initial data (if needed)

#### Infrastructure
- `docker-compose.yml`: Ensure PostgreSQL service is properly configured with:
  - Correct environment variables
  - Persistent volume for data
  - Proper networking

#### Documentation
- `backend/README.md`: Add database setup section with:
  - Prerequisites (Docker, Node.js)
  - Step-by-step setup instructions
  - Environment variable configuration
  - Migration commands

### Implementation Steps

1. **Schema Definition**
   - Update `schema.prisma` with all models from data-model.md
   - Define enums for user roles and job statuses
   - Configure PostgreSQL-specific types (UUID, INT4RANGE, JSONB)
   - Add foreign key relationships and constraints

2. **Environment Setup**
   - Create/update `.env` file with database connection string
   - Ensure docker-compose database service matches connection

3. **Migration Setup**
   - Generate initial migration from schema changes
   - Add migration scripts to package.json
   - Test migration execution

4. **Database Initialization**
   - Start PostgreSQL container via docker-compose
   - Run Prisma migrations to create tables
   - Generate Prisma client for application use

5. **Testing & Validation**
   - Create database connection test
   - Verify table creation and relationships
   - Test basic CRUD operations

6. **Documentation Update**
   - Document database setup process
   - Include troubleshooting common issues
   - Add development workflow commands

### Non-functional Requirements

#### Performance
- Implement GIN indexes on JSONB fields (`companies.industry_metadata`, `documents.parsed_content`)
- Add appropriate indexes on foreign keys and frequently queried columns
- Use UUIDs for distributed system compatibility

#### Security
- Store database credentials securely in environment variables
- Never commit sensitive data to version control
- Implement proper access controls in application layer

#### Maintainability
- Use descriptive names for all tables and columns
- Include comments in schema for complex relationships
- Follow Prisma best practices for schema organization

#### Scalability
- Design schema to support high concurrency
- Use appropriate data types for expected data volumes
- Plan for future sharding if needed

### Acceptance Criteria

- [ ] All tables from data-model.md are created in database
- [ ] Foreign key relationships are properly established
- [ ] Enums and constraints are correctly implemented
- [ ] Database connection works from application
- [ ] Migrations can be run successfully
- [ ] Documentation includes setup instructions
- [ ] Basic database tests pass
- [ ] Environment configuration is documented and secure