"""Builds the static prototype into ./site from ./src.

Pages in src/pages use {{HEAD}}, {{HEADER}} and {{FOOTER}} placeholders so the
header and footer stay identical across screens while each page keeps its own
title, meta description, canonical URL and structured data.

Usage: python3 build.py
"""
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
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter+Tight:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/css/styles.css">"""


def main():
    if OUT.exists():
        shutil.rmtree(OUT)
    shutil.copytree(SRC / "assets", OUT / "assets")
    header = (SRC / "partials/header.html").read_text()
    footer = (SRC / "partials/footer.html").read_text()
    for page in sorted((SRC / "pages").glob("*.html")):
        html = page.read_text()
        key = re.search(r'<body[^>]*data-key="([^"]+)"', html).group(1)
        html = html.replace("{{HEAD}}", HEAD).replace("{{HEADER}}", header).replace("{{FOOTER}}", footer)
        html = html.replace(f'data-page="{key}"', f'data-page="{key}" aria-current="page"')
        (OUT / page.name).write_text(html)
        print("built", page.name)


if __name__ == "__main__":
    main()
