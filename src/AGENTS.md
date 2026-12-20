# `src/` agent instructions

This directory is the Next.js application. Global rules live in the root `AGENTS.md`. Admin cross-platform rules still apply. If you change code here, update the related Markdown files in the same change.

## Layout

- `app/` — routes, layouts, Route Handlers
- `components/` — UI
- `lib/` — domain and infrastructure helpers
- `models/` — Mongoose schemas
- `data/` — static content
- `content/writing/` — MDX
- `constants/` — shared literals, including `API_ROUTES`
- `hooks/`, `providers/`, `styles/`, `types/`, `assets/`. `src/types/` has gallery, places, watch, gym, files, diagrams, gists, and config types. Habit types live in `src/lib/habit-analysis.ts`, `src/app/admin/habits/list/habit-list.tsx`, `src/models/habit.ts`, and `ios/Admin/Core/Models.swift`.
- `config.ts` — site metadata

Import with `~/…`, not relative climbs across layers.

## Next.js rules for this app

Read `node_modules/next/dist/docs/` before changing routing, caching, or data fetching.

- Default to Server Components.
- Await `params` and `searchParams`.
- Do not add `proxy.ts` unless the task requires request interception. Auth today is cookie/Bearer checks in layouts, pages, and `requireAuth()`.
- Do not enable Cache Components or add `"use cache"` unless the task is an intentional caching migration. Current invalidation is `src/lib/revalidate.ts`.
- Keep `src/app/admin` on `dynamic = "force-dynamic"`.

## Do not

- Import iOS code or assume localhost is the iOS API host.
- Put secrets in client components.
- Fetch admin lists with `simpleFetcher`.
- Edit `.next/` output.

## Nested files

- [app/AGENTS.md](app/AGENTS.md)
- [app/admin/AGENTS.md](app/admin/AGENTS.md)
- [app/api/AGENTS.md](app/api/AGENTS.md)
- [components/AGENTS.md](components/AGENTS.md)
- [lib/AGENTS.md](lib/AGENTS.md)
- [models/AGENTS.md](models/AGENTS.md)
- [content/AGENTS.md](content/AGENTS.md)
