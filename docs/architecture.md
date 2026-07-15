# ContextDesk architecture

## Frontend architecture

ContextDesk uses the Next.js App Router with React Server Components by default. Route groups separate authenticated application pages from authentication pages without changing public URLs. Client Components are introduced only where browser state or interaction requires them.

Reusable visual primitives live in `src/components/ui`, shared page composition lives in `src/components/layout`, and product-specific UI and logic live in `src/features`.

## Backend architecture

Server-side behavior is organized into three layers:

1. Entry points such as route handlers and server actions validate transport input and establish request context.
2. Services coordinate authorization, business rules, database operations, and external APIs.
3. Repositories contain Prisma queries and persistence-specific mapping.

React components do not query Prisma or call OpenAI directly.

## Database layer

PostgreSQL is the system of record. Prisma owns the schema, generated client, migrations, and typed database access. Database access is restricted to server-only repository and infrastructure modules.

Meeting ownership, document content, generated structures, chat messages, and hashed sharing tokens will be persisted explicitly. Public sharing will use revocable records rather than exposing internal identifiers.

## Authentication

Auth.js handles authentication and session management through the Prisma adapter. Protected routes and server operations must verify the authenticated user. Authorization is performed again at the service or repository boundary for every user-owned resource.

Authentication proves identity; it does not replace resource-level authorization.

## AI workflow

Raw meeting notes are validated before being sent to OpenAI. AI responses use a defined structured schema and are validated before persistence. The original notes remain the source material, while generated summaries, decisions, action items, and unresolved questions remain editable.

Contextual chat retrieves only meeting data the authenticated user is authorized to access. Public share pages do not expose private chat history or hidden workspace metadata.

## Security boundaries

- Browser input is untrusted and validated with Zod.
- Secrets and database credentials remain server-only.
- Prisma and OpenAI clients are never imported into Client Components.
- Resource ownership is checked on every private meeting operation.
- Public share tokens are high-entropy, stored as hashes, and revocable.
- Public routes return only explicitly shareable fields.
- Errors exposed to clients avoid leaking secrets, SQL details, or provider responses.

## Deployment model

The application is deployed to Vercel. Next.js serves the frontend, server actions, and route handlers. PostgreSQL is provided by a managed production database compatible with Prisma. Environment variables are configured separately for local development, preview deployments, and production.

GitHub Actions runs linting, type checking, unit tests, integration tests, and Playwright checks before deployment. Prisma migrations are applied through a controlled deployment step rather than automatically during application startup.
