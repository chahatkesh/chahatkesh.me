# Architecture

## System boundaries

This repository contains one Next.js application and one native iOS client.

```
┌─────────────────────────────────────────────────────────────┐
│ Next.js 16 App Router  (src/)                               │
│  Public UI  │  Web admin UI  │  Route Handlers (/api)       │
└───────────────┬───────────────────────┬─────────────────────┘
                │                       │
                │ cookie admin_session  │ Bearer + X-Admin-Client: ios
                ▼                       ▼
         MongoDB (Mongoose)      Cloudinary
         Spotify / TMDB / GitHub contributions / LeetCode / Nominatim / MapTiler
                ▲
                │
        iOS Admin (ios/)  ── always https://www.chahatkesh.me
```

Vercel hosts the Next.js app. The iOS app is installed from Xcode and is not part of the Vercel build.

## Next.js structure

Verified against this repo and `node_modules/next/dist/docs/01-app/01-getting-started/`.

- `src/app` is the App Router root.
- `page.tsx` exposes a route. `layout.tsx` wraps a segment. `route.ts` is a Route Handler. `loading.tsx` and `error.tsx` provide segment UI.
- `(main)` is a route group. It does not appear in the URL. It supplies the public header and footer.
- Several public routes sit outside `(main)` and bring their own chrome or none: `/places`, `/links`, `/timeline`, `/diagrams/[slug]`, `/gists/[slug]`, `/changelog`, `/resume`, `/llms.txt`.
- There is no `src/proxy.ts` and no `middleware.ts`. Next.js 16 renamed Middleware to Proxy; this project uses neither.
- `params` in pages and handlers is a Promise and is awaited.
- Cache Components are not enabled. Do not add `"use cache"` unless the project deliberately adopts that model.
- `next.config.mjs` sets security headers, image remote patterns, writing Markdown rewrites, and permanent social redirects. It also sets `experimental.agentUpgrade: "security"`.
- The only `"use server"` module is `src/app/admin/habits/actions.ts`. Other mutations go through Route Handlers.
- Path alias `~/` maps to `src/` in `tsconfig.json`.

Root layout (`src/app/layout.tsx`) loads fonts, theme bootstrap, analytics, `ThemeLamp`, and `RootProviders`.

## Rendering and data fetching

| Surface | Pattern |
| --- | --- |
| Most public pages | Server Components reading `src/data`, MDX, or Mongo |
| Interactive public widgets | Client Components + SWR or React Query |
| Habit admin pages | Server Components + `getSession()` + `src/lib/habit-data.ts` |
| Other admin pages | Client Components + `ProtectedRoute` + `adminFetcher` |
| Habit mutations on web | Server Action `changeHabit` in `src/app/admin/habits/actions.ts` |
| Other admin mutations | `fetch` to Route Handlers |
| iOS | `APIClient` JSON over HTTPS |

Public Mongo lists are often also fetched client-side from Route Handlers (`/api/gallery`, `/api/places`, `/api/watch`, `/api/gym/summary`, `/api/gym/photos`).

Client fetch split:

- Public SWR lists (`gallery-content.tsx`, `places-map.tsx`, `watch-list.tsx`) use `simpleFetcher`.
- Live widgets and the public gym dashboard use React Query plus `fetcher` (`gym-dashboard.tsx`, `gym-progress-strip.tsx`, Spotify, coding activity, visitors, link stats).
- Admin SWR lists use `adminFetcher`.

Some web files still hard-code paths instead of `API_ROUTES`, including `workout-logger.tsx` (`/api/gym`), `protected-route.tsx` (`/api/auth/session`), and admin login (`/api/auth/login`).

## Authentication

Implemented in `src/lib/auth.ts`.

- Password check: bcrypt against `Admin` documents.
- Session: JWT signed with `JWT_SECRET`, payload `{ userId }`, 30-day expiry.
- Cookie: `admin_session`, httpOnly, `sameSite: lax`, `secure` in production.
- Native detection: request header `x-admin-client` equals `ios`. Header names are case-insensitive; iOS sends `X-Admin-Client: ios`.
- `requireAuth()` accepts cookie or Bearer. Unauthenticated API calls return `401` with `{ success: false, error: "Unauthorized", code: "UNAUTHENTICATED" }`.
- Sliding refresh: after one day, cookie clients get a new cookie; Bearer clients receive a new token from session checks.
- Login returns `token` in JSON only for the native client. Web login relies on `Set-Cookie`.

UI protection is incomplete by design. APIs must still call `requireAuth()`.

## Data stores

**MongoDB** via `src/lib/mongodb.ts`. Connection is cached on `global.mongoose`. Missing `MONGODB_URI` disables database features rather than crashing the whole site.

Collections and models are listed in [DATA_FLOW.md](DATA_FLOW.md).

**Cloudinary** stores gallery images, gym photos, experience images, and shared files. iOS requests signed params from `POST /api/uploads/sign`. Web widgets upload with `uploadPreset` and do not call that route. The iOS app never holds `CLOUDINARY_API_SECRET`.

**Static files** in `src/data`, `src/content/writing`, `src/assets`, and `public/`.

## Caching and revalidation

This app uses the pre-Cache-Components model described in `node_modules/next/dist/docs/01-app/02-guides/caching-without-cache-components.md`.

- Some public GET handlers export `revalidate` (gallery 60s, places/watch 120s, gym summary 300s, coding activity 3600s).
- Public list responses send `Cache-Control: public, s-maxage=…`. If the query string contains `_admin=1`, `publicListCacheControl()` switches to `private, no-store`.
- Mutations call `revalidatePlacesCache`, `revalidateGalleryCache`, `revalidateExperienceGalleryCache`, `revalidateGymCache`, or `revalidateWatchCache`.
- Diagrams, gists, files, and habits are admin-private or `force-dynamic` public pages; they do not use those helpers.
- Admin layout sets `dynamic = "force-dynamic"`.

## External services

| Service | Used for | Config |
| --- | --- | --- |
| MongoDB | Persistent admin and public dynamic content | `MONGODB_URI` |
| Cloudinary | Media and file storage | `CLOUDINARY_*`, `NEXT_PUBLIC_CLOUDINARY_*` |
| Spotify | Now playing | `SPOTIFY_*` |
| TMDB | Admin watch search | `TMDB_API_KEY` |
| GitHub contributions proxy | Coding calendar | `EXTERNAL_APIS.GITHUB_CONTRIBUTIONS` |
| LeetCode | Coding calendar | `src/lib/leetcode.ts` |
| YouTube Data API | Build/sync of `src/data/youtube.ts` | `YOUTUBE_*` |
| MapTiler | Public places map tiles | `NEXT_PUBLIC_MAPTILER_API_KEY` |
| Nominatim | Reverse geocode for places | `src/lib/place-location.ts` |
| Vercel Analytics / Speed Insights | Traffic and performance | built-in |
| Google Analytics / Microsoft Clarity | Analytics | `NEXT_PUBLIC_GA_*`, `NEXT_PUBLIC_CLARITY_*` |

`next.config.mjs` still allows `jklrjucnntkajrda.public.blob.vercel-storage.com`. Current upload code writes to Cloudinary.

## iOS architecture

- Entry: `ios/Admin/AdminApp.swift`
- Session: `SessionStore` (`ObservableObject`), token in Keychain
- HTTP: `APIClient`
- Disk cache: `SnapshotStore` JSON snapshots
- Launch prefetch: habits and gym only (`LaunchPrefetch`)
- UI: four tabs — Habits, Gym, Log, Library
- Always dark, portrait, iPhone only
- Face ID or device passcode lock after restore

Details: [ADMIN_PLATFORM.md](ADMIN_PLATFORM.md) and [ios/AGENTS.md](../ios/AGENTS.md).

## Important decisions

1. One Next.js deploy serves public site, web admin, and API.
2. Two admin clients share Route Handlers; they do not share UI code.
3. Habits on the web use Server Components and Server Actions. iOS uses `/api/habits*`. Both call `applyHabitChange`.
4. Gym and habit “today” is India Standard Time, not the visitor’s local midnight.
5. Public gym charts read `/api/gym/summary` and `/api/gym/photos`. Raw workout CRUD (`/api/gym`) is admin-only.
6. Diagram and gist list APIs are admin-only. Public pages load a document by unguessable slug directly from Mongo.
7. Admin UI gating is not the security boundary. Route Handlers are.
8. Request validation is split: most API schemas live in `src/lib/validations.ts` and import `zod/v4`. Habit schemas, writing frontmatter, and `/api/uploads/sign` import `zod`.
9. `server-only` is currently on `writing.ts`, `site-dates.ts`, `sitemap-entries.ts`, and `tmdb.ts`. `auth.ts`, `mongodb.ts`, and `cloudinary.ts` are server-intended and are not marked.
10. Barrels are incomplete. `src/models/index.ts` exports workout and exercise only. `src/constants/index.ts` omits `wallpaper`. `src/hooks/index.ts` omits `use-color-scheme`, `use-isomorphic`, and `use-horizontal-scroll`.

## Related docs

- [DATA_FLOW.md](DATA_FLOW.md)
- [API.md](API.md)
- [ADMIN_PLATFORM.md](ADMIN_PLATFORM.md)
- [PUBLIC_SITE.md](PUBLIC_SITE.md)
