# [original]

## User story

As a recruiter
I want to be able to add candidates to the system
So that I can manage their data when preparing recruitment processes in an efficient way

## Description

In this ticket we need to prepare the endpoints needed to insert, update or delete all the data related to candidates: personal information, previous work experiences, documents, etc.

Take into account that we must ensure the security and privacy of the candidates data.

# [enhanced]

## User story

As a recruiter
I want to create and manage candidate profiles with complete information
So that I can efficiently track and evaluate candidates throughout the recruitment process

## Description

This ticket implements a comprehensive candidate management system with RESTful API endpoints for creating, reading, updating, and deleting candidate data. The system must handle personal information, work experience history, and document uploads while ensuring data security and privacy compliance.

## Technical Details

### API Endpoints Structure

#### Candidate Profile Management
- `GET /api/candidates` - List the candidates
- `POST /api/candidates` - Create new candidate profile
- `GET /api/candidates/:id` - Retrieve candidate profile with related data
- `PUT /api/candidates/:id` - Update candidate personal information
- `DELETE /api/candidates/:id` - Remove candidate profile (soft delete)

#### Work Experience Management
- `GET /api/candidates/:candidateId/experience` - List the candidate's work experience records
- `POST /api/candidates/:candidateId/experience` - Add work experience
- `PUT /api/candidates/:candidateId/experience/:id` - Update work experience
- `DELETE /api/candidates/:candidateId/experience/:id` - Remove work experience

#### Document Management
- `GET /api/candidates/:candidateId/documents` - List the candidate's documents
- `POST /api/candidates/:candidateId/documents` - Upload document
- `GET /api/candidates/:candidateId/documents/:id` - Download document
- `DELETE /api/candidates/:candidateId/documents/:id` - Remove document

### Data Models and Validation

#### Candidate Profile Fields
- `first_name` (string, required, 2-100 chars)
- `last_name` (string, required, 2-100 chars)
- `email` (string, required, unique, valid email)
- `phone` (string, optional, valid phone format)
- `headline` (string, optional, 0-200 chars)
- `summary` (text, optional, 0-2000 chars)

#### Work Experience Fields
- `company_name` (string, required, 2-255 chars)
- `title` (string, required, 2-255 chars)
- `start_date` (date, required)
- `end_date` (date, optional, must be after start_date if provided)
- `description` (text, optional, 0-2000 chars)

#### Document Fields
- `file_name` (string, required, original filename)
- `file_path` (string, server path for storage)
- `file_type` (string, MIME type)
- `parsed_content` (JSONB, optional, AI-parsed content)

### Files to Modify/Create

#### Backend Architecture
- `backend/src/routes/candidates.ts` - New route definitions
- `backend/src/controllers/candidateController.ts` - New controller logic
- `backend/src/services/candidateService.ts` - Business logic layer
- `backend/src/middleware/auth.ts` - Authentication middleware
- `backend/src/middleware/validation.ts` - Request validation middleware
- `backend/src/utils/fileUpload.ts` - File upload utilities
- `backend/src/types/candidate.ts` - TypeScript type definitions

#### Database Integration
- Uses existing Prisma models: `User`, `CandidateProfile`, `WorkExperience`, `Document`
- Leverages foreign key relationships and constraints

#### Testing
- `backend/src/tests/candidates.test.ts` - API endpoint tests
- `backend/src/tests/candidateService.test.ts` - Service layer tests
- Mock data for testing scenarios

#### Documentation
- `backend/README.md` - Update API documentation section
- OpenAPI/Swagger specifications for endpoints

### Implementation Steps

1. **Authentication & Authorization Setup**
   - Implement JWT-based authentication middleware
   - Add role-based access control (recruiter permissions)
   - Create user context in request objects

2. **Data Validation Layer**
   - Create validation schemas using Joi or similar
   - Implement input sanitization and type checking
   - Add custom validation rules (email format, date ranges)

3. **Candidate Profile CRUD**
   - Implement GET /api/candidates to list the candidates
   - Implement POST /api/candidates with profile creation
   - Add GET /api/candidates/:id with full profile data
   - Implement PUT /api/candidates/:id for updates
   - Add DELETE /api/candidates/:id with soft delete

4. **Work Experience Management**
   - Create nested routes for experience management
   - Implement list/add/update/delete operations
   - Ensure proper foreign key relationships

5. **Document Upload System**
   - Implement file upload middleware (multer)
   - Add local file storage with secure paths
   - Create download endpoints with proper headers
   - Integrate with document parsing (future enhancement)

6. **Error Handling & Logging**
   - Implement consistent error response format
   - Add request logging and error tracking
   - Create proper HTTP status codes

7. **Testing & Validation**
   - Write comprehensive unit tests
   - Add integration tests for API endpoints
   - Test file upload and download functionality
   - Validate security measures

8. **Documentation Update**
   - Update API documentation
   - Add endpoint examples and error codes
   - Document authentication requirements

### Non-functional Requirements

#### Security
- JWT token-based authentication required for all endpoints
- Role-based authorization (recruiter role minimum)
- Input validation and SQL injection prevention
- File upload restrictions (size, type, malware scanning)
- Secure file storage with access controls
- GDPR compliance for personal data handling

#### Performance
- Database query optimization with proper indexing
- Pagination for large result sets
- File upload size limits (10MB max per file)
- Response time <500ms for read operations
- Efficient JSONB queries for document search

#### Reliability
- Transaction handling for multi-step operations
- Proper error handling with rollback capabilities
- File system error recovery
- Database connection pooling

#### Maintainability
- Clean separation of concerns (routes, controllers, services)
- Comprehensive TypeScript typing
- Consistent code formatting and documentation
- Modular design for future enhancements

#### Scalability
- Stateless API design for horizontal scaling
- Efficient database queries to handle growth
- File storage abstraction for future cloud migration

### Acceptance Criteria

- [ ] All API endpoints respond correctly with proper HTTP status codes
- [ ] Authentication required for all candidate management operations
- [ ] Data validation prevents invalid input from being stored
- [ ] File uploads work with proper security restrictions
- [ ] Foreign key relationships maintained in database
- [ ] Comprehensive test coverage (>80%) for new code
- [ ] API documentation updated with examples
- [ ] Error responses provide clear, actionable messages
- [ ] Soft delete preserves data integrity
- [ ] Performance benchmarks met for all operations