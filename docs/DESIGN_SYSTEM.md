# Design system

## Web tokens

Source of truth: `src/styles/globals.css`. Tailwind maps those CSS variables in `tailwind.config.ts`. shadcn-style aliases live in `components.json`.

Theme follows `data-theme` on `<html>`, set by `src/lib/color-scheme.ts`:

- Saved lamp choice in `localStorage` key `portfolio-theme` wins.
- Otherwise light from 06:00 through 17:59 local time, dark overnight.
- Bootstrap script in the root layout runs before paint.

Default `:root` tokens are the dark palette. `:root[data-theme="light"]` overrides them. Tailwind `darkMode` is the selector `[data-theme='dark']`. A custom `light:` variant matches `[data-theme='light']`.

Important tokens:

- Surfaces: `--background`, `--foreground`, `--card`, `--muted`, `--border`
- Brand accent: `--ring` (teal). `--accent` is a zinc surface, not the brand color. Tailwind `brand` maps to `--ring`.
- Status: `--info`, `--warning`, `--success`, `--danger`
- Radius: `--radius` (`0.5rem`)
- Header: `--header-height`, `--header-sky-depth`
- Activity ramps: `--contrib-github-*`, `--contrib-leetcode-*`, `--contrib-gym-*`
- Muscle colors: `--muscle-chest` … `--muscle-cardio`
- Gym rings: `--ring-sessions`, `--ring-groups`, `--ring-time`
- Media scrim: `--media-accent` (defined on `:root` only; light theme inherits the dark value)

Hex helpers for OG images and third-party libs: `BRAND_ACCENT_HEX` (`#00adb5`) and `BACKGROUND_HEX` (`#000000`) in `src/constants/brand.ts`. Contribution ramps in that file are CSS variables keyed off `data-theme`. A comment there still says “system color scheme.”

When a new color must change with theme, define it on both `:root` and `:root[data-theme="light"]`.

Tailwind container max width is `57rem` at `xl`. Extra breakpoint: `xs` at `380px`. `sm` is overridden to `500px`.

Fonts (`src/components/ui/fonts.ts`): Outfit (`--font-sans`), League Spartan (`--font-ubuntu`), and Lora (`--font-poem`). Loaded as CSS variables on `<body>`. The home signature uses a one-off `Dancing_Script` in `src/components/sections/about-section.tsx`. Headings use `font-ubuntu`. Long-form writing uses `font-poem`.

## Component layers

| Layer | Path | Role |
| --- | --- | --- |
| Primitives | `src/components/ui` | Button, Input, Label, Card, Sheet, Skeleton, Tooltip, SkipContent |
| Layout | `src/components/layout` | Site header, nav, footer, theme lamp |
| Shared | `src/components/shared` | Page header/banner, breadcrumbs, PageLoader, motion wrappers |
| Sections | `src/components/sections` | Home/about blocks |
| Features | `src/components/features` | Domain UI for public and some admin editors |
| Admin | `src/components/admin` | Navbar, dashboard cards, protected route, gym/habit section nav |
| SEO / analytics | `src/components/seo`, `src/components/analytics` | JSON-LD and trackers |

Reuse `PageLoader` and `Skeleton` for loading. Admin async lists use `AdminLoadingState` / `AdminErrorState`. Destructive actions use `AdminConfirmDialog`.

Focus style class used in admin section nav: `el-focus-styles` in `globals.css`.

## Layout and interaction

- Public pages in `(main)` use sticky `SiteHeader` and `Footer`.
- On `/`, the header stays hidden until the visitor scrolls past about 30% of the viewport, then becomes a frosted bar (`src/components/layout/site-header.tsx`).
- Admin uses the same `SiteHeader` with `variant="admin"` and admin nav items.
- Public desktop nav starts at `sm` (500px). Admin desktop nav starts at `lg`, because the admin link list is longer (`src/components/layout/nav/index.tsx`).
- Theme lamp is fixed at the top-right of every page, including admin. Below 1168px only the cord and weight show (`src/components/layout/theme-lamp.module.css`).
- Changelog has its own layout and still mounts the lamp. `/links`, `/places`, `/timeline`, `/gists/[slug]`, and `/diagrams/[slug]` sit outside `(main)` and bring little or no site chrome.
- Header sky (clouds/sun or stars/moon) is decorative and ignores pointer events. Motion stops under `prefers-reduced-motion`.
- `RootProviders` sets Framer Motion `reducedMotion="user"`.
- Markdown article styles: `src/styles/markdown.css`.

## Accessibility patterns in code

- Skip link: `SkipContent` targeting `#main-content` on `(main)`, changelog, and signed-in admin.
- Standalone routes `/links`, `/places`, `/timeline`, `/gists/[slug]`, and `/diagrams/[slug]` currently have neither `SkipContent` nor `#main-content`.
- Signed-out admin login mounts `SkipContent` and has no `#main-content` target. Signed-in admin uses a `div#main-content`.
- Shared focus class: `el-focus-styles`. Inline text links: `link-inline`. Admin fields use `AdminFieldScope` and `body.admin-fields`.
- Public and admin `NavItem` do not set `aria-current`. `Input` defaults `autoComplete="off"`; the login form overrides that.
- iOS animations use `.snappy` and do not read `accessibilityReduceMotion`.
- `ThemeLamp` `aria-label` is always `"Light mode"`. Pressed state is `aria-pressed`.
- `useColorScheme` SSR snapshot is always `"dark"`.
- Admin layout is `noindex`.
- Login form uses labels, `aria-label="Admin sign in"`, and `role="alert"` for errors.
- Habit rows that toggle are keyboard-activable in the tracker UI.
- Viewport allows user scaling up to 3.
- `RootProviders` sets Framer Motion `reducedMotion="user"`. Global CSS also shortens animation under `prefers-reduced-motion`.

This is not a formal WCAG audit. New first-class pages should include a skip target and `#main-content`. New UI should keep labels, focus rings, and reduced-motion behavior.

## iOS visual language

`ios/Admin/Core/AdminTheme.swift`:

- Always dark (`preferredColorScheme(.dark)` and `UIUserInterfaceStyle` Dark).
- Black background, white text.
- Card radius 22, row radius 16.
- Accent catalog: light sRGB `(0, 0.456, 0.480)`, dark sRGB `(0, 0.678, 0.710)`.
- Glass buttons on iOS 26, bordered buttons earlier. iOS 26 also sets `tabBarMinimizeBehavior(.onScrollDown)`.
- Haptics on success/warning.
- System SF type. Web admin can be light or dark; iOS stays dark.

iOS does not implement the web lamp, light theme, or public site chrome. Muscle group tints in `GymViews.swift` approximate the web CSS colors.

## Consistency rules for UI work

- Web: use existing CSS variables and Tailwind tokens. Do not introduce a second palette.
- Public and web admin share header, container, loader, and theme.
- Admin web and iOS must keep the same fields, labels’ meaning, and validation even when the chrome differs.
- If you add an admin section on the web, add the matching iOS destination and update [ADMIN_PLATFORM.md](ADMIN_PLATFORM.md).
- Loading states should match content shape. Do not invent a one-off spinner if `PageLoader` or the iOS `AdminLoadGate` already fits.
