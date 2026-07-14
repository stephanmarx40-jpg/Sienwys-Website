# Sienwys Website

Modern multi-page CMS website for a professional videography, photography, print and marketing company focused on mining, industrial and corporate work.

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- PostgreSQL
- Prisma ORM
- Signed cookie admin authentication with bcrypt password hashing
- Zod validation
- Local media uploads with a storage abstraction that can be replaced by S3 or Cloudinary

## Local Setup

```bash
npm install
copy .env.example .env
docker compose up -d
npx prisma migrate deploy
npx prisma db seed
npm run dev
```

If `npm` is not available but the bundled runtime is, `pnpm install` and `pnpm exec ...` also work.

Open `http://localhost:3000`.

## Environment Variables

- `DATABASE_URL`: PostgreSQL connection string.
- `AUTH_SECRET`: long random signing secret for admin sessions.
- `ADMIN_EMAIL`: seed admin email.
- `ADMIN_PASSWORD`: seed admin password. Change this before any real deployment.
- `NEXT_PUBLIC_SITE_URL`: public site URL for metadata and sitemap.
- `MAX_UPLOAD_MB`: upload size limit.
- `MAX_ATTACHMENT_MB`: private enquiry attachment size limit.
- `PUBLIC_UPLOAD_DIR`: optional local public upload directory.
- `PRIVATE_UPLOAD_DIR`: optional local private attachment directory.
- `MEDIA_CLEANUP_GRACE_DAYS`: minimum age before unused media can be deleted.
- `MEDIA_CLEANUP_MAX_BATCH`: maximum cleanup batch size.
- `RATE_LIMIT_PROVIDER`: `memory` for local development; `redis` is reserved for production wiring.
- `REDIS_URL`: future Redis rate-limit connection string.
- `TEST_DATABASE_URL`: optional dedicated database URL for integration tests.

## Admin Workflow

The admin dashboard is available at `/admin`.

Seed admin for development:

- Email: `admin@sienwys.co.za`
- Password: `ChangeMe123!`

Change these before running a real seed. The app now prevents non-admin roles from accessing admin pages.

Admin sections:

- Projects: list, search, create, edit, delete, draft/published state, featured state, categories, tags, related services, gallery images, videos and SEO fields.
- Services: list, search, create, edit, delete, benefits, process steps, gallery images, related projects and SEO fields.
- Prints: list, search, create, edit, delete, images, sizes/prices, options, availability, status and SEO fields.
- Testimonials: create, edit, delete, visibility and ordering.
- Clients: create, edit, delete, logo upload, visibility and ordering.
- Categories and Tags: create, edit and delete. Public portfolio filters come from visible categories.
- Media Library: upload media, update metadata, see usage counts and delete unused assets.
- Enquiries: search, status filter, private attachment downloads, notes and CSV export.
- Enquiry detail pages: view message details, related content context, private attachments, notes and status history at `/admin/enquiries/[id]`.

## Upload Architecture

Public CMS uploads go to `public/uploads` in development. Private enquiry attachments go to `private/uploads` and are served only through authenticated admin download routes. Files are stored with UUID-based names to prevent collisions. The upload layer validates declared MIME type, size and basic file signatures for JPEG, PNG, WebP and PDF. Upload records are stored in `MediaAsset` when the database is available. The upload API returns controlled JSON errors for unauthenticated, unauthorized, oversized, unsupported and invalid-content uploads.

To switch to S3 or Cloudinary later, replace the implementation in `lib/storage.ts` while keeping the same return shape.

## Content Management Notes

Repeatable ordered fields such as gallery images, videos, benefits, process steps, print options and print sizes are edited as one item per line. Reorder the lines to change display order; delete a line to remove an item.

Video rows use:

```text
Title | Provider | URL | Thumbnail URL
```

Print size rows use:

```text
Size label | Price
```

## Security Notes

- Admin sessions are signed, HTTP-only cookies.
- Malformed session cookies are handled safely.
- Session signature comparisons guard against length mismatch.
- Admin routes verify the user role.
- Uploads are size/type/signature checked and use UUID filenames.
- Form submissions use server-side Zod validation and a rate-limit abstraction.
- Content publishing uses the enum `ContentStatus` as the single source of truth.
- Enquiries use the enum `EnquiryStatus` as the single source of truth.
- Slugs are normalized and checked for duplicates before saving.
- Published slug changes create redirects for services, projects and print products.
- Enquiry status changes record previous/new status, admin identity and notes.
- Private attachment downloads verify the admin session and the attachment's enquiry ownership.
- Use HTTPS in production.
- Never deploy with the development admin password.

## SEO

The site includes:

- Dynamic service, project and print metadata.
- Canonical URLs for detail pages.
- Open Graph and Twitter card metadata.
- Organization structured data.
- Service and CreativeWork/VisualArtwork structured data.
- Dynamic sitemap entries when the database is available.
- Robots configuration.

## Development Fallback

If Docker/PostgreSQL is not running, public read-only pages can fall back to mock CMS data for design review. Mutating actions never fall back to mock writes: they return a safe database-unavailable message instead.

## Verification Commands

```bash
npx prisma format
npx prisma validate
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
npx prisma migrate status
npm run typecheck
npm run lint
npm run test
npm run test:integration
npm run build
```

`npm run test:integration` is destructive by design and requires a disposable `TEST_DATABASE_URL`. The database name must contain `test`, unless `ALLOW_TEST_DATABASE_RESET=true` is explicitly set. The test drops and recreates the `public` schema, deploys migrations, runs the seed, checks migration status and verifies duplicate project slugs.

## Media Cleanup

Dry run by default:

```bash
npm run media:cleanup
```

Delete confirmed unused media older than the configured grace period:

```bash
npm run media:cleanup -- --delete
```

## Source Packaging

Create a clean source archive without `.env`, `.next`, `node_modules`, logs or uploaded files:

```bash
npm run package:source
```

Verify a generated archive:

```bash
npm run package:verify -- sienwys-source.zip
```

## Phase 3 Notes

Implemented in this phase:

- Removed duplicate status sources from the schema.
- Added a migration for enum-only content/enquiry statuses.
- Added reusable validation schemas for CMS content, media and enquiries.
- Added duplicate-slug checks before writes.
- Added enquiry detail view and improved enquiry filters.
- Added controlled upload API errors.
- Added source packaging, media cleanup and unit test scripts.

Deferred:

- Full drag-and-drop visual gallery/video editors with stable record diffing.
- Redis production limiter implementation.
- Password-change/session-invalidation UI.
- Browser automation beyond the focused admin validation regression flow.

## Phase 4A Notes

Implemented in this phase:

- Added private enquiry attachment storage and authenticated download routes.
- Added richer enquiry status history with previous/new status, admin identity and notes.
- Added source page and related-content links for quote enquiries.
- Added media metadata editing, usage tracking and safer unused-media cleanup.
- Added slug redirect records and public permanent redirects after published slug changes.
- Added a provider-shaped rate-limit abstraction and controlled domain errors.
- Added Phase 4A Prisma migration SQL and expanded verification/package scripts.

Partially complete:

- The media library tracks usage and blocks deleting used assets, but the admin editor still uses line-based gallery fields instead of a full visual picker.
- Redis rate limiting is shaped as a provider but intentionally fails fast until a real Redis adapter is configured.
- Integration tests require a disposable PostgreSQL database through `TEST_DATABASE_URL`.

Deferred:

- Password-change UI and global session invalidation after admin password changes.
- Drag-and-drop media ordering and visual gallery/video selection controls.

## Phase 4B Notes

Implemented in this phase:

- Added a documented public design system in `docs/design-system.md`.
- Centralised public colour, spacing, radius, motion and typography tokens in `app/globals.css`.
- Added public site-settings fallbacks and seeded settings for brand, contact, SEO, footer and showreel values.
- Refined sticky public navigation with active states, mobile menu escape handling, focus movement and body-scroll locking.
- Reworked the homepage into a more cinematic editorial flow with a reusable hero, featured case study, service chapters, selected-work mosaic, print collection, trust section, testimonials and final CTA.
- Improved services, portfolio, project case-study, print catalogue, print detail, about, clients, contact and quote pages.
- Added shareable portfolio search/category filters, print collection/orientation/type filters, result counts and empty states.
- Added `npm run demo:reset` with a production guard and a visible admin demo-mode indicator.

Partially complete:

- Public settings are database-backed through `SiteSetting` and seed values, but there is not yet a dedicated admin Site Settings editor screen.
- Ambient hero video supports direct video files such as `.mp4`/`.webm`; embedded YouTube/Vimeo showreels remain linked rather than autoplayed as background video.
- Accessibility was improved structurally, but no browser-based axe or screen-reader audit was available in this environment.
- Performance was checked through build output and local response timing only; Lighthouse was not available in this environment.

Known limitations:

- Local page response timings are slow without PostgreSQL because requests wait for database connection failure before falling back to mock data.
- Real client assets, logos, contact details, registration details, maps and testimonials must be confirmed before production launch.

## Validation and Migration Remediation

Completed on 2026-07-13:

- Replaced throwing Zod parses in input server actions with structured `ActionResult` responses.
- Added field-level errors, form-level guidance, pending buttons, accessible live announcements and explicit submitted-value restoration.
- Added shared optional URL/public-path preprocessing. Blank values normalize to `undefined`; `/public-path`, `http://` and `https://` values are accepted; Windows paths and placeholders such as `N/A` are rejected.
- Added friendly duplicate-slug handling and safe Prisma error translation for unique conflicts, stale relations, missing records and unavailable databases.
- Restricted mock Prisma fallback to read methods so failed writes cannot appear successful.
- Consolidated the pre-production migration history into `prisma/migrations/20260713000000_initial`, generated from the final schema.
- Preserved the previous schema, seed and migration files under `prisma/backups/20260713-pre-initial-baseline`.
- Added unit regressions and a guarded clean-database migration/seed integration test.

The initial migration was verified against a fresh Docker volume using `prisma migrate deploy`, `prisma db seed` and `prisma migrate status`; the same workflow also passed against a separate disposable test database. `prisma db push` was not used.

## Production Deployment

1. Provision PostgreSQL.
2. Set all environment variables.
3. Run `npx prisma migrate deploy`.
4. Seed or create the first admin user securely.
5. Replace local uploads with durable object storage if the host filesystem is ephemeral.
6. Run `npm run build`.
7. Serve with `npm run start`.
