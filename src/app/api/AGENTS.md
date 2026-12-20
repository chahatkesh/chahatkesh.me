# API agent instructions

Route Handlers are the backend for the public site, web admin, and iOS admin.

Inventory: [docs/API.md](../../../docs/API.md). Data flow: [docs/DATA_FLOW.md](../../../docs/DATA_FLOW.md). If you change a handler, update those docs and any nested `AGENTS.md` that describes the route.

## Handler pattern

1. Connect with `dbConnect()` when Mongo is needed.
2. For writes and private reads, call `requireAuth()` first and return `auth.response` on failure.
3. Parse JSON with the Zod schema in `src/lib/validations.ts` or habit schemas in `src/lib/habit-mutations.ts`.
4. Return `{ success: true, data }` or `{ success: false, error }` with the right status. Habit writes currently return `{ success: true }` with no `data`. Spotify, visitors, LeetCode, and coding activity use their own shapes.
5. After public-content mutations, call the helper in `src/lib/revalidate.ts` when one exists.

`params` is a Promise. Await it.

## Auth

`requireAuth()` accepts the `admin_session` cookie or `Authorization: Bearer`. Native login detection uses `X-Admin-Client: ios` and is implemented in the login handler, not in every route.

Public GET handlers that also serve admin UIs must honor `_admin=1` through `publicListCacheControl()`.

## Compatibility

A response field rename breaks `ios/Admin/Core/Models.swift`. Update Swift decoders and web types together.

Keep these access rules unless the task explicitly changes them:

- Public: gallery list, places list, watch list, gym summary, gym photos, experience gallery by slug, wallpaper, file raw proxy.
- Admin-only: habits, raw gym workouts, exercise catalog, files list, diagrams API, gists API, experience catalog, upload signing, TMDB search, reverse geocode.

## Habits

`/api/habits*` must keep calling `applyHabitChange` / `getHabitsAdminPayload`. Do not fork a second set of habit rules for iOS.

## Do not

- Trust client-side admin gating.
- Return `CLOUDINARY_API_SECRET` or `JWT_SECRET`.
- Add a handler under the empty `habits/analysis` or `admin/tracker` folders without documenting it in `docs/API.md`.
- Cache admin workout lists with public `s-maxage` headers.
