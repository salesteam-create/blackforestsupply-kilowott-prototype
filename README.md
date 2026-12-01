# Blackforest Supply website prototype

Presales prototype by Kilowott for Blackforest Supply (thebfsupply.com). It shows, in five linked screens, how a rebuilt site fixes the issues in the website review: no proof, missing pillar pages, a single generic form and weak SEO/AEO foundations.

## Screens

| # | Page | File | Fixes |
|---|------|------|-------|
| 1 | Homepage | `site/index.html` | Proof strip, four linked pillars, data center callout, featured case study, testimonials, process, real markets, spec library, contact in header |
| 2 | Data Center Evolution | `site/data-centers.html` | Biggest market now has a full page: lifecycle stages, reasons, systems, case study, FAQ with schema, quote CTA |
| 3 | Product category (Air & Water Barriers) | `site/air-water-barriers.html` | What it is, where it's used, system comparison with lead times, brands, gated spec downloads, FAQ |
| 4 | Case study template | `site/case-study.html` | Challenge, approach, systems supplied, outcome metrics, testimonial |
| 5 | Request a Quote | `site/request-a-quote.html` | Four-step form: project type, products, location and timing, drawing upload, contact |

Open `site/index.html` in a browser, or host the `site/` folder on any static host. A "Prototype screens" button (bottom left) jumps between the five screens. Links to pages outside the prototype scope show a short notice instead of a dead link, so the full sitemap is still visible in the header and footer.

## Placeholders to replace before launch

Everything tagged **Sample** on the page is placeholder content: stats, manufacturer logos, the case study, testimonials and lead times. The phone number (555 number) and email are also placeholders. The `noindex` meta tag in `build.py` must be removed at launch.

## Editing

Source lives in `src/` (pages, shared header/footer partials, CSS, JS, images). After editing, rebuild:

```bash
python3 build.py
```

Brand: gold `#B8955A`, near-black `#141412`, forest green `#1E2A20`, cream `#F4F1EB`; Cormorant Garamond for headings and DM Sans for body text, all taken from the live site. Images are Blackforest Supply's own, from the current site.
