# `src/app/` agent instructions

App Router root. Follow [src/AGENTS.md](../AGENTS.md) and the root contract.

## Route groups and chrome

- `(main)/` — public pages with header and footer.
- `admin/` — web admin. See [admin/AGENTS.md](admin/AGENTS.md).
- `api/` — Route Handlers. See [api/AGENTS.md](api/AGENTS.md).
- Standalone public routes live beside those folders: `places`, `links`, `timeline`, `diagrams`, `gists`, `changelog`, `resume`, `llms.txt`, `llms-full.txt`, `llms/writing`.

Before adding a public page, decide whether it belongs in `(main)` or needs its own chrome. Update `src/lib/sitemap-entries.ts` when the page should be indexed. Add an `opengraph-image.tsx` when sibling routes have one.

## Metadata and privacy

- Use `getSEOTags` from `src/lib/seo.tsx`.
- Admin layout already sets `robots: noindex`.
- `/resume` is `noIndex`.
- `robots.ts` disallows `/admin/`, `/api/`, and `/private/`. `/private/` has no route under `src/app`.
- If you add, remove, or rename a route, update [docs/PUBLIC_SITE.md](../../docs/PUBLIC_SITE.md), [docs/FEATURES.md](../../docs/FEATURES.md), and `src/lib/sitemap-entries.ts` when the page should be indexed.

## Empty leftovers

`habit-ui-preview/` is an empty directory. Do not treat it as a live route.

`(main)/not-found.tsx` keeps the public header and footer. Root `not-found.tsx` is bare.

## Public vs admin data

Public diagram/gist/file pages load Mongo by slug or id. They must not start calling admin list APIs.
