# Components agent instructions

## Where code belongs

- `ui/` — primitives only. No feature fetching.
- `layout/` — header, nav, footer, theme lamp.
- `shared/` — page chrome reused across routes.
- `sections/` — home/about compositions.
- `features/` — domain UI. Gym logger, diagram editor, and gist editor are also used by admin.
- `admin/` — admin-only chrome and dialogs.
- `seo/`, `analytics/` — metadata and trackers.

## UI rules

- Use tokens from `src/styles/globals.css` and `tailwind.config.ts`. See [docs/DESIGN_SYSTEM.md](../../docs/DESIGN_SYSTEM.md).
- If you change tokens, layout, or shared UI behavior, update `docs/DESIGN_SYSTEM.md` and this file in the same change.
- New first-class pages need `SkipContent` and `#main-content`. `(main)` and changelog layouts already provide them. Standalone routes currently do not.
- Prefer existing `Button`, `Input`, `Sheet`, `Skeleton`, `PageLoader`.
- Admin lists should use `AdminPageHeader`, `AdminLoadingState`, `AdminErrorState`, `AdminConfirmDialog`.
- Public SWR: `simpleFetcher`. Admin SWR: `adminFetcher` + `ADMIN_SWR_CONFIG`.
- Keep `"use client"` on interactive leaves. Do not convert a whole route to client-only without cause.

## Admin components and iOS

Changing admin copy is not enough if fields or actions change. Matching iOS screens live under `ios/Admin/Features/`. Follow [docs/ADMIN_PLATFORM.md](../../docs/ADMIN_PLATFORM.md).

## Theme

Do not switch the site to `prefers-color-scheme`. Theme is `data-theme` from `src/lib/color-scheme.ts`. The lamp is mounted in the root layout.
