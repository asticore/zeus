---
name: web
description: Build or check a web page against Google's guidance - Core Web Vitals, Search Essentials, accessibility.
argument-hint: "[url]"
disable-model-invocation: true
---

# Web pages that meet Google's guidance

Use this for any change that ships HTML to a browser. Sources are listed at the end.
Thresholds change: check the source pages before you rely on a number, and update this file.

## Check (T0 first)

```
node <plugin-root>/scripts/web-check.mjs <url>        # phone and desktop
npx lighthouse <url> --only-categories=performance,accessibility,best-practices,seo --quiet  # optional, deeper
```

`web-check.mjs` measures lab LCP and CLS, long tasks, and runs the SEO and accessibility checks below.
It runs axe-core too when the project has it installed. Lab numbers are a guide. Field data
(Chrome UX Report, Search Console) decides how Google sees the page.

## Core Web Vitals

"Good" means at least 75% of page views meet the threshold, on phone and desktop separately.

| Metric | Good | Poor | Usual fixes |
|--------|------|------|-------------|
| LCP, Largest Contentful Paint | 2.5 s or less | over 4 s | Serve the LCP image in the HTML (not from JS), `fetchpriority="high"` on it, never `loading="lazy"` on it, compress and size images, cut render-blocking CSS and JS, fast server and CDN. |
| INP, Interaction to Next Paint | 200 ms or less | over 500 ms | Ship less JS, split long tasks (over 50 ms), defer third-party scripts, keep event handlers small, avoid big re-renders on input. |
| CLS, Cumulative Layout Shift | 0.1 or less | over 0.25 | `width` and `height` (or `aspect-ratio`) on images, video and embeds, reserve space for ads and late content, `font-display: swap` with matched fallback metrics, no content inserted above what the user is reading. |

Also: keep pages eligible for the back/forward cache (no `unload` handlers, no `Cache-Control: no-store` on HTML unless needed).

## Search Essentials

Technical floor:

- Googlebot can fetch the page: not blocked in `robots.txt`, returns HTTP 200, no login wall.
- The main content is in the rendered HTML as text, not only in images or canvas.
- Use `noindex` only on purpose. One canonical URL per page (`<link rel="canonical">`).

On the page:

- A unique, descriptive `<title>` and a `<meta name="description">` that matches the content.
- `<html lang>`, `<meta name="viewport" content="width=device-width, initial-scale=1">`.
- Headings that describe the sections. Descriptive link text, not "click here".
- `alt` text on meaningful images. Real `<a href>` links so crawlers can follow them.
- HTTPS. No intrusive interstitials that cover the content on phones.
- Mobile-first indexing: the phone view must hold the same content and structured data as desktop.
- Structured data in JSON-LD, only for content visible on the page, validated with the Rich Results Test.
- A `sitemap.xml` for sites with more than a handful of pages.

Content:

- Write for people first. The page should answer what the visitor came for, with first-hand detail.
- AI-written text is allowed when it is helpful and checked. Fact-check every AI-written claim,
  title, meta description, alt text and structured data field before publishing.
- Many near-identical pages made to rank break the scaled content abuse policy. So do doorway
  pages, hidden text, keyword stuffing, cloaking, sneaky redirects and link schemes.

## Accessibility (WCAG 2.2 AA)

- Text contrast 4.5:1 (3:1 for large text and UI parts). Visible focus on every control.
- Native elements first: `button`, `a`, `label`, `input`. Every input has a label.
- Full keyboard path, logical order, no traps. Targets at least 24 by 24 CSS px.
- Respect `prefers-reduced-motion`. Do not convey meaning by color alone.

## Report

```
web    phone LCP 1.9 s, CLS 0.02, 0 long tasks; desktop ok; seo 0 fail; a11y 0 serious (axe)
```

## Sources

- Core Web Vitals thresholds: <https://web.dev/articles/defining-core-web-vitals-thresholds>
- Web Vitals overview: <https://web.dev/articles/vitals>
- Search Essentials and spam policies: <https://developers.google.com/search/docs/essentials/spam-policies>
- AI content guidance: <https://developers.google.com/search/docs/fundamentals/using-gen-ai-content>
- WCAG 2.2: <https://www.w3.org/TR/WCAG22/>
