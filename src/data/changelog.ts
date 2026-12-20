export type ChangelogChangeType = "added" | "improved" | "fixed";

export interface ChangelogChange {
  type: ChangelogChangeType;
  title: string;
  description: string;
}

export interface ChangelogStats {
  commits: number;
  files: number;
}

export interface MonthlyChangelog {
  month: string;
  publishedAt: string;
  preview?: string;
  title: string;
  summary: string;
  overview: string;
  stats: ChangelogStats;
  changes: ChangelogChange[];
}

export const monthlyChangelog: MonthlyChangelog[] = [
  {
    month: "2026-12",
    publishedAt: "2026-12-20T14:45:00+05:30",
    title: "A Watch List, Daily Habits & an Admin in the Pocket",
    summary:
      "A month about keeping a record — films logged by month, days you can check, and the same admin tools on a phone.",
    overview:
      "December gave the private side of the site a second home, and gave the public side a few new rooms. Movies and series now sit on /about/watch, grouped by year, with the month and a theatre mark on the poster. Admin grew a habit tracker: you can check today, the gym day ticks itself, and a 30-day view shows the run. The same portal now lives in a native iPhone app, so a log, a photo, or a watch title can be saved without opening the laptop. On the public site, share cards carry a title and one short line, About is told more slowly, and /colophon replaced the old site page with type, color, and stack. That Chocolate Thing went up as a life note, semester 8 landed on the journey, and writing covers now follow Engineering or Life Notes.",
    stats: { commits: 10, files: 333 },
    changes: [
      {
        type: "added",
        title: "Movies and series, logged by month",
        description:
          "Visiting /about/watch lists what I have watched, grouped by year. Each poster carries the month, and a theatre visit is marked on the card. Admin search uses TMDB, so a title brings its poster, year, and runtime with it. About now has a film hobby that opens the same list.",
      },
      {
        type: "added",
        title: "Days you can check",
        description:
          "Admin has a habit tracker. A check is allowed only for today, in India time. The Gym habit cannot be ticked by hand: a day counts when a workout exists and is either a rest day or has muscle groups. Analysis covers the last 30 days, and an unfinished today does not break yesterday's streak.",
      },
      {
        type: "added",
        title: "The admin, on the phone",
        description:
          "A native iPhone app signs in with the same admin account, stores the session in the Keychain, and can unlock with Face ID. Habits, gym, places, watch, gallery, files, experience photos, gists, and diagrams all write through the same APIs as the web portal. Wallpaper setup stays on the web.",
      },
      {
        type: "added",
        title: "That Chocolate Thing",
        description:
          "A life note from Mocha in Model Town, Jalandhar. The plate is warm cake, ganache, and a scoop of ice cream, and the piece stays with the bite that takes both. The essay has a photo from the table and a cocoa cover of its own.",
      },
      {
        type: "added",
        title: "Semester 8, on the journey",
        description:
          "The B.Tech page now includes the 2026-27 electives: low temperature instrumentation, industrial environmental management, and AI ethics, plus Major Project Phase-II.",
      },
      {
        type: "improved",
        title: "Share cards that say one thing",
        description:
          "Open Graph images used to stack a badge, a subtitle, a paragraph, and tags. They now carry a title, an optional eyebrow, and one short line, set in Outfit. Title size follows the length of the title, and the supporting line breaks on a word.",
      },
      {
        type: "improved",
        title: "About, told more slowly",
        description:
          "The about page is a slower personal account: curiosity, NIT Jalandhar, Annam, hackathons, Zenbase, and Layr as a finished chapter. Company, hackathon, and résumé previews sit in the prose, and a Read more fold keeps the first screen shorter. The hobbies now include the watch list.",
      },
      {
        type: "improved",
        title: "A colophon of type, color, and stack",
        description:
          "/site is now /colophon, in the footer and the sitemap. The tabbed page is gone. The new one shows the fonts, the palette, and the tools the site is built with, plus a few notes on the sky, the covers, and now playing.",
      },
      {
        type: "improved",
        title: "Contact, Spotify, and hobbies, quieter",
        description:
          "The contact block, the now-playing card, and Outside the Screen were redrawn as quieter personal cards. Hobby photographs fill the frame on About, and the watch card can show two recent posters.",
      },
      {
        type: "improved",
        title: "Covers that know the essay",
        description:
          "A writing cover now follows the category. Engineering pieces share one plate and diagram the idea. Life Notes sketch one detail from the story, on their own paper. The same drawing is used on the card, the article, and the social image.",
      },
      {
        type: "improved",
        title: "A gym log that starts with the work",
        description:
          "The gym log asks for muscle groups and exercises before duration, so the work of the day comes first. On the phone, search sits in the toolbar. A new log still belongs to today. An existing past session can be opened and edited.",
      },
      {
        type: "improved",
        title: "Screens that open from the last copy",
        description:
          "The iPhone app keeps the last habits, gym, and library lists on disk, so a screen can open before the network returns. Launch prefetches habits and gym. Habit analysis now arrives with GET /api/habits, so the phone does not need a second request.",
      },
      {
        type: "improved",
        title: "The site dated from real content",
        description:
          "Structured data now uses the latest essay, project, video, or changelog date, not the build clock. The résumé is noindex. Essay Markdown twins stay fetchable, point back at the HTML page, and ask search to keep a single URL.",
      },
      {
        type: "fixed",
        title: "Gym logging stays on today",
        description:
          "A new workout can only be opened for today. Days that already have a session can still be edited. An empty past day no longer opens a blank form.",
      },
    ],
  },
  {
    month: "2026-11",
    publishedAt: "2026-11-28T22:20:00+05:30",
    title: "A Sky on the Clock, Roles That Open & a Map You Can Read",
    summary:
      "A month about the first screen — a header that keeps the hour, an intro you can look into, and a sitemap a person can browse.",
    overview:
      "November redrew the front of the site. The grid banner became a sky that follows local time — a sun and drifting clouds from six in the morning until six at night, stars and a moon after that — unless you pull the lamp and keep a theme. The home intro now says I'm looking for a software engineering role, with a plain account of Layr, and the portrait, the companies, a hackathon photo, a post, and the résumé each open on hover. The nav stays hidden until that intro has scrolled past. Shipped roles open in place, the latest essays sit on the home page, and hobbies live on About with drawings of their own. A readable sitemap shares one list with sitemap.xml, and the codebase essay now says what each folder layout costs. Underneath, response headers got stricter, Next.js moved off a version with published advisories, and a few type and icon fixes kept the pictures honest.",
    stats: { commits: 16, files: 171 },
    changes: [
      {
        type: "added",
        title: "A sky that keeps the hour",
        description:
          "The banner behind the header is no longer a grid. By day it is a sun and clouds that drift. After six it is stars and a moon. The picture follows your local clock and flips on its own at the next boundary.",
      },
      {
        type: "added",
        title: "A lamp you can pull",
        description:
          "A pull-cord in the corner sets light or dark and remembers the choice. Once that choice is stored, the clock steps aside. A click toggles it the same way a pull does.",
      },
      {
        type: "improved",
        title: "An intro you can look into",
        description:
          "The home page leads with a software engineering search and an honest line on Layr — a strong product, and a chapter that didn't go as planned. Hover the portrait, Layr, Annam, the hackathon count, a post, or the résumé and the picture opens. HackMol is counted with the other hackathons.",
      },
      {
        type: "improved",
        title: "The header waits",
        description:
          "On the home page the nav stays out of the way until the intro has scrolled past, then it comes back as a frosted bar. The book-a-call strip is gone, so that bar is only navigation.",
      },
      {
        type: "improved",
        title: "Roles that open where you are",
        description:
          "Each role under Where I've Shipped opens in place. The first contributions are right there, with a link through to the full page. Logos and dates were brought current in the same pass.",
      },
      {
        type: "added",
        title: "Latest writing, on the way down",
        description:
          "The three newest essays now sit on the home page after the work, with a link to the rest, so a new piece is part of the first scroll.",
      },
      {
        type: "improved",
        title: "Hobbies, drawn",
        description:
          "Writing, gym, designing, and travelling left the home page for About. Each one has an illustration of its own. The age beside my name is computed from a birthday, so the number doesn't wait on an edit.",
      },
      {
        type: "added",
        title: "A sitemap you can read",
        description:
          "Visiting /sitemap lists every public URL in the same order as sitemap.xml, and the footer points at it. Both come from one list, so the page and the file can't drift. The sections are linked, so you can jump instead of scanning the whole index.",
      },
      {
        type: "improved",
        title: "What each folder costs",
        description:
          "The Shape of a Codebase was rewritten so a layout is judged by what it costs, not only by what it names. The figures in the piece were updated with it.",
      },
      {
        type: "fixed",
        title: "Icons that keep their drawing",
        description:
          "Skill marks now take their viewBox and stroke from the icon itself, so a sprite doesn't squash the shape. Decorative icons are hidden from assistive tech where the words beside them already carry the name.",
      },
      {
        type: "improved",
        title: "A stricter edge",
        description:
          "Responses now send nosniff, a referrer policy, frame options, HSTS, and a permissions policy, and the Next.js powered-by header is off. Next.js moved from 16.4.3 to 16.4.6 for advisories fixed after 16.4.4. Imported images type as image data again, so a figure can type-check.",
      },
    ],
  },
  {
    month: "2026-09",
    publishedAt: "2026-09-19T23:57:00+05:30",
    title: "Deeper Essays, a Lock-Screen Streak & One Thread",
    summary:
      "A month about finishing the rooms summer opened — essays with more to say, a year of training cut for an iPhone lock screen, and a career path that reads as a single line.",
    overview:
      "September was about giving the new rooms a shape. The backend and codebase essays grew from sketches into arguments you can follow. The gym page started speaking in averages, and the streak became a wallpaper sized for an iPhone 15 Pro lock screen. Experience was redrawn so every company holds its roles on one thread. Underneath, admin sessions learned to send you back to the page you were on, and a few quieter passes kept tool names, view counts, and the share card current.",
    stats: { commits: 10, files: 85 },
    changes: [
      {
        type: "added",
        title: "A year of training, on the lock screen",
        description:
          "The gym streak can render as an iPhone 15 Pro wallpaper and drop straight into a Shortcut. The canvas is the phone's real portrait size, the grid is the last 365 days, and the subject sits below the clock so the date and time don't land on the dots. Today gets a ring. When the run is broken, the caption under the number stays blank.",
      },
      {
        type: "improved",
        title: "Essays with more to say",
        description:
          "The backend-first essay and the piece on the shape of a codebase were rewritten from sketches into arguments you can follow section by section.",
      },
      {
        type: "improved",
        title: "One thread through the work",
        description:
          "The experience timeline now groups every company the same way — a logo, a place, and the roles nested under a solid line. On a role page, start, end, and duration sit on a balanced identity row, with Present picked out so an open chapter is obvious.",
      },
      {
        type: "improved",
        title: "A typical session",
        description:
          "The gym dashboard replaced cumulative time and volume with averages per session, so the numbers describe a day of training. The muscle radar dropped exercise-count tracking and left core and cardio off the chart, so the shape is about where the work went.",
      },
      {
        type: "improved",
        title: "Logs only for today",
        description:
          "A new workout can only be opened for today. Days that already have a session can still be edited, and future dates stay closed. Gym admin — log, photos, wallpaper, and exercises — now shares one nav, so those tools read as one desk.",
      },
      {
        type: "improved",
        title: "Back to the page you were on",
        description:
          "An admin session refreshes once its token is a day old. If it does expire, the return path has to be a real /admin route, and a failed check offers a retry so you land back on the page you were using.",
      },
      {
        type: "improved",
        title: "A share card that names the work",
        description:
          "The home Open Graph image now describes AI-powered products and production systems, and the badge reads simply Portfolio — the Layr prefix is gone, so the card introduces the site on its own.",
      },
    ],
  },
  {
    month: "2026-08",
    publishedAt: "2026-08-29T14:50:00+05:30",
    title: "Sticky Chrome, Stack Pages & Essays With Covers",
    summary:
      "A month about the frame around the work — a header that stays, a page for every tool I use, and writing that finally looks like it was designed to be read.",
    overview:
      "August was about making the site feel like one piece. The public chrome grew a sticky header and a shared banner so every page opens the same way, while the gym page stopped being a placeholder and started logging real sessions. Stack grew from a marquee into pages you can actually browse, Astriq landed as a full case study, and the writing section picked up generated covers and three new essays — including one that walks frontend architecture with diagrams instead of hand-waving. Underneath, loading states, the links page, and a few quieter data passes kept the rest of the record current.",
    stats: { commits: 19, files: 298 },
    changes: [
      {
        type: "added",
        title: "Training, tracked end to end",
        description:
          "The gym page grew from a hobby card into a real log — sessions, exercises, muscle-group balance, and progress photos, with admin tools behind it so the training history is something I actually keep rather than remember.",
      },
      {
        type: "added",
        title: "A stack you can walk through",
        description:
          "Every language, framework, and tool now has a page of its own, mapped to the projects and roles that actually used it. The home marquee and tech badges link into that catalog, so 'what I build with' is no longer a list of logos.",
      },
      {
        type: "added",
        title: "Astriq, as a case study",
        description:
          "The Vedic kundli app landed on the projects page with the architecture spelled out — a native C++ engine, layered Next.js, and the operational path treated as part of the product, not a footnote.",
      },
      {
        type: "added",
        title: "The journey, on one map",
        description:
          "Dated work now lives on a full-page timeline, so the path from internships and campus roles to what I'm building now reads as a single visual story instead of a pile of separate pages.",
      },
      {
        type: "added",
        title: "Essays with covers of their own",
        description:
          "Writing picked up magazine-style cards, generated cover art, and three new pieces — folder structure, a backend-first roadmap, and a walk through frontend architecture with Mermaid diagrams in the prose.",
      },
      {
        type: "added",
        title: "Markdown for the models",
        description:
          "Every essay now has a .md twin, with llms.txt and llms-full.txt pointing language models at the source instead of the HTML. The pages that people read stayed the same; the pages that machines read finally exist.",
      },
      {
        type: "added",
        title: "A resume that lives here",
        description:
          "Visiting /resume now opens an in-app page that sends you onward, instead of a silent config redirect — so the URL has somewhere to stand before it leaves the site.",
      },
      {
        type: "improved",
        title: "A header that stays put",
        description:
          "Public and admin chrome now share a sticky SiteHeader, and a shared PageBanner plus PageHeader system replaced the one-off titles. The nav goes transparent at rest so the banner can flow behind it — one hero surface instead of a gap and a bar.",
      },
      {
        type: "improved",
        title: "Hobbies, on home and about",
        description:
          "Reading, gym, and designing were pulled into a reusable Outside the Screen section, so the same grid can live on the homepage in a quieter form and on About in full without two copies of the markup.",
      },
      {
        type: "improved",
        title: "Waiting that matches the page",
        description:
          "Skeleton and PageLoader were unified into shared primitives, with shape-matched placeholders across public routes, admin, and in-page waits — so a load feels like the page arriving, not a generic spinner.",
      },
      {
        type: "improved",
        title: "Links, regrouped",
        description:
          "The links page was rebuilt as grouped lists with latest writing, tighter hero stats, and a live local-time clock on desktop — less of a dump of URLs, more of a desk you can actually sit down at.",
      },
      {
        type: "improved",
        title: "Admin chrome that matches the rest",
        description:
          "Admin picked up a dedicated navbar that lines up with the public one.",
      },
      {
        type: "improved",
        title: "Music, even when it's paused",
        description:
          "When Spotify isn't playing, the widget now falls back to the last track instead of an empty idle state — so the page still has something honest to show.",
      },
      {
        type: "improved",
        title: "Annam.ai, told more fully",
        description:
          "Expanded the role details so the agricultural-tech chapter reads with the same grain as the rest of the experience record.",
      },
      {
        type: "fixed",
        title: "A volunteer chapter, dated correctly",
        description:
          "Closed the GDGC NITJ core-team dates at May 2026 instead of leaving them as present — the campus chapter ended, and the record should say so.",
      },
    ],
  },
  {
    month: "2026-07",
    publishedAt: "2026-07-29T11:30:00+05:30",
    title: "Diagrams, Places & Words of My Own",
    summary:
      "The busiest month here yet — four new sections, an admin panel rebuilt to run them, and a faster site underneath it all.",
    overview:
      "July was about giving things a place to live. Diagrams and gists became publishable in their own right, a map went up for the places I've actually been, and a writing section finally gave long-form thoughts somewhere to sit that isn't a tweet. The hobbies on the About page grew into real pages too. Running all of that meant the admin side had to grow up — shared list cards, dashboard tiles, and a proper confirm dialog replaced a lot of copy-pasted screens — while a performance pass moved heavy components behind dynamic imports and put caching in front of the slower API routes. The month closed the way it started: quietly correcting the record, with truer role titles and a new chapter at Layr.",
    stats: { commits: 15, files: 295 },
    changes: [
      {
        type: "added",
        title: "Diagrams with an address of their own",
        description:
          "A full Mermaid-backed diagram system — write one in the admin editor with live preview, and it publishes to its own page with a zoomable canvas and a dedicated Open Graph card. Architecture is now something I can link to instead of describe.",
      },
      {
        type: "added",
        title: "Gists, hosted here",
        description:
          "Markdown snippets get the same treatment: an editor, a managed list, and public pages that render properly — so a useful bit of code doesn't have to live on someone else's platform to be shareable.",
      },
      {
        type: "added",
        title: "A map of where I've been",
        description:
          "A public places map with admin CRUD behind it, reverse geocoding that turns raw coordinates into real place names, and cache revalidation so a new pin shows up the moment it's saved.",
      },
      {
        type: "added",
        title: "Somewhere to write properly",
        description:
          "A writing section built on MDX, opening with three essays, custom components for the prose, and its own typography — the first part of this site that's about words rather than work.",
      },
      {
        type: "added",
        title: "The hobbies got rooms",
        description:
          "Reading, gym, and designing each grew from a card on the About page into a page of its own, complete with social cards and sitemap entries.",
      },
      {
        type: "added",
        title: "Ninety days at a glance",
        description:
          "A compact coding-activity status bar landed on the Links page — a small, honest signal of what the last three months actually looked like.",
      },
      {
        type: "added",
        title: "A new chapter at Layr",
        description:
          "Added the Layr role with its logo and details, alongside date handling that reads correctly for a position that's still ongoing.",
      },
      {
        type: "improved",
        title: "An admin that repeats itself less",
        description:
          "Shared list cards, dashboard tiles, page headers, and a proper confirm dialog now back every admin screen. The files, gallery, and experience pages were rebuilt on top of them, and uploading a file finally feels like a designed flow rather than a form.",
      },
      {
        type: "improved",
        title: "Lighter on first load",
        description:
          "Heavy client components moved behind dynamic imports, the slower API routes picked up caching, and the scroll-progress bar and top loader were retired — less machinery running for the same experience.",
      },
      {
        type: "improved",
        title: "Every page shares the same way",
        description:
          "A pass across all public routes aligned Open Graph images, metadata, and canonical URLs, with the newer sections added to the sitemap — so no matter which page gets shared, it arrives looking like it belongs to the same site.",
      },
      {
        type: "improved",
        title: "The changelog, rebuilt",
        description:
          "This section moved out of the shared layout into a shell of its own, with new list, row, and detail components and a reusable page header now used across the site. Same story, told in a format that reads better.",
      },
      {
        type: "improved",
        title: "Videos that read better",
        description:
          "The long-running videos UI branch finally merged, bringing reusable components and a cleaner list and detail experience.",
      },
      {
        type: "improved",
        title: "A fuller Webmark record",
        description:
          "Expanded the project's metadata with proper stack mappings, so what it's built on is described as precisely as what it does.",
      },
      {
        type: "fixed",
        title: "Roles, named correctly",
        description:
          "Corrected the Zenbase and Level SuperMind titles across experience, timeline, and social cards — details worth getting right when someone's reading your history.",
      },
      {
        type: "fixed",
        title: "An accurate curriculum",
        description:
          "Updated course codes and credits in the B.Tech data so the academic record matches what's actually on the transcript.",
      },
    ],
  },
  {
    month: "2026-06",
    publishedAt: "2026-06-23T12:04:11+05:30",
    title: "BTech Journey, Shared Files & Richer Interactions",
    summary:
      "A month about depth — the people behind the degree, a proper file-sharing layer, and a gallery that finally feels alive.",
    overview:
      "June was about adding texture. The B.Tech journey grew real teeth — professor profiles, syllabi, and course detail you can actually click into — while a brand-new shared-file system gave the site a real way to host and serve documents on demand. Underneath, the database connection got steadier and the gallery learned a few new tricks, so the whole thing comes across a little more handcrafted than it did a month ago. The month closed on a quieter, more structural note — the changelog grew into per-month pages of its own, and a careful SEO pass made the site's structured data, crawl rules, and 404s read correctly to people and search engines alike.",
    stats: { commits: 13, files: 198 },
    changes: [
      {
        type: "added",
        title: "Professors behind the courses",
        description:
          "A new ProfessorModal sits right inside the syllabus view, so tapping a course now reveals the people teaching it and what else they cover — the academic story reads like more than a list of subjects.",
      },
      {
        type: "added",
        title: "Diagrams that explain themselves",
        description:
          "Project pages can now render flowcharts straight from text using Mermaid.js, turning architecture into something you can follow at a glance instead of imagining.",
      },
      {
        type: "added",
        title: "A real shared-file system",
        description:
          "A complete upload-and-manage layer for documents — APIs to create, update, delete, and fetch files, plus raw serving — so sharing a file is now a first-class feature rather than a workaround.",
      },
      {
        type: "added",
        title: "Motion that respects you",
        description:
          "New RevealSection and RevealCard wrappers bring gentle fade-up motion as you scroll, while quietly honoring reduced-motion preferences for anyone who'd rather skip the movement.",
      },
      {
        type: "added",
        title: "Gallery, in focus",
        description:
          "Images now open into a click-to-expand lightbox, so the gallery feels less like a static grid and more like something you actually browse.",
      },
      {
        type: "added",
        title: "Cleaner link previews",
        description:
          "An Open Graph image proxy lets external previews load properly, and the About page now shows live previews of the projects it points to.",
      },
      {
        type: "added",
        title: "A changelog with rooms of its own",
        description:
          "Every month now opens into its own page — the full story, the stats, and prev/next links between months, each with a dedicated Open Graph card. What used to be one long list is now something you can browse, bookmark, and share a single month of.",
      },
      {
        type: "improved",
        title: "A more semantic shell",
        description:
          "The main layout now wraps content in a proper <main> element, and link styling was tuned across the site for consistency and accessibility.",
      },
      {
        type: "improved",
        title: "One focused activity view",
        description:
          "Retired the heavier GitHub and LeetCode activity widgets in favor of a single, lighter coding-activity view — now with proper handling for zero-contribution days.",
      },
      {
        type: "improved",
        title: "Structured data crawlers can actually read",
        description:
          "All the JSON-LD — home, projects, videos, and changelog — now renders straight into the page's HTML instead of after it loads, so search engines pick up the structured data on the first request rather than missing it entirely.",
      },
      {
        type: "improved",
        title: "Robots and sitemap, set straight",
        description:
          "Collapsed the crawl rules into one unambiguous group, kept the admin area out of search for good, and normalized every sitemap date and URL so each lines up with the page's own canonical — quiet housekeeping that search engines reward.",
      },
      {
        type: "improved",
        title: "Error states that stay on-brand",
        description:
          "Main and admin error pages were refreshed so failures now present clearer fallback messaging and styling that still matches the overall portfolio experience.",
      },
      {
        type: "fixed",
        title: "Steadier database connections",
        description:
          "MongoDB connection handling was hardened with new utility helpers, making hiccups far less likely under load.",
      },
      {
        type: "fixed",
        title: "Pushes that don't stall",
        description:
          "Metric and tech-version refreshes moved into the pre-commit hook so they stop blocking pushes mid-flow.",
      },
      {
        type: "fixed",
        title: "A 404 that stays in character",
        description:
          "Unknown pages now land on a custom not-found screen that keeps the site's nav and footer instead of a bare fallback, and a stray duplicate viewport tag was cleared out so every page ships exactly one.",
      },
    ],
  },
  {
    month: "2026-05",
    publishedAt: "2026-05-20T10:18:56+05:30",
    title: "A Quiet, Deliberate Copy Refresh",
    summary:
      "Not every month ships a feature — one small, intentional pass to keep the Zenbase and internship story current.",
    overview:
      "Some months are about restraint. May was a single, deliberate edit — a careful pass over the experience copy so the Zenbase internship and earlier roles are described in a way that stays accurate and true to where things actually stand.",
    stats: { commits: 1, files: 7 },
    changes: [
      {
        type: "improved",
        title: "An honest experience story",
        description:
          "Refreshed the internship and previous Zenbase descriptions so the professional narrative reads current — small words, but they matter when someone's reading about your work.",
      },
    ],
  },
  {
    month: "2026-04",
    publishedAt: "2026-04-24T14:30:00+05:30",
    title: "Videos Go Live & the UI Gets a Design System",
    summary:
      "The biggest release in a while: a native videos section, a full move to design tokens, and accessibility cleaned up end to end.",
    overview:
      "April was a proper platform release. A whole videos experience went live — listing pages, detail pages, SEO, and social cards — while behind the scenes every hardcoded color migrated to semantic design tokens. Add native smooth scrolling and a sweep of accessibility fixes, and the site came out of the month noticeably more polished and a lot easier to keep that way.",
    stats: { commits: 13, files: 174 },
    changes: [
      {
        type: "added",
        title: "A videos section that lives here",
        description:
          "New /videos listing and detail pages, fully static-generated with SEO metadata, JSON-LD, OG images, and sitemap entries — a YouTube presence that lives natively on the site instead of linking away.",
      },
      {
        type: "added",
        title: "Experience you can see",
        description:
          "Experience pages gained a company-level image gallery, so each role can be shown rather than only described.",
      },
      {
        type: "added",
        title: "Calmer scrolling",
        description:
          "Native smooth scrolling was added for a more deliberate feel when moving through long pages.",
      },
      {
        type: "added",
        title: "A small personal note",
        description:
          "A poem section landed on the About page, with its own font styling — a little humanity between all the engineering.",
      },
      {
        type: "improved",
        title: "One source of truth for color",
        description:
          "Every neutral and gray Tailwind class was replaced with semantic design tokens, so theming is now consistent and changeable from a single place.",
      },
      {
        type: "improved",
        title: "Accessibility, taken seriously",
        description:
          "A focused round of a11y fixes across components tightened contrast, semantics, and focus handling.",
      },
      {
        type: "improved",
        title: "A homepage that leads with work",
        description:
          "Professional Experience replaced Skills on the homepage, with typography and font configurations refined throughout, and fresh projects and timeline events to keep things current.",
      },
      {
        type: "improved",
        title: "A footer that holds together",
        description:
          "The footer was rebuilt for better responsiveness, alignment, and clearer copy on every screen size.",
      },
    ],
  },
  {
    month: "2026-02",
    publishedAt: "2026-02-23T22:07:32+05:30",
    title: "Hardening the Foundations",
    summary:
      "An engineering-heavy month: validation everywhere, safer auth, and a codebase organized for the long haul.",
    overview:
      "February was the kind of month you don't see but everything depends on. Runtime environment validation and Zod schemas now guard every API route, a risky auth fallback was removed, and the whole codebase was reorganized with clean exports and centralized design tokens. Error and loading boundaries mean a single stumble no longer takes the page down with it.",
    stats: { commits: 20, files: 251 },
    changes: [
      {
        type: "added",
        title: "No more silent misconfiguration",
        description:
          "Environment variables are now validated at startup with Zod, and a documented example file spells out all fifteen required keys — the app tells you what's wrong instead of failing quietly.",
      },
      {
        type: "added",
        title: "Bad input caught at the door",
        description:
          "A central validations layer adds Zod request schemas across every API route, so malformed requests get rejected before they touch anything important.",
      },
      {
        type: "added",
        title: "A palette in one place",
        description:
          "Category and social-brand colors moved into a single theme constants file, making the palette consistent and easy to evolve.",
      },
      {
        type: "added",
        title: "A tidier module map",
        description:
          "Clean barrel exports for components, lib, models, types, and data made imports shorter and the codebase easier to navigate.",
      },
      {
        type: "improved",
        title: "A genuine security fix",
        description:
          "Removed the hardcoded JWT secret fallback and added proper auth middleware — the kind of change that matters even though nobody sees it.",
      },
      {
        type: "improved",
        title: "A stricter, kinder linter",
        description:
          "Adopted consistent type-only imports and upgraded the ESLint config (with Zod added) to keep the codebase honest as it grows.",
      },
      {
        type: "improved",
        title: "Less repetition, more reuse",
        description:
          "Extracted shared utilities and derived config from constants, including a dedicated Cloudinary config module.",
      },
      {
        type: "fixed",
        title: "Failures that degrade gracefully",
        description:
          "Added error and loading boundaries for both route groups, so when something breaks the page bends instead of shattering.",
      },
      {
        type: "fixed",
        title: "The right verb for the job",
        description:
          "Switched the visitor-count increment from GET to POST — a small correctness fix, since counting a visit changes state.",
      },
    ],
  },
  {
    month: "2026-01",
    publishedAt: "2026-01-29T04:56:40+05:30",
    title: "Routing, Open Graph & Smoother Navigation",
    summary:
      "Metadata and movement: dynamic social cards for every route, smooth scrolling, and proper breadcrumb navigation.",
    overview:
      "January went after the details that shape first impressions. A reusable Open Graph pipeline now generates social images for every route, navigation moved from a lone back button to proper breadcrumbs, and Lenis brought smooth scrolling site-wide. Small things on their own — but together, they're what make a site feel considered.",
    stats: { commits: 9, files: 58 },
    changes: [
      {
        type: "added",
        title: "Every link looks intentional",
        description:
          "A reusable template now generates Open Graph images for every route, so anything shared anywhere arrives looking designed rather than default.",
      },
      {
        type: "added",
        title: "Always know where you are",
        description:
          "Replaced the back button with a breadcrumb component, giving clearer context and a more reliable way to move around the site.",
      },
      {
        type: "added",
        title: "Smooth by default",
        description:
          "Integrated Lenis for buttery smooth scrolling, with editor settings tidied up alongside it.",
      },
      {
        type: "added",
        title: "More to the work story",
        description:
          "Added current-work links and richer experience details, with a more flexible link model for dynamic rendering.",
      },
      {
        type: "improved",
        title: "Complete social coverage",
        description:
          "Refactored Open Graph handling and SEO config, and restored the Twitter image export so previews are covered across platforms.",
      },
      {
        type: "fixed",
        title: "Cleaner project URLs",
        description:
          "Dropped the staging subdomain from project URLs so links point where they actually should.",
      },
    ],
  },
  {
    month: "2025-12",
    publishedAt: "2025-12-30T13:11:51+05:30",
    title: "The Big Build — Admin, Analytics & Growing Up",
    summary:
      "The most ambitious month yet: an admin system, cloud media, analytics, and a wave of new pages and content.",
    overview:
      "December was a sprint in the truest sense — dozens of commits that turned a portfolio into a platform. An authenticated admin system went in, Cloudinary took over media, Google Analytics and Clarity started listening, and a Spotify Now Playing widget gave the site a heartbeat. New About, Experience, and Colophon pages gave everything room to breathe. If one month defined the site, it was this one.",
    stats: { commits: 42, files: 346 },
    changes: [
      {
        type: "added",
        title: "Content management without code",
        description:
          "A full admin panel with authentication, session management, a dashboard, and a user-creation script — so the site can be updated without opening an editor.",
      },
      {
        type: "added",
        title: "Knowing how it's actually used",
        description:
          "Google Analytics, Search Console verification, and Microsoft Clarity were wired in for a real, honest view of how people move through the site.",
      },
      {
        type: "added",
        title: "A little heartbeat",
        description:
          "A live Spotify Now Playing widget, backed by the API with caching handled, so the site shows a sign of life beyond static text.",
      },
      {
        type: "added",
        title: "Real activity, surfaced",
        description:
          "GitHub API integration fetches the latest commits and commit dates, putting genuine development activity on display.",
      },
      {
        type: "added",
        title: "Room to tell the story",
        description:
          "Detailed experience pages with a timeline and carousel, a richer About section, and a new Colophon page covering the tech and design philosophy behind it all.",
      },
      {
        type: "added",
        title: "A home for the links",
        description:
          "A dedicated Links page pulled primary, social, and support links together, with a featured gallery carousel to lead with visuals.",
      },
      {
        type: "improved",
        title: "Media that just works",
        description:
          "Image handling now supports both static imports and string URLs across components, smoothing out the Cloudinary workflow.",
      },
      {
        type: "improved",
        title: "Consistency on autopilot",
        description:
          "Pre-commit hooks, CI/CD fixes, an ESLint migration, and a documentation cleanup brought order to the whole repository.",
      },
    ],
  },
  {
    month: "2025-11",
    publishedAt: "2025-11-29T13:47:43+05:30",
    title: "A Journey Worth Navigating",
    summary:
      "Built the journey timeline system, made it filterable, and tidied discovery with a smarter sitemap.",
    overview:
      "November was about telling the story of a path, not just listing the stops along it. The college journey was rebuilt as a proper timeline component with filtering, the sitemap was restructured to cover every page, and a Portfolio Evolution section began documenting the site's own history. A good amount of quiet maintenance kept everything tidy underneath.",
    stats: { commits: 14, files: 50 },
    changes: [
      {
        type: "added",
        title: "A journey you can filter",
        description:
          "Rebuilt the college journey as a dedicated, filterable timeline component with fresh event data and icons, so the path is easy to read and explore.",
      },
      {
        type: "added",
        title: "The site, documenting itself",
        description:
          "A new Portfolio Evolution section captures the site's version history, with links back to its earlier iterations.",
      },
      {
        type: "added",
        title: "A fuller record",
        description:
          "New travel and milestone events, refreshed EventCard styling, and new backend and frontend technologies added to the stack data.",
      },
      {
        type: "improved",
        title: "Nothing hides from search",
        description:
          "Restructured sitemap generation to include both static and dynamic project pages, so every page is discoverable.",
      },
      {
        type: "improved",
        title: "Smarter navigation",
        description:
          "The back button now accepts a destination, allowing direct navigation to specific routes instead of just stepping back.",
      },
      {
        type: "fixed",
        title: "Links that point true",
        description:
          "Updated the resume link and corrected the Webmark project's deployed URL after a domain change.",
      },
    ],
  },
  {
    month: "2025-10",
    publishedAt: "2025-10-29T22:05:16+05:30",
    title: "The College Journey Takes Shape",
    summary:
      "First real structure for the academic journey, plus unified experience data for consistent storytelling.",
    overview:
      "October laid the groundwork for one of the site's most personal sections. The first structured college-journey implementation arrived with its own timeline and categories, while experience data was pulled into one central source — so every role is told the same, consistent way.",
    stats: { commits: 5, files: 21 },
    changes: [
      {
        type: "added",
        title: "Mapping out the B.Tech years",
        description:
          "A College Journey section and timeline component to chart the academic path, with categorized events that hold together as a story.",
      },
      {
        type: "added",
        title: "One source for experience",
        description:
          "Added experience data and the Awadh logo, and refactored the Professional Experience component to read from a single source of truth.",
      },
      {
        type: "added",
        title: "OpenLearn, properly showcased",
        description:
          "Added the OpenLearn project with a full write-up and cover image, plus a tidier project card that leads with a focused set of features and stacks.",
      },
    ],
  },
  {
    month: "2025-07",
    publishedAt: "2025-07-26T00:57:57+05:30",
    title: "Gallery-First & a Sharper Visual Brand",
    summary:
      "Gallery interactions, refined social imagery, and a round of brand-consistency fixes.",
    overview:
      "July leaned into the visual side of things. A featured carousel brought the gallery forward, Open Graph and Twitter images were retuned for a more consistent look, and a handful of small fixes kept icons, links, and project details aligned. A large refactor pass tidied the structure holding it all up.",
    stats: { commits: 10, files: 182 },
    changes: [
      {
        type: "added",
        title: "Leading with the best work",
        description:
          "A FeaturedCarousel component brought the gallery's strongest images to the front of the page.",
      },
      {
        type: "added",
        title: "Share previews with polish",
        description:
          "Refined Open Graph and Twitter image styles for a more consistent, aesthetic preview wherever a link lands.",
      },
      {
        type: "added",
        title: "A refreshed project",
        description:
          "Updated the Blogger project details and improved how its tech stack is represented.",
      },
      {
        type: "improved",
        title: "Tidier underneath",
        description:
          "A broad refactor pass improved readability, maintainability, and performance across the codebase.",
      },
      {
        type: "fixed",
        title: "The small things, aligned",
        description:
          "Corrected the Cloudinary icon color and pointed the hackathon link to the right About section.",
      },
    ],
  },
  {
    month: "2025-04",
    publishedAt: "2025-04-21T04:08:20+05:30",
    title: "From One Page to Many",
    summary:
      "The first multi-page architecture — dedicated product pages, structured sections, and routing primitives.",
    overview:
      "April was where the portfolio stopped being a single page. Routing and a layout structure went in, the Webmark project got a full dedicated page, and a set of content pages gave the site somewhere to grow. There was even a draggable note, just for a bit of playfulness.",
    stats: { commits: 11, files: 73 },
    changes: [
      {
        type: "added",
        title: "A real structure to build on",
        description:
          "Introduced routing and a layout with Navbar, Home, Portfolio, and project pages — the skeleton everything since has hung on.",
      },
      {
        type: "added",
        title: "Somewhere to grow",
        description:
          "About, Blog, Contact, Now, Progress, and Resources pages, each with structured content and components.",
      },
      {
        type: "added",
        title: "Webmark, in full",
        description:
          "A complete project page for Webmark with overview, tech stack, gallery, and a development-journey section.",
      },
      {
        type: "added",
        title: "A playful touch",
        description:
          "A responsive draggable note with its own font styling and sensible visibility boundaries — a small bit of character.",
      },
      {
        type: "improved",
        title: "A sharper homepage",
        description:
          "Refined how the homepage renders, reordering sections and integrating reusable About, FeaturedProject, and LetsTalk components.",
      },
    ],
  },
  {
    month: "2025-03",
    publishedAt: "2025-03-27T20:33:06+05:30",
    title: "Where It All Started",
    summary:
      "The first commits — React, Tailwind, and the baseline the whole site grew from.",
    overview:
      "Every project has a day one, and this was it. March was the initial React and Tailwind setup, Vercel deployment config, and the first branding assets. Nothing fancy — just the seed that everything since has grown out of.",
    stats: { commits: 4, files: 15 },
    changes: [
      {
        type: "improved",
        title: "The first foundation",
        description:
          "Initial project setup with React, Tailwind CSS, and the first basic components — the very beginning.",
      },
      {
        type: "improved",
        title: "Deployable from day one",
        description:
          "Added Vercel configuration for URL rewrites, so the site could ship from the start.",
      },
      {
        type: "improved",
        title: "The start of an identity",
        description:
          "The first favicon and brand assets — small, but the beginning of how the site would look and feel.",
      },
    ],
  },
];

/** Find a single month's changelog by its ISO month slug (e.g. "2026-06"). */
export function getChangelogEntry(month: string): MonthlyChangelog | undefined {
  return monthlyChangelog.find((entry) => entry.month === month);
}

export function getAdjacentChangelog(month: string): {
  newer: MonthlyChangelog | null;
  older: MonthlyChangelog | null;
} {
  const index = monthlyChangelog.findIndex((entry) => entry.month === month);
  if (index === -1) return { newer: null, older: null };
  return {
    newer: index > 0 ? monthlyChangelog[index - 1] : null,
    older:
      index < monthlyChangelog.length - 1 ? monthlyChangelog[index + 1] : null,
  };
}
