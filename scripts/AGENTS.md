# Scripts agent instructions

Maintenance scripts. Human docs: [README.md](README.md).

| Script | Effect |
| --- | --- |
| `create-admin.ts` | Creates an `Admin` user. Needs `.env.local` `MONGODB_URI`. |
| `update-project-dates.mjs` | Writes `dateStarted` / `dateModified` in `src/data/projects.ts` from GitHub. |
| `update-tech-versions.mjs` | Writes Colophon versions in `src/data/site.tsx` from `package.json`. |
| `update-youtube.mjs` | Writes `src/data/youtube.ts`. Needs `YOUTUBE_*`. |
| `postcss-theme-import.cjs` | PostCSS helper used by the CSS pipeline. |

## Rules

- These scripts can dirty tracked data files. Husky pre-commit and pre-push already run the version and YouTube syncs.
- Do not commit secrets or print `.env.local` values.
- ESLint ignores `scripts/`. Still keep scripts runnable with the repo Node version.
- Script changes do not require an iOS update unless they change admin auth data (`create-admin.ts`).
- Prefer `pnpm <script>` names from `package.json`. The project package manager is pnpm.
- If you add, rename, or change a script, update [README.md](README.md), root `AGENTS.md` commands, and [docs/DEVELOPMENT_GUIDE.md](../docs/DEVELOPMENT_GUIDE.md) in the same change.
