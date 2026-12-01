"""Builds the static prototype into ./site from ./src.

- Pages in src/pages use {{HEAD}}, {{HEADER}} and {{FOOTER}} placeholders so the
  header and footer stay identical across screens while each page keeps its own
  title, meta description, canonical URL and structured data.
- Product category pages are generated from ONE template
  (src/templates/category.html) and ONE data file (src/data/categories.json).
  Adding a category = adding one entry to the JSON file and rebuilding.

Usage: python3 build.py
"""
import html as h
import json
import re
import shutil
from pathlib import Path

ROOT = Path(__file__).parent
SRC = ROOT / "src"
OUT = ROOT / "site"

HEAD = """<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#0a1814">
<script>document.documentElement.classList.add('js')</script>
<meta name="robots" content="noindex, nofollow"><!-- prototype only: remove at launch -->
<link rel="icon" type="image/png" href="assets/img/favicon.png">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;0,700;1,500;1,600&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/css/styles.css">"""

ICON = '<svg class="icon"><use href="#{}"/></svg>'


def esc(s):
    return h.escape(s, quote=True)


def render_category(tpl, c, all_cats):
    """Fill the category template with one category's data."""
    rows = "\n".join(
        f'            <tr><td><b>{esc(p["name"])}</b></td><td>{esc(p["use"])}</td><td>{esc(p["spec"])}</td>'
        f'<td><span class="pill{" fast" if p.get("fast") else ""}">{esc(p["lead"])}</span></td></tr>'
        for p in c["products"])
    brands = "\n".join(
        f'        <div class="brand-card"><span class="wm">{esc(b["name"])}</span><p>{esc(b["line"])}</p></div>'
        for b in c["brands"])
    apps = "".join(f'<span>{esc(a)}</span>' for a in c["applications"])
    docs = "\n".join(
        f'        <li class="doc"><span class="doc-ico">{d["type"]}</span><div><b>{esc(d["name"])}</b><small>{esc(d["meta"])}</small></div>'
        f'<a href="#" data-download="{esc(d["name"])}" aria-label="Download {esc(d["name"])}">{ICON.format("i-download")}</a></li>'
        for d in c["downloads"])
    faq_html = "\n".join(
        f'        <details{" open" if i == 0 else ""}><summary>{esc(q["q"])}<span class="pm">{ICON.format("i-plus")}</span></summary>'
        f'<div class="answer"><p>{esc(q["a"])}</p></div></details>'
        for i, q in enumerate(c["faq"]))
    faq_ld = json.dumps([{"@type": "Question", "name": q["q"], "acceptedAnswer": {"@type": "Answer", "text": q["a"]}} for q in c["faq"]])
    product_opts = "".join(
        f'<label class="opt small"><input type="checkbox" name="products" value="{esc(p["name"])}"><span>{esc(p["name"])}</span></label>'
        for p in c["products"])
    brand_opts = "".join(f'<option>{esc(b["name"])}</option>' for b in c["brands"]) + "<option>No preference</option>"
    related = "\n".join(
        f'        <a class="chip" href="{o["slug"]}.html"><span>{esc(o["name"])}<small>{esc(o["short"])}</small></span><span class="arrow">{ICON.format("i-ur")}</span></a>'
        for o in all_cats if o["slug"] != c["slug"])
    brand_names = ", ".join(b["name"] for b in c["brands"])
    values = {
        "SLUG": c["slug"], "NAME": esc(c["name"]), "NAME_PLAIN": c["name"], "SHORT": esc(c["short"]),
        "TITLE": esc(c["seo_title"]), "DESC": esc(c["seo_desc"]), "LEAD": esc(c["lead"]),
        "IMG": c["image"], "IMG_POS": c.get("image_pos", "50% 50%"), "OVERVIEW_H": c["overview_h"],
        "OVERVIEW_1": esc(c["overview"][0]), "OVERVIEW_2": esc(c["overview"][1]),
        "APPS": apps, "ROWS": rows, "BRANDS": brands, "BRAND_NAMES": esc(brand_names),
        "DOCS": docs, "FAQ": faq_html, "FAQ_LD": faq_ld, "PRODUCT_OPTS": product_opts,
        "BRAND_OPTS": brand_opts, "RELATED": related, "FACT1": esc(c["facts"][0][0]), "FACT1L": esc(c["facts"][0][1]),
        "FACT2": esc(c["facts"][1][0]), "FACT2L": esc(c["facts"][1][1]), "FACT3": esc(c["facts"][2][0]), "FACT3L": esc(c["facts"][2][1]),
    }
    out = tpl
    for k, v in values.items():
        out = out.replace("{{" + k + "}}", v)
    assert "{{" not in out.replace("{{HEAD}}", "").replace("{{HEADER}}", "").replace("{{FOOTER}}", ""), "unfilled token"
    return out


def finish(html, header, footer):
    key = re.search(r'<body[^>]*data-key="([^"]+)"', html).group(1)
    html = html.replace("{{HEAD}}", HEAD).replace("{{HEADER}}", header).replace("{{FOOTER}}", footer)
    return html.replace(f'data-page="{key}"', f'data-page="{key}" aria-current="page"')


def main():
    if OUT.exists():
        shutil.rmtree(OUT)
    shutil.copytree(SRC / "assets", OUT / "assets")
    header = (SRC / "partials/header.html").read_text()
    footer = (SRC / "partials/footer.html").read_text()
    for page in sorted((SRC / "pages").glob("*.html")):
        (OUT / page.name).write_text(finish(page.read_text(), header, footer))
        print("built", page.name)
    cats = json.loads((SRC / "data/categories.json").read_text())
    tpl = (SRC / "templates/category.html").read_text()
    for c in cats:
        (OUT / f'{c["slug"]}.html').write_text(finish(render_category(tpl, c, cats), header, footer))
        print("built", f'{c["slug"]}.html', "(category)")


if __name__ == "__main__":
    main()
