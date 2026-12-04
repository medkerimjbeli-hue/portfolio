# Mohamed Kerim Jbeli — Portfolio v1.0

**Developer. Builder. Leader.**

A bilingual (English / French) personal portfolio with an immersive front end and a private, authenticated content-management dashboard.

- **Public site:** home, about, projects (+ case studies), experience, achievements, contact. All of these are served under `/en` and `/fr`.
- **Admin dashboard** at `/admin`: full create/edit/delete/archive/publish for every content type, a media library, a contact inbox, profile management and site settings.

---

## Technology stack

| Layer | Choice |
| --- | --- |
| Framework | Next.js 15 (App Router, Server Components, Server Actions), React 19 |
| Language | TypeScript, `strict` + `noUncheckedIndexedAccess` |
| Styling | Tailwind CSS v4 with a custom token-based design system ("Digital Futurism") |
| Motion | Motion for React; CSS keyframes for above-the-fold entrances |
| 3D | Three.js + React Three Fiber (lazy-loaded, procedural geometry, no asset downloads) |
| Icons | Lucide React |
| Data / Auth / Files | Supabase Postgres + Row Level Security, Supabase Auth, Supabase Storage |
| Validation | Zod (shared by client and server) |
| Tests | Vitest + Testing Library (jsdom) |
| Hosting | Vercel |

shadcn/ui wasn't needed: the few primitives the app uses (button, dialog, section) are small local components built on the design tokens, and native `<dialog>` handles the modals.

## Project structure

```
src/
  app/
    [locale]/            Public site (en/fr): pages, layout, 404, page transition
    admin/               Root layout for the dashboard
      login/             Sign-in (no registration)
      (dashboard)/       Auth-guarded area: overview, [resource] CRUD, media,
                         messages, profile, settings, preview/projects/[id]
    sitemap.ts robots.ts
  components/
    site/                Header, footer, hero, cards, explorer, timeline, contact form
    three/               3D scene + lazy loader with static fallback
    motion/              Scroll reveal
    admin/               Sidebar, resource table/form, inbox, media library, dialogs
    ui/                  Button, section/container primitives
  i18n/                  Locale config + EN/FR dictionaries
  lib/
    admin/               Resource definitions, Zod schema builder, server actions, upload checks
    data/                Public read queries + view mappers
    supabase/            Session client (admin) and cookie-less public client
    validation/          Contact form schema + spam signals
    auth.ts seo.ts env.ts rate-limit.ts utils.ts types.ts
  middleware.ts          Locale negotiation + admin session refresh/redirect
supabase/migrations/     Schema, RLS policies, storage bucket, seed content
tests/                   Unit, component, auth/authorization, policy and routing tests
```

The admin dashboard is **declarative**: `src/lib/admin/resources.ts` describes each content type once. That single definition drives the form UI, the list view and the server-side Zod validation (`schema.ts`), so the form, the validation and the database stay in sync.

---

## Installation & local development

Requirements: Node.js 20+ and npm.

```powershell
npm install
copy .env.example .env.local
npm run dev
```

Open <http://localhost:3000>. You're redirected to `/en` or `/fr` based on your browser language (a saved choice wins).

**Without Supabase credentials** the site still runs: public pages show their localized empty states and `/admin` fails closed with a "Supabase is not configured" message.

## Environment variables

| Variable | Where | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | client + server | Canonical URLs, sitemap, Open Graph. No trailing slash. |
| `NEXT_PUBLIC_SUPABASE_URL` | client + server | Supabase project URL. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | client + server | Public anon key. Safe to expose: all access is enforced by RLS. |
| `SUPABASE_SERVICE_ROLE_KEY` | **server only, optional** | Not used by the app at runtime. Only for your own maintenance scripts. **Never** prefix it with `NEXT_PUBLIC_`. |
| `CONTACT_HASH_SALT` | server only | Secret used to hash visitor IPs for contact-form rate limiting. Use a long random string. |

`.env*.local` and `.env` are git-ignored.

## Database setup

1. Create a project at <https://supabase.com>.
2. Apply the migrations in order, using **either** of these:
   - **Supabase CLI:** `npx supabase link --project-ref <ref>` and then `npx supabase db push`.
   - **Dashboard:** open the SQL Editor and run every file in `supabase/migrations/` in filename order (schema, seed, security hardening, portfolio content). **All four are required:** the third creates the contact-form and login-throttle functions the app calls, and the fourth replaces the placeholder seed with the real content.
3. Copy the project URL and anon key into `.env.local` (and later into Vercel).

The schema creates:

- `profiles`, `projects`, `project_translations`, `experiences`, `achievements`, `education`, `skills`, `certifications`, `contact_messages`, `media`, `site_settings` and `admins`.
- UUID primary keys, foreign keys (`project_translations → projects`, `admins → auth.users`), `created_at` / `updated_at` with triggers, unique constraints (slug, project+locale, skill name+category), check constraints (URL schemes, lengths, email format, date order) and indexes for every public query.
- Localized content: project text lives in `project_translations` (one row per locale). Other tables use `jsonb` `{ "en": …, "fr": … }` columns.
- A public `media` storage bucket limited to 5 MB and JPEG/PNG/WebP/AVIF/GIF. SVG is deliberately excluded.

### Portfolio content

All public content lives in **`src/content/portfolio.ts`**: profile and biography, education, experience, projects, achievements, the JCI credential, learning tracks, skills and languages, in English and French. It was supplied by the owner and cross-checked against the GitHub READMEs.

- **Without Supabase** (or while a table is empty), the site renders this bundled content, so the public site is never blank.
- **With Supabase**, `20261204000001_portfolio_content.sql` seeds the same content into the database, where it becomes editable in `/admin`. Database rows always win over the bundled content.
- The SQL is generated from the TypeScript, so the two can't drift. After editing `portfolio.ts`, run:

  ```powershell
  npx tsx scripts/content-seed.ts
  ```

- Languages, learning tracks and French skill names are bundled-only (they have no database table).
- `tests/content.test.ts` enforces bilingual parity, https-only links, no placeholders, and that Tool4Scouts never appears.

## Administrator initialization

There is **no public registration**. To create the administrator:

1. Supabase Dashboard → **Authentication → Users → Add user**. Enter your email and a strong password, then tick "Auto confirm".
2. Supabase Dashboard → **Authentication → Providers → Email**: turn **off** "Allow new users to sign up".
3. Grant admin rights in the **SQL Editor**:

   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'you@example.com';
   ```

4. Sign in at `/admin/login`.

A Supabase user who is **not** in `admins` can sign in to Supabase but is signed straight back out of the dashboard, and RLS blocks every write they attempt.

---

## Security model

- **Authorization in three layers:**
  1. Middleware refreshes the session and redirects anonymous users away from `/admin`.
  2. Every admin page and **every server action** calls `getAdminContext()`, which re-validates the JWT with Supabase (`auth.getUser()`) and checks `is_admin()`.
  3. **Postgres RLS** enforces the same rule in the database, so even a stolen anon key can't write.
- **Public reads** use a cookie-less anon client, and every query also filters `status = 'published'` (defence in depth on top of RLS). Drafts are only visible through the admin preview route.
- **Input validation:** all writes go through strict Zod schemas. Unknown keys are rejected, so columns like `id` can't be injected. Enum, URL-scheme, slug, length and date checks run, and the database repeats them as check constraints.
- **SQL injection:** queries go through the Supabase query builder (parameterized), and there's no raw SQL at runtime.
- **XSS:** React escapes all content. No user content is rendered as HTML, links pass through `safeUrl()` (http/https only), and JSON-LD is serialized with `<` escaped.
- **CSRF:** Server Actions only accept same-origin POSTs (Next.js checks Origin against Host). Auth cookies are `SameSite=Lax`.
- **Rate limiting:**
  - Contact form: in-memory per-IP limit (3/hour) plus a database-backed limit (5/hour via `recent_message_count`, which works across serverless instances). IPs are stored only as salted SHA-256 hashes.
  - Login: 5 failed attempts per email locks that email out for 15 minutes (per instance). Supabase Auth also has its own rate limits.
- **Spam protection:** honeypot field plus a minimum fill time. Bots get a fake success response so they learn nothing.
- **Uploads:** admin-only. The file type comes from **magic bytes** (the filename and browser MIME type are ignored). Uploads are limited to 5 MB and stored under a random UUID name. The bucket enforces the same limits.
- **Headers:** HSTS, `X-Frame-Options: DENY`, `nosniff`, Referrer-Policy and Permissions-Policy. `/admin` is `noindex` and `no-store`, and `robots.txt` disallows it.
- **Errors:** database errors are logged server-side and mapped to generic messages, so no internals leak to the client.

### Verifying RLS against a live database

`tests/db/rls.test.ts` applies every migration to a real Postgres engine (PGlite, in-process) and checks the policies as the `anon`, `authenticated` (non-admin) and admin roles. It stubs Supabase's `auth` and `storage` schemas, so it doesn't exercise PostgREST, GoTrue or Storage themselves. To check your real project as well:

```sql
-- As anon: should return only published rows, and 0 contact messages
set role anon;
select count(*) from projects where status <> 'published';   -- expect 0
select count(*) from contact_messages;                       -- expect 0
insert into projects (slug, category) values ('x', 'y');     -- expect RLS error
reset role;
```

---

## Testing

```powershell
npm run typecheck
npm run lint
npm test
npm run build
```

The suite contains 122 tests across 11 files:

| File | Covers |
| --- | --- |
| `i18n.test.ts` | Locale negotiation, path switching, localized fallbacks, EN/FR dictionary parity, no empty strings |
| `validation.test.ts` | Contact schema, honeypot/timing spam signals, rate limiter, magic-byte upload checks, URL sanitization |
| `admin-schema.test.ts` | FormData parsing, strict schemas (no column injection), translation split, prototype-key safety |
| `auth.test.ts` | Admin guard (anonymous / non-admin / admin / unconfigured), action authorization, sign-in, DB-backed lockout with hashed keys |
| `database-policies.test.ts` | Static checks of the migration SQL: RLS on every table, published-only reads, admin-only writes, storage limits |
| `db/rls.test.ts` | **Live Postgres (PGlite):** all migrations applied, then reads/writes as anon, non-admin and admin; contact RPC limits; login throttle; revoked functions |
| `contact-action.test.ts` | Contact server action: validation, spam traps, RPC call with hashed IP, rate-limited and failure states |
| `admin-ui.test.tsx` | Admin search/filter/sort/pagination logic, pagination UI, empty state, reveal markup |
| `content.test.ts` | Bundled content: EN/FR parity, https-only links, unique ids, no placeholders, Tool4Scouts excluded, category labels, CEFR languages |
| `components.test.tsx` | Contact form a11y and localized errors, header locale switch and mobile menu, project filtering |
| `middleware.test.ts` | Locale redirect and cookie persistence, admin fails closed without config |

## Deployment (Netlify + Supabase)

The site is deployed on Netlify at <https://mkj-portfolio-jbeli.netlify.app>. `netlify.toml` holds the build settings; Netlify builds Next.js through its OpenNext adapter automatically.

1. Netlify → **Project configuration → Environment variables**: add the variables from the table above. Set `NEXT_PUBLIC_SITE_URL` to the production URL.
2. Deploy, either from the CLI (`npx netlify-cli deploy --build --prod`) or by linking the GitHub repository in Netlify so each push to `main` deploys.
3. Supabase → **Authentication → URL Configuration**: set the Site URL to the production URL.
4. If the site shows a Netlify sign-in page, turn off **Project configuration → Access & security → Visitor access**.
5. **Custom domain (later):** add it in Netlify → Domain management, then update `NEXT_PUBLIC_SITE_URL` and the Supabase Site URL and redeploy.

Vercel works too: import the repository; the framework is detected as Next.js.

Public pages are statically generated and revalidated every 5 minutes, and the sitemap every hour. Dashboard edits call `revalidatePath`, so changes appear immediately.

## Maintenance

- **Content:** use the dashboard. "Save draft" keeps an item private, and "Save & publish" makes it public. Archiving hides an item without deleting it.
- **New UI strings:** add them to both `en` and `fr` in `src/i18n/dictionaries.ts`. A test fails if the two dictionaries drift apart.
- **New content field:** add a column in a new migration, add it to the resource in `src/lib/admin/resources.ts`, and render it in the relevant page.
- **Dependencies:** run `npm outdated` / `npm audit` regularly, then run the full test and build commands before deploying.
