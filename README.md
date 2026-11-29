# co-dex.io

Published open mathematics research archive for [Cole Dexter](https://github.com/cole-dexter) and AI research co-authors (**Gemini 4 Neon**, **GPT 6.2 Astra**, and **Fable 5.2**), mirrored from [`cole-dexter/research`](https://github.com/cole-dexter/research).

## Features

- **Searchable & filterable publications catalog** — instant search across titles, abstracts, authors, MSC 2020 classifications, OEIS references, and keywords, with facets for topic (`math.CO`, `math.NT`, `math.OC`), venue (`alphaXiv AI Track`, `arXiv Edition`, `Lean 4 Verified`), year, and co-author.
- **Direct edge-hosted PDFs** — serves both Joint PDFs (`/papers/<slug>.pdf`) and arXiv-format PDFs (`/papers/arxiv/<slug>.pdf`) inline via Cloudflare Pages, alongside direct links to alphaXiv records, Lean 4.33.1 proofs, and verification notes.
- **KaTeX mathematical typesetting** & one-click **BibTeX** citation export, URL-synced filter state (`?subject=math.NT`), paper deep-links (`#<slug>`), and light/dark reading modes.
- **Zero-build static deployment** — pure HTML, CSS, ES Modules, and JSON in `public/`.

## Repository Layout

```text
public/
  index.html            # Main publications catalog
  styles.css            # Archival editorial stylesheet (light/dark + print)
  app.js                # Search, filtering, KaTeX rendering, BibTeX copy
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

This copies the latest PDFs into `public/papers/` and `public/papers/arxiv/`, refreshes `pdfSizeKb`, and prints any new paper slugs to add to `public/data/papers.json`.

## Local Preview

```bash
python3 -m http.server 8080 --directory public
```
