# Admin platform

The web admin and the iOS admin are corresponding clients of one backend. Read this file before changing either client or any admin API.

Mandatory rule: [AGENTS.md](../AGENTS.md#cross-platform-admin-rule-mandatory).

## Web admin architecture

- Layout: `src/app/admin/layout.tsx` — `force-dynamic`, `noindex`. Unauthenticated visitors see a full-viewport shell without the navbar.
- Dashboard: `src/app/admin/page.tsx` — login or cards. Habits is `src/app/admin/daily-card.tsx`. Other cards are gallery, places, watch, gym, files, diagrams, gists, experience, logout. Web order is Habits, Gallery, Places, Watch, Gym, Files, Diagrams, Gists, Experience, Logout. iOS groups the same sections as Habits, Gym, Log, and Library.
- Navbar: `src/components/admin/admin-navbar.tsx`.
- Most pages are client components wrapped in `ProtectedRoute`.
- Habit pages are Server Components. Signed-out requests get `notFound()`.
- Habit writes: Server Action `changeHabit`.
- Other writes: browser `fetch` to `/api/*` with the session cookie.
- Lists: SWR + `adminFetcher` (`_admin=1`, `cache: "no-store"`).
- Layout and habit pages call `getSession()` without refresh. Cookie refresh happens in Route Handlers and `changeHabit`.
- `ProtectedRoute` redirects to login when the session is missing. A 5xx or network error shows Retry and stays on the page.
- After login, a return path is used only when it starts with `/admin/`. The login page waits for `[aria-label="Admin navigation"]` before navigating.
- Habit Server Action expiry always redirects to `/admin?reason=expired&from=/admin/habits`.
- Web uploads use `CldUploadWidget` with `uploadPreset` and no `signatureEndpoint`. Web admin pages do not call `/api/uploads/sign`. Whether that Cloudinary preset is unsigned is an account setting outside this repo.
- `src/app/admin/error.tsx` copy mentions returning to the dashboard and only renders Try again.
- Wallpaper setup builds `https://${config.domainName}/api/wallpaper` (`chahatkesh.me`). The iOS app calls `https://www.chahatkesh.me`.

## iOS admin architecture

- Project: `ios/Admin.xcodeproj`, sources in `ios/Admin`.
- `SessionStore` + Keychain + Face ID or device passcode lock. If device authentication cannot be evaluated, unlock proceeds without a prompt.
- Launch restore signs out on any session-check failure, including offline.
- `APIClient` always targets `https://www.chahatkesh.me`.
- Tabs: Habits, Gym, Log (Places, Watch), Library (Gallery, Files, Experience, Gists, Diagrams, Sign out).
- Gym inner segments: Log, Photos, Exercises.
- Habits inner segments: Track, List, Analysis.
- Snapshots on disk for instant reopen; network refresh after.

## Shared APIs and models

Both clients use the Route Handlers in [API.md](API.md) and the JSON fields in `src/lib/validations.ts`, `src/lib/habit-data.ts`, and `ios/Admin/Core/Models.swift`.

Auth differences:

| | Web | iOS |
| --- | --- | --- |
| Credential | Cookie `admin_session` | Bearer token |
| Login header | none | `X-Admin-Client: ios` |
| Token in login JSON | no | yes |
| Session refresh token | cookie only | JSON `token` |
| Extra lock | none | Face ID / passcode |

## Feature mapping

| Capability | Web | iOS | Shared API | Parity |
| --- | --- | --- | --- | --- |
| Sign in / out | `/admin` | `LoginView`, Library sign out | `/api/auth/*` | Same account; different session transport |
| Session expiry | `ProtectedRoute` or habit `notFound()` | 401 / failed restore | `/api/auth/session` | Same JWT lifetime; iOS 401 handling is uneven |
| Habits track | `/admin/habits` | Habits → Track | `GET /api/habits`, check via action or `/check` | Same server rules; different mutation transport |
| Habits list | `/admin/habits/list` | Habits → List | `/api/habits`, `PATCH`/`DELETE` | Same API; web can edit the locked Gym habit, iOS cannot open that editor |
| Habits analysis | `/admin/habits/analysis` | Habits → Analysis | payload `analysis` | Same 30-day payload; different charts |
| Gym log | `/admin/gym` | Gym → Log | `/api/gym*` | Same business rules; web always `POST`s, iOS `PATCH`es an existing past day |
| Gym exercises | `/admin/gym/exercises` | Gym → Exercises | `/api/gym/exercises*` | Same catalog fields |
| Gym photos | `/admin/gym/photos` | Gym → Photos | `/api/gym/photos*` | Same metadata; upload limits differ |
| Gym wallpaper setup | `/admin/gym/wallpaper` | — | `GET /api/wallpaper` | **Web only** |
| Gallery | `/admin/gallery` | Library → Gallery | `/api/gallery*` | Same fields; default dates and upload limits differ |
| Experience images | `/admin/experience` | Library → Experience | `/api/experience*` | Entries are static data; iOS merges a wider slug union |
| Places | `/admin/places` | Log → Places | `/api/places*` | Same stored fields; web requires reverse-geocode, iOS has GPS and no map |
| Watch | `/admin/watch` | Log → Watch | `/api/watch*` | Same stored fields; default month clocks differ |
| Files | `/admin/files` | Library → Files | `/api/files*` | Same share URLs; web widget type/size lists are web-only |
| Diagrams | `/admin/diagrams*` | Library → Diagrams | `/api/diagrams*` | CRUD parity; iOS has no Mermaid preview |
| Gists | `/admin/gists*` | Library → Gists | `/api/gists*` | CRUD parity; iOS has no Markdown preview |

## Platform-specific features

**Web only**

- Wallpaper Shortcut setup UI
- Public-site preview of diagrams/gists inside the browser while editing (web editors)
- Cloudinary upload widget and its 10 MB / 20 MB client limits
- Cookie session and expired-session return path
- Sticky admin navbar and breadcrumbs
- Company logos on `/admin/experience`, read from `src/data/experience.ts`
- Gym logger keyboard shortcuts: number keys toggle muscle groups, Cmd/Ctrl+Enter saves
- Places coordinate paste (`lat, lng`)
- Habit tracker refresh when the IST day rolls

**iOS only**

- Face ID / passcode lock
- Keychain token storage
- Core Location for place pins
- Camera / photo library permissions
- On-device JPEG compression
- Snapshot cache and launch prefetch
- Hard-coded production API host
- Haptics (`AdminHaptics`)

**Public site only**

- Places map, gym charts, wallpaper PNG consumers, public galleries

## Implementation correspondence

| Concern | Web | iOS |
| --- | --- | --- |
| Dates | `todayGymDate`, `src/lib/date-utils.ts` | `AdminDates` |
| Habit rules | `src/lib/habits.ts`, `habit-mutations.ts` | UI mirrors rules; server still enforces |
| Gym constants | `src/constants/gym.ts` | `gymMaxSets`, muscle groups in `GymViews.swift` / `Models.swift` |
| Uploads | `CLOUDINARY_UPLOAD_OPTIONS` | `signUpload` + `uploadToCloudinary` |
| API paths | `src/constants/api.ts` | string paths in feature views |

When a rule lives on the server, both clients inherit it. When a rule lives only in web UI (for example upload widget limits or wallpaper copy), iOS will not pick it up automatically.

## What to update when a feature changes

1. Server validation and model, if the contract changes.
2. Web admin page and components.
3. iOS models, API calls, and screens.
4. Public pages if the data is shown publicly.
5. `src/constants/api.ts` if a web path changes.
6. This mapping table and [API.md](API.md) / [FEATURES.md](FEATURES.md).
7. Revalidation helpers if public caches are involved.
8. Related Markdown files, including nested `AGENTS.md` files, in the same change.

Do not change a response field used by `Models.swift` without updating the Swift decoder.

## Parity checklist

After an admin change, verify:

- [ ] Same fields can be created and edited on web and iOS, unless the feature is listed as platform-specific.
- [ ] Same validation errors for the same invalid input (server messages).
- [ ] Same date rules: IST today, habit check only today, new gym logs only today, inclusive habit end dates.
- [ ] Gym habit still cannot be ticked or deleted on either client.
- [ ] Rest day still clears exercises and counts for the Gym habit.
- [ ] Upload contexts still match (`gallery`, `gym`, `files`, `experience`).
- [ ] Auth still works: web cookie, iOS Bearer + `X-Admin-Client: ios`.
- [ ] Public pages still update after the mutation (revalidation).
- [ ] No secret was added to the iOS target.
- [ ] Docs and nested `AGENTS.md` files still match the code.
- [ ] At 00:30 IST, habit today, gym today, a new gallery date, a new place date, and a new watch month still match the intended clocks.
- [ ] iOS list screens still show a save without waiting on a public CDN cache.

## Known consistency gaps

These are current implementation facts, not a request to “fix” them unless asked:

- Wallpaper setup exists only on the web.
- iOS places UI has no map.
- iOS gist/diagram editors have no live preview.
- iOS does not implement the web upload widget size/type lists; it compresses images and otherwise relies on Cloudinary and the API.
- Habit “today” is IST on the server (`todayGymDate`) and on iOS (`AdminDates`). Web gym log and gym photos default with `formatGymDate(new Date())` (browser local). Gallery and places default with `new Date().toISOString().split("T")[0]` (UTC). Watch month defaults with `currentWatchMonth()`, which uses the browser’s local month. iOS formats those fields through `AdminDates`.
- Public gym summary streak and week math use `formatGymDate(new Date())` (server local). Wallpaper “today” uses IST. Those clocks can diverge if the server timezone is not IST.
- Create-workout Zod allows an empty `exercises` array on a training day. Web and iOS UIs require at least one exercise.
- `DELETE /api/experience/gallery/[id]` awaits Cloudinary destroy with no inner try/catch. A destroy failure can abort the Mongo delete. Gallery, files, and gym-photo deletes continue after a Cloudinary error.
- Web experience admin reads companies from `src/data/experience.ts`. iOS loads the same catalog from `GET /api/experience`.
- Open client admin pages generally treat in-page 401s as load/save errors. `ProtectedRoute` redirects on the next session check.
- iOS `DatePicker` uses the device calendar. Saved days are then formatted with `AdminDates.isoDay` in IST, so a non-IST phone can shift the stored day.
- Web habit list sorts Active, Upcoming, then Ended, and still opens the editor for the locked Gym habit. The update API accepts name and date changes for that habit. iOS refuses to open the editor when `locked` is true. Both clients hide delete for the Gym habit. The server still blocks Gym check-ins and deletes.
- Web gym logger always `POST`s `/api/gym`, which upserts by date. iOS `POST`s for today and `PATCH`es `/api/gym/[id]` when editing an existing past day.
- `PATCH /api/gym/[id]` can change a workout `date` without the POST “new logs only today” check.
- Web places require a reverse-geocoded location name before save. iOS lets the location stay typed, and a non-numeric coordinate becomes `0`.
- Web experience admin loads one `gallerySlug` per company (`companyId` or slug). iOS fetches `lookupSlugs` (company id, gallery slug, employer-derived slug, and each position slug) and merges images by id. `GET /api/experience/gallery` expands a requested slug to at most the resolved company slug plus the requested slug.
- iOS list fetches do not append `_admin=1`. Public CDN caches for gallery, places, watch, gym photos, and experience galleries can lag 60–120 seconds after an iOS save. `reloadIgnoringLocalCacheData` only skips the phone cache.
- Web gist and diagram editors enforce title `maxLength` (180 / 160). iOS relies on the server Zod limits.
- `handleUnauthorized()` runs on 401 in Habits, Gym log, Gallery, Places, Watch, and Files. Gym photos, exercises, experience, gists, and diagrams show the error and stay signed in.
- Web habit pages return 404 when signed out; other admin pages redirect to login.
- `/api/gallery/upload` is unused by both current clients.
- Logout clears the web cookie and the iOS Keychain token. Outstanding JWTs stay valid until they expire.
- Login always sets the web cookie, including for iOS. iOS ignores that cookie and stores the JSON `token`.
- POST `/api/watch` defaults `watchedMonth` with `currentWatchMonth()` on the server’s local clock.
- iOS restore signs out on any `/api/auth/session` error, including a failed network request. Logout clears snapshot JSON and leaves the thumbnail cache on disk. Restore signs out with no “session expired” message.
- Both gym loggers use duration presets `[30, 45, 60, 75, 90]`. Web rest-day delete copy says the streak may change. iOS delete copy only names the date.
- iOS habit list keeps `GET /api/habits` order (`startedOn` descending). Web habit labels format in UTC. iOS formats them in `Asia/Kolkata`. For a `YYYY-MM-DD` string the visible day matches.
- Web habit editor sets `min={startedOn}` on the end date and rejects an earlier end. iOS `HabitEditor` waits for the server error.
- iOS habit tracker refreshes on pull, not at midnight. Web tracker refreshes on focus and when the IST day rolls.
- Web habit analysis is a 30-day chart and per-day heatmap. iOS analysis shows rate, streak, best, perfect days, and a bar per habit from the same payload.
- Neither gym admin screen loads `GET /api/gym/summary`. Public streak and heatmap live on `/about/gym`.
- Watch search, theatre filter, and the eight-item recent list match on both clients (`MAX_RECENT_WATCH_TITLES` / iOS `recentLimit`).
- Gym recent sessions also show eight items first (`MAX_RECENT_GYM_SESSIONS` / iOS `gymRecentSessionLimit`).
- Web new-gist starter markdown includes an “Example checklist” section. iOS `DocumentEditor.defaultMarkdown` omits that section.
- Web experience uploads allow 20 images. iOS gallery, gym photos, and experience highlights pick one `PhotosPicker` item at a time.
- Signed iOS uploads do not set the web widget’s byte or type caps.

## Related files

- Web: [src/app/admin/AGENTS.md](../src/app/admin/AGENTS.md)
- API: [src/app/api/AGENTS.md](../src/app/api/AGENTS.md)
- iOS: [ios/AGENTS.md](../ios/AGENTS.md)
