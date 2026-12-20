# Features

This inventory is based on the current source. Public pages can read admin-managed Mongo data. Admin writes go through Route Handlers or habit Server Actions.

## Public site

| Feature | Route | Data | Key files |
| --- | --- | --- | --- |
| Home | `/` | `src/data`, writing entries, coding activity API | `src/app/(main)/page.tsx`, `src/components/sections/` |
| About | `/about` | `src/data/about.tsx` | `src/app/(main)/about/page.tsx` |
| Experience | `/about/experience`, `/about/experience/[slug]` | `src/data/experience.ts` + Mongo galleries | `src/lib/experience-utils.ts`, `src/app/api/experience/gallery` |
| Journey / BTech | `/about/journey`, `/about/journey/btech` | `src/data/btech-courses.ts` | journey pages |
| Writing | `/about/writing`, `/about/writing/[slug]` | MDX in `src/content/writing` | `src/lib/writing.ts`, `src/lib/writing-cover.ts`, `src/components/features/writing/mdx-components.tsx` |
| Writing Markdown | `/about/writing/[slug].md`, `/llms.txt`, `/llms-full.txt` | Same MDX, rewritten | `next.config.mjs`, `src/app/llms*` |
| Projects | `/projects`, `/projects/[slug]` | `src/data/projects.ts` | `src/lib/project-utils.ts` |
| Stack | `/stack`, `/stack/[slug]` | `src/data/stack.tsx`, `stack-meta.ts` | `src/lib/stack-utils.ts` |
| Videos | `/videos`, `/videos/[slug]` | `src/data/youtube.ts` | `src/lib/video-utils.ts` |
| Gallery | `/gallery` | Mongo `GalleryImage` | `src/app/api/gallery`, `src/components/features/gallery` |
| Places | `/places` | Mongo `Place` + MapTiler | `src/components/features/place/places-map.tsx` |
| Gym | `/about/gym` | `/api/gym/summary`, `/api/gym/photos` | `src/components/features/gym` |
| Watch | `/about/watch` | Mongo `WatchItem` | `src/app/api/watch`, `src/components/features/watch` |
| Timeline | `/timeline` | projects, experience, writing, videos, changelog | `src/lib/timeline-utils.ts` |
| Links | `/links` | `src/data/links.ts` + gallery | `src/components/features/links` |
| Changelog | `/changelog`, `/changelog/[month]` | `src/data/changelog.ts` | `src/app/changelog` |
| Colophon | `/colophon` | `src/data/site.tsx` | `src/app/(main)/colophon` |
| Sitemap | `/sitemap`, `/sitemap.xml` | `src/lib/sitemap-entries.ts` | `src/app/sitemap.ts` |
| Diagrams | `/diagrams/[slug]` | Mongo `Diagram` by slug | `src/app/diagrams/[slug]/page.tsx`. Not listed in `sitemap-entries.ts`. |
| Gists | `/gists/[slug]` | Mongo `Gist` by slug | `src/app/gists/[slug]/page.tsx`. Not listed in `sitemap-entries.ts`. |
| Shared files | `/s/[id]` | Mongo `SharedFile` | `src/app/(main)/s/[id]/page.tsx`. Unlisted capability URL. |
| Résumé | `/resume` | `NEXT_PUBLIC_RESUME_URL` | `src/app/resume` |
| Theme | all pages | `localStorage` key `portfolio-theme` | `src/lib/color-scheme.ts`, `src/components/layout/theme-lamp.tsx` |
| Visitors | footer/home widgets | Mongo `Visitor` | `src/app/api/visitors` |
| Spotify | contact widgets | Spotify API | `src/app/api/spotify/now-playing` |
| Coding activity | home and `/links` | GitHub proxy + LeetCode | `src/app/api/coding-activity` |

Short redirects in `next.config.mjs`: `/github`, `/linkedin`, `/twitter`, `/x`, `/instagram`, `/youtube`, `/discord`, `/cal`, `/support`.

More public-site detail: [PUBLIC_SITE.md](PUBLIC_SITE.md).

## Admin features

Both clients unless noted. Mapping and parity: [ADMIN_PLATFORM.md](ADMIN_PLATFORM.md).

### Auth

- Web: `/admin` login form, cookie session, expired-session return path via `isSafeAdminReturnPath`.
- iOS: `LoginView`, Keychain token, Face ID / passcode lock.
- Shared endpoints: `POST /api/auth/login`, `GET /api/auth/session`, `POST /api/auth/logout`.

### Habits

Routes: `/admin/habits`, `/admin/habits/list`, `/admin/habits/analysis`. iOS: Habits tab with Track / List / Analysis.

Rules in `src/lib/habits.ts`, `src/lib/habit-mutations.ts`, `src/lib/habit-data.ts`:

- Days are `YYYY-MM-DD` in `Asia/Kolkata`.
- A habit is active when `startedOn <= day` and (`endedOn` is null or `endedOn >= day`). `endedOn` is inclusive. Legacy `archivedOn` is treated as exclusive and converted by subtracting one day.
- Checks are allowed only for **today**.
- The Gym habit (`source: "gym"`) is created automatically, starts `2026-07-01`, cannot be deleted, and cannot be ticked by hand. A day counts when a workout exists and is either a rest day or has muscle groups.
- Analysis window is 30 days (`HABIT_ANALYSIS_DAYS`).
- Tracker history loads habits with `startedOn <= today`. Future-start habits appear on the list page. The web tracker refreshes on window focus, and every 30 seconds when the IST day has rolled.
- `streakFrom` in `src/lib/habit-analysis.ts` ignores a trailing unfinished today, so yesterday’s streak can still count.

Web mutations use `changeHabit`, which revalidates the three habit admin paths. iOS uses `/api/habits`, `/api/habits/[id]`, `/api/habits/[id]/check`. Both call `applyHabitChange`. Habit Route Handlers do not call `revalidatePath`. Nothing public caches habits.

### Gym

Web: `/admin/gym`, `/admin/gym/photos`, `/admin/gym/exercises`, `/admin/gym/wallpaper`. iOS: Gym tab with Log / Photos / Exercises. Wallpaper setup is web-only.

Rules:

- One workout document per calendar day (`Workout.date` unique, stored as UTC midnight of the `YYYY-MM-DD` day).
- New workouts can be created only for today (`todayGymDate()`). Existing past days can be edited.
- Rest days keep the streak, clear groups/exercises, and set duration to 0.
- Training days need duration ≥ 1 and at least one muscle group. The create schema still allows an empty `exercises` array; web and iOS UIs require at least one exercise.
- Max 4 expanded sets per exercise (`MAX_SETS_PER_EXERCISE`).
- Muscle groups: chest, back, shoulders, biceps, triceps, legs, core, cardio.
- Exercise catalog is admin-managed Mongo, unique on `{ group, name }`.
- Public page and wallpaper read aggregated summary, not the raw admin list.
- Weekly public goals are 6 sessions and 450 minutes (`WEEKLY_SESSION_GOAL`, `WEEKLY_DURATION_GOAL`). Cardio adds no volume. Rest days are logged days and are not counted as sessions.
- Admin workout list is the last 120 sessions. Exercise history looks back 90 sessions.
- Workout and photo mutations call `revalidateGymCache()`. Exercise catalog edits do not.

### Gallery

Web `/admin/gallery`, iOS Library → Gallery. Fields: title, location, date, aspect ratio (`square` \| `portrait` \| `landscape` \| `big-square`), featured flag, Cloudinary URL and public id. Updates use `PUT /api/gallery/[id]`.

### Experience galleries

Web `/admin/experience`, iOS Library → Experience. Experience **entries** are static in `src/data/experience.ts`. Web admin reads that file directly. iOS loads the catalog from `GET /api/experience`. Admin only manages highlight images. Gallery slug resolution lives in `src/lib/experience-gallery-slug.ts`.

### Places

Web `/admin/places`, iOS Log → Places. Fields: name, location, short note, visit date, latitude, longitude. Reverse geocode: `GET /api/places/reverse-geocode`. iOS can fill coordinates from Core Location. iOS has no map; the public site renders MapLibre.

### Watch

Web `/admin/watch`, iOS Log → Watch. Admin search uses TMDB (`GET /api/watch/search`). Stored fields include `tmdbId`, `mediaType` (`movie` \| `tv`), `watchedMonth` (`YYYY-MM`), `watchedInTheatre`. Unique on `{ tmdbId, mediaType }`. Add snapshots title, year, poster, overview, and runtime from TMDB. A series runtime sums every episode; missing episode runtimes use the median of known ones. PATCH can change month and theatre only.

### Files

Web `/admin/files`, iOS Library → Files. Upload to Cloudinary, store metadata, share `/s/[id]`. Public raw proxy: `/api/files/[id]/raw/[name]`. Lookup is by `id`; `name` only affects the browser tab. Listing `/api/files` is admin-only. File mutations do not call `revalidatePath`; `/s/[id]` is `force-dynamic`.

### Diagrams and gists

Web `/admin/diagrams` and `/admin/gists` with new/edit routes. iOS Library editors. Public URLs use 48-character hex slugs from `randomBytes(24)` (`/diagrams/[slug]`, `/gists/[slug]`). List APIs require auth. iOS has no Markdown or Mermaid preview. Diagram and gist mutations do not call `revalidatePath`; the public pages are `force-dynamic`. `src/app/diagrams/loading.tsx` and `src/app/gists/loading.tsx` exist without a matching `page.tsx`.

### Wallpaper

Web `/admin/gym/wallpaper` documents an iPhone Shortcut that fetches `https://chahatkesh.me/api/wallpaper`, a PNG generated from the gym summary. There is no iOS admin screen for this.

## Cross-feature dependencies

- Gym logs drive the Gym habit and the public gym page, photos, and wallpaper.
- Gallery featured images appear on `/gallery` and `/links`.
- Experience galleries appear on experience detail pages.
- Places admin writes appear on `/places`.
- Watch admin writes appear on `/about/watch`.
- Diagram and gist admin writes create public share pages.
- File admin writes create `/s/[id]` pages.
- Coding activity empty-cell color is shared with gym heatmap styling in CSS tokens.

## Workflows

**Publish a gallery photo:** sign in → upload (web widget or iOS signed Cloudinary upload) → POST `/api/gallery` → `revalidateGalleryCache()`.

**Log today’s workout:** admin gym log → POST `/api/gym` (upserts that date) → `revalidateGymCache()` → public `/about/gym` and Gym habit analysis read the new day.

**Check a habit:** web Server Action or iOS `POST /api/habits/[id]/check` with `{ day, done }` → `applyHabitChange` rejects any day other than today and rejects the Gym habit.

**Share a file:** upload → POST `/api/files` → copy `/s/[id]`. Anyone with the id can open the public page.

## Unresolved or leftover

- `src/app/api/gallery/upload/route.ts` exists and uploads a data-URL to Cloudinary, but no current web or iOS client calls `/api/gallery/upload`.
- Empty directories `src/app/api/habits/analysis`, `src/app/api/admin/tracker`, and `src/components/features/tracker` have no implementation. Habit analysis is computed in `src/lib/habit-analysis.ts` and returned inside `GET /api/habits`.
- `src/app/robots.ts` and `src/app/llms.txt/route.ts` mention `/private/`. No matching route exists under `src/app`.
