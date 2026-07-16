# ContextDesk Database

## Overview

ContextDesk uses PostgreSQL with Prisma ORM.

The schema is designed around meetings as the primary aggregate while keeping authentication, AI operations, and public sharing isolated.

## Models

### User

Owns meetings, AI generations, and chat messages.

### Meeting

Top-level entity representing a meeting workspace.

A meeting owns:

- MeetingContent
- ActionItem
- Decision
- Question
- ChatMessage
- ShareLink
- AiGeneration

Deleting a meeting cascades to all owned records.

### MeetingContent

Stores:

- raw meeting notes
- generated summary
- editable document

Keeping large text separate allows meeting lists to remain lightweight.

### ActionItem

Tracks work created during a meeting.

Fields include:

- title
- description
- assignee
- due date
- status
- ordering position

### Decision

Stores decisions captured from the meeting.

### Question

Stores unresolved questions and whether they have been resolved.

### ChatMessage

Stores contextual AI conversations attached to a meeting and user.

### ShareLink

Stores only a SHA-256 hash of a cryptographically secure random token.

The plaintext token is never persisted.

### AiGeneration

Stores operational metadata only:

- model
- generation type
- status
- latency
- token usage
- provider request identifier
- non-sensitive error code

Prompts, full provider responses, secrets, and stack traces are intentionally not stored.

## Authentication

The Auth.js adapter models are:

- User
- Account
- Session
- VerificationToken

## Security and ownership

Application services must verify meeting ownership before every private read or mutation.

Database cascading rules provide lifecycle cleanup but do not replace authorization checks.

Public share routes must:

- hash the presented token before lookup
- reject revoked or expired links
- return only explicitly shareable fields
- avoid exposing private chat history or workspace metadata

## Indexing

Indexes support:

- recent meetings by user
- meetings by status
- ordered action items, decisions, and questions
- unresolved questions
- chronological chat messages
- share-link lifecycle queries
- AI-generation monitoring

## Development workflow

Validate the schema:

    npx prisma validate

Create or apply a development migration:

    npx prisma migrate dev

Check migration status:

    npx prisma migrate status

Seed development data:

    npm run db:seed

Production deployments should apply committed migrations with:

    npx prisma migrate deploy
