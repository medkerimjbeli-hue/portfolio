# Development Status — Portfolio v1.0

_Last updated: 2026-12-03 (Execution pass 2.0)_

## Summary

The application is feature-complete locally. Typecheck, lint, all 114 tests (10 files) and the production build pass. The database migrations have been applied to a real Postgres engine (PGlite) and the RLS policies tested there. It is **not** yet connected to a live Supabase project, so the hosted Auth/PostgREST/Storage paths and the dashboard have not been exercised end to end. Not deployed; nothing pushed.

## Completed modules

| Module | Status |
| --- | --- |
| Next.js 15 / TS strict / Tailwind v4 / ESLint / Vitest scaffold | ✅ |
| Supabase schema, RLS, storage bucket, RPCs, seed (verified facts only) | ✅ tested on PGlite, ⚠️ not yet applied to a live project |
| Security hardening migration (`20261203000001`) | ✅ see "Security changes" |
| Design system (tokens for both themes, WCAG-AA accent variants, Geist fonts) | ✅ |
| Theme system (system default, persisted, no flash) | ✅ |
| i18n (`/en` + `/fr`, Accept-Language + cookie, page-preserving switch, hreflang) | ✅ |
| Home, About (now with Journey / Cybersecurity / Entrepreneurship), Projects + case studies, Experience, Achievements, Contact | ✅ |
| 3D hero: lazy, paused off-screen; static fallback on phones/touch, Save-Data, reduced motion, low memory, no WebGL | ✅ |
| Motion: CSS hero entrance and page transitions; scroll reveals via one IntersectionObserver (server-rendered, no-JS safe, reduced-motion and print aware) | ✅ |
| Error boundaries: localized `[locale]/error.tsx`, admin `loading.tsx` + `error.tsx` | ✅ |
| Contact form: Zod (client + server), honeypot, timing trap, burst limiter, DB-enforced per-IP and global limits via `submit_contact_message` | ✅ |
| Admin auth: email/password, no registration, `admins` table, three-layer authorization, DB-backed login throttle (per email + per IP, hashed) | ✅ |
| Admin CRUD for all content types, drafts/publish/archive, delete confirmation, toasts | ✅ |
| Admin lists: search, status filter, sorting, pagination (15/page), empty states, skeletons | ✅ |
| Draft preview for every record type (projects + `/admin/preview/[resource]/[id]`), EN/FR toggle | ✅ |
| Media library, contact inbox (paginated), site settings | ✅ |
| SEO: localized metadata, title template, canonical + hreflang, OG/Twitter with generated default OG image, JSON-LD, sitemap, robots, favicon | ✅ |

## Security changes in this pass

- **Contact bypass closed.** Anyone holding the public anon key could previously `insert` into `contact_messages` directly, skipping the server's rate limit and forging `ip_hash`. The insert policy is dropped. Submissions now go only through `submit_contact_message` (SECURITY DEFINER, pinned `search_path`), which enforces 5/hour per IP hash and 200/hour globally. Proven with a negative control on the old schema.
- **`recent_message_count` revoked** from `anon`/`authenticated` (it leaked message volume).
- **Login throttle moved to the database** (`login_attempts`, no RLS policies, functions only): 5 failures / 15 min per email, 20 / 15 min per IP. Keys are salted SHA-256, never plaintext. The in-memory limiter is kept only as a fallback.
- **`admins` writes revoked** from client roles at the grant level, in addition to RLS.

## Measured results (local production build, Lighthouse 12, mobile emulation)

| Page | Perf | A11y | Best practices | SEO | LCP | TBT |
| --- | --- | --- | --- | --- | --- | --- |
| `/en` | 93 | 100 | 100 | 100 | 3.0 s | 70 ms |
| `/en/projects` | 93 | 100 | 100 | 100 | 3.0 s | 90 ms |
| `/fr/contact` | 92 | 100 | 100 | 100 | 3.2 s | 70 ms |
| `/en/about` | 93 | 100 | 100 | 100 | 3.0 s | 70 ms |

These were measured on `localhost` with **no database content** (empty states, no images). Re-measure on the deployed URL with real content.

## Known issues / limitations

- Database-backed pages show empty states locally because `.env.local` points at no live Supabase project.
- The in-memory burst limiter and lockout fallback are per server instance. The authoritative limits are in Postgres.
- PGlite tests stub `auth.uid()` and the `storage` schema. They prove the SQL and policies, not Supabase's HTTP services.
- `_legacy_draft/` holds an earlier, non-compiling draft. It is excluded from TypeScript, ESLint and the build. Delete it once you've confirmed nothing in it is needed.

## Required credentials / external setup

| Item | Needed for |
| --- | --- |
| Supabase project with **all three** migrations applied | All data, auth, media, contact form, login throttle |
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Client and server data access |
| `CONTACT_HASH_SALT` (long random string) | IP/email hashing for rate limits (dev fallback is not for production) |
| `NEXT_PUBLIC_SITE_URL` | Canonical, sitemap and OG URLs |
| An admin user in Supabase Auth plus a row in `public.admins` | Dashboard access |
| Supabase Auth → Site URL set to the production domain | Auth emails (password login itself needs no callback URL) |

## Tests executed (2026-12-03)

| Check | Result |
| --- | --- |
| `tsc --noEmit` | ✅ 0 errors |
| `eslint .` | ✅ 0 errors, 0 warnings |
| `vitest run` | ✅ 114 / 114 passed (10 files), including 34 live-Postgres RLS tests |
| `next build` | ✅ compiled, static pages generated |
| HTTP checks on `next start` | ✅ all public routes 200; unknown pages and slugs return real 404; `/admin` → 307 to login; sitemap, robots, icon, OG image 200 |
| Browser QA (production build) | ✅ theme toggle + persistence, locale switch link, contact validation flags all four fields, no horizontal overflow, no console errors on fresh loads |
| Lighthouse | ✅ see table above |

## Deployment status

Not deployed, not pushed. One commit exists (`21dbbb3`). The changes from this pass are uncommitted.

## Next steps

1. Create the Supabase project, apply the three migrations, create the admin user and `admins` row.
2. Fill `.env.local`, run `npm run dev`, and click through every dashboard module once.
3. Replace every placeholder with real profile, portrait and project content.
4. Commit, push to GitHub, import into Vercel, set the env vars, set the Supabase Auth Site URL.
5. Re-run Lighthouse on the production URL.
