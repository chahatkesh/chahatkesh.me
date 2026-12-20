# Development guide

## Requirements

- Node.js 22 or newer (`package.json` `engines`)
- pnpm 10 (`packageManager` field)
- MongoDB URI for database features
- Xcode for the iOS app (macOS)

## First-time web setup

```bash
pnpm install
cp .env.example .env.local
```

Fill `.env.local`. Required for admin and most dynamic features:

- `MONGODB_URI`
- `JWT_SECRET`

Optional integrations are listed in `.env.example`: Spotify, Cloudinary, MapTiler, analytics, TMDB, YouTube, résumé URL.

```bash
pnpm create-admin
pnpm dev
```

Sign in at [http://localhost:3000/admin](http://localhost:3000/admin).

The iOS app does **not** talk to localhost. It always uses `https://www.chahatkesh.me`.

## Commands

| Command | What it does |
| --- | --- |
| `pnpm dev` | Next.js dev server |
| `pnpm build` | Production build |
| `pnpm start` | Serve the production build |
| `pnpm lint` | ESLint on `src` |
| `pnpm type-check` | `tsc --noEmit` |
| `pnpm format` | Prettier write |
| `pnpm format:check` | Prettier check |
| `pnpm validate` | lint + type-check + format check |
| `pnpm create-admin` | Create an admin user |
| `pnpm update-project-dates` | Sync project dates from GitHub |
| `pnpm update-tech-versions` | Sync Colophon versions from `package.json` |
| `pnpm update-youtube` | Refresh `src/data/youtube.ts` |
| `pnpm update-all` | Tech versions, then YouTube |

Repo formatting is Prettier plus ESLint. `.vscode/settings.json` currently names Biome as the editor formatter, and this repo has no Biome config. Use `pnpm format` / `pnpm lint` as the source of truth.

There is no `pnpm test` script. `tests/` is empty. CI does not run unit tests.

## iOS

1. Open `ios/Admin.xcodeproj`.
2. Select the Admin target and a signing team.
3. Run. The shared scheme uses the Release configuration.

Install notes, free-account limits, and Face ID behavior: [ios/README.md](../ios/README.md).

Bundle id: `me.chahatkesh.admin`. Deployment target: iOS 17.0. Device family: iPhone.

## Validation before finishing a change

Update the related Markdown files in the same change. Root rule: [AGENTS.md](../AGENTS.md#documentation-rule-mandatory).

Web / API:

```bash
pnpm lint
pnpm type-check
pnpm format:check
```

If the change affects rendering or data loading, also run `pnpm build` when practical.

Admin:

- Exercise the web flow in the browser.
- Confirm the matching iOS screen still matches fields, validation, and API payloads.
- Use the checklist in [ADMIN_PLATFORM.md](ADMIN_PLATFORM.md).

iOS-only compile check (from repo root, requires Xcode):

```bash
xcodebuild -project ios/Admin.xcodeproj -scheme Admin -destination 'generic/platform=iOS Simulator' -configuration Release build
```

## Git hooks

- Pre-commit: lint-staged, `update-tech-versions`, Prettier on `src/data/site.tsx`, then `git add src/data/site.tsx`. Type-check runs when TypeScript is staged.
- Pre-push: version sync, YouTube sync, type-check, lint, format check. Dirty generated `site.tsx` or `youtube.ts` fails the push.
- Commit messages: conventional commits.

## Deployment

GitHub Actions workflow `.github/workflows/ci.yml`:

- Push/PR to `develop` or `main`: quality gate (`pnpm lint`, `type-check`, `format:check`, `build`).
- On `main`, `pnpm audit --prod --audit-level=high` runs with `continue-on-error: true`.
- `main`: deploy job builds with Vercel CLI and deploys production.

The iOS app is not deployed by this workflow.

## Environment notes

- `NEXT_PUBLIC_*` values are exposed to the browser.
- Web upload widgets use `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET` and do not call `/api/uploads/sign`. Signed uploads for iOS use server-side `CLOUDINARY_API_SECRET`.
- CI build sets a dummy `MONGODB_URI`. Local `pnpm build` still needs whatever env the pages require at build time.

## Content updates

See README “Content Management” and [PUBLIC_SITE.md](PUBLIC_SITE.md). Essay voice and covers: [writing-tone.md](writing-tone.md), [writing-covers.md](writing-covers.md).
