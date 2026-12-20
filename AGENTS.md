<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Agent instructions

This file is the repository-wide contract for coding agents. Nested `AGENTS.md` files add local rules. Guidance accumulates from the root downward. If a nested file conflicts with this one, the nested file wins for files in its directory. User chat instructions override both.

Read the docs that match the change before editing:

| Doc | Use when |
| --- | --- |
| [docs/PROJECT_OVERVIEW.md](docs/PROJECT_OVERVIEW.md) | You need the product map |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | You need system boundaries and data flow |
| [docs/FEATURES.md](docs/FEATURES.md) | You are changing a feature |
| [docs/DATA_FLOW.md](docs/DATA_FLOW.md) | You are changing APIs, models, or state |
| [docs/DESIGN_SYSTEM.md](docs/DESIGN_SYSTEM.md) | You are changing UI |
| [docs/DEVELOPMENT_GUIDE.md](docs/DEVELOPMENT_GUIDE.md) | You need setup, commands, env, deploy |
| [docs/ADMIN_PLATFORM.md](docs/ADMIN_PLATFORM.md) | You are changing admin web or iOS |
| [docs/PUBLIC_SITE.md](docs/PUBLIC_SITE.md) | You are changing the public portfolio |
| [docs/API.md](docs/API.md) | You need the route inventory |
| [docs/writing-tone.md](docs/writing-tone.md) | You are writing or editing an essay |
| [docs/writing-covers.md](docs/writing-covers.md) | You are changing writing covers |

Human-facing setup lives in [README.md](README.md). iOS install steps live in [ios/README.md](ios/README.md). Maintenance scripts live in [scripts/README.md](scripts/README.md).

## What this repository is

Personal portfolio for Chahat Kesharwani at [chahatkesh.me](https://chahatkesh.me).

Three runtimes share one backend:

1. **Public Next.js site** — `src/app/(main)` plus standalone public routes (`/places`, `/links`, `/timeline`, `/diagrams`, `/gists`, `/changelog`, `/resume`, `/s/[id]`, `/llms.txt`).
2. **Web admin** — `src/app/admin`, `src/components/admin`, habit server actions, and admin API routes.
3. **iOS admin** — `ios/` SwiftUI app. Separate Xcode build. Not compiled by `pnpm build` or Vercel.

The Next.js app is also the backend: App Router pages, Route Handlers under `src/app/api`, Mongoose models in `src/models`, MongoDB, Cloudinary, and a few third-party APIs.

## Cross-platform admin rule (mandatory)

The web admin and the iOS admin are two clients of the same administrative product.

If you add, change, or remove an admin feature, field, validation rule, date rule, workflow, setting, upload limit, auth behavior, or API request/response shape, you must evaluate and update **both** clients in the same change. This works both ways: an iOS-only admin change still requires a web review, and a web-only admin change still requires an iOS review.

A web admin change is incomplete until its iOS implications have been checked. An iOS admin change is incomplete until its web implications have been checked.

Public portfolio-only changes do not require an iOS update.

Backend API changes used by admin must stay compatible with both clients, or both clients must be updated together.

Do not put `JWT_SECRET` or `CLOUDINARY_API_SECRET` in the iOS app. Native clients authenticate with a Bearer token from `/api/auth/login` using the `X-Admin-Client: ios` header.

Feature mapping, platform-specific surfaces, and the parity checklist live in [docs/ADMIN_PLATFORM.md](docs/ADMIN_PLATFORM.md). Nested instructions: [src/app/admin/AGENTS.md](src/app/admin/AGENTS.md), [src/app/api/AGENTS.md](src/app/api/AGENTS.md), [ios/AGENTS.md](ios/AGENTS.md).

## Documentation rule (mandatory)

If you edit anything in this codebase, update the related Markdown files in the same change.

That includes `AGENTS.md` files, `docs/`, `README.md`, `ios/README.md`, `scripts/README.md`, and any other Markdown that describes the paths, commands, features, APIs, UI, or workflows you changed.

A code change is incomplete until the matching documentation still matches the implementation. Read the docs that cover the change, then edit those files so a later agent can follow them without rediscovering the code.

Keep root `AGENTS.md` short and global. Put local constraints in nested files. Link to the writing guides instead of copying them.

## Repository map

```
src/app/                 Next.js App Router pages and Route Handlers
src/app/(main)/          Public pages with shared header and footer
src/app/admin/           Web admin
src/app/api/             HTTP API used by public pages, web admin, and iOS
src/components/          UI: ui, layout, shared, features, admin, seo, analytics
src/lib/                 Auth, Mongo, validation, domain helpers, SEO, writing
src/models/              Mongoose schemas
src/data/                Static portfolio content
src/content/writing/     MDX essays
src/constants/           API paths, limits, gym, Cloudinary, wallpaper
src/types/               Shared TypeScript types (no habit types file)
ios/                     Native admin app
scripts/                 Admin creation and content sync
docs/                    Architecture and writing guides
banner/                  Offline social-banner sources, not part of the Next.js app
```

Path alias: `~/` maps to `src/`. `tsconfig.json` excludes `ios/`. ESLint ignores `ios/` and `scripts/`. Prettier ignores `ios/`.

Do not edit generated or local-only paths: `.next/`, `node_modules/`, `ios/DerivedData/`, `ios/**/xcuserdata/`, `.env.local`.

Empty leftover directories exist and are not features: `tests/`, `src/app/habit-ui-preview/`, `src/app/api/habits/analysis/`, `src/app/api/admin/tracker/`, `src/components/features/tracker/`.

## How to work here

1. Identify whether the change is public-only, admin, API, or iOS.
2. Read the matching nested `AGENTS.md` and the docs linked above.
3. For Next.js work, read the relevant guide in `node_modules/next/dist/docs/` first. This repo uses Next.js 16 App Router. It does **not** enable Cache Components (`cacheComponents` is unset). Caching follows the previous model: Route Handler `revalidate`, `Cache-Control`, and `revalidatePath` in `src/lib/revalidate.ts`.
4. Keep Server Components as the default. Add `"use client"` only for state, events, or browser APIs. Habits admin pages are Server Components that call Mongo through `src/lib/habit-data.ts`. Most other admin pages are client pages wrapped in `ProtectedRoute`.
5. Reuse existing helpers. Do not invent a second auth, fetcher, date, or upload path.
6. If the change touches admin, update web and iOS together and run the parity checklist in [docs/ADMIN_PLATFORM.md](docs/ADMIN_PLATFORM.md).
7. Update every related Markdown file so it still matches the code. See [Documentation rule (mandatory)](#documentation-rule-mandatory).
8. After TypeScript or UI changes, run `pnpm lint`, `pnpm type-check`, and `pnpm format:check`. There is no automated test suite; `tests/` is empty.

## Commands

```bash
pnpm install
pnpm dev                 # Next.js dev server
pnpm build
pnpm start
pnpm lint                # eslint src
pnpm type-check
pnpm format
pnpm format:check
pnpm validate            # lint + type-check + format:check
pnpm create-admin        # interactive admin user, needs .env.local
pnpm update-project-dates
pnpm update-tech-versions
pnpm update-youtube
pnpm update-all
```

iOS: open `ios/Admin.xcodeproj`. The shared scheme launches **Release**. The app always talks to `https://www.chahatkesh.me`.

CI (`.github/workflows/ci.yml`) runs lint, type-check, format check, and `pnpm build` on `main` and `develop`. It does not build the iOS app.

Husky: pre-commit runs lint-staged, syncs Colophon versions, auto-stages `src/data/site.tsx`, and type-checks staged TypeScript. Pre-push re-syncs versions and YouTube data, then lint, type-check, and format check. Commit messages must match conventional commits (`.husky/commit-msg`).

## Coding conventions

- TypeScript strict mode. Prefer `import type`.
- Validate API input with Zod schemas in `src/lib/validations.ts` or `src/lib/habit-mutations.ts`. `validations.ts` imports `zod/v4`. Habit mutations import `zod`.
- Prefer `API_ROUTES` from `src/constants/api.ts`. Some current files still hard-code `/api/...` paths.
- Public SWR lists use `simpleFetcher`. Public gym dashboard/photos and live widgets use React Query `fetcher`. Admin list fetches use `adminFetcher` and `ADMIN_SWR_CONFIG` from `src/lib/fetcher.ts`. Admin requests append `_admin=1` so they bypass public cache headers.
- Protected Route Handlers call `requireAuth()` from `src/lib/auth.ts`. Do not rely on UI gating alone.
- After public-content mutations, call the matching helper in `src/lib/revalidate.ts`.
- Dates for gym and habits are `YYYY-MM-DD` in `Asia/Kolkata` via `todayGymDate()` / `WALLPAPER_TIMEZONE`. iOS uses `AdminDates` with the same zone.
- Import Mongoose models from their files (`~/models/habit`, `~/models/gallery`, …). `src/models/index.ts` currently re-exports only workout and exercise.
- Secrets stay in server env. `NEXT_PUBLIC_*` is browser-visible. Never commit `.env.local`.

## Auth model

- JWT HS256, 30-day expiry, sliding refresh after one day (`src/lib/auth.ts`).
- Web: httpOnly cookie `admin_session`.
- iOS: `Authorization: Bearer <token>` plus `X-Admin-Client: ios`. Login returns `token` only for that native header.
- `GET /api/auth/session` returns a refreshed token only for Bearer clients.
- There is no `proxy.ts` / middleware gate. Admin pages hide UI; APIs enforce auth.
- Habit pages call `getSession()` and `notFound()` when signed out. Other admin pages use client `ProtectedRoute`.

## Content editing

Static content is code, not CMS:

- Projects, experience, stack, timeline, about, links, changelog, YouTube, BTech: `src/data/`
- Site metadata: `src/config.ts` and `src/data/site.tsx`
- Essays: `src/content/writing/*.mdx` with frontmatter validated in `src/lib/writing.ts`
- Admin-managed Mongo content: gallery, places, watch, gym, habits, diagrams, gists, experience galleries, shared files

## Nested agent files

- [src/AGENTS.md](src/AGENTS.md) — Next.js source conventions
- [src/app/AGENTS.md](src/app/AGENTS.md) — routing and layouts
- [src/app/admin/AGENTS.md](src/app/admin/AGENTS.md) — web admin
- [src/app/api/AGENTS.md](src/app/api/AGENTS.md) — Route Handlers
- [src/components/AGENTS.md](src/components/AGENTS.md) — UI composition
- [src/lib/AGENTS.md](src/lib/AGENTS.md) — shared server/client helpers
- [src/models/AGENTS.md](src/models/AGENTS.md) — schemas
- [src/content/AGENTS.md](src/content/AGENTS.md) — MDX essays
- [ios/AGENTS.md](ios/AGENTS.md) — native admin
- [scripts/AGENTS.md](scripts/AGENTS.md) — maintenance scripts

## Documentation maintenance

Follow [Documentation rule (mandatory)](#documentation-rule-mandatory). Update the matching `docs/` file, nested `AGENTS.md`, and human README whenever the code they describe changes.
