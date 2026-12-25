# co-dex.io

Source for [co-dex.io](https://co-dex.io), the published research portfolio of [Cole Dexter](https://github.com/cole-dexter). Manuscripts, LaTeX sources, and formal proofs are maintained in [`cole-dexter/research`](https://github.com/cole-dexter/research).

## Overview

- Static HTML, CSS, and JavaScript with no build step.
- Categorized publication catalog (`convex geometry`, `combinatorics`, `number theory`, `graph theory`, `computer science`, `quantum information`, `quantitative biology`, `analysis`, `astrophysics`, `climate science`, `agricultural statistics`, `geophysics`) loaded from `public/data/papers.json`.
- Direct links to joint PDFs (`/papers/<slug>.pdf`), public/arXiv-format editions (`/papers/arxiv/<slug>.pdf`), alphaXiv records, companion notes, and Lean 4 formal proofs. Sole-author publications can instead link one published PDF without a fabricated joint edition.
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

## Publication updates

Use the public research checkout for manuscript files. Add each title once to `public/data/papers.json`. A sole-author paper outside the research repository’s `papers/` folder can set `edition: "sole-author"` and `sourcePdf` to its actual repository-relative PDF path; the sync and checker then use that source without requiring a separate joint PDF. Keep the original date and use `revisedAt` and `revisionNote` for a new edition. Update the corresponding last-modified dates in `public/sitemap.xml`. The dated links in `public/index.html` distinguish revised papers from formal proof contributions.

~~~sh
python3 scripts/sync-from-research.py ../research
python3 scripts/check-catalog.py ../research
~~~

The checker compares local files with the public research checkout. An arXiv-format file is a submission edition. Link an external preprint only when a public record exists. For a revised manuscript, preserve any distinct posted version using `publishedPdf`. Cloudflare deploys from GitHub.
