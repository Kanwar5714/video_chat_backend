# Campus Connect

College-exclusive social networking and live video platform. MVP for Chandigarh College of Engineering and Technology (CCET).

**Tagline:** Your Campus. Your People.

## Stack

- `apps/web` — React + TypeScript + Vite + Tailwind + shadcn/ui
- `apps/api` — Node.js + Express + TypeScript + Socket.IO
- `packages/shared` — shared types and Zod schemas
- `supabase/` — Postgres schema, RLS, seed data

## Quick start

See [docs/SETUP.md](docs/SETUP.md) for Supabase project creation, migrations, and env vars.

```bash
pnpm install
cp .env.example .env
cp .env.example apps/web/.env
# fill in Supabase keys, then:
pnpm dev
```

## Migration from Flask

The original signaling server is archived under `legacy/flask-signaling/`. See [docs/MIGRATION.md](docs/MIGRATION.md).
