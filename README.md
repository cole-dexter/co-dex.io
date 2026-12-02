# co-dex.io

Mathematics papers by [Cole Dexter](https://github.com/cole-dexter) and the AI co-authors credited on each joint manuscript, mirrored from [`cole-dexter/research`](https://github.com/cole-dexter/research).

## Features

- A categorized chronological list (`combinatorics`, `number theory`, `graph theory`, `computer science`, `quantum information`, `quantitative biology`, `analysis`) with paper titles, joint co-authors, subjects, and links to proof sources. Preprints link to their alphaXiv records; repository manuscripts link to their research notes.
- Joint PDFs are served at `/papers/<slug>.pdf`. The published PDF link opens the public edition at `/papers/arxiv/<slug>.pdf`, or its archived release when a newer repository edition exists.
- KaTeX mathematical typesetting, URL-synced category filtering (`?cat=<id>`), paper deep-links (`#<slug>`), and monochrome light / OLED dark modes.
- **Zero-build static deployment** — pure HTML, CSS, ES Modules, and JSON in `public/`.

## Repository Layout

```text
public/
  index.html            # Main publications catalog
  styles.css            # Archival editorial stylesheet (light/dark + print)
  app.js                # Publication list, KaTeX rendering, theme switch
  data/papers.json      # Structured metadata for all published papers
  papers/*.pdf          # Joint research PDFs
  papers/arxiv/*.pdf    # arXiv-format PDFs
  _headers              # Cloudflare Pages security, inline PDF, and cache headers
  favicon.svg           # Site icon
  robots.txt
  sitemap.xml
scripts/
  sync-from-research.py # Syncs compiled PDFs & sizes from cole-dexter/research
```

## Deploying to Cloudflare Pages (`co-dex.io`)

1. Open the [Cloudflare Dashboard](https://dash.cloudflare.com/) &rarr; **Workers & Pages** &rarr; **Create** &rarr; **Pages** &rarr; **Connect to Git**.
2. Select **`cole-dexter/co-dex.io`** and configure the build settings:
   - **Production branch:** `main`
   - **Framework preset:** `None`
   - **Build command:** *(leave empty)*
   - **Build output directory:** `public`
3. Click **Save and Deploy**. Once the initial deployment finishes, open the project's **Custom domains** tab &rarr; **Set up a custom domain** &rarr; enter `co-dex.io` (and optionally `www.co-dex.io`). Because `co-dex.io` is already on Cloudflare, DNS and SSL are provisioned automatically.

Every subsequent push to `main` redeploys `co-dex.io` automatically.

## Syncing New Papers from `cole-dexter/research`

When new completed papers are published in `cole-dexter/research`:

```bash
python3 scripts/sync-from-research.py
```

This copies the joint, public, and archived alphaXiv PDFs, refreshes `pdfSizeKb`, and prints any new paper slugs. Add each new record to `public/data/papers.json` and its joint PDF to `public/sitemap.xml`. If the published copy differs from the current public edition, set `links.publishedPdf` to the archived release.

## Local Preview

```bash
python3 -m http.server 8080 --directory public
```
