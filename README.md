# co-dex.io

Source for [co-dex.io](https://co-dex.io), the published research portfolio of [Cole Dexter](https://github.com/cole-dexter). Manuscripts, LaTeX sources, and formal proofs are maintained in [`cole-dexter/research`](https://github.com/cole-dexter/research).

## Overview

- Static HTML, CSS, and JavaScript with no build step.
- Categorized publication catalog (`combinatorics`, `number theory`, `graph theory`, `computer science`, `quantum information`, `quantitative biology`, `analysis`) loaded from `public/data/papers.json`.
- Direct links to joint PDFs (`/papers/<slug>.pdf`), public/arXiv-format editions (`/papers/arxiv/<slug>.pdf`), alphaXiv records, companion notes, and Lean 4 formal proofs.
- KaTeX mathematical typesetting, URL-synced category filtering (`?cat=<id>`), paper deep-links (`#<slug>`), and monochrome light / OLED dark themes.

## Structure

```text
public/
  index.html            # Portfolio page
  styles.css            # Monochrome light / OLED dark stylesheet
  app.js                # Category filtering, KaTeX rendering, theme toggle
  data/papers.json      # Publication metadata
  papers/               # Joint, arXiv-format, and archived PDFs
  favicon.svg
  robots.txt
  sitemap.xml
```

## Local Preview

```bash
python3 -m http.server 8080 --directory public
```
