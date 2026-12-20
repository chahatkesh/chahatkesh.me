# Writing content agent instructions

MDX essays live in `src/content/writing/`. The loader is `src/lib/writing.ts`.

## Frontmatter

Required: `title` (≤48), `subtitle` (≤72), `description` (≤160), `date` (`YYYY-MM-DD`), `category` (`engineering` or `life-notes`). Optional: `tags`, `draft`.

The filename slug must match `^[a-z0-9]+(?:-[a-z0-9]+)*$`. Files whose names start with `_` are skipped by the loader.

## Guides

- Voice: [docs/writing-tone.md](../../docs/writing-tone.md)
- Covers: [docs/writing-covers.md](../../docs/writing-covers.md)

Covers are generated from category and title. Do not add cover image files for essays.

## Public URLs

- HTML: `/about/writing/[slug]`
- Markdown: `/about/writing/[slug].md` (rewrite to `/llms/writing/[slug]`)
- Index: `/llms.txt` and `/llms-full.txt`

Drafts must stay out of public lists, sitemap entries, and LLM indexes.

Public writing changes do not require an iOS update.

If you change the writing pipeline, frontmatter rules, or public writing URLs, update [docs/PUBLIC_SITE.md](../../docs/PUBLIC_SITE.md), [docs/FEATURES.md](../../docs/FEATURES.md), and the writing guides in the same change.
