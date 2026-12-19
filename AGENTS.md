<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Admin clients

This repo has two admin clients that share one backend:

- Web admin: `src/app/admin`, `src/components/admin`, and the related API routes
- iOS admin: `ios/` (separate Xcode build; not compiled by `pnpm build` or Vercel)

If anything in the web admin portal is updated, the iOS app must be updated in the same change so both clients stay in sync.

That includes new or removed admin sections, fields, validation, date rules, API request/response shapes, auth behavior, upload limits, and habit/gym business rules.

Public portfolio-only changes do not require an iOS update.

Backend API changes used by admin must remain compatible with both clients, or both clients must be updated together.

Do not put `JWT_SECRET` or `CLOUDINARY_API_SECRET` in the iOS app. Native clients authenticate with a Bearer token from `/api/auth/login` using the `X-Admin-Client: ios` header.
