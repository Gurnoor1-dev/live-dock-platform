# LiveDock Platform

A standalone, single-organisation Infinite Flight operations platform built with Next.js, React, Drizzle ORM and Neon Postgres.

This repository is the reusable platform baseline. It intentionally has **no tenancy layer**: one deployment connects to one Infinite Flight organisation and one Neon database. Separate airlines/organisations should use separate Git branches, Vercel projects, and Neon projects or branches.

## Create an independent deployment

1. Create a branch from `main` for the airline/organisation.
2. Create a separate Vercel project connected to that branch.
3. Create a new Neon project (or an isolated Neon branch) for that deployment.
4. Create/use a PostgreSQL database named `livedock` in that Neon project, then run the SQL migrations in `drizzle/` against it, in order.
5. Add the environment variables below to the Vercel project.
6. Add the organisation's logo at `public/brand/logo.png` and set `NEXT_PUBLIC_BRAND_LOGO=/brand/logo.png`. If unset, the bundled Virtual Blue logo is used.
7. Set the brand name/tagline and the organisation's Infinite Flight organisation ID. Deploy.

No source-code edits should be required for the normal white-label setup. Each deployment has its own OAuth app credentials/callback, database, encryption secrets, Discord integration credentials and API configuration.

## Required Vercel environment variables

- `DATABASE_URL` — Neon pooled connection string for the deployment's database.
- `DATABASE_URL_UNPOOLED` — Neon direct (non-pooler) connection string for Drizzle migrations.
- `INFINITE_FLIGHT_ORGANIZATION_ID` — the Infinite Flight organisation UUID this deployment operates.
- `IF_OAUTH_CLIENT_ID`, `IF_OAUTH_CLIENT_SECRET`, `IF_OAUTH_REDIRECT_URI` — Infinite Flight OAuth app. Callback must be `https://YOUR_DOMAIN/api/auth/if/callback`.
- `IF_SESSION_SECRET` — unique random encryption/session secret for this deployment.
- `ADMIN_CREDENTIALS_SECRET` — separate unique random encryption secret for admin/operator credentials.

Optional integrations:
- `BLOB_READ_WRITE_TOKEN` — Vercel Blob read/write token (needed for aircraft gallery uploads and stored gallery metadata).
- `SIMBRIEF_API_KEY`
- `DISCORD_BOT_TOKEN`, `DISCORD_PUBLIC_KEY`
- `CRON_SECRET`, `NEON_CRON_SECRET`
- `NEXT_PUBLIC_APP_URL`

Branding:
- `NEXT_PUBLIC_BRAND_NAME` — displayed airline/organisation name.
- `NEXT_PUBLIC_BRAND_TAGLINE` — subtitle shown with the logo.
- `NEXT_PUBLIC_BRAND_LOGO` — public path to the deployment's logo, e.g. `/brand/logo.png`.

Generate secrets independently for every deployment; do not reuse the production Virtual Blue secrets. Never expose server secrets through `NEXT_PUBLIC_*` variables.

## Local development

```bash
npm install
cp .env.example .env.local
npm run dev
```

## Database

Apply `drizzle/0000_initial_app_settings.sql`, `drizzle/0001_virtual_blue_operations.sql`, then `drizzle/0002_simbrief_dispatch.sql` to a fresh PostgreSQL database. Use the direct Neon connection for migrations.

## Runtime

- Next.js App Router / Node.js 22+
- Infinite Flight Public API v3 and OAuth2
- Neon Postgres + Drizzle ORM
- Vercel Blob for aircraft gallery images
- MapLibre GL for live fleet maps
