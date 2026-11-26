# SEO, GEO and AEO implementation plan

## Goal 1 — Establish an evidence-based baseline

- Preserve the confirmed 74 canonical sitemap URLs.
- Treat the Search Console counts as symptoms until affected example URLs are exported.
- Do not block `/_next/image`, `/_next/static`, or `/_next/data` without URL-level evidence.

**Success measure:** every future indexing action maps to verified affected URLs and a reproducible cause.

## Goal 2 — Consolidate every public URL to one canonical version

- Standardize routes without trailing slashes across static and dynamic pages.
- Redirect `www.aureummall.info` to `https://aureummall.info`.
- Keep legacy WordPress redirects intact.

**Success measure:** alternate host and trailing-slash URLs permanently redirect to the non-www, slashless canonical URL.

## Goal 3 — Make sitemap signals trustworthy

- Keep only indexable canonical routes.
- Remove generated current dates from unchanged static URLs.
- Retain real publication dates for news articles.

**Success measure:** sitemap dates reflect actual content events rather than every request or build.

## Goal 4 — Protect crawlability and rendering

- Keep Next.js image, CSS, JavaScript, and rendering resources crawlable.
- Preserve the existing exclusions for API routes and the noindex thank-you page.

**Success measure:** Google can render the same meaningful page experience as users.

## Goal 5 — Strengthen local and geographic entity signals

- Publish verified sales-office hours in visible page content and structured data.
- Connect the sales-office entity to its Lahore service area, address, phone, email, and parent organization.
- Add a structured `hasMap` URL only after the public Google Maps place URL or Place ID is verified.

**Success measure:** visible business details and machine-readable entity details remain consistent.

## Goal 6 — Improve answer-engine clarity

- Use the approved plain-language Aureum proposition in the global website entity.
- Keep FAQ schema only where the exact questions and answers are visible on the page.
- Remove unverified inventory availability from offer markup.
- Link articles to the global Aureum entity, include their cover image, and show a visible organizational byline.
- Keep all article FAQ schema answers identical to the visible article answers.
- Normalize the legacy “Aureum Mall & Residency” name to “Aureum Mall & Residences” in article output.
- Preserve valid breadcrumb and video structured data.

**Success measure:** search and answer engines can identify what Aureum is, where it is, what it offers, and how to visit or contact it.

## Goal 7 — Deploy, validate, and monitor

1. Run a production build and inspect generated routes.
2. Mirror the non-www redirect in the production HTTPS/Plesk configuration.
3. Verify representative canonical, trailing-slash, www, sitemap, robots, and structured-data responses after deployment.
4. Submit the sitemap and validate fixes in Search Console.
5. Export sample URLs from the 1,499 discovered, 38 crawled-not-indexed, and 4 duplicate groups before any further robots or routing change.
6. Source, qualify, or remove unsupported investment-return and market-performance claims during the editorial review.
7. Review coverage and canonical trends weekly for four weeks; avoid promising a fixed recovery timeline.

**Success measure:** canonical variants consolidate, valid indexed pages remain stable, and any remaining exclusion is tied to a verified URL pattern.

## Implemented files

- `next.config.mjs`
- `tsconfig.json`
- `docker-compose.production.yml`
- `ops/nginx/aureum.conf`
- `docs/HOSTINGER-DOCKER-PRODUCTION.md`
- `src/app/sitemap.ts`
- `src/lib/site.ts`
- `src/features/content-seo/components/SiteSchema.tsx`
- `src/features/content-seo/components/PageSchemas.tsx`
- `src/features/content-seo/components/OfferSchema.tsx`
- `src/features/trust-location/components/TrustLocationExperience.tsx`
- `src/app/news/[slug]/page.tsx`
- `src/features/news/posts.ts`
- `src/features/news/posts.json`

## Remaining evidence gates

- Search Console example URLs are required before attributing the 1,499 exclusions to a URL pattern or changing `robots.txt`.
- A stable Google Maps place URL or Place ID is required before adding `hasMap` to structured data.
- Production HTTPS/Plesk routing must mirror the non-www redirect in the repository Nginx template.
- The developer organization relationship and ownership of sales contact details must be verified before adding a separate developer entity.

