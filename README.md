# GDG Agentic AI Workshop Website

A single-page, configuration-driven website for the **Build the Future with Agentic AI** workshop hosted by **GDG on Campus — MANIT**.

Built with **Next.js (App Router)**, **React**, **strict TypeScript**, **Tailwind CSS v4**, **Motion**, **GSAP + ScrollTrigger**, **Lucide React**, and **Zod** build-time configuration validation.

## Features

- **Single source of truth** under `src/config/` validated with Zod at build time.
- **Honest empty / TBA states** — no fabricated dates, speakers, sponsors, links, or fees.
- **Optimized, GPU-friendly animations**:
  - Motion for entrances, active nav indicator, mobile menu, and FAQ accordion.
  - GSAP + ScrollTrigger exclusively for the Learning Journey rail and the desktop-only pinned Workshop Experience section (never sharing elements with Motion).
  - Canvas 2D constellation particles with capped DPR (`1.5`), reduced mobile count, offscreen `IntersectionObserver` pause, and hidden-tab pause.
  - CSS-only ambient glow, float, and SVG dash-flow paths.
  - Fine-pointer-only cursor spotlight and subtle tilt using `requestAnimationFrame` with zero React re-renders.
  - Full `prefers-reduced-motion` compliance.
- **IST (`Asia/Kolkata`) dates & `.ics` calendar export** once confirmed.
- **Strict Unstop registration state machine** (`soon`, `open`, `closed`, `full`) — a passed deadline automatically becomes `closed`, and `open` without a valid `unstop.com` URL fails Zod validation.
- **Cloudinary image support** via `SmartImage` with automatic local placeholder fallback.
- **SEO & Accessibility**: semantic landmarks, single H1, skip link, 44 px touch targets, `sitemap.xml`, `robots.txt`, dynamic Open Graph image, conditional Event JSON-LD, custom `404` & `error` pages.
- **Security headers** configured in `next.config.ts`. No tracking scripts by default.

## Editing Content

Update files inside `src/config/` without touching React components:

| File | Purpose |
| --- | --- |
| `src/config/event.ts` | Title, college, ISO 8601 dates (`+05:30`), Unstop URL, status, venue, contact, prerequisites, setup checklist, post-event links |
| `src/config/topics.ts` | Editable 12-module Learning Journey & `isConfirmedSyllabus` flag |
| `src/config/projects.ts` | Sample project ideas & `isSampleIdeas` flag |
| `src/config/speakers.ts` | Confirmed speakers & mentors (only shown when `consentConfirmed: true`) |
| `src/config/schedule.ts` | Workshop timeline (displays `TBA` until timings are added) |
| `src/config/sponsors.ts` | Sponsors by category (`title`, `technology`, `community`, `supporting`) |
| `src/config/faqs.ts` | FAQ entries (`answer: null` displays `"Details will be announced soon"`) |
| `src/config/navigation.ts` | Navbar section links |
| `src/config/media.ts` | Gallery photos (hidden until `consentConfirmed: true` entries exist) |

### Official GDG Brand Assets

Replace `GdgLogoPlaceholder` in `src/components/ui/BrandIcons.tsx` (or wire `event.gdgLogoPublicId` with Cloudinary) only with **official, unmodified GDG logo assets** following the GDG brand guidelines.

## Environment Variables

Copy `.env.example` to `.env.local`:

```env
NEXT_PUBLIC_SITE_URL=https://your-domain.vercel.app
NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME=
```

Only public variables are used. Never store API secrets or credentials in `NEXT_PUBLIC_*` variables.

## Local Development & Verification

```bash
npm install
npm run dev
```

Checks:

```bash
npm run typecheck
npm run lint
npm run build
npx playwright install chromium   # one-time
npm run test:e2e
```

## Deploying on Vercel

1. Push the repository to GitHub/GitLab.
2. Import the project in [Vercel](https://vercel.com).
3. Set `NEXT_PUBLIC_SITE_URL` (and optionally `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME`) in Project Settings → Environment Variables.
4. Deploy. All routes are statically generated wherever possible.
