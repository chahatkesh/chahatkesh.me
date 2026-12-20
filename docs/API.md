# API inventory

Route Handlers live under `src/app/api`. Paths below match the filesystem. Auth means `requireAuth()` unless noted.

Envelope is usually `{ success, data }` or `{ success, error }`. Exceptions: habit create/update/delete/check return `{ success: true }` with no `data`. Spotify, visitors, LeetCode stats, and coding activity return their own JSON shapes.

## Auth

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| POST | `/api/auth/login` | no | Always sets the `admin_session` cookie. Returns `token` in JSON only if `X-Admin-Client: ios`. Calls `dbConnect()` and does not check a null return. No rate limit. |
| GET | `/api/auth/session` | session | 401 if missing. Bearer clients always receive `token`; the value is reissued after one day. Cookie clients get a new cookie and no JSON token. |
| POST | `/api/auth/logout` | no | Clears the web cookie. Does not revoke outstanding Bearer JWTs. iOS logout still deletes the local Keychain token. |

## Public reads

| Method | Path | Notes |
| --- | --- | --- |
| GET | `/api/gallery` | Public list, `revalidate = 60` |
| GET | `/api/gallery/[id]` | Public item. `findById` with no ObjectId pre-check. Current clients use this path for `PUT`/`DELETE`, not `GET`. |
| GET | `/api/places` | Public list, `revalidate = 120` |
| GET | `/api/places/[id]` | Public item |
| GET | `/api/watch` | Public list, `revalidate = 120` |
| GET | `/api/gym/summary` | Public gym aggregates, `revalidate = 300`. On handler error, still returns 200 with an empty summary. |
| GET | `/api/gym/photos` | Public progress photos, `revalidate = 60`, including `imageUrl` and `publicId` |
| GET | `/api/gym/photos/[id]` | Public photo item |
| GET | `/api/experience/gallery?slug=` | Public experience images |
| GET | `/api/wallpaper` | Public PNG, `runtime = nodejs`, `maxDuration = 30`, no-store |
| GET | `/api/files/[id]/raw/[name]` | Public file proxy. Lookup is by `id`; `name` only affects the tab title. |
| GET | `/api/spotify/now-playing` | Public, no-store. Body is track fields or `{ isPlaying: false }`, not the usual envelope. |
| GET | `/api/leetcode/stats` | Public. Raw stats object, `revalidate = 3600`. Used by `/links` via `link-stats.tsx`. |
| GET | `/api/coding-activity` | Public, 1 hour revalidate. Raw activity object. |
| GET | `/api/visitors` | Public counter `{ count }`. Missing DB still returns 200 with `count: 0`. |
| POST | `/api/visitors/increment` | Public increment. Read-modify-write on `count`. |
| GET | `/api/og-image` | OG image proxy. `isPublicHttpUrl` rejects localhost and private hosts. |

Diagram and gist **pages** read Mongo directly. Their `/api/diagrams` and `/api/gists` list/detail handlers are admin-only.

## Admin content

| Method | Path | Auth | Notes |
| --- | --- | --- | --- |
| POST | `/api/gallery` | yes | Create image metadata |
| PUT | `/api/gallery/[id]` | yes | Update metadata (`title`, `location`, `date`, `aspectRatio`, `isFeatured`, `order`). Does not replace `imageUrl` / `publicId`. |
| DELETE | `/api/gallery/[id]` | yes | Delete + Cloudinary cleanup in handler |
| POST | `/api/gallery/upload` | yes | Legacy data-URL upload; no current client calls it |
| POST | `/api/uploads/sign` | yes | Signed Cloudinary upload params. iOS calls this. Web widgets upload with `uploadPreset` and do not call this route. |
| POST | `/api/places` | yes | Create pin |
| PATCH | `/api/places/[id]` | yes | Update pin |
| DELETE | `/api/places/[id]` | yes | Delete pin |
| GET | `/api/places/reverse-geocode` | yes | Nominatim lookup |
| GET | `/api/watch/search` | yes | TMDB search |
| POST | `/api/watch` | yes | Add title from TMDB id. Default `watchedMonth` is `currentWatchMonth()` (server local month). |
| PATCH | `/api/watch/[id]` | yes | Month / theatre flag |
| DELETE | `/api/watch/[id]` | yes | Remove title |
| GET | `/api/gym` | yes | Recent workouts (limit 120) |
| POST | `/api/gym` | yes | Upsert by date; new days only today |
| PATCH | `/api/gym/[id]` | yes | Update workout. Unlike POST, this handler does not re-check “today only” if `date` changes. `Workout.date` remains unique. |
| DELETE | `/api/gym/[id]` | yes | Delete workout |
| GET | `/api/gym/exercises` | yes | Catalog + usage |
| POST | `/api/gym/exercises` | yes | Create exercise |
| PATCH | `/api/gym/exercises/[id]` | yes | Update exercise. Cascades name/group onto linked workouts. Does not call `revalidateGymCache()`. |
| DELETE | `/api/gym/exercises/[id]` | yes | Delete if unused |
| GET | `/api/gym/exercise-history` | yes | Last performance by exercise |
| POST | `/api/gym/photos` | yes | Create photo metadata |
| PATCH | `/api/gym/photos/[id]` | yes | Update photo. Can replace `imageUrl` / `publicId` without destroying the previous Cloudinary asset. |
| DELETE | `/api/gym/photos/[id]` | yes | Delete photo |
| GET | `/api/habits` | yes | today, week, habits, analysis |
| POST | `/api/habits` | yes | Create habit. Success is `{ success: true }` with no `data`. |
| PATCH | `/api/habits/[id]` | yes | Update habit. Success has no `data`. Gym habit name/dates can still be updated. |
| DELETE | `/api/habits/[id]` | yes | Delete habit. Gym habit is rejected. |
| POST | `/api/habits/[id]/check` | yes | `{ day, done }`. Success has no `data`. |
| GET | `/api/experience` | yes | Static experience catalog for admin. iOS loads it. Web admin reads `src/data/experience.ts` instead. |
| POST | `/api/experience/gallery` | yes | Add highlight image. `resolveExperienceGallerySlug` maps companyId/slug; an unknown slug is stored as sent. |
| PATCH | `/api/experience/gallery/[id]` | yes | Caption / order |
| DELETE | `/api/experience/gallery/[id]` | yes | Delete highlight. Awaits Cloudinary destroy first with no inner try/catch, so a destroy failure can abort the Mongo delete. |
| GET | `/api/files` | yes | Admin file list |
| POST | `/api/files` | yes | Store uploaded file metadata |
| PATCH | `/api/files/[id]` | yes | Rename |
| DELETE | `/api/files/[id]` | yes | Delete file. Cloudinary destroy maps `resourceType === "auto"` to `"image"`. |
| GET | `/api/diagrams` | yes | List |
| POST | `/api/diagrams` | yes | Create, random slug |
| GET/PATCH/DELETE | `/api/diagrams/[id]` | yes | Admin detail by Mongo id |
| GET | `/api/gists` | yes | List |
| POST | `/api/gists` | yes | Create, random slug |
| GET/PATCH/DELETE | `/api/gists/[id]` | yes | Admin detail by Mongo id |

Web habit UI does not call the habit Route Handlers; it uses Server Actions. iOS does call the habit Route Handlers. Both must keep using `applyHabitChange`.

## Validation

Schemas: `src/lib/validations.ts`, habit schemas in `src/lib/habit-mutations.ts`. Upload widget limits: `src/constants/cloudinary.ts`.

## Compatibility

iOS request paths are listed in `ios/Admin/Features/*.swift` and `ios/Admin/Core/APIClient.swift`. Keep methods and JSON keys stable or update Swift in the same change.

## Empty route directories

These folders exist without a `route.ts` and are not live endpoints:

- `src/app/api/habits/analysis`
- `src/app/api/admin/tracker`
