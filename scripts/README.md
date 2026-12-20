# Scripts

Utility scripts for creating the admin user, managing project dates, Colophon versions, and YouTube videos. Agent notes: [AGENTS.md](AGENTS.md).

## create-admin.ts

Creates an `Admin` user in MongoDB with a bcrypt-hashed password. Needs `.env.local` with `MONGODB_URI`.

```bash
pnpm create-admin
```

The script prompts for username and password.

---

## update-project-dates.mjs

Automatically fetches Git commit dates from GitHub repositories and updates the `dateStarted` and `dateModified` fields in `src/data/projects.ts`.

### Usage

```bash
pnpm update-project-dates
```

or

```bash
node scripts/update-project-dates.mjs
```

### What it does

For each project with a GitHub repository:

- **dateStarted**: Set to the date of the first commit in the repository
- **dateModified**: Set to the date of the most recent commit

### GitHub API Rate Limits

The script uses the unauthenticated GitHub API, which has a rate limit of 60 requests per hour.

### Notes

- The script adds a 1-second delay between API calls to avoid rate limiting
- Dates are formatted as YYYY-MM-DD
- The script preserves the `datePublished` field and only updates `dateStarted` and `dateModified`
- If a repository has few commits, the first commit date is used directly
- For repositories with many commits, pagination is used to find the actual first commit

---

## update-tech-versions.mjs

Automatically syncs tech stack versions in `src/data/site.tsx` with the versions from `package.json`.

### Usage

```bash
pnpm update-tech-versions
```

or

```bash
node scripts/update-tech-versions.mjs
```

### What it does

Reads `package.json` and updates version numbers for:

- **Next.js** - Shows major.minor (e.g., "16.1")
- **React** - Shows major version only (e.g., "19")
- **TypeScript** - Shows major.minor (e.g., "5.9")

### When to run

- After running `pnpm install`
- After updating Next.js, React, or TypeScript
- Before deploying to ensure displayed versions match actual package versions
- When preparing documentation or release notes

### Update versions and videos together

To sync the Colophon and refresh the video catalog:

```bash
pnpm update-all
```

This runs `update-tech-versions` followed by `update-youtube`.

### Notes

- Version numbers are cleaned (removes `^`, `~`, `>=` prefixes)
- Display format is optimized for readability (e.g., shows "19" instead of "19.2.4" for React)
- If a package is not found in `package.json`, a warning is displayed but the script continues
- Updates are made directly to the `techStack` array in `src/data/site.tsx`

---

## update-youtube.mjs

Fetches the channel catalog from the YouTube Data API and writes `src/data/youtube.ts`. Needs `YOUTUBE_API_KEY` and `YOUTUBE_CHANNEL_ID` in `.env.local`. If those are missing, the script exits with an error. Husky pre-push already runs this sync.

```bash
pnpm update-youtube
```

or

```bash
node scripts/update-youtube.mjs
```

---

## postcss-theme-import.cjs

PostCSS plugin loaded from `postcss.config.mjs`. It scopes vendor `@light-theme-import` stylesheets under `:where([data-theme="light"])` so theme CSS stays isolated. This file is part of the CSS build, not a CLI.
