# Project overview

[chahatkesh.me](https://chahatkesh.me) is a personal portfolio and a private admin system for the same owner.

The public site presents work, writing, experience, gym training, places, a watch list, photos, videos, and live activity. The admin system edits the MongoDB-backed parts of that site and also runs a private habit tracker.

## Applications

| Application | Location | Runtime | Audience |
| --- | --- | --- | --- |
| Public portfolio | `src/app/(main)` and standalone public routes | Next.js 16 on Vercel | Visitors |
| Web admin | `src/app/admin` | Same Next.js app | Site owner |
| iOS admin | `ios/` | SwiftUI, iOS 17+, iPhone | Site owner |
| HTTP API | `src/app/api` | Next.js Route Handlers | Public pages, both admin clients |

The iOS app is a separate Xcode build. `pnpm build` and Vercel do not compile it.

## Major capabilities

**Public**

- Home, about, journey, BTech courses, experience detail pages
- Projects and per-project pages
- Tech stack index and per-technology pages
- MDX writing with generated covers and Markdown twins for language models
- Gallery, places map, gym log, watch list, timeline, videos, changelog
- Diagrams and gists published from admin
- Shared files at `/s/[id]`
- Links hub, résumé redirect, short social redirects
- Spotify now-playing, GitHub/LeetCode activity, visitor counter
- Clock-or-lamp light/dark theme

**Admin (web and iOS unless noted)**

- Sign-in and session handling
- Habits: daily tracker, habit list, 30-day analysis
- Gym: workout log, exercise catalog, progress photos
- Gym wallpaper setup for an iPhone Shortcut — **web only**
- Gallery, experience highlight images, places, watch list
- Files, diagrams, gists

## High-level architecture

```
Visitor browser ──► Next.js public pages ──► static src/data, MDX, or Mongo via APIs
Owner browser   ──► Next.js /admin       ──► cookie session ──► /api/*
Owner iPhone    ──► SwiftUI Admin        ──► Bearer token  ──► https://www.chahatkesh.me/api/*
                                              │
                                              ▼
                                    MongoDB + Cloudinary + Spotify/TMDB/GitHub/LeetCode
```

Static portfolio content lives in `src/data` and `src/content/writing`. Mutable personal logs and media metadata live in MongoDB. Images and shared files live in Cloudinary. `banner/` holds offline social-banner sources and is not part of the Next.js app. `CONTRIBUTING.md` states that external pull requests are not accepted.

## Where to go next

- System design: [ARCHITECTURE.md](ARCHITECTURE.md)
- Feature inventory: [FEATURES.md](FEATURES.md)
- Admin parity: [ADMIN_PLATFORM.md](ADMIN_PLATFORM.md)
- Local setup: [DEVELOPMENT_GUIDE.md](DEVELOPMENT_GUIDE.md)
