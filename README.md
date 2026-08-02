<div align="center">

# ContextDesk

**Turn rough meeting notes into structured, editable, and shareable context.**

[Live application](https://contextdesk.vercel.app) ·
[Architecture](docs/architecture.md) ·
[Database](docs/database.md) ·
[Local setup](#local-setup)

</div>

---

## Overview

ContextDesk is a production-deployed meeting workspace that turns rough notes into a structured working record.

Each private meeting workspace can contain:

- source meeting notes
- an AI-generated summary
- decisions
- action items
- unresolved questions
- an editable meeting document
- contextual meeting chat
- a secure read-only public share page

The application is deployed on Vercel and uses managed PostgreSQL through Neon.

## Live application

Production deployment:

```text
https://contextdesk.vercel.app
```

The production health endpoint is available at:

```text
https://contextdesk.vercel.app/api/health
```

The health route verifies that the application can reach its PostgreSQL database and returns a non-cached JSON response.

## Implemented features

### Authentication and accounts

- Email and password registration
- Auth.js Credentials authentication
- Argon2id password hashing
- JWT-backed sessions
- Protected application routes
- Safe internal redirect validation
- Profile settings
- Sign-out workflow
- Session-derived user identity

### Meeting management

- Create private meeting workspaces
- List and search meetings
- Edit meeting titles and source notes
- Delete meetings
- Track meeting status
- Edit the structured meeting document
- Manage action items
- Manage decisions
- Manage unresolved questions

### AI workflows

- Structured meeting generation
- Deterministic mock provider for local development and testing
- Optional OpenAI Responses API integration
- Strict structured-output validation with Zod and JSON Schema
- Meeting-aware contextual chat
- Token and latency metadata recording
- Provider failure handling
- Protection against accidental regeneration over edited content

### Public sharing

- Cryptographically secure public share tokens
- SHA-256 token hashing before persistence
- Read-only public meeting pages
- Source notes excluded from public responses
- Private chat excluded from public responses
- Share-link replacement
- Share-link revocation

### Production engineering

- Vercel deployment
- Neon PostgreSQL database
- Prisma migrations
- Database health endpoint
- Content Security Policy
- Clickjacking protection
- MIME sniffing protection
- Referrer policy
- Permissions policy
- Cross-origin isolation headers
- Hidden framework identification header
- Strict server environment validation
- Continuous integration with GitHub Actions
- Unit and end-to-end testing
- Production dependency auditing

## Architecture

ContextDesk uses the Next.js App Router with React Server Components by default.

```text
Browser
  │
  ├── Public routes
  ├── Authentication routes
  └── Protected application routes
          │
          ▼
      Next.js App Router
          │
          ├── Server Components
          ├── Server Actions
          ├── Route Handlers
          ├── Auth.js
          └── Security proxy
                  │
                  ▼
           Application services
                  │
          ┌───────┴────────┐
          ▼                ▼
      Prisma ORM        AI provider
          │                │
          ▼                ├── Deterministic mock
      PostgreSQL           └── OpenAI Responses API
```

Project structure:

```text
src/
├── app/
│   ├── (app)/
│   ├── (auth)/
│   ├── api/
│   └── share/
├── components/
│   ├── layout/
│   ├── marketing/
│   └── ui/
├── features/
│   ├── auth/
│   ├── dashboard/
│   ├── meetings/
│   └── settings/
├── lib/
│   ├── ai/
│   ├── auth/
│   ├── db/
│   ├── env/
│   ├── security/
│   └── validation/
└── types/
```

Database access remains server-only. Authenticated user IDs are derived from verified sessions rather than submitted form data.

Meeting reads and mutations are scoped to both the meeting identifier and authenticated owner.

See `docs/architecture.md` for additional implementation details.

## Technology stack

| Layer | Technology |
| --- | --- |
| Application | Next.js, React, TypeScript |
| Styling | Tailwind CSS, Radix UI, Lucide, Motion |
| Authentication | Auth.js, Argon2id |
| Validation | Zod |
| Database | PostgreSQL, Prisma |
| Database hosting | Neon |
| AI integration | OpenAI Responses API |
| Unit testing | Vitest |
| End-to-end testing | Playwright |
| Continuous integration | GitHub Actions |
| Deployment | Vercel |

## Local setup

### Requirements

- Node.js 24
- npm
- PostgreSQL 17 or compatible

Install dependencies:

```bash
npm install
```

Create the local environment file:

```bash
cp .env.example .env
```

Generate the Prisma client:

```bash
npx prisma generate
```

Apply development migrations:

```bash
npx prisma migrate dev
```

Optionally seed development data:

```bash
npm run db:seed
```

Start the development server:

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `AUTH_SECRET` | Yes | Auth.js signing and session secret |
| `AI_PROVIDER` | No | `mock` or `openai`; defaults to `mock` |
| `OPENAI_API_KEY` | OpenAI mode | OpenAI API credential |
| `OPENAI_MODEL` | OpenAI mode | Model used for generation and chat |

Generate a secure authentication secret:

```bash
openssl rand -base64 32
```

## Testing

```bash
npx prisma validate
npx tsc --noEmit
npm run lint
npm test
npm run test:e2e
npm run build
npm audit
npm audit --omit=dev
```

The automated test suite covers:

- Authentication and account lifecycle
- Protected-route redirects
- Profile updates
- Meeting creation and deletion
- Structured meeting generation
- Contextual meeting chat
- Secure public sharing
- Public/private content boundaries
- Share-link revocation
- Validation and authorization
- Environment configuration
- Password hashing and verification

## Continuous integration

GitHub Actions runs two jobs:

- Quality
  - Prisma validation
  - TypeScript
  - ESLint
  - Unit tests
  - Production build
  - Dependency audit

- End-to-end
  - PostgreSQL service
  - Migrations
  - Playwright
  - Authentication workflow
  - Complete meeting workflow
  - Playwright report upload

## Deployment

ContextDesk is deployed on Vercel with a managed Neon PostgreSQL database.

Production releases require:

1. Production environment variables
2. PostgreSQL connectivity
3. Committed Prisma migrations
4. `prisma migrate deploy`
5. Passing typecheck
6. Passing lint
7. Passing unit tests
8. Passing end-to-end tests
9. Passing production build
10. Successful GitHub Actions run

## Security

- Argon2id password hashing
- Session-derived authorization
- Safe redirect validation
- Server-only database access
- SHA-256 hashed public share tokens
- Source notes excluded from public pages
- Private chat excluded from public pages
- Strict Zod validation
- Strict OpenAI structured outputs
- CSP
- X-Frame-Options
- Referrer-Policy
- Permissions-Policy
- Cross-Origin-Opener-Policy
- Cross-Origin-Resource-Policy

## Release status

ContextDesk is production deployed with:

- Complete CI pipeline
- Production health endpoint
- Security hardening
- Full unit test suite
- End-to-end workflow coverage
- Automated production builds

## License

MIT
