# Blackforest Supply website prototype

Presales prototype by Kilowott for Blackforest Supply (thebfsupply.com). It shows, in five linked screens, how a rebuilt site fixes the issues in the website review: no proof, missing pillar pages, a single generic form and weak SEO/AEO foundations.

## Scope (client brief)

Lead-generation site for a distributor of commercial building exterior systems (ATAS, Central States, CENTRIA, S-5!). Buyers are GCs, contractors and metal building builders. No ecommerce, no SKU pages.

| Page | File | What it does |
|---|---|---|
| Home | `site/index.html` | Positioning, brands, product categories, who we serve, why buy here, testimonials, quote CTAs |
| Category: Metal Roofing | `site/metal-roofing.html` | Overview, products and specs with lead times, brands, downloads, FAQ, **own quote form** |
| Category: Metal Wall Panels | `site/metal-wall-panels.html` | Same template |
| Category: Roof Attachments & Snow Retention | `site/roof-attachments-snow-retention.html` | Same template |
| About | `site/about.html` | Story, mission, values, team, service area |
| Contact | `site/contact.html` | General quote/contact form, contact details |
| Data Center Evolution | `site/data-centers.html` | Existing service kept from the current site: lifecycle, systems, case study, FAQ |
| Case study | `site/case-study.html` | Project story template (sample content) |

### Category pages scale from one template

Category pages are generated from `src/templates/category.html` and `src/data/categories.json`. To add a category, add one entry to the JSON file (name, slug, copy, products, brands, downloads, FAQ, image) and run `python3 build.py`. Each generated page gets its own SEO title, FAQ schema and a quote form tagged with that category.

### Lead tracking

Every quote form carries hidden fields filled by `src/assets/js/main.js`: form name, product category, page, landing page, referrer, UTM source/medium/campaign/term/content, Google Ads click ID (gclid) and first-touch source. Form submissions, phone clicks and email clicks are pushed to `dataLayer` for Google Tag Manager, GA4 and Google Ads conversion tracking. In the prototype, a confirmation panel shows what was captured. Try: `metal-roofing.html?utm_source=google&utm_medium=cpc&utm_campaign=test&gclid=TEST` then submit the form.

## Placeholders to replace before launch

Everything tagged **Sample** on the page is placeholder content: stats, manufacturer logos, the case study, testimonials and lead times. The phone number (555 number) and email are also placeholders. The `noindex` meta tag in `build.py` must be removed at launch.

## Editing

Source lives in `src/` (pages, shared header/footer partials, CSS, JS, images). After editing, rebuild:

```bash
python3 build.py
```

## Visual direction (v2)

- **Palette "Evergreen & Signal":** evergreen ink `#0A1814`, forest `#0D241D`, moss `#2F6A52`, mint mist `#EEF5F0`, warm paper `#F7F6F1`, with signal chartreuse `#C8F25A` reserved for actions.
- **Type:** Inter Tight throughout (Google Fonts); accent words are set apart by colour, not a second typeface.
- **Signature motif:** topographic contour lines (`src/assets/img/topo-*.svg`), soft drifting light and a fine film grain.
- **Motion:** slow crossfading hero slideshow with Ken Burns zoom, blur-up reveals, scroll-lit statement, sticky data center story, gentle parallax, count-up stats and page transitions. All motion is switched off for visitors who prefer reduced motion.
- **Photography:** free-to-use images from Unsplash (Unsplash License), stored locally in `src/assets/img`. Replace with Blackforest Supply's own project photography where available.

## Publishing to GitHub Pages

`.github/workflows/pages.yml` rebuilds the site with `python3 build.py` and publishes the `site/` folder on every push to `claude/amazing-edison-kg8awg` (or manually from the Actions tab).

One-time setup: **Settings > Pages > Build and deployment > Source: GitHub Actions**. The site will then be at `https://salesteam-create.github.io/blackforestsupply-kilowott-prototype/`.

Note: the repository is public, so the Pages site is publicly reachable. Pages carry a `noindex` tag so search engines do not list them.
