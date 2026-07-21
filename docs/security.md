# Security

## Purpose

This document defines the ContextDesk security model, trust boundaries, implemented controls, known gaps, and review expectations.

Security is treated as an application responsibility rather than a framework default.

## Trust model

The following are untrusted:

- browser input
- form submissions
- URL parameters
- query strings
- cookies before verification
- client-supplied identifiers
- future AI-provider output
- public share tokens before validation

The following are trusted only after explicit verification:

- Auth.js sessions
- authenticated user identifiers
- ownership-scoped database results
- validated environment configuration
- schema-validated AI output

## Browser-to-server boundary

The browser may request an operation, but it does not decide:

- which user is acting
- which resource the user owns
- which fields may be returned
- whether a mutation is authorized
- which secrets or credentials are used

All security decisions are repeated on the server.

## Authentication controls

The current implementation uses:

- Auth.js Credentials provider
- normalized email addresses
- Argon2id password hashing
- JWT-backed sessions
- generic login failure responses
- protected application routes
- server-derived identity

Passwords are never stored in plaintext.

Login errors must not reveal whether an account exists.

## Password handling

Password code must:

- hash using Argon2id
- rely on library-generated salts
- verify hashes through the library
- reject malformed hashes safely
- avoid logging password material
- bound maximum password length
- keep password policy separate from hashing

Password reset is not yet implemented.

## Session handling

The application accepts identity only from a verified Auth.js session.

Application code must not trust user identifiers from hidden fields, request bodies, query parameters, URLs, local storage, or client state.

JWT sessions reduce database access but make immediate centralized revocation less direct.

Database-backed sessions should be reconsidered if device management or high-risk account controls become requirements.

## Authorization

Authentication and authorization are separate controls.

Every private meeting read or mutation must use both:

- authenticated user ID
- requested meeting ID

Preferred pattern:

    WHERE id = requestedMeetingId
    AND userId = authenticatedUserId

Authorization failures should return the same non-sensitive outcome as a missing resource where practical.

## Input validation

Zod is used at server boundaries.

Validation should cover:

- required fields
- expected types
- string lengths
- identifier formats
- enum values
- email normalization
- optional-field semantics

Client-side validation improves usability but is not a security boundary.

## Redirect safety

Post-authentication redirects must remain on the same application origin.

The application must reject targets that:

- use an external origin
- begin with protocol-relative syntax
- contain an unexpected scheme
- cannot be normalized safely

This prevents open redirect vulnerabilities.

## Public sharing

Public sharing is planned but not complete.

The required design is:

1. generate a cryptographically secure random token
2. expose plaintext only when creating the link
3. store only a one-way hash
4. hash presented tokens before lookup
5. support revocation
6. support expiration
7. return an explicit public projection

Public responses must exclude private chat, owner email addresses, internal user IDs, provider metadata, hidden notes, authentication records, and operational errors.

## AI data handling

The AI workflow is planned but not complete.

Before enabling it:

- prompts must be assembled server-side
- provider output must be schema-validated
- failures must not overwrite valid meeting content
- raw notes and prompts must not be logged
- raw provider responses should not be stored by default
- operational metadata must exclude sensitive content
- AI calls must be authorized by meeting ownership

## Error handling

User-facing errors must not expose:

- stack traces
- SQL statements
- provider payloads
- password hashes
- connection strings
- environment variables
- internal ownership details

Unexpected failures should be logged server-side using structured, redacted logs.

## Secrets management

Secrets belong in environment variables.

Current secret-bearing configuration includes:

- `DATABASE_URL`
- `AUTH_SECRET`
- `OPENAI_API_KEY` when AI features are enabled

Rules:

- real environment files remain untracked
- `.env.example` contains placeholders only
- preview and production use separate values
- secrets are never printed in logs
- compromised credentials are rotated immediately

## Dependency security

The project uses a committed npm lockfile.

Current controls include:

- `npm audit`
- targeted overrides for vulnerable transitive dependencies
- dependency-tree review before remediation
- avoidance of forced breaking downgrades

`npm audit fix --force` must not be used without reviewing the resulting dependency changes.

Temporary overrides should be removed when patched upstream dependency trees become available.

## Logging

Production logging is not yet implemented.

Future logs should include request correlation IDs, operation names, safe error codes, latency, provider status, and authentication event category.

Logs must not include passwords, tokens, session cookies, raw notes, complete prompts, provider responses, or connection strings.

## Security headers

The production application should define and verify:

- Content Security Policy
- content-type sniffing protection
- referrer policy
- permissions policy
- frame embedding restrictions
- secure cookie behavior
- HTTPS enforcement

Header policy must be tested against authentication and deployment previews.

## Rate limiting

Rate limiting is not yet implemented.

It will be required for:

- login
- registration
- password reset
- AI generation
- contextual chat
- share-link resolution
- expensive search operations

Rate limiting does not replace validation or authorization.

## Current limitations

The following controls are incomplete:

- password reset
- email verification
- multi-factor authentication
- centralized session revocation
- rate limiting
- production security headers
- production audit logging
- public share-link implementation
- AI-provider data controls
- incident response procedures

These gaps must remain visible in release planning.

## Security review checklist

Before merging security-sensitive work, verify:

- input is validated server-side
- identity comes from the verified session
- resource ownership is checked
- failure messages do not leak existence or ownership
- secrets remain server-only
- logs exclude sensitive content
- database queries are scoped correctly
- new dependencies are audited
- tests include failure and cross-user cases
- documentation reflects the boundary
