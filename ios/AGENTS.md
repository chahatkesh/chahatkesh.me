# iOS admin agent instructions

Native SwiftUI client for the portfolio admin. Separate from the Next.js build.

Install and signing: [README.md](README.md). Feature mapping: [docs/ADMIN_PLATFORM.md](../docs/ADMIN_PLATFORM.md).

## Mandatory sync

If you change this app’s features, fields, validation, dates, uploads, or API usage, evaluate and update the web admin in `src/app/admin` in the same change. The reverse is also required. Update [docs/ADMIN_PLATFORM.md](../docs/ADMIN_PLATFORM.md), this file, and [README.md](README.md) when the native behavior they describe changes.

## Architecture

- `Admin/AdminApp.swift` — entry, dark color scheme, session restore. Replaces `URLCache.shared` with 4 MB memory / 8 MB disk.
- `Admin/Core/` — API, keychain, dates, theme, snapshots, images, location
- `Admin/Features/` — screens
- State: `ObservableObject` / `@EnvironmentObject`, not the Observation `@Observable` macro
- No third-party packages

## Hard constraints

- API host is `https://www.chahatkesh.me` in `SessionStore.apiBaseURL`. Do not point the shipping app at localhost unless the task explicitly asks for a debug host.
- Send `X-Admin-Client: ios` on API calls (`APIClient`).
- Store only the session token in the Keychain (`me.chahatkesh.admin` / `session-token`, `WhenUnlockedThisDeviceOnly`). Never embed `JWT_SECRET` or `CLOUDINARY_API_SECRET`.
- `SessionStore.restore()` signs out locally on any `/api/auth/session` failure, including network errors. Logout and `handleUnauthorized()` delete the token and `SnapshotStore` JSON. Thumbnail files under Caches/`AdminThumbnails` stay on disk.
- Dates for habits, gym, gallery, photos, and watch months go through `AdminDates` (`Asia/Kolkata`).
- Image uploads: `PhotosPicker` (photo library), compress with `ImageProcessing`, sign with `/api/uploads/sign`, upload to Cloudinary, then POST metadata to the same APIs the web uses. `Info.plist` also declares camera usage; current screens pick from the library.
- iPhone only, portrait, iOS 17+. There is no `.entitlements` file. iOS 26 APIs stay behind `#available`.
- `ExperienceRolesDisplay.monthIndex` uses a Gregorian calendar without `Asia/Kolkata`. Habit/gym/gallery/place/watch dates still go through `AdminDates`.
- `gymRestDayColor` in `GymViews.swift` and `AsyncStateView` in `DashboardView.swift` are currently unused.

## Screen map

- Habits tab: Track / List / Analysis → `/api/habits*`
- Gym tab: Log / Photos / Exercises → `/api/gym*`. `GymHomeView` mounts only after the Gym tab is first selected. Recent gym sessions show the first 8 (`gymRecentSessionLimit`).
- Log tab: Places, Watch. Watch search waits 350 ms before `GET /api/watch/search`.
- Library tab: Gallery, Files, Experience galleries, Gists, Diagrams. Files use `fileImporter` with `UTType.item`. Experience writes try `preferredWriteSlug`, then `lookupSlugs`.
- `LaunchPrefetch` loads habits and gym only. Other lists hydrate from `SnapshotStore` when their screen appears.

Wallpaper setup is web-only. Places have no in-app map. Gist and diagram editors have no preview renderer. Do not add those unless the task asks.

## API decoding

`APIClient.get` expects `{ success, data }`. Login/session are special cases. If a handler changes its JSON shape, update `Models.swift`.

Gallery updates are `PUT`. Habit checks are `POST /api/habits/{id}/check`.

## Build

Open `Admin.xcodeproj`. Shared scheme `Admin` runs Release. `pnpm build` does not compile this target. After Swift changes, build with Xcode or `xcodebuild`.

Do not commit `DerivedData/` or `xcuserdata/`.
