# Campus Connect — Local Setup

## Prerequisites

- Node.js 20+
- pnpm 9+
- A free [Supabase](https://supabase.com) project

## 1. Create a Supabase project

1. Go to https://supabase.com/dashboard and create a project.
2. Wait until the database is ready.
3. Open **Project Settings → API** and copy:
   - Project URL
   - `anon` `public` key
   - `service_role` `secret` key (server only — never expose to the browser)

## 2. Configure Auth

1. **Authentication → Providers → Email**: enable Email.
2. Require email confirmation (recommended for college verification).
3. **Authentication → URL Configuration**:
   - Site URL: `http://localhost:5173`
   - Redirect URLs: `http://localhost:5173/**`

## 3. Apply database schema

In the Supabase SQL Editor, run the migration files in order:

1. `supabase/migrations/20260326000001_init.sql`
2. `supabase/migrations/20260326000002_rls.sql`
3. `supabase/seed.sql`

Or use the Supabase CLI if you have it linked:

```bash
npx supabase db push
npx supabase db seed
```

## 4. Storage (avatars)

1. **Storage → New bucket** named `avatars`
2. Make it **public** for reads (or use signed URLs later)
3. Policies are included in the RLS migration for authenticated uploads to `{user_id}/*`

## 5. Environment variables

```bash
cp .env.example .env
cp .env.example apps/web/.env
```

Fill in values from Supabase. For the API, also set `SUPABASE_SERVICE_ROLE_KEY`.

Root / API env:

- `SUPABASE_URL`
- `SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `API_PORT=4000`
- `WEB_ORIGIN=http://localhost:5173`
- `ICE_SERVERS=[{"urls":"stun:stun.l.google.com:19302"}]`

Web env (`apps/web/.env`):

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`
- `VITE_API_URL=http://localhost:4000`
- `VITE_ICE_SERVERS=[{"urls":"stun:stun.l.google.com:19302"}]`

Optional TURN (recommended for campus NATs):

```json
[
  {"urls":"stun:stun.l.google.com:19302"},
  {"urls":"turn:YOUR_TURN_HOST:3478","username":"...","credential":"..."}
]
```

## 6. Install and run

```bash
pnpm install
pnpm dev
```

- Web: http://localhost:5173
- API: http://localhost:4000/health

## 7. CCET email gate

Registration only accepts emails ending in `@ccet.ac.in`.

For local testing without real CCET inboxes, either:

- Use Supabase Auth → Users to confirm accounts manually, or
- Temporarily disable “Confirm email” in Auth settings (dev only).

## 8. Two-user video call smoke test

1. Create two `@ccet.ac.in` accounts (or confirm them in the dashboard).
2. Complete profiles on both.
3. Open two browsers (or normal + incognito).
4. Both go to **Random Connect** → allow camera/mic → Start Connecting.
5. Verify live A/V, mute, camera toggle, Next, and End.
