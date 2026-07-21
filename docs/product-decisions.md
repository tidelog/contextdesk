# Product Decisions

## Purpose

This document records product and engineering decisions that shape ContextDesk.

It preserves reasoning, clarifies trade-offs, and prevents future work from reversing decisions without understanding the original constraints.

## Product definition

ContextDesk is a meeting workspace for turning rough notes into structured, editable context.

The intended meeting record includes:

- summary
- decisions
- action items
- unresolved questions
- editable meeting document
- contextual chat
- controlled public sharing

The product is not intended to be a passive archive of AI-generated text.

The user remains responsible for the final meeting record.

## Generated output remains editable

### Decision

AI-generated content is stored as editable product data.

### Reasoning

Summaries and action items often require correction or organizational context the model does not have.

### Trade-off

Editable output introduces synchronization and persistence complexity.

The benefit is that the final record reflects user judgment rather than provider output alone.

## Raw notes remain available

### Decision

Original notes remain separate from generated content.

### Reasoning

Users need a source reference for review, correction, and regeneration.

### Trade-off

This increases storage and privacy responsibilities.

Retention and deletion behavior must be explicit.

## Structured entities use relational models

### Decision

Actions, decisions, questions, messages, and share links use explicit records.

### Rejected alternative

Store the full AI response as one JSON document.

### Reasoning

Explicit models support editing, ordering, filtering, status changes, indexing, reporting, and controlled sharing.

### Trade-off

The relational model requires more schema, queries, and transaction management.

## Server-first application

### Decision

Use Server Components and Server Actions by default.

### Reasoning

This keeps authentication, persistence, and provider access in the trusted runtime while reducing client-side JavaScript.

### Trade-off

Interactive editing requires carefully placed Client Components and explicit mutation boundaries.

## One application before service decomposition

### Decision

Keep the product in one full-stack Next.js application.

### Rejected alternative

Create separate frontend, API, worker, and authentication services immediately.

### Reasoning

The current stage benefits more from delivery speed and clear internal boundaries than from operational decomposition.

### Trade-off

The system is more coupled to the Next.js runtime.

Internal feature and infrastructure boundaries must remain clear.

## Authentication does not imply authorization

### Decision

Every user-owned resource operation performs an ownership check.

### Reasoning

A valid session proves identity but not access to a specific meeting.

### Trade-off

Authorization logic must be consistently applied across operations.

## JWT sessions for the current stage

### Decision

Use Auth.js JWT sessions.

### Reasoning

JWT sessions reduce session-store complexity and repeated database access.

### Trade-off

Immediate centralized revocation and device management are less direct.

The strategy should be revisited if account-risk controls become more important.

## Credential authentication first

### Decision

Implement email and password authentication before social providers.

### Reasoning

Credentials provide a provider-independent foundation and expose core account, password, session, and recovery requirements early.

### Trade-off

The product owns password security, reset flows, and abuse protection.

## Explicit public projections

### Decision

Public share pages return a dedicated subset of meeting data.

### Rejected alternative

Serialize the private meeting object and hide fields only in the UI.

### Reasoning

Private models gain fields over time. A public allowlist is safer than a denylist.

### Trade-off

Public response mapping requires additional code and maintenance.

## Hashed share tokens

### Decision

Store only cryptographic hashes of public share tokens.

### Reasoning

A database leak should not immediately expose active public links.

### Trade-off

Plaintext tokens cannot be recovered and must be shown only at creation.

## AI provider behind a service boundary

### Decision

Keep prompts, retries, timeouts, model selection, and parsing behind a server-side service.

### Reasoning

The product should not depend on one provider response shape throughout the codebase.

### Trade-off

This introduces an abstraction before multiple providers exist.

It is justified because provider output is untrusted and requires centralized validation.

## Validate AI output before persistence

### Decision

Use strict schemas for generated summaries, actions, decisions, and questions.

### Reasoning

A successful provider response does not guarantee valid product data.

### Trade-off

Strict validation may reject partially useful responses.

Controlled failure is preferred over silently persisting malformed content.

## Operational AI records exclude content

### Decision

Store operational metadata without retaining full prompts or provider responses by default.

### Reasoning

Latency, status, usage, and safe request identifiers support operations without increasing private-data exposure.

### Trade-off

Debugging model behavior is harder without raw payloads.

Any diagnostic capture must be temporary and explicitly protected.

## Meeting lists remain lightweight

### Decision

Store large notes and editable content separately from meeting metadata.

### Reasoning

Dashboard queries should not load full meeting documents.

### Trade-off

Opening a meeting requires an additional relation.

## Foundations before AI features

### Decision

Complete authentication, authorization, persistence, and validation boundaries before AI workflows.

### Reasoning

AI features operate on private content and can create expensive or destructive actions.

### Trade-off

The product appears less complete during early development.

The foundation reduces security debt and rework.

## Avoid premature collaboration

### Decision

Start with single-owner meetings.

### Reasoning

Collaboration introduces permissions, concurrency, presence, conflict resolution, invitations, and notifications.

### Trade-off

Teams cannot collaborate in one workspace initially.

Collaboration should follow evidence of real need.

## No automatic production migrations at startup

### Decision

Run committed migrations through a controlled deployment step.

### Reasoning

Application startup should not mutate production schema unexpectedly.

### Trade-off

Deployment requires an explicit migration step.

## Security fixes preserve compatibility

### Decision

Review dependency trees and use targeted remediation rather than forced breaking changes.

### Reasoning

Automated remediation may introduce unrelated downgrades or incompatibilities.

### Trade-off

Fixes may require manual analysis and temporary overrides.

## Decision review process

A decision should be revisited when:

- product requirements materially change
- observed performance contradicts an assumption
- security requirements increase
- the current approach blocks delivery
- operational cost becomes measurable
- a simpler alternative becomes available

Revisions should record the original decision, new evidence, replacement, migration impact, compatibility impact, and security implications.
