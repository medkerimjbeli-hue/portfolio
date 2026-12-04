# Development Status — Portfolio v1.0

_Last updated: 2026-12-04 (content completion pass)_

## Summary

The portfolio is complete with real, verified content in English and French. It works without a database: the public site renders bundled content from `src/content/portfolio.ts`, and a generated migration seeds the same content into Supabase for editing in `/admin`. Typecheck, lint, all 122 tests (11 files) and the production build pass. Deployed on Netlify (behind Netlify visitor access until the owner turns it off). Not yet connected to a live Supabase project.

## Content pass (2026-12-04)

| Section | Content |
| --- | --- |
| Profile | Biography, journey, cybersecurity, entrepreneurship, objectives, interests, location, email, LinkedIn / GitHub / indie-TUN links |
| Education | ESGITECH (Software Engineering and Computer Systems, cybersecurity, 2026–2031); Baccalaureate in Computer Science 2025, 18.75/20 |
| Experience (10) | Tunivisions ESGITECH, indie-TUN, JCI Tunisia · JCET, We Are Ben Arous (media), JCI OLM Erriadh, Scouts Radès, Scouts Hammam-Lif, Cyclamen Web TV, plus CRT H-Chât and ICHL 2023 as dateless secondary entries |
| Projects (6) | We Are Ben Arous, CyberGuard CLI, Space Dodge, Sleepy, SixOneNine, Masroufi, all from the GitHub READMEs. Tool4Scouts excluded (enforced by a test). |
| Achievements (4) | English Public Speaking (Zone A Top 1 · National Top 3), National CTF participant, cybersecurity awareness event, Regional Chess Champion |
| Credentials | JCI Presenter & Facilitator (JCET national board, 2025–2026); 11 learning tracks shown as learning, not as certifications |
| Skills (46, 6 groups) and languages (6, CEFR) | Grouped tags, no percentages |

### Unresolved items (need the owner)

- **Portrait:** no portrait exists in the project, so the monogram placeholder remains. Upload one in `/admin → Profile` (with Supabase) or add it to `profile.portrait_url`.
- **Learning-track credentials:** no CV or credential links were available, so exact titles, issuers, dates and completion status couldn't be verified. They are shown as "Learning tracks" without dates.
- **Space Dodge and SixOneNine downloads:** both READMEs point to GitHub Releases, but neither repository has a published release, so no download link is shown. Publish a release and set `website_url`.
- **Removed from the old seed:** "National Youth Observatory Hackathon, second place" (not in the verified list, and it conflicts with the CTF "participant" entry) and the "Project First Dinar" draft. Re-add them if they are accurate.
- **Not included:** `ctf-scoreboard` (empty scaffold) and `Rapport-Moral-Scouts-H-Lif` (scouts report site, outside the professional focus).
- **Contact form:** saves messages only once Supabase is connected. Without it, the form says so and points to the email address.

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

## Measured results (local production build, Lighthouse 12, mobile emulation, 2026-12-04)

| Page | Perf | A11y | Best practices | SEO | LCP |
| --- | --- | --- | --- | --- | --- |
| `/en` | 92 | 100 | 100 | 100 | 3.2 s |
| `/fr/about` | 91 | 100 | 100 | 100 | 3.0 s |
| `/en/projects` | 92 | 100 | 100 | 100 | 3.0 s |
| `/en/projects/we-are-ben-arous` | 91 | 100 | 100 | 100 | 3.3 s |
| `/fr/experience` | 92 | 100 | 100 | 100 | 3.2 s |
| `/fr/achievements` | 93 | 100 | 100 | 100 | 3.0 s |
| `/en/contact` | 93 | 100 | 100 | 100 | 3.2 s |

These were measured on `localhost` with the bundled content and no images. Re-measure on the deployed URL with real content.

## Known issues / limitations

- Database-backed pages show empty states locally because `.env.local` points at no live Supabase project.
- The in-memory burst limiter and lockout fallback are per server instance. The authoritative limits are in Postgres.
- PGlite tests stub `auth.uid()` and the `storage` schema. They prove the SQL and policies, not Supabase's HTTP services.
- `_legacy_draft/` holds an earlier, non-compiling draft. It is excluded from TypeScript, ESLint and the build. Delete it once you've confirmed nothing in it is needed.

## Required credentials / external setup

| Item | Needed for |
| --- | --- |
| Supabase project with **all four** migrations applied | All data, auth, media, contact form, login throttle |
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
| `vitest run` | ✅ 122 / 122 passed (11 files), including 34 live-Postgres RLS tests that apply all four migrations |
| `next build` | ✅ compiled, static pages generated |
| HTTP checks on `next start` | ✅ all public routes 200; unknown pages and slugs return real 404; `/admin` → 307 to login; sitemap, robots, icon, OG image 200 |
| Browser QA (production build) | ✅ theme toggle + persistence, locale switch link, contact validation flags all four fields, no horizontal overflow, no console errors on fresh loads |
| Lighthouse | ✅ see table above |

## Deployment status

Deployed on Netlify at https://mkj-portfolio-jbeli.netlify.app (behind Netlify visitor access until the owner turns it off). Pushed to GitHub `main` up to `083d34d`. The content pass is not yet committed or redeployed.

## Next steps

1. Create the Supabase project, apply the four migrations, create the admin user and `admins` row.
2. Fill `.env.local`, run `npm run dev`, and click through every dashboard module once.
3. Replace every placeholder with real profile, portrait and project content.
4. Commit, push to GitHub, import into Vercel, set the env vars, set the Supabase Auth Site URL.
5. Re-run Lighthouse on the production URL.
