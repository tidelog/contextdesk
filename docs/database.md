# Database

## Purpose

This document defines the ContextDesk data model, ownership rules, persistence boundaries, migration workflow, indexing strategy, and database trade-offs.

PostgreSQL is the system of record. Prisma owns the application schema and migration history.

## Design goals

The database design aims to provide:

- explicit user ownership
- structured meeting data
- lightweight dashboard queries
- editable generated content
- revocable public sharing
- operational AI metadata
- predictable lifecycle cleanup
- typed access through Prisma

## Primary aggregate

The meeting is the central product aggregate.

A meeting owns or relates to:

- meeting content
- action items
- decisions
- unresolved questions
- chat messages
- share links
- AI generation records

These are explicit relational records rather than one large AI-generated JSON object.

The trade-off is more relations and transaction management. The benefit is independent editing, ordering, indexing, filtering, and reporting.

## User

The user is the ownership root.

A user owns meetings, chat messages, AI generation requests, and authentication records.

User deletion behavior must be reviewed before production because automatic cascading may conflict with future retention or audit requirements.

## Meeting

The meeting stores lightweight workspace metadata such as title, owner, status, and timestamps.

Large text should remain outside the meeting row so dashboard queries do not load complete meeting documents.

Private meeting queries must use both the meeting ID and authenticated user ID.

## MeetingContent

Meeting content stores:

- raw notes
- generated summary
- editable meeting document

Separating content from metadata supports lightweight lists, focused updates, future versioning, and reduced payload size.

The trade-off is an additional relation when opening a workspace.

## ActionItem

Action items represent work identified during a meeting.

Expected fields include title, description, assignee, due date, status, ordering position, and timestamps.

Ordering is explicit because generated and user-edited lists must remain stable.

Status should use a constrained enum.

## Decision

Decisions are independently editable and ordered.

A separate model supports targeted updates, future attribution, filtering, stable rendering, and analytics without parsing a large document.

## Question

Questions represent unresolved or follow-up topics.

Resolution state should be explicit rather than inferred from text.

## ChatMessage

Chat messages belong to a meeting and user.

Chat history is private by default and must not appear in public share projections.

Message roles should use constrained values.

Provider internals should not be stored as user-visible message content.

## ShareLink

Share links provide public access without exposing internal database identifiers.

The database should store:

- token hash
- meeting relation
- creation time
- expiration time
- revocation state
- optional safe access metadata

The plaintext token is never persisted.

Lookup flow:

1. receive plaintext token
2. hash token
3. query by hash
4. verify expiration and revocation
5. load explicit public projection

## AiGeneration

AI generation records store operational metadata such as owner, meeting, generation type, model, status, latency, token usage, provider request identifier, safe error code, and timestamps.

The database should not store API keys, full provider responses, complete prompts, stack traces, or raw secrets by default.

## Authentication models

Auth.js-related models include:

- User
- Account
- Session
- VerificationToken

The current credential flow stores a password hash associated with the user.

JWT sessions are used at runtime, but Auth.js models preserve compatibility with future providers and verification flows.

## Ownership rules

Ownership checks are mandatory for every private operation.

Preferred query:

    WHERE meeting.id = requestedMeetingId
    AND meeting.userId = authenticatedUserId

Loading by ID and checking ownership afterward is discouraged.

Child-record operations should establish ownership through the parent meeting.

Database relations do not replace authorization.

## Cascading behavior

Meeting-owned records may cascade on meeting deletion.

This simplifies cleanup for content, actions, decisions, questions, chat messages, share links, and AI metadata.

Cascade behavior must be reconsidered when audit, retention, exports, recovery, or team workspaces are introduced.

## Indexing strategy

Expected indexes include:

- meetings by owner and creation time
- meetings by owner and status
- ordered actions by meeting
- ordered decisions by meeting
- ordered questions by meeting
- unresolved questions by meeting
- chronological chat by meeting
- share links by token hash
- active share links by lifecycle state
- AI generations by meeting and creation time
- AI generations by status

Indexes should be justified by query patterns and query plans rather than added speculatively.

## Transactions

Transactions should be used when one operation must update multiple records atomically.

Examples:

- creating a meeting with initial content
- replacing structured generated output
- applying multi-record editor changes
- deleting and recreating ordered generated items

Long-running AI requests should not remain inside database transactions.

Preferred flow:

1. create an operation record
2. call the provider outside a transaction
3. validate output
4. persist final changes in a short transaction
5. update operation status

## Concurrency

The initial editor may use last-write-wins behavior.

Before collaboration, the product should consider version columns, updated-at comparison, optimistic concurrency, field-level patches, or collaborative document infrastructure.

The selected approach should reflect actual editing behavior.

## Migrations

Prisma migrations are committed to the repository.

Development workflow:

    npx prisma validate
    npx prisma migrate dev
    npx prisma generate

Production workflow:

    npx prisma migrate deploy

Production must never use `prisma migrate dev`.

Schema changes should include migration review, compatibility analysis, recovery planning, tests, documentation updates, and a backfill strategy where required.

## Seeding

Development seed data is created with:

    npm run db:seed

Seed behavior should be deterministic where practical, safe for local development, separated from production, and free of real credentials or personal data.

## Data classification

### Authentication data

Email addresses, password hashes, and session-related metadata.

### Private meeting data

Raw notes, summaries, decisions, actions, questions, and chat history.

### Publicly shareable data

Only fields selected through a dedicated public projection.

### Operational data

Timestamps, generation status, latency, token usage, and safe provider identifiers.

Private meeting content should be treated as sensitive application data.

## Backup and recovery

Production backup and recovery are not yet configured.

Before deployment, the database provider must support automated backups, point-in-time recovery where practical, restore testing, retention configuration, access controls, and encrypted connections.

A backup that has never been restored in testing is not a verified recovery strategy.

## Known limitations

The database layer does not yet include:

- production backup configuration
- soft deletion
- audit history
- document versioning
- collaborative editing controls
- retention policies
- data export
- database-backed integration tests
- production monitoring

## Trade-offs

### Relational records over JSON

Relational models create more schema and transaction complexity but support independent editing and querying.

### Prisma over handwritten SQL

Prisma improves type safety and migration consistency.

Raw SQL should be introduced only for measured needs Prisma cannot express efficiently.

### Separate content row

Separating large content from meeting metadata adds a relation but improves dashboard performance and reduces accidental full-document loading.

### Cascade deletion

Cascade deletion simplifies cleanup but may need to evolve when retention, audit, recovery, or team features become requirements.
