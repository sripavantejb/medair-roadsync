# Architecture Overview

> Placeholder architecture document for PS 02 submission.

## Layers

- `shared/`: Pure TypeScript types, Zod schemas, and deterministic helpers.
- `server/`: Framework-agnostic handler, cache, rate limiter, prompt/tool registry, and standalone HTTP server.
- `api/`: Thin Vercel serverless adapter calling `server/handler.ts`.
- `src/`: React + Vite + Tailwind UI.
