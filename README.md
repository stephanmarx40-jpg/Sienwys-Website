# Sienwys CMS Website

## Project overview

Sienwys is a multi-page CMS website for a professional videography, photography, print, and marketing company serving mining, industrial, and corporate clients. The active Next.js application is in the `Sienwys Website` directory.

## Technologies used

- Next.js 14 App Router, React 18, and TypeScript
- Tailwind CSS
- PostgreSQL and Prisma ORM
- Zod validation and bcrypt password hashing
- Docker Compose for the local PostgreSQL service

## Installation

```bash
cd "Sienwys Website"
pnpm install
copy .env.example .env
docker compose up -d
pnpm exec prisma migrate deploy
pnpm exec prisma db seed
```

Open `http://localhost:3000` after starting the development server.

## Development commands

```bash
pnpm dev
pnpm typecheck
pnpm lint
pnpm test
pnpm test:integration
```

The integration test requires a disposable `TEST_DATABASE_URL` and resets its database schema.

## Build commands

```bash
pnpm build
pnpm start
```

## Prisma setup

Set `DATABASE_URL`, start PostgreSQL, and then run:

```bash
pnpm exec prisma generate
pnpm exec prisma migrate deploy
pnpm exec prisma db seed
pnpm exec prisma migrate status
```

Use `pnpm exec prisma migrate dev` only when intentionally creating a development migration.

## Environment variables

Copy `Sienwys Website/.env.example` to `Sienwys Website/.env` and configure:

- `DATABASE_URL` and optional `TEST_DATABASE_URL`
- `AUTH_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`
- `NEXT_PUBLIC_SITE_URL`
- Upload size and directory settings
- Media cleanup settings
- Rate-limit provider and optional Redis URL

The real `.env` files are excluded from Git. Never use the example admin password or signing secret in production.

## Deployment notes

Provision PostgreSQL, configure production environment variables, run `prisma migrate deploy`, create the initial administrator securely, and build the application. Use durable object storage instead of local upload folders on hosts with ephemeral filesystems, serve the site over HTTPS, and rotate all development credentials before launch.

Detailed application, CMS, security, media, and deployment documentation is available in [`Sienwys Website/README.md`](Sienwys%20Website/README.md).
