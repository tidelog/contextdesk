<div align="center">

<!-- Replace with the final ContextDesk logo -->
<img src="https://placehold.co/120x120/171717/FFFFFF?text=C" alt="ContextDesk logo placeholder" width="96" height="96" />

# ContextDesk

**Turn rough meeting notes into structured, editable, and shareable context.**

[Architecture](docs/architecture.md) · [Database](docs/database.md) · [Roadmap](#roadmap) · [Local setup](#local-setup)

</div>

---

## Why ContextDesk

Meeting notes often become fragmented documents that are difficult to review, update, and share.

ContextDesk is designed as a focused workspace where raw notes can become a structured meeting record containing a summary, decisions, action items, unresolved questions, contextual chat, and a controlled public view.

The repository currently focuses on the production foundation required to support that workflow securely.

## Screenshots

<!-- Replace these placeholders with real screenshots before the first deployed release. -->

| Landing page | Meeting workspace |
| --- | --- |
| ![Landing page placeholder](https://placehold.co/1200x720/F4F4F2/171717?text=Landing+page+screenshot) | ![Meeting workspace placeholder](https://placehold.co/1200x720/F4F4F2/171717?text=Meeting+workspace+screenshot) |

## Implemented

- Responsive landing page and authenticated application shell
- Reusable Tailwind CSS and Radix UI component system
- Email and password registration
- Auth.js Credentials authentication
- Argon2id password hashing
- JWT session handling
- Protected dashboard, meeting, and settings routes
- Safe internal redirect validation
- Session-derived user identity
- Meeting ownership authorization helpers
- PostgreSQL schema with Prisma migrations
- Development seed data
- Zod validation at authentication boundaries
- Vitest coverage for validation, passwords, and authorization

## Roadmap

- [ ] Meeting creation, listing, editing, and deletion
- [ ] Structured AI output for summaries, decisions, actions, and questions
- [ ] Editable meeting document with autosave
- [ ] Meeting-aware contextual chat
- [ ] Secure public share-link creation and revocation
- [ ] Dashboard search, filtering, and pagination
- [ ] Playwright end-to-end authentication coverage
- [ ] GitHub Actions continuous integration
- [ ] Production deployment and observability

## Architecture

ContextDesk uses the Next.js App Router with React Server Components by default.

```text
Browser
  │
  ├── Public and authentication routes
  └── Protected application routes
          │
          ▼
      Next.js App Router
          │
          ├── Server Components
          ├── Server Actions
          ├── Auth.js
          └── Route handlers
                  │
                  ▼
             Service boundary
                  │
          ┌───────┴────────┐
          ▼                ▼
      Prisma ORM        OpenAI SDK
          │
          ▼
      PostgreSQL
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
│   ├── settings/
│   └── sharing/
├── lib/
│   ├── auth/
│   ├── db/
│   ├── env/
│   ├── http/
│   ├── security/
│   └── validation/
└── types/
```

Database access remains server-only. Authenticated user IDs are derived from verified sessions rather than submitted form data. Meeting queries are designed to include both the meeting identifier and authenticated owner identifier.

See [`docs/architecture.md`](docs/architecture.md) for the detailed application boundaries.

## Stack

| Layer | Technology |
| --- | --- |
| Application | Next.js, React, TypeScript |
| Styling | Tailwind CSS, Radix UI, Lucide, Motion |
| Authentication | Auth.js, Argon2id |
| Validation | Zod |
| Database | PostgreSQL, Prisma |
| AI integration | OpenAI SDK |
| Unit testing | Vitest, Testing Library |
| End-to-end testing | Playwright |
| Deployment target | Vercel |

## Local setup

Requirements:

- Node.js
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

Apply migrations:

```bash
npx prisma migrate dev
```

Generate the Prisma client:

```bash
npx prisma generate
```

Seed development data:

```bash
npm run db:seed
```

Start the application:

```bash
npm run dev
```

Open `http://localhost:3000`.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `AUTH_SECRET` | Yes | Auth.js session encryption secret |
| `OPENAI_API_KEY` | Later | Required when AI features are enabled |

Generate a secure authentication secret:

```bash
openssl rand -base64 32
```

Real environment files are excluded from Git. `.env.example` contains placeholders only.

## Testing

Run unit tests:

```bash
npm test
```

Run TypeScript validation:

```bash
npx tsc --noEmit
```

Run ESLint:

```bash
npm run lint
```

Create a production build:

```bash
npm run build
```

The current unit suite covers:

- email normalization and credential validation
- password length and confirmation rules
- Argon2id hashing and verification
- malformed password hash handling
- authenticated user ID extraction
- unauthenticated authorization failures

## Deployment

ContextDesk is structured for Vercel with a managed PostgreSQL database.

A production release requires:

1. Production environment variables
2. A reachable PostgreSQL database
3. Committed Prisma migrations
4. `prisma migrate deploy` during the release process
5. Successful typecheck, lint, tests, and production build

Development migrations should not run automatically inside the production application process.

## Security principles

- Passwords are hashed with Argon2id.
- Login failures do not reveal whether an email exists.
- Authenticated user identity comes from the verified session.
- User-supplied user IDs are never trusted.
- Protected routes are enforced at proxy and server-layout boundaries.
- Meeting access must be scoped to the authenticated owner.
- Redirects are limited to safe internal paths.
- Prisma and secrets remain server-only.
- Public share tokens are designed to be stored as hashes.
- Inputs are validated with Zod before business logic executes.

## Project philosophy

- Prefer explicit server boundaries.
- Keep authorization close to data access.
- Use strong typing across application layers.
- Build in small, independently verifiable increments.
- Keep commits focused and reviewable.
- Treat security and testing as product features.
- Document implemented behavior without presenting roadmap work as complete.

## License

[MIT](LICENSE)
