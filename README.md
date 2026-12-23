# Chef Surendra Rawat Portfolio Website

Official portfolio website for **Chef Surendra Rawat**, Executive Chef at India Palace Restaurant in Wheaton, Illinois. Live at [chefsurendrarawat.com](https://chefsurendrarawat.com).

## Architecture and Stack

- **Astro 5 (Static Output)**: Pre-rendered static HTML with minimal client JavaScript (`~6 KB` total bundle).
- **Tailwind CSS 4**: Himalayan Snow-White (`#FAFCFE`) and Glacial-Blue (`#F2F7FB` / `#EDF4FA`) design system with `Cormorant Garamond` and `Plus Jakarta Sans`.
- **Sanity CMS v3**: Headless content management for recipes, timeline milestones, awards, press articles, reviews, videos, blog posts, and site settings.
- **Automated Daily Content Sync**:
  - **YouTube Channel RSS (`src/lib/youtube.ts`)**: Automatically pulls the latest uploads from `@ChefSurendraRawat` at build time with zero API keys required and merges them with curated Sanity videos.
  - **Live Google Reviews (`src/lib/googleReviews.ts`)**: Supports live Google Places API v1 reviews with reviewer avatars when `GOOGLE_PLACES_API_KEY` and `GOOGLE_PLACE_ID` are set in Vercel, falling back cleanly to Sanity reviews.
  - **GitHub Actions Cron (`.github/workflows/daily-rebuild.yml`)**: Triggers a fresh daily Vercel rebuild at 6:00 AM CST via `VERCEL_DEPLOY_HOOK_URL`.
- **Installable PWA**: Configured with `public/manifest.json`, `public/sw.js`, PNG app icons (`192x192`, `512x512`, `180x180`), SVG favicon, and custom `1200x630` OpenGraph banner.
- **SEO and Structured Data**: Dynamic `sitemap.xml` (`src/pages/sitemap.xml.ts`), `robots.txt`, canonical tags, `hreflang`, OpenGraph, Twitter Cards, and JSON-LD (`Person`, `Restaurant`, `WebSite`, `BreadcrumbList`, `FAQPage`, `Recipe`, `Book`, `VideoObject`, `Article`, `ProfessionalService`).

## Project Structure

```text
├── .github/workflows/daily-rebuild.yml   # Daily automated content rebuild cron
├── public/
│   ├── images/                           # Optimized WebP assets (restaurant, logos, book, ACF)
│   ├── studio/index.html                 # Hidden /studio redirect (noindex) for Chef CMS
│   ├── manifest.json                     # PWA Web App Manifest
│   ├── sw.js                             # PWA Service Worker
│   ├── og-image.jpg                      # 1200x630 OpenGraph social preview
│   └── robots.txt                        # Crawler rules (disallows /studio/)
├── src/
│   ├── components/                       # Header, Hero, RestaurantShowcase, ACF, RecipeModal, YouTubeFacade, Footer
│   ├── layouts/Layout.astro              # Base HTML, SEO graph, View Transitions, Lightbox, PWA SW
│   ├── lib/                              # sanity.ts, queries.ts, youtube.ts (live RSS), googleReviews.ts
│   ├── pages/                            # All routes + dynamic sitemap.xml.ts
│   └── styles/global.css                 # Design tokens, scroll-driven motion, dialogs, accordions
├── studio/                               # Sanity Studio v3 schemas & config
├── astro.config.mjs                      # Static Astro build configuration
└── vercel.json                           # Hardened HTTP security & caching headers
```

## Private Chef CMS Portal

The CMS portal is intentionally hidden from public navigation and search engines (`robots.txt` + `X-Robots-Tag: noindex, nofollow`).

- **Direct Portal URL**: `https://chefsurendrarawat.com/studio` (redirects to `https://chef-surendra-rawat.sanity.studio`)
- **Sanity Project ID**: `fojtkp1x` · **Dataset**: `production`
- **Access Control**: Managed via Sanity.io OAuth at `https://www.sanity.io/manage/personal/project/fojtkp1x/members`.

## Automated Daily Sync Setup (Optional Environment Variables)

1. **Daily Auto-Rebuild**: Create a Vercel Deploy Hook (`Project Settings > Git > Deploy Hooks`) and save it as a GitHub Actions repository secret named `VERCEL_DEPLOY_HOOK_URL`.
2. **Live Google Reviews**: To pull real-time Google Maps reviews and reviewer photos daily, add `GOOGLE_PLACES_API_KEY` and `GOOGLE_PLACE_ID` to Vercel Project Environment Variables.

## Local Development

```bash
npm install
npm run dev       # Development server at http://localhost:4321
npm run build     # Production static build to dist/
npm run preview   # Preview built site locally
```

## Security Posture

- **Static Attack Surface**: Zero server runtime, zero database credentials in client code, zero exposed API routes.
- **Hardened HTTP Headers (`vercel.json`)**: Strict Content-Security-Policy with `frame-ancestors 'none'`, `form-action` locked to Formspree, `upgrade-insecure-requests`, HSTS preload, `COOP`, `CORP`, `nosniff`, and locked `Permissions-Policy`.
- **Spam Protection**: Honeypot `_gotcha` field and AJAX Formspree submission with strict client validation.
- **Private Repository**: Source repository is restricted to private access on GitHub.

Built by [withHarsh.com](https://withharsh.com).
