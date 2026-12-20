# `src/lib/` agent instructions

Shared helpers. Prefer extending these files over copying logic into pages. If you change a helper that docs describe, update [docs/ARCHITECTURE.md](../../docs/ARCHITECTURE.md), [docs/DATA_FLOW.md](../../docs/DATA_FLOW.md), and this file in the same change.

## Critical modules

| File | Responsibility |
| --- | --- |
| `auth.ts` | JWT, cookie, Bearer, `requireAuth`, native client header |
| `admin-path.ts` | Safe post-login return paths |
| `mongodb.ts` | Cached Mongoose connection |
| `validations.ts` | Zod request schemas |
| `fetcher.ts` | Public vs admin fetchers |
| `revalidate.ts` | Public cache invalidation and `_admin=1` |
| `habits.ts`, `habit-*.ts` | Habit rules, history, analysis, mutations |
| `gym.ts`, `gym-data.ts`, `gym-exercises.ts` | Gym dates, summary, catalog resolution |
| `cloudinary.ts`, `cloudinary-upload.ts` | Server SDK and widget result parsing |
| `writing.ts` | MDX load/compile, server-only |
| `seo.tsx`, `sitemap-entries.ts` | SEO and sitemap |

## Rules

- `writing.ts`, `site-dates.ts`, `sitemap-entries.ts`, and `tmdb.ts` import `server-only`. `auth.ts`, `mongodb.ts`, and `cloudinary.ts` are server-intended and are not marked. Do not import any of these into client components.
- Most API schemas import `zod/v4` from `validations.ts`. Habit mutations import `zod`. Keep each file on the import it already uses unless the task is to unify them.
- Habit and gym “today” must stay on `todayGymDate()` / `Asia/Kolkata`.
- `applyHabitChange` is the single mutation path for web actions and `/api/habits*`.
- Public fetchers must not append `_admin=1`.
- If you add a public cached list, add a revalidate helper and call it from every mutation path, including any new Route Handler.

## iOS

iOS does not import these files. It reimplements date formatting in `AdminDates` and decoding in `Models.swift`. If you change a rule here that the native UI also enforces, update Swift in the same change. Server-enforced rules still need iOS UI updates when the user-facing behavior changes.
