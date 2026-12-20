# Web admin agent instructions

You are in the web admin. The iOS app in `ios/` implements the same administrative product. Root rule: update or explicitly evaluate the iOS client in the same change.

Read [docs/ADMIN_PLATFORM.md](../../../docs/ADMIN_PLATFORM.md) before adding or removing a section, field, or rule.

## Local architecture

- `layout.tsx` checks `getSession()` without refresh to decide navbar vs login shell. It is not a substitute for API auth.
- `page.tsx` is the login form and dashboard.
- Habits (`habits/`) are Server Components plus `actions.ts`.
- Other sections are client pages using `ProtectedRoute`, SWR, and `adminFetcher`.
- Shared chrome: `src/components/admin/`.
- Gym editors reuse `src/components/features/gym/`. Diagram and gist editors reuse feature components.

## Auth behavior to preserve

- Cookie name `admin_session`.
- Expired sessions return to `/admin?reason=expired&from=` using `isSafeAdminReturnPath`.
- After login, a return path is used only if it starts with `/admin/`. Wait for the navbar (`aria-label="Admin navigation"`) before navigating (`page.tsx`).
- `ProtectedRoute` shows Retry on session-check 5xx or network errors. It redirects only when the session is unauthenticated.
- Habit pages currently `notFound()` when signed out. Do not mix that with `ProtectedRoute` unless the task is to unify gating.
- Habit action expiry always uses `from=/admin/habits`.
- `error.tsx` only offers Try again. Do not rely on its dashboard copy as a navigation control.

## Habits

- Mutations go through `changeHabit` → `applyHabitChange`.
- Do not let the UI tick or delete the Gym habit.
- Checks are today-only. Today is `todayGymDate()` (IST).
- iOS uses `/api/habits*`, which call the same `applyHabitChange`. If you change habit rules, change the shared lib, then both UIs.

## Gym

- New logs only for today; existing days can be edited.
- Rest days clear training fields.
- Wallpaper page is web-only. If you change wallpaper URL or gym summary shape, check `/api/wallpaper` and the public gym page. iOS has no wallpaper screen.

## Uploads

Use `CLOUDINARY_UPLOAD_OPTIONS` and `parseCloudinaryUploadResult`. Web widgets upload with the unsigned preset. `/api/uploads/sign` is for the iOS client. After storing metadata, call the matching revalidate helper when one exists.

## When you change this directory

1. Update iOS screens/models if the feature exists there.
2. Keep API payloads compatible with `ios/Admin/Core/Models.swift`.
3. Update the mapping table in `docs/ADMIN_PLATFORM.md` if parity changed.
4. Update related Markdown: this file, [docs/FEATURES.md](../../../docs/FEATURES.md), [docs/API.md](../../../docs/API.md), and [docs/ADMIN_PLATFORM.md](../../../docs/ADMIN_PLATFORM.md).
5. Verify in the browser: login, the changed section, and session expiry redirect.
