## Context

The recruiter dashboard currently exists as a placeholder. The backend already provides three REST endpoints for candidate management:
- `POST /api/candidates` — creates a candidate profile
- `POST /api/candidates/:candidateId/experience` — adds a work experience entry
- `POST /api/candidates/:candidateId/documents` — uploads a CV document

There is no aggregate endpoint, so the frontend must orchestrate these calls in sequence. The application already has an auth context that provides the bearer token and user role. A `ProtectedRoute` component handles unauthenticated redirects.

## Goals / Non-Goals

**Goals:**
- Deliver the recruiter candidate creation UI as a self-contained frontend feature
- Orchestrate the three-step submission flow (profile → experience → document) in the frontend
- Handle partial failures explicitly without false-success messaging
- Enforce client-side validation before any API call is made
- Apply consistent visual styling across login, dashboard, and candidate creation pages
- Role-gate the new route so only `recruiter` and `admin` users can access it

**Non-Goals:**
- Adding new backend endpoints or changing the API contract
- Supporting `address` or `education` fields (no backend support)
- Candidate edit, list, or detail views
- Resume parsing, autofill, or AI enrichment

## Decisions

### Decision: Frontend-orchestrated multi-step submission

**Why**: The backend has no aggregate endpoint. Introducing one would require backend changes outside this ticket's scope.

**Approach**: The `CreateCandidatePage` component manages submission state with a three-phase flow: create profile → post experience entries sequentially → upload document. Phase transitions happen only on success of the prior phase.

**Alternative considered**: A single Promise.all for experience entries. Rejected because sequential POSTs give clearer per-entry error attribution when one fails.

---

### Decision: Role-based access via extended ProtectedRoute

**Why**: The existing `ProtectedRoute` component already handles unauthenticated redirects. Role checks can be added there without a new component.

**Approach**: Extend `ProtectedRoute` to accept an optional `allowedRoles` prop. If the authenticated user's role is not in `allowedRoles`, render a permission-denied message rather than redirecting to login (the user is authenticated, just not authorized).

**Alternative considered**: Inline role check inside `CreateCandidatePage`. Rejected because it duplicates the access-control concern across pages rather than centralizing it in the routing layer.

---

### Decision: Service layer isolates all API calls

**Why**: Keeping `fetch` calls inside page/component files mixes concerns and makes testing harder.

**Approach**: `frontend/src/services/candidateService.ts` exports three typed async functions — `createCandidate`, `createWorkExperience`, `uploadDocument`. Auth token is retrieved from the auth context and passed in; the service does not read context directly.

---

### Decision: TypeScript types in `frontend/src/types/candidate.ts`

**Why**: Shared types between form state, service payloads, and API responses prevent silent schema drift.

**Approach**: Separate interfaces for `CandidateFormData`, `WorkExperienceEntry`, `CandidateCreatePayload`, `WorkExperiencePayload`. API response shapes are typed as well.

---

### Decision: Visual styling via global CSS variables, no UI library added

**Why**: The current project uses plain CSS. Adding a component library (e.g., MUI, Tailwind) would require dependency changes and build configuration updates outside this ticket's scope.

**Approach**: Extend `App.css` with CSS custom properties (design tokens) for color palette, spacing, and typography. All pages use these variables.

## Risks / Trade-offs

- **Partial failure UX complexity** → Risk: Users may not understand why the candidate was created but experience entries failed. Mitigation: Show a specific, non-technical banner per failure phase (e.g., "Candidate was saved, but work experience could not be saved. Please try adding experience again.").
- **Sequential experience POSTs are slow at scale** → Risk: A recruiter adding many experience entries will wait for each to POST before seeing success. Mitigation: Acceptable for initial release; parallel execution can be introduced later without interface changes.
- **No optimistic rollback on partial failure** → Risk: If work experience fails, the candidate profile already exists with no rollback. Mitigation: The UI informs the recruiter of the partial state and the created candidate ID remains accessible for future edits (in a future ticket).
- **Role check depends on token claims** → Risk: If the backend role claim changes names, the frontend role check silently breaks. Mitigation: Role field is read from a single typed auth context location; updating the constant fixes all consumers.

## Migration Plan

1. Deploy frontend build with new components and routes — backend is unchanged.
2. No data migration required.
3. Rollback: revert frontend deployment; backend is unaffected.

## Open Questions

- Should partial-failure scenarios eventually support retry without re-entering form data? (Deferred to a follow-up ticket.)
- Should the recruiter dashboard eventually list created candidates? (Out of scope here; needs a `GET /api/candidates` page.)
