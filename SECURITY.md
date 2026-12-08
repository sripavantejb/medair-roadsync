# Security Policy & Boundaries

## Server-Only API Keys

- `GEMINI_API_KEY` is read exclusively on the server (`server/swarm.ts`) and never exposed to client bundles (`VITE_*` is not used for secrets).

## Input Validation

- All incoming `/api/dispatch` payloads are validated at the boundary with `DispatchRequestSchema` (Zod) before any business logic or model invocation.

## Rate Limiting

- Requests are throttled per client IP via `server/rateLimit.ts` to protect backend capacity and model quota.

## Prompt-Injection Boundaries

- System instructions (`server/prompt.ts`) explicitly isolate user-supplied scenario text as untrusted data.
- Security headers in `vercel.json` enforce strict CSP (`script-src 'self'` with no `unsafe-inline`), `X-Frame-Options: DENY`, and `X-Content-Type-Options: nosniff`.
