# Data flow

## Lifecycle overview

```
Admin write (web or iOS)
  → auth (cookie or Bearer)
  → Zod validation
  → Mongo and/or Cloudinary
  → revalidatePath for public caches when a helper exists
  → public page or public GET sees fresh data

Public read
  → Server Component Mongo/MDX/static data
    or client fetch of a public GET handler
```

## Auth data flow

**Web**

1. `POST /api/auth/login` with username and password.
2. Server sets `admin_session`.
3. Client pages call `GET /api/auth/session`.
4. `ProtectedRoute` redirects to `/admin?reason=expired&from=…` when the session is missing. A 5xx or network error shows Retry and stays on the page.
5. Habit Server Components call `getSession()` and `notFound()` if signed out.
6. `POST /api/auth/logout` clears the cookie.

**iOS**

1. `POST /api/auth/login` with `X-Admin-Client: ios`.
2. JSON `token` is stored in the Keychain (`me.chahatkesh.admin` / `session-token`).
3. Later requests send `Authorization: Bearer …` and `X-Admin-Client: ios`.
4. Launch calls `GET /api/auth/session` and may replace the token. Any restore failure, including a network error, signs the app out locally.
5. HTTP 401 becomes `APIError.unauthorized`. Some screens call `handleUnauthorized()`; others only show the error string.
6. Logout posts `/api/auth/logout`, deletes the token, and clears `SnapshotStore` JSON. Cached thumbnails in Caches/`AdminThumbnails` are left in place.

## API envelope

Most handlers return:

```json
{ "success": true, "data": {} }
```

or

```json
{ "success": false, "error": "…" }
```

iOS `APIClient.get` unwraps `data`. Habit writes return `{ success: true }` with no `data`; iOS uses `sendAction` for those. Login and session use dedicated shapes (`token`, `authenticated`). Spotify, visitors, LeetCode, and coding activity skip the envelope.

Full route list: [API.md](API.md).

## Models

| Model file | Collection role | Notable fields |
| --- | --- | --- |
| `src/models/admin.ts` | Admin users | `username`, bcrypt `password` |
| `src/models/gallery.ts` | Public photos | `title`, `location`, `date`, `aspectRatio`, `imageUrl`, `publicId`, `isFeatured`, `order` |
| `src/models/experience-gallery.ts` | Per-role images | `experienceSlug`, `imageUrl`, `publicId`, `caption`, `order` |
| `src/models/place.ts` | Map pins | `name`, `location`, `shortNote`, `visitedAt`, `latitude`, `longitude` |
| `src/models/watch-item.ts` | Watch list | `tmdbId`, `mediaType`, `watchedMonth`, `watchedInTheatre` |
| `src/models/workout.ts` | One gym day | `date` unique, `groups`, `durationMin`, `exercises`, `isRestDay` |
| `src/models/exercise.ts` | Exercise catalog | `name`, `group`, `sortOrder` |
| `src/models/gym-progress-photo.ts` | Gym photos | `date` `YYYY-MM-DD`, `imageUrl`, `publicId` |
| `src/models/habit.ts` | Habits | `owner`, `name`, `startedOn`, `endedOn`, `archivedOn`, `completedDays`, `source` |
| `src/models/diagram.ts` | Mermaid pages | `title`, `slug`, `mermaidCode` |
| `src/models/gist.ts` | Markdown pages | `title`, `slug`, `markdownContent` |
| `src/models/shared-file.ts` | Shared files | `fileName`, `fileUrl`, `publicId`, `format`, `bytes`, `resourceType` |
| `src/models/visitor.ts` | Counter | `count`, `lastUpdated` |

Habit `owner` is the admin user id. Other collections are global to this single-owner site.

Some models delete and recreate themselves on import so Next.js HMR picks up schema changes (`Habit`, `WatchItem`, `Workout`, `Exercise`).

## Upload flow

**Web:** `CldUploadWidget` with presets in `src/constants/cloudinary.ts`, then a JSON POST that stores `imageUrl` / `publicId`. Limits: images 10 MB, shared files 20 MB.

**iOS:** compress images to max 1600 px JPEG at quality 0.78 (`ImageProcessing`), `POST /api/uploads/sign` with `context` (`gallery` \| `files` \| `gym` \| `experience`), multipart upload to Cloudinary, then the same JSON POST the web uses. The iOS client does not enforce the web widget’s 10/20 MB caps in code.

Sign response: `cloudName`, `apiKey`, `timestamp`, `signature`, `folder`. Folders: `portfolio/gallery`, `portfolio/files`, `portfolio/gym`, `portfolio/experience/[slug]`.

## State management

**Web public:** React Server Components for first paint; SWR (`simpleFetcher`) for gallery, places, and watch lists; TanStack Query (`src/providers/react-query.tsx`) plus `fetcher` for live widgets and the public gym dashboard/photos. Theme state is `document.documentElement.dataset.theme` plus `localStorage`. `src/providers/react-query.tsx` has no `"use client"` directive; it is imported from `src/providers/index.tsx`, which is a Client Component.

**Web admin:** SWR with `adminFetcher` except habits, which load on the server and mutate through `changeHabit` + `revalidatePath` of the three habit routes. Habit Route Handlers used by iOS do not call `revalidatePath`. Diagram, gist, and file mutations also skip `revalidatePath`; those public pages are `force-dynamic`.

**iOS:** view `@State` for lists and drafts; `SessionStore` for auth; `SnapshotStore` for last successful payloads; `LaunchPrefetch` for habits and gym.

## Cache communication

Admin web fetches append `_admin=1`. Public SWR lists must keep using `simpleFetcher` so CDN caching remains intact. Public gym summary and photos currently use React Query `fetcher`, which adds a timeout and throws on non-OK responses.

Gym mutations revalidate `/api/gym/summary`, `/api/gym/photos`, `/api/wallpaper`, and `/about/gym`. They do not revalidate `/api/gym`, which is an uncached admin list.

## Client compatibility

Web and iOS must keep sending the field names in `src/lib/validations.ts` and `src/lib/habit-mutations.ts`. iOS models in `ios/Admin/Core/Models.swift` decode those payloads. A renamed JSON field is a breaking change for the native app.

Gallery updates are `PUT`. Most other updates are `PATCH`. Habit checks are `POST …/check`.

## Date handling

- Gym/habit today on the server: `todayGymDate()` using `WALLPAPER_TIMEZONE` (`Asia/Kolkata`).
- Workout `date` stored as UTC midnight of that calendar day (`toUtcDayStart`).
- iOS formats days with `AdminDates` in `Asia/Kolkata`.
- Some web admin forms default dates with browser-local `formatGymDate` (gym log, gym photos) or UTC `toISOString().split("T")[0]` (gallery, places). Watch month uses `currentWatchMonth()`, the browser’s local month. Those defaults match IST only when the browser clock is in that zone or the UTC date has not rolled. See [ADMIN_PLATFORM.md](ADMIN_PLATFORM.md).
- iOS list requests do not append `_admin=1`, so they can receive the public CDN-cached payload.
- Watch months are `YYYY-MM`. If POST `/api/watch` omits `watchedMonth`, the server fills `currentWatchMonth()` from the server’s local clock.
- Place `visitedAt` is a Date.

## Secrets

Never send to the browser or iOS app: `JWT_SECRET`, `CLOUDINARY_API_SECRET`, `MONGODB_URI`, `SPOTIFY_CLIENT_SECRET`, `SPOTIFY_REFRESH_TOKEN`, `TMDB_API_KEY`, `YOUTUBE_API_KEY`.

The signed-upload response includes Cloudinary `apiKey`. That key is not the API secret. The secret stays on the server.
