# Roadmap

## Purpose

This document defines the current implementation sequence for ContextDesk.

It is organized by dependency and risk rather than marketing priority.

Roadmap items are not commitments to specific dates.

## Current state

Implemented foundations include:

- Next.js application structure
- public and authenticated shells
- email and password registration
- Auth.js credential authentication
- Argon2id password hashing
- JWT session handling
- protected application routes
- ownership authorization helpers
- PostgreSQL schema
- Prisma migrations
- development seed data
- Zod authentication validation
- unit tests for authentication and authorization
- technical documentation

The main meeting workflow is not yet complete.

## Phase 1: Meeting persistence

### Objective

Create the first complete database-backed meeting workflow.

### Scope

- create a meeting
- validate meeting input
- derive owner from the session
- persist metadata
- persist initial content
- list meetings for the authenticated user
- load meetings through ownership-scoped queries
- update metadata
- delete meetings safely
- provide loading, empty, and error states

### Required tests

- successful creation
- invalid input
- unauthenticated creation
- owner-specific listing
- cross-user rejection
- missing meeting behavior
- update ownership enforcement
- delete ownership enforcement

### Exit criteria

A user can create, view, update, list, and delete only their own meetings.

## Phase 2: Structured meeting editor

### Objective

Provide an editable workspace for meeting content.

### Scope

- raw notes editor
- structured summary
- decisions
- action items
- unresolved questions
- stable ordering
- save strategy
- unsaved-change handling
- responsive editor layout

### Decisions required

- autosave interval
- optimistic update strategy
- conflict behavior
- editor data format
- version field
- recovery after failed saves

### Exit criteria

The meeting record is useful without AI generation.

## Phase 3: AI generation pipeline

### Objective

Turn raw notes into validated structured meeting data.

### Scope

- server-only provider client
- prompt construction
- strict response schema
- generation status records
- timeout handling
- retry policy
- safe error mapping
- token usage metadata
- transactional persistence
- regeneration controls
- protection against overwriting user edits

### Security requirements

- provider key remains server-only
- raw provider responses are not stored by default
- output is validated before persistence
- generation is authorized by meeting ownership
- rate limiting is applied
- logs exclude private notes and prompts

### Exit criteria

A user can generate structured content from owned notes and safely edit the result.

## Phase 4: Contextual chat

### Objective

Allow users to ask questions using one meeting as context.

### Scope

- meeting-scoped chat
- private message history
- server-side context assembly
- bounded context size
- streaming evaluation
- cancellation
- safe provider errors
- distinction between stored facts and generated answers

### Decisions required

- message retention
- context truncation
- streaming architecture
- citation behavior
- regeneration behavior
- model selection
- cost limits

### Exit criteria

Chat accesses only authorized meeting context and does not mutate the meeting record without explicit user action.

## Phase 5: Public sharing

### Objective

Allow controlled public access to selected meeting content.

### Scope

- secure random tokens
- hash-only token storage
- share-link creation
- revocation
- expiration
- public projection
- public not-found behavior
- share management UI

### Security requirements

- internal IDs are not exposed
- private chat is excluded
- owner details are excluded unless selected
- revoked and expired links fail closed
- resolution is rate-limited
- access logs do not store tokens

### Exit criteria

Users can create and revoke links exposing only approved fields.

## Phase 6: Search and dashboard quality

### Objective

Make larger meeting collections manageable.

### Scope

- search
- status filters
- sorting
- pagination
- recent activity
- empty states
- dashboard performance
- keyboard accessibility

### Decisions required

- PostgreSQL full-text search versus external search
- ranking
- pagination style
- indexing
- searchable fields

### Exit criteria

Meeting retrieval remains fast and understandable as collections grow.

## Phase 7: Account lifecycle

### Objective

Complete production-grade account management.

### Scope

- email verification
- password reset
- password change
- session invalidation
- account deletion
- data export
- recovery controls
- abuse protection

### Security requirements

- tokens are hashed
- tokens are time-limited and single-use
- responses avoid account enumeration
- password changes invalidate relevant sessions
- deletion has explicit retention behavior

### Exit criteria

Users can recover, secure, export, and delete accounts safely.

## Phase 8: Test and delivery automation

### Objective

Make every merge independently verifiable.

### Scope

- database integration tests
- Server Action tests
- route-handler tests
- Playwright authentication flow
- Playwright meeting flow
- GitHub Actions
- dependency audit
- secret scanning
- migration validation
- production build verification

### Exit criteria

The default branch cannot accept changes that fail required checks.

## Phase 9: Production deployment

### Objective

Deploy a secure and observable production environment.

### Scope

- Vercel deployment
- managed PostgreSQL
- production migrations
- environment separation
- structured logging
- error monitoring
- uptime monitoring
- backup configuration
- restore testing
- security headers
- rate limiting
- operational runbook

### Exit criteria

The application can be deployed, monitored, recovered, and operated without relying on a developer workstation.

## Phase 10: Collaboration evaluation

### Objective

Evaluate whether shared workspaces and team collaboration are justified.

### Potential scope

- collaborators
- roles and permissions
- invitations
- comments
- presence
- concurrent editing
- notifications
- organization ownership
- audit history

### Constraint

Collaboration should not be implemented until the single-owner workflow is reliable and usage demonstrates the need.

## Deferred work

Intentionally deferred:

- native mobile apps
- real-time multiplayer editing
- calendar integrations
- meeting recording
- transcription
- enterprise SSO
- organization billing
- external API access
- webhooks
- plugin marketplace
- multiple AI providers
- advanced analytics

Deferral does not mean rejection. These items are excluded to keep the current system focused.

## Prioritization rules

Work should be prioritized in this order:

1. security and data integrity
2. complete core user workflow
3. reliability
4. test coverage
5. usability
6. performance
7. expansion features

No roadmap item should bypass ownership, validation, or persistence controls to ship faster.

## Definition of done

A feature is complete when:

- behavior is implemented
- input is validated
- authentication is enforced where required
- ownership is enforced where required
- errors are safe
- tests cover success and failure paths
- typecheck passes
- lint passes
- production build passes
- dependency audit passes
- no secrets are introduced
- documentation is updated
- the change is committed with a focused message
