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
| 6 | About & Team | `site/about.html` | Story and mission, four values, team (placeholder profiles), service area and HQ |

Open `site/index.html` in a browser, or host the `site/` folder on any static host. A "Prototype screens" button (bottom left) jumps between the five screens. Links to pages outside the prototype scope show a short notice instead of a dead link, so the full sitemap is still visible in the header and footer.

## Placeholders to replace before launch

Everything tagged **Sample** on the page is placeholder content: stats, manufacturer logos, the case study, testimonials and lead times. The phone number (555 number) and email are also placeholders. The `noindex` meta tag in `build.py` must be removed at launch.

## Editing

Source lives in `src/` (pages, shared header/footer partials, CSS, JS, images). After editing, rebuild:

```bash
python3 build.py
```

## Visual direction (v2)

- **Palette "Evergreen & Signal":** evergreen ink `#0A1814`, forest `#0D241D`, moss `#2F6A52`, mint mist `#EEF5F0`, warm paper `#F7F6F1`, with signal chartreuse `#C8F25A` reserved for actions.
- **Type:** Inter Tight for headlines and UI, Instrument Serif italic for accent words (Google Fonts).
- **Signature motif:** topographic contour lines (`src/assets/img/topo-*.svg`), soft drifting light and a fine film grain.
- **Motion:** slow crossfading hero slideshow with Ken Burns zoom, blur-up reveals, scroll-lit statement, sticky data center story, gentle parallax, count-up stats and page transitions. All motion is switched off for visitors who prefer reduced motion.
- **Photography:** free-to-use images from Unsplash (Unsplash License), stored locally in `src/assets/img`. Replace with Blackforest Supply's own project photography where available.
