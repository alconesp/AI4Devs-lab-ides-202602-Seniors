## Context

The current backend uses Prisma ORM with a minimal schema containing only a basic User model. The project requires a comprehensive database schema for a recruitment platform as detailed in ai-specs/data-model.md. This schema includes 9 tables with complex relationships, PostgreSQL-specific types (UUID, JSONB, INT4RANGE), and performance indexes. The infrastructure uses Docker Compose for local PostgreSQL development.

## Goals / Non-Goals

**Goals:**
- Implement complete database schema matching data-model.md specifications
- Set up Prisma migrations for schema versioning and deployment
- Configure environment variables and Docker Compose for local development
- Add database connection testing and validation
- Document setup and migration procedures

**Non-Goals:**
- Implement application business logic or API endpoints
- Seed production data or initial records
- Optimize for production deployment (focus on development setup)
- Handle database backups or monitoring

## Decisions

**ORM Choice: Prisma**
- Chosen over raw SQL for type safety, migration management, and developer experience
- Provides automatic client generation and schema validation
- Supports PostgreSQL-specific types and indexes

**Database Types: PostgreSQL with Extensions**
- UUID for distributed system compatibility (gen_random_uuid())
- JSONB for flexible metadata storage (companies.industry_metadata, documents.parsed_content)
- INT4RANGE for salary ranges with built-in range operations
- GIN indexes on JSONB fields for fast querying

**Schema Design: Normalized with Discriminator**
- Single users table with role enum for authentication
- Separate profile tables (candidate_profiles, recruiter_profiles) for role-specific data
- Foreign key relationships maintain referential integrity
- UUID primary keys throughout for future scalability

**Migration Strategy: Prisma Migrate**
- Version-controlled schema changes
- Automatic SQL generation with manual review
- Rollback capability for failed deployments
- Development-friendly reset functionality

**Environment Configuration: .env with Docker Compose**
- DATABASE_URL for connection string
- Docker Compose for consistent local database setup
- Environment variables for security (no hardcoded credentials)

## Risks / Trade-offs

**Migration Complexity** → Start with clean database; document manual migration steps for production
**JSONB Performance** → GIN indexes mitigate query performance; monitor usage patterns
**UUID vs Auto-increment** → UUID chosen for distributed systems; slight storage overhead acceptable
**Docker Dependency** → Required for local development; CI/CD can use managed PostgreSQL