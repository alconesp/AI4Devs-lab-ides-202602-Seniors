This schema is designed for high concurrency and strict data integrity, utilizing **UUIDs** for distributed system compatibility and **JSONB** for extensible metadata (essential for varied resume parsing results).

We will use a **unified `users` table** with a `role` discriminator to handle authentication centrally, while using specialized profile tables to handle the distinct attributes of Candidates, Recruiters, and Companies.

---

## 1. Entity-Relationship Diagram (ERD)

```mermaid
erDiagram
    USERS ||--o| CANDIDATE_PROFILES : "is a"
    USERS ||--o| RECRUITER_PROFILES : "is a"
    COMPANIES ||--o{ RECRUITER_PROFILES : "employs"
    COMPANIES ||--o{ JOBS : "owns"

    USERS {
        uuid id PK
        varchar email UK "NOT NULL"
        text password_hash "NOT NULL"
        enum role "candidate, recruiter, admin"
        timestamp created_at
    }

    CANDIDATE_PROFILES {
        uuid id PK, FK "Ref: users.id"
        varchar first_name "NOT NULL"
        varchar last_name "NOT NULL"
        varchar phone
        text headline
        text summary
    }

    RECRUITER_PROFILES {
        uuid id PK, FK "Ref: users.id"
        uuid company_id FK
        varchar job_title
        boolean is_admin "Default: false"
    }

    COMPANIES {
        uuid id PK
        varchar name "NOT NULL"
        varchar website
        jsonb industry_metadata
    }

    WORK_EXPERIENCE {
        uuid id PK
        uuid candidate_id FK
        varchar company_name "NOT NULL"
        varchar title "NOT NULL"
        date start_date "NOT NULL"
        date end_date "NULL if current"
        text description
    }

    DOCUMENTS {
        uuid id PK
        uuid candidate_id FK
        varchar file_name "NOT NULL"
        text file_path "NOT NULL"
        varchar file_type
        jsonb parsed_content
        timestamp uploaded_at
    }

    JOBS {
        uuid id PK
        uuid company_id FK
        uuid recruiter_id FK
        varchar title "NOT NULL"
        text description "NOT NULL"
        enum status "draft, open, closed, paused"
        int4range salary_range
    }

    APPLICATIONS {
        uuid id PK
        uuid job_id FK
        uuid candidate_id FK
        varchar current_stage "NOT NULL"
        timestamp applied_at
    }

    INTERVIEWS {
        uuid id PK
        uuid application_id FK
        timestamp scheduled_at "NOT NULL"
        varchar interview_type
        text feedback
    }

    CANDIDATE_PROFILES ||--o{ WORK_EXPERIENCE : "history"
    CANDIDATE_PROFILES ||--o{ DOCUMENTS : "uploads"
    CANDIDATE_PROFILES ||--o{ APPLICATIONS : "applies"
    JOBS ||--o{ APPLICATIONS : "receives"
    APPLICATIONS ||--o{ INTERVIEWS : "schedules"
    RECRUITER_PROFILES ||--o{ JOBS : "manages"

```

---

## 2. Technical Specification

### A. Core Identity & User Management

To maintain 3NF, we decouple authentication from profile-specific data.

#### Table: `users`

| Column | Type | Constraints | Description |
| --- | --- | --- | --- |
| `id` | UUID | PK, Default gen_random_uuid() | Unique identifier. |
| `email` | VARCHAR(255) | UNIQUE, NOT NULL | Login credential. |
| `password_hash` | TEXT | NOT NULL | Hashed password. |
| `role` | ENUM | NOT NULL | ('candidate', 'recruiter', 'admin') |
| `created_at` | TIMESTAMP | NOT NULL, Default NOW() | Account creation time. |

#### Table: `companies`

| Column | Type | Constraints | Description |
| --- | --- | --- | --- |
| `id` | UUID | PK |  |
| `name` | VARCHAR(255) | NOT NULL | Company legal name. |
| `website` | VARCHAR(255) |  |  |
| `industry_metadata` | JSONB |  | Flexible storage for HQ, size, etc. |

---

### B. Profiles & Candidate Data

Recruiter-centric design requires deep candidate history.

#### Table: `candidate_profiles`

| Column | Type | Constraints | Description |
| --- | --- | --- | --- |
| `id` | UUID | PK, FK (users.id) | One-to-one with User. |
| `first_name` | VARCHAR(100) | NOT NULL |  |
| `last_name` | VARCHAR(100) | NOT NULL |  |
| `phone` | VARCHAR(20) |  |  |
| `headline` | TEXT |  | e.g., "Senior DevOps Engineer" |
| `summary` | TEXT |  | Professional bio. |

#### Table: `work_experience`

| Column | Type | Constraints | Description |
| --- | --- | --- | --- |
| `id` | UUID | PK |  |
| `candidate_id` | UUID | FK (candidate_profiles.id) |  |
| `company_name` | VARCHAR(255) | NOT NULL |  |
| `title` | VARCHAR(255) | NOT NULL |  |
| `start_date` | DATE | NOT NULL |  |
| `end_date` | DATE |  | Null if current role. |
| `description` | TEXT |  | Responsibilities/achievements. |

---

### C. File Management (Local Storage)

As requested, we track local filesystem paths for resumes/portfolios.

#### Table: `documents`

| Column | Type | Constraints | Description |
| --- | --- | --- | --- |
| `id` | UUID | PK |  |
| `candidate_id` | UUID | FK (candidate_profiles.id) |  |
| `file_name` | VARCHAR(255) | NOT NULL | Original filename. |
| `file_path` | TEXT | NOT NULL | Absolute path on backend server. |
| `file_type` | VARCHAR(50) |  | PDF, DOCX, etc. |
| `parsed_content` | JSONB |  | Results from resume parsing engines. |
| `uploaded_at` | TIMESTAMP | Default NOW() |  |

---

### D. Job Board & Application Tracking (ATS)

#### Table: `jobs`

| Column | Type | Constraints | Description |
| --- | --- | --- | --- |
| `id` | UUID | PK |  |
| `company_id` | UUID | FK (companies.id) |  |
| `recruiter_id` | UUID | FK (users.id) | Primary POC for the role. |
| `title` | VARCHAR(255) | NOT NULL |  |
| `description` | TEXT | NOT NULL | Full job description. |
| `status` | ENUM | Default 'draft' | ('draft', 'open', 'closed', 'paused') |
| `salary_range` | INT4RANGE |  | Postgres range type for min/max. |

#### Table: `applications`

| Column | Type | Constraints | Description |
| --- | --- | --- | --- |
| `id` | UUID | PK |  |
| `job_id` | UUID | FK (jobs.id) |  |
| `candidate_id` | UUID | FK (candidate_profiles.id) |  |
| `current_stage` | VARCHAR(50) | NOT NULL | e.g., 'applied', 'screening', 'hired' |
| `applied_at` | TIMESTAMP | Default NOW() |  |

#### Table: `interviews`

| Column | Type | Constraints | Description |
| --- | --- | --- | --- |
| `id` | UUID | PK |  |
| `application_id` | UUID | FK (applications.id) |  |
| `scheduled_at` | TIMESTAMP | NOT NULL |  |
| `interview_type` | VARCHAR(50) |  | 'technical', 'cultural', 'final' |
| `feedback` | TEXT |  | Recruiter/Hiring manager notes. |

---

## 3. Architectural Notes

1. **Normalization vs. Search**: While 3NF is achieved by splitting `work_experience` and `documents` from the main profile, I recommend implementing a **GIN Index** on `candidate_profiles.summary` and `documents.parsed_content` for fast full-text searching.
2. **Local Storage Security**: Since `file_path` is stored, the backend should serve these files through an authenticated stream. Never expose the raw path to the client.
3. **Scalability**: Using **UUIDs** ensures that if you eventually migrate from a single local server to a distributed object store (like S3 or MinIO) or a sharded database, you won't face ID collisions.
4. **Recruiter Workflow**: The `interviews` table is linked to `applications`, allowing a Recruiter to see a chronological history of every touchpoint with a candidate for a specific role.
