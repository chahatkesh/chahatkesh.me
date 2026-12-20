# Public site

The public portfolio is the Next.js App Router site excluding `/admin` mutation UI. Admin-managed Mongo data still appears on public pages.

## Layouts

- `src/app/layout.tsx` — html shell, theme bootstrap, lamp, analytics.
- `src/app/(main)/layout.tsx` — header, `#main-content`, footer.
- Routes outside `(main)` (`/places`, `/links`, `/timeline`, `/changelog`, `/diagrams`, `/gists`, `/resume`) do not automatically get that layout. Check each page before assuming header/footer.

## Route map

| Route | Source | Rendering notes |
| --- | --- | --- |
| `/` | `src/app/(main)/page.tsx` | Static sections + dynamic coding activity |
| `/about` | about page + `src/data/about.tsx` | Static. Résumé badge uses `NEXT_PUBLIC_RESUME_URL`, with a Google Drive fallback on this page only. `/resume` 404s when the env var is unset. |
| `/about/experience` | `src/data/experience.ts` | Static list |
| `/about/experience/[slug]` | experience data + Mongo gallery | Client gallery fetch; falls back to static `experience.gallery` if the API list is empty |
| `/about/journey` | journey page | Static |
| `/about/journey/btech` | `src/data/btech-courses.ts` | Static |
| `/about/writing` | MDX directory | Server, `src/lib/writing.ts` |
| `/about/writing/[slug]` | one MDX file | Server MDX compile |
| `/about/writing/[slug].md` | rewrite to `/llms/writing/[slug]` | Markdown twin |
| `/about/gym` | gym summary + photos APIs | Public gym UI |
| `/about/watch` | `/api/watch` | Public list |
| `/projects`, `/projects/[slug]` | `src/data/projects.ts` | Static; `/projects?search=` filters on the server |
| `/stack`, `/stack/[slug]` | stack data + usage mapping | Static; `/stack?search=` filters on the server |
| `/videos`, `/videos/[slug]` | `src/data/youtube.ts` | Static |
| `/gallery` | `/api/gallery` | Public list |
| `/places` | `/api/places` + MapTiler | Client map; `/places?place=` selects a pin |
| `/timeline` | unified dated items | Server |
| `/links` | `src/data/links.ts` | Mostly static + live widgets |
| `/changelog` | `src/data/changelog.ts` | Static |
| `/colophon` | `src/data/site.tsx` | Static |
| `/sitemap` | `getSitemapSections()` | Same list as `sitemap.xml` |
| `/diagrams/[slug]` | Mongo by slug | `force-dynamic`; `noIndex` |
| `/gists/[slug]` | Mongo by slug | `force-dynamic`; `noIndex` |
| `/s/[id]` | Mongo shared file | `force-dynamic`; `noIndex` |
| `/resume` | `NEXT_PUBLIC_RESUME_URL` | 404 if unset; `noIndex` |
| `/llms.txt`, `/llms-full.txt` | writing + featured work | Static route handlers |

There is no public gist or diagram index. Knowing the slug is the share mechanism. Habits have no public page.

`(main)/not-found.tsx` keeps header and footer. Root `src/app/not-found.tsx` is a bare 404.

Open Graph images are colocated `opengraph-image.tsx` files. Shared OG helpers live in `src/lib/og.ts` and `src/lib/og-template.tsx`.

## Static vs dynamic content

**Edit in git**

- `src/data/projects.ts`, `experience.ts`, `stack.tsx`, `stack-meta.ts`, `timeline.ts`, `about.tsx`, `links.ts`, `changelog.ts`, `btech-courses.ts`, `site.tsx`, `backend-roadmap.ts`
- `src/data/youtube.ts` is generated. Refresh it with `pnpm update-youtube`.
- `src/config.ts`
- `src/content/writing/*.mdx`

**Edit in admin (Mongo)**

- Gallery, experience galleries, places, watch, gym, diagrams, gists, shared files
- Habits are private and have no public page

## Writing pipeline

`src/lib/writing.ts` reads `src/content/writing`, skips files that start with `_`, requires slugs matching `^[a-z0-9]+(?:-[a-z0-9]+)*$`, validates frontmatter, and compiles MDX with `next-mdx-remote/rsc`. Custom MDX components live in `src/components/features/writing/mdx-components.tsx`. `BackendRoadmap` reads `src/data/backend-roadmap.ts`.

Required frontmatter:

- `title` (max 48)
- `subtitle` (max 72)
- `description` (max 160)
- `date` (`YYYY-MM-DD`)
- `category`: `engineering` or `life-notes`
- optional `tags`, `draft`

Drafts are excluded from public lists, HTML pages, Markdown twins, and LLM indexes. Covers are generated, not uploaded. Follow [writing-tone.md](writing-tone.md) and [writing-covers.md](writing-covers.md).

Markdown twins send `X-Robots-Tag: noindex, follow` and a canonical link to the HTML essay (`llmMarkdownHeaders` in `src/lib/writing.ts`). `/llms-full.txt` uses the same noindex header. `/llms.txt` is indexed.

## SEO

- Default tags: `src/lib/seo.tsx` and `src/config.ts`
- `src/app/sitemap.ts` and `src/app/(main)/sitemap/page.tsx` share `src/lib/sitemap-entries.ts`
- Diagram, gist, shared-file, `/resume`, `/llms-full.txt`, and essay `.md` twins are public or fetchable, and they are not emitted by `getSitemapSections()`. `/llms.txt` and HTML writing URLs are in the sitemap.
- `src/app/robots.ts` disallows `/api/`, `/admin/`, `/private/`. `/private/` has no route under `src/app`. `llms.txt` also lists `/private` as not public. Robots also send `Content-Signal: search=yes, ai-input=yes`.
- Root layout links `llms.txt`
- Diagram and gist pages set metadata from the stored title

## Theme and navigation

Public nav items: Home, Projects, Gallery, Videos, Journey, About (`src/components/layout/nav/_nav-mock.ts`). Other pages are reached from in-page links, `/links`, or `/sitemap`.

Theme rules: [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md).

## Public integrations

- Spotify now playing polls `/api/spotify/now-playing`
- Coding activity uses `/api/coding-activity` (cached 1 hour). `/links` also fetches `/api/leetcode/stats` from `src/components/features/links/link-stats.tsx`.
- Visitor counter uses `/api/visitors` and `/api/visitors/increment`
- Places map needs `NEXT_PUBLIC_MAPTILER_API_KEY`

## Constraints

- Public portfolio-only changes do not require an iOS update.
- If a public page depends on an admin API shape, treat that shape as a shared contract with iOS as well.
- Do not expose admin list endpoints that are currently auth-only (`/api/diagrams`, `/api/gists`, `/api/files`, `/api/gym`, `/api/habits`).
- Keep `simpleFetcher` on public SWR hooks.
