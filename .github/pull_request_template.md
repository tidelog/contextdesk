## Summary

Describe what changed and why.

## Problem

Explain the user, product, security, or engineering problem addressed by this change.

## Approach

Describe the implementation and important design decisions.

## Trade-offs

Document rejected alternatives, known limitations, compatibility implications, or follow-up work.

## Verification

- [ ] Typecheck passes with `npx tsc --noEmit`
- [ ] Lint passes with `npm run lint`
- [ ] Tests pass with `npm test`
- [ ] Production build passes with `npm run build`
- [ ] Prisma schema and migrations were validated when relevant
- [ ] Dependency audit passes
- [ ] No secrets or private user data were introduced
- [ ] Documentation was updated when behavior or architecture changed

## Security review

- [ ] Input is validated server-side
- [ ] Identity comes from the verified session
- [ ] Resource ownership is enforced
- [ ] Errors do not expose sensitive implementation details
- [ ] Logs exclude credentials, tokens, prompts, and private meeting data
- [ ] Not applicable to this change

## Screenshots

Include screenshots for visible interface changes. Remove this section when not applicable.

## Follow-up work

List intentionally deferred work. Write `None` when no follow-up is required.
