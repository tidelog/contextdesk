# Architecture

## Purpose

This document defines the current system boundaries, dependency direction, runtime model, and architectural trade-offs for ContextDesk.

It describes implemented behavior. Planned capabilities are identified explicitly.

## System overview

ContextDesk is a full-stack Next.js application using the App Router.

The browser is treated as untrusted. Authentication, authorization, persistence, environment secrets, and future AI-provider access remain server-side.

    Browser
      |
      v
    Next.js App Router
      |-- Server Components
      |-- Client Components
      |-- Server Actions
      |-- Route Handlers
      |-- Auth.js
      `-- Route protection
              |
              v
    Application modules
      |-- validation
      |-- authentication
      |-- authorization
      |-- meeting logic
      `-- sharing logic
              |
              v
    Prisma ORM
              |
              v
    PostgreSQL

## Architectural principles

### Server-first execution

Server Components are the default rendering model.

Client Components are introduced only when browser state, interaction, animation, or local form behavior requires them.

Security-sensitive operations remain server-side:

- password verification
- session validation
- ownership checks
- Prisma queries
- environment access
- future AI requests

This reduces client-side JavaScript and keeps trusted operations inside the server runtime.

### Thin transport layer

Pages, route handlers, and Server Actions should remain thin.

Their responsibilities are:

1. parse input
2. validate input
3. establish authenticated context
4. call application logic
5. return a safe result or redirect

Business rules should not be embedded in route files or reusable UI components.

### Explicit dependency direction

Dependencies should flow inward:

    UI and routes
        |
        v
    Application behavior
        |
        v
    Domain rules
        |
        v
    Infrastructure

UI may call Server Actions. Server Actions may call services. Services may call repositories. Repositories may call Prisma.

Prisma must never be imported into Client Components.

## Source organization

    src/
    |-- app/
    |   |-- (app)/          authenticated routes
    |   |-- (auth)/         login and registration
    |   |-- api/            route handlers
    |   `-- share/          public share routes
    |-- components/
    |   |-- layout/         shared composition
    |   |-- marketing/      public-site components
    |   `-- ui/             reusable visual primitives
    |-- features/
    |   |-- auth/
    |   |-- dashboard/
    |   |-- meetings/
    |   |-- settings/
    |   `-- sharing/
    |-- lib/
    |   |-- auth/
    |   |-- db/
    |   |-- env/
    |   |-- http/
    |   |-- security/
    |   `-- validation/
    `-- types/

Product behavior belongs under `src/features`.

Shared infrastructure belongs under `src/lib`.

## Request lifecycle

Private operations should follow this sequence:

    Request
      |
      v
    Parse input
      |
      v
    Validate with Zod
      |
      v
    Resolve authenticated user
      |
      v
    Authorize resource access
      |
      v
    Execute business rules
      |
      v
    Persist through Prisma
      |
      v
    Return a safe response

Validation prevents malformed input from reaching persistence. Authentication establishes the actor. Authorization prevents cross-user access before a read or mutation occurs.

## Authentication boundary

Auth.js handles credential authentication and session management.

The current implementation uses:

- email and password credentials
- Argon2id password hashing
- JWT sessions
- server-derived user identity
- route protection through proxy and authenticated layouts

Authentication proves identity. It does not grant access to meetings or other owned resources.

See [`authentication.md`](authentication.md).

## Authorization boundary

Private resources are scoped to the authenticated user.

Meeting access should use an ownership-scoped query:

    meeting.id = requested meeting ID
    AND
    meeting.userId = authenticated user ID

This is preferred over loading by ID and checking ownership later.

Authorization failures should not reveal whether another user owns the resource.

Client-submitted user IDs are never trusted.

## Persistence boundary

PostgreSQL is the system of record.

Prisma provides:

- schema definition
- migrations
- generated database types
- typed queries
- relation mapping
- transactions

Prisma imports remain server-only.

Database constraints protect structural integrity but do not replace application authorization.

## Meeting aggregate

The meeting is the primary product aggregate.

Related records are separated into explicit models for:

- meeting content
- action items
- decisions
- unresolved questions
- chat messages
- share links
- AI generation metadata

This supports independent editing, ordering, indexing, sharing, and lifecycle control.

The trade-off is additional relations and transaction management. That complexity is accepted because ContextDesk requires structured, editable meeting data rather than one opaque document.

## AI boundary

The OpenAI SDK is installed, but the complete generation workflow is not yet implemented.

The intended flow is:

    Validated meeting notes
      |
      v
    Server-side generation service
      |
      v
    AI provider
      |
      v
    Schema-validated structured output
      |
      v
    Transactional persistence

Provider output must be treated as untrusted input.

Generated summaries, decisions, actions, and questions must be validated before persistence and remain editable by the user.

Provider-specific behavior should remain behind a service boundary so prompts, retries, timeouts, model selection, and provider metadata are centralized.

## Public sharing boundary

Public sharing is designed around opaque, revocable tokens.

The intended flow is:

1. generate a high-entropy token
2. return the plaintext token once
3. store only its cryptographic hash
4. hash presented tokens before lookup
5. reject expired or revoked links
6. return an explicit public projection

Public responses must exclude private chat history, provider metadata, ownership internals, authentication records, operational errors, and hidden workspace fields.

## Error handling

Expected failures should return controlled results.

Unexpected failures should be logged server-side without exposing:

- stack traces
- SQL details
- password hashes
- connection strings
- provider responses
- environment secrets

Authentication errors should avoid account enumeration. Resource errors should avoid confirming whether another user owns a record.

## Deployment model

The target deployment model is:

- Vercel for the Next.js application
- managed PostgreSQL for persistence
- environment-specific secrets
- committed Prisma migrations
- controlled production migration execution

Production migrations should use:

    npx prisma migrate deploy

Development migration commands must not run automatically during production startup.

Continuous integration and production observability remain roadmap items.

## Testing strategy

The current unit suite covers:

- credential validation
- password hashing and verification
- malformed password hashes
- authenticated user extraction
- authorization failure paths

The intended testing layers are:

1. unit tests for validation and security helpers
2. integration tests for repositories and services
3. route and Server Action tests
4. Playwright tests for critical user journeys

Database-backed tests should include cross-user access failures, not only successful ownership cases.

## Key trade-offs

### Full-stack Next.js

A single application reduces operational overhead and keeps server-rendered UI close to authenticated backend behavior.

The trade-off is framework coupling. Clear feature and infrastructure boundaries are required to prevent Next.js concerns from spreading through the domain.

### JWT sessions

JWT sessions avoid a database lookup for many authenticated requests.

The trade-off is less direct server-side revocation. Database sessions should be reconsidered if the product later requires device management or centralized invalidation.

### Prisma

Prisma provides typed queries and a consistent migration workflow.

The trade-off is reduced access to some PostgreSQL-specific features. Handwritten SQL should be introduced only for measured cases Prisma cannot express efficiently.

### Structured relational data

Actions, decisions, questions, and messages are stored as explicit records rather than one AI-generated JSON object.

The trade-off is more schema complexity. The benefit is independent editing, indexing, ordering, reporting, and ownership control.

## Change discipline

Architectural changes should document:

- the problem being solved
- the selected boundary
- rejected alternatives
- security implications
- migration impact
- test coverage
- compatibility concerns

New abstractions should be introduced only when they protect a real boundary or remove demonstrated duplication.
