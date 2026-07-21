# Authentication

## Purpose

This document describes the current authentication architecture, request flow, session model, failure behavior, trade-offs, and known limitations.

Authentication establishes identity. Resource authorization remains separate.

## Current implementation

ContextDesk supports:

- email and password registration
- email and password login
- Auth.js Credentials provider
- Argon2id password hashing
- JWT-backed sessions
- protected authenticated routes
- server-derived user identity
- safe internal redirects

The application does not yet support password reset, email verification, social login, multi-factor authentication, device management, or centralized session revocation.

## Relevant modules

    src/auth.ts
    src/proxy.ts
    src/features/auth/
    src/lib/auth/
    src/app/(auth)/
    src/app/(app)/

Responsibilities:

- `src/auth.ts`: Auth.js configuration
- `src/proxy.ts`: early route protection
- `src/features/auth/schemas`: credential validation
- `src/features/auth/server`: registration, login, and password behavior
- `src/lib/auth/session.ts`: session access
- `src/lib/auth/authorization.ts`: authenticated user requirements
- authenticated layouts: server-side route enforcement

## Registration flow

    Submitted form
      |
      v
    Normalize and validate input
      |
      v
    Check password confirmation
      |
      v
    Check account uniqueness
      |
      v
    Hash password with Argon2id
      |
      v
    Create user
      |
      v
    Establish authenticated session
      |
      v
    Redirect to application

Validation occurs on the server even when the client provides immediate feedback.

The database uniqueness constraint is the final protection against duplicate email addresses.

## Login flow

    Submitted credentials
      |
      v
    Normalize and validate input
      |
      v
    Load account by normalized email
      |
      v
    Verify Argon2id password hash
      |
      v
    Create Auth.js session
      |
      v
    Validate redirect target
      |
      v
    Redirect

Login failures return a generic error.

The application must not reveal whether an account exists, the password is wrong, or the stored password hash is malformed.

## Email normalization

Email addresses are trimmed, lowercased, and validated before authentication or creation.

The application should not remove dots or plus-address tags because those rules differ across providers and can merge distinct identities incorrectly.

## Password policy

Password validation and hashing are separate responsibilities.

Validation controls input quality. Argon2id protects stored credentials.

The policy should:

- allow password-manager-generated values
- avoid arbitrary composition rules
- enforce a practical minimum length
- bound maximum length to control hashing cost
- avoid logging rejected values

## Password storage

Only Argon2id hashes are stored.

The application must never store plaintext passwords, reversible encrypted passwords, password hints, or password values in logs.

Malformed stored hashes must fail safely.

## Session model

ContextDesk uses Auth.js JWT sessions.

Benefits:

- reduced database access
- lower session-store complexity
- straightforward server-rendered integration

Trade-offs:

- centralized revocation is less direct
- device-level session management is harder
- permission changes may rely on expiry or explicit invalidation

Database sessions should be reconsidered if centralized control becomes a requirement.

## Session identity

The authenticated user ID is derived from the verified server session.

Application code must not trust user IDs supplied by the browser.

Forbidden identity sources include hidden form fields, request payloads, query parameters, local storage, and URL segments without ownership validation.

## Route protection

Protection exists at multiple layers.

### Proxy layer

`src/proxy.ts` redirects unauthenticated requests away from protected routes.

This improves navigation behavior but is not sufficient by itself.

### Server layout layer

Authenticated layouts verify the session before rendering protected application content.

### Operation layer

Every private Server Action, route handler, service, or repository call establishes authenticated context independently.

A protected page does not make every operation inside it automatically safe.

## Redirect handling

Post-login redirect targets must:

- begin with a single slash
- remain on the current origin
- avoid protocol-relative syntax
- avoid embedded schemes
- fall back to a known internal route when invalid

## Authentication errors

User-facing errors should be concise and generic.

Internal logs may use safe error codes but must not contain passwords, session tokens, or full credential payloads.

## Authorization relationship

Authentication answers who is making the request.

Authorization answers whether that user may access a resource.

Meeting access must use both the authenticated user ID and the meeting ID.

A valid session alone does not authorize every record.

## Password reset design

Password reset is not implemented.

The required design should:

1. generate a cryptographically secure token
2. store only its hash
3. define a short expiration
4. enforce single use
5. invalidate older reset tokens
6. avoid revealing whether an email exists
7. invalidate relevant sessions after reset

## Email verification design

Email verification is not implemented.

Verification tokens should be hashed, time-limited, and single-use.

Verification should be considered before enabling sensitive account recovery, high-cost AI usage, public identity features, or team invitations.

## Testing expectations

Authentication tests should cover:

- valid registration
- invalid email
- password mismatch
- password length boundaries
- duplicate account behavior
- valid login
- invalid password
- unknown email
- malformed stored hash
- missing session
- invalid redirect target
- protected route behavior
- generic error messages

Integration tests should verify actual persistence and database uniqueness constraints.

Playwright tests should cover complete registration and login journeys.

## Production readiness gaps

Before production deployment, authentication still requires:

- a secure production `AUTH_SECRET`
- HTTPS verification
- secure cookie verification
- rate limiting
- password reset
- email delivery
- account recovery
- abuse monitoring
- a defined session expiration policy
