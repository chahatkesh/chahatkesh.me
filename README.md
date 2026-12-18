# Chahat Kesharwani - Portfolio Website

A modern, full-stack personal portfolio website built with Next.js 16, featuring advanced SEO optimization, real-time integrations, admin dashboard, and comprehensive content management capabilities.

## Overview

This portfolio website serves as a professional showcase for projects, skills, and experience. It combines cutting-edge web technologies with performance optimization, featuring MDX essays, dynamic content management, Spotify integration, GitHub and LeetCode activity tracking, gym training logs, and an admin panel for gallery, places, watch, gym, diagrams, gists, files, and experience management. Until a theme is chosen, the page is light from 06:00 to 17:59 local time and dark overnight. The lamp at the top right of the screen stores a choice that overrides the clock.

**Live Site:** [chahatkesh.me](https://chahatkesh.me)

## Technical Stack

### Core Technologies

- **Framework:** Next.js 16 (App Router)
- **UI Library:** React 19
- **Language:** TypeScript 5.9
- **Runtime:** Node.js 22 or newer
- **Styling:** Tailwind CSS 3.4, with semantic color tokens in CSS custom properties
- **Database:** MongoDB (with Mongoose 9)
- **Authentication:** JWT (Jose 6) with bcrypt password hashing
- **Image Management:** Cloudinary, Next-Cloudinary 7
- **Animation:** Framer Motion 12

### Key Dependencies

- **UI Components:** Radix UI primitives
- **Data Fetching:** SWR, TanStack React Query 5
- **Analytics:** Vercel Analytics, Microsoft Clarity, Google Analytics
- **Utilities:** Zod 4, class-variance-authority, clsx, tailwind-merge, Mermaid, MapLibre
- **Content:** next-mdx-remote, MDX essays with Markdown twins for language models

## Features

### Public Features

- **Appearance:** Pull the pendant lamp fixed to the top-right corner of any page, click it, or focus it and press Space or Enter to switch between light and dark. The choice is remembered across visits and tabs. Without a saved choice, the page is light from 06:00 to 17:59 local time and dark overnight, and it flips on its own at the next boundary.
- **Home:** The intro opens previews for the portrait, companies, a hackathon photo, a post, and the résumé. On the home page the nav stays hidden until that intro scrolls past, then it returns as a frosted bar.
- **Responsive Design:** Mobile-first, fully responsive interface
- **Project Showcase:** Detailed project pages with metadata, tech stack, Mermaid diagrams, and contributions
- **Professional Experience:** Timeline-based experience display with per-role detail pages and dynamic galleries
- **Skills Visualization:** Clickable tech stack marquee on home, full `/stack` index, and per-technology detail pages mapped to projects and experience
- **Writing:** MDX essays with generated covers and `.md` twins for language models (`/about/writing`, `llms.txt`). Covers are ink on tinted paper in light mode and the same drawings on dark plates in dark mode. The newest essays also sit on the home page.
- **Gym:** Public training log with rings, heatmap, muscle-group balance, progress photos, and a generated lock-screen wallpaper of the current streak (`/api/wallpaper`)
- **Timeline:** Full-page map of dated work, writing, videos, and life
- **Coding Activity:** Unified GitHub and LeetCode contribution calendars. Empty cells use the same color as the gym heatmap, muscle strips, and the links-page activity bar.
- **Spotify Integration:** Live now-playing widget displaying current music
- **Image Gallery:** Curated photo gallery with optimized image delivery
- **Places Map:** Interactive visited-places map with pins, dates, and notes
- **Watch List:** Movies and series I have watched, with posters and basic details
- **Public Diagrams:** Shareable Mermaid diagram pages with zoomable read-only views
- **Public Gists:** Shareable markdown document pages with clean reading layout
- **Videos:** YouTube video catalog with individual video pages
- **Changelog:** Monthly release notes documenting site updates
- **Journey:** Personal and professional journey documentation, including BTech course details
- **Colophon:** Architecture overview, codebase metrics, and tech stack documentation
- **Sitemap:** Readable `/sitemap` page that lists every public URL in the same order as `sitemap.xml`, from one shared list
- **Links Hub:** Link-in-bio page for the résumé, writing, projects, and socials, with a coding-activity bar and a featured gallery
- **Short links:** Permanent redirects for `/github`, `/linkedin`, `/twitter`, `/x`, `/instagram`, `/youtube`, `/discord`, `/cal`, and `/support`
- **Resume:** In-app `/resume` page that forwards to the latest CV
- **Shared Files:** Public file sharing via short URLs (`/s/[id]`)
- **Contact:** Email and social links with Spotify widget
- **Consistent Loading UX:** Shared `Skeleton` + `PageLoader` primitives with shape-matched placeholders across public and admin surfaces
- **SEO Optimization:** Comprehensive meta tags, JSON-LD structured data, sitemap, robots.txt
- **Performance:** Optimized images, code splitting, lazy loading, smooth scrolling

### Admin Features

- **Protected Admin Panel:** JWT-based authentication system
- **Gallery Management:** Upload, organize, and manage gallery images via Cloudinary
- **Places Management:** Add and manage visited locations for the interactive public map
- **Watch Management:** Search TMDB and add watched movies or series to the public watch list
- **Gym Management:** Log workouts, exercises, and progress photos, and set up the streak wallpaper for an iPhone Shortcut
- **Diagram Management:** Create and edit Mermaid diagram pages with public share links
- **Gist Management:** Create and edit markdown note pages with clean public views
- **Experience Gallery Management:** Manage images for individual experience entries
- **File Sharing:** Upload files and generate shareable public URLs
- **Session Management:** Secure token-based authentication. An expired session sends you back to the admin page you were on.
- **Admin Creation Script:** CLI tool for creating admin accounts

### Analytics & Monitoring

- **Visitor Tracking:** Real-time visitor counter with MongoDB persistence
- **Page Tracking:** Custom page view analytics
- **Performance Monitoring:** Vercel Speed Insights integration
- **Third-Party Analytics:** Google Analytics, Microsoft Clarity

## Project Structure

```
src/
├── app/                    # Next.js app router pages
│   ├── (main)/            # Public pages (home, about, writing, gym, watch, projects, gallery, videos, stack, colophon, sitemap)
│   ├── admin/             # Protected admin panel (gallery, places, watch, gym, diagrams, gists, files, experience)
│   ├── api/               # API routes (auth, content CRUD, spotify, visitors, coding-activity, wallpaper)
│   ├── places/            # Interactive places map
│   ├── links/             # Social links hub page
│   ├── timeline/          # Full-page timeline of dated work
│   ├── resume/            # Resume page that forwards to the latest CV
│   ├── diagrams/          # Public Mermaid diagram pages
│   ├── gists/             # Public markdown gist pages
│   ├── changelog/         # Monthly changelog pages
│   ├── llms.txt/          # Markdown index for language models
│   ├── llms/writing/      # Essay Markdown served at /about/writing/[slug].md
│   └── llms-full.txt/     # Concatenated essay Markdown for language models
├── assets/                # Static image assets
├── content/               # MDX essays (writing)
├── components/
│   ├── admin/             # Admin-specific components (async states, list cards)
│   ├── analytics/         # Analytics integrations
│   ├── features/          # Feature components (writing, gym, stack, gallery, Spotify, etc.)
│   ├── layout/            # Layout components (nav, footer)
│   ├── sections/          # Homepage sections
│   ├── seo/               # SEO components and JSON-LD
│   ├── shared/            # Reusable components (PageHeader, PageLoader, breadcrumbs)
│   └── ui/                # UI primitives (button, card, input, Skeleton)
├── constants/             # App constants (API routes, limits, brand colors)
├── data/                  # Static data (projects, experience, changelog, youtube, site metadata)
├── hooks/                 # Custom React hooks
├── lib/                   # Utilities (auth, MongoDB, SEO, writing, Spotify, GitHub, LeetCode, etc.)
├── models/                # MongoDB models (admin, gallery, place, watch-item, experience-gallery, diagram, gist, workout, exercise, gym-progress-photo, visitor, shared-file)
├── providers/             # React context providers
├── styles/                # Global styles, markdown, and light/dark theme tokens
├── types/                 # TypeScript type definitions
├── config.ts              # Site metadata, SEO, social links, and location
└── env.ts                 # Runtime environment variable validation

scripts/                   # Maintenance scripts (see scripts/README.md)
```

## Available Scripts

```bash
pnpm dev                    # Start development server
pnpm build                  # Build for production
pnpm start                  # Start production server
pnpm lint                   # Run ESLint
pnpm type-check             # Run TypeScript compiler check
pnpm format                 # Format code with Prettier
pnpm format:check           # Check code formatting
pnpm validate               # Run all checks (lint, type-check, format)
pnpm create-admin           # Create admin user via CLI
pnpm update-project-dates   # Sync project dates from GitHub repos
pnpm update-metrics         # Update codebase metrics in src/data/site.tsx
pnpm update-tech-versions   # Sync displayed tech versions from package.json
pnpm update-youtube         # Fetch YouTube videos (requires YOUTUBE_* env vars)
pnpm update-all             # Run update-metrics, update-tech-versions, and update-youtube
```

Husky runs on commit and push. Pre-commit formats staged files, refreshes codebase metrics and displayed tech versions, and type-checks when TypeScript files are staged. Pre-push repeats those data refreshes, updates YouTube videos, and runs lint, type-check, and format checks.

See [scripts/README.md](scripts/README.md) for detailed script documentation.

## Configuration

### Site Configuration

Edit `src/config.ts` to customize site metadata:

- Personal information
- SEO settings
- Social media links
- Location data

`config.colors` is the Discord embed color (`#000000`). Page colors live in `src/styles/globals.css`. Light mode has a blue header sky with a sun and drifting clouds that fade into white; dark mode has stars and a moon that fade into black. The sky is decorative and takes up no layout space. Cloud motion stops when reduced motion is requested.

Environment variables are validated at runtime via `src/env.ts`. Copy `.env.example` to `.env.local` and fill in required values before running locally.

### Content Management

- **Projects:** Edit `src/data/projects.ts`
- **Experience:** Edit `src/data/experience.ts`
- **Skills/Stack:** Edit `src/data/stack.tsx` (icons), `src/data/stack-meta.ts` (subtitles, descriptions, slugs), and `src/lib/stack-utils.ts` (usage mapping)
- **Timeline:** Edit `src/data/timeline.ts`
- **About:** Edit `src/data/about.tsx`
- **Links:** Edit `src/data/links.ts`
- **YouTube Videos:** Edit `src/data/youtube.ts` or run `pnpm update-youtube`
- **Writing:** Add MDX files in `src/content/writing/`
- **Changelog:** Edit `src/data/changelog.ts`
- **BTech Courses:** Edit `src/data/btech-courses.ts`
- **Site Metadata:** Edit `src/data/site.tsx` (metrics updated via `pnpm update-metrics`)

## Performance Optimization

- Next.js Image optimization with AVIF/WebP formats
- Static page generation where possible
- Code splitting and lazy loading with shape-matched `Skeleton` fallbacks
- Shared `PageLoader` for route-level and admin loading states
- Optimized font loading
- CDN-based image delivery via Cloudinary
- Minimal bundle size with tree shaking
- Native CSS smooth scrolling (`scroll-behavior: smooth`, respects `prefers-reduced-motion`)
- Light from 06:00 to 17:59 local time and dark overnight, unless the visitor chooses a theme with the lamp.

## SEO Features

- Dynamic meta tags generation
- Open Graph protocol support
- Twitter Card metadata
- JSON-LD structured data
- XML sitemap and a readable `/sitemap` index from the same list
- Robots.txt configuration
- Canonical URLs
- Breadcrumb navigation
- Per-route Open Graph image generation
- Stack index and one static detail page per technology in the sitemap
- Per-essay Markdown URLs (`/about/writing/[slug].md`) plus `llms.txt` and `llms-full.txt`

## Security

- JWT-based authentication with bcrypt password hashing
- HTTP-only cookies for session management
- Environment variable protection and runtime validation
- Input validation with Zod
- Response headers for nosniff, a strict referrer policy, same-origin frames, HSTS, and a locked-down permissions policy. The Next.js powered-by header is off.

## Browser Support

- Modern browsers (Chrome, Firefox, Safari, Edge)
- Mobile browsers (iOS Safari, Chrome Mobile)
- Progressive enhancement approach

## Contributing

This is a personal portfolio project and is **not open for direct code contributions**. However, the repository is public for educational purposes and transparency.

Feel free to:

- View and learn from the code
- Fork for your own personal use (respecting the MIT License)
- Use as reference for your own projects
- **Open issues** for bugs, questions, or suggestions

Please note:

- Pull requests will not be accepted
- Issues are welcome - I'll review and fix them myself
- Feature requests may be closed if not aligned with my vision

If you find a bug or have a suggestion, feel free to open an issue and I'll address it!

## License

MIT License - See LICENSE file for details

**Note:** While this project is licensed under MIT (allowing you to fork and modify for personal use), this repository itself does not accept external contributions.

## Author

**Chahat Kesharwani**

- Website: [chahatkesh.me](https://chahatkesh.me)
- GitHub: [@chahatkesh](https://github.com/chahatkesh)
- LinkedIn: [chahatkesharwani](https://www.linkedin.com/in/chahatkesharwani/)
- Email: ckesharwani4@gmail.com

## Acknowledgments

Built with modern web technologies and best practices in mind. Special thanks to the open-source community for the excellent tools and libraries that made this project possible.
