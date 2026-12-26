# co-dex.io

Source for [co-dex.io](https://co-dex.io), the published research portfolio of [Cole Dexter](https://github.com/cole-dexter). Manuscripts, LaTeX sources, and formal proofs are maintained in [`cole-dexter/research`](https://github.com/cole-dexter/research).

## Overview

- Static HTML, CSS, and JavaScript with no build step.
- Publication catalog loaded from `public/data/papers.json`. Collapsible categories appear alphabetically, with the newest papers first in each section.
- Direct links to joint PDFs (`/papers/<slug>.pdf`), public/arXiv-format editions (`/papers/arxiv/<slug>.pdf`), alphaXiv records, companion notes, and Lean 4 formal proofs. Sole-author publications can instead link one published PDF without a fabricated joint edition.
- KaTeX mathematical typesetting, URL-synced paper search (`?q=<query>`), paper deep-links (`#<slug>`), and monochrome light / OLED dark themes.

## Structure

```text
public/
  index.html            # Portfolio page
  styles.css            # Monochrome light / OLED dark stylesheet
  app.js                # Paper search, KaTeX rendering, theme toggle
  project-art.js        # Project illustrations and animations
  data/papers.json      # Publication metadata
  data/projects.json    # Projects in display order
  papers/               # Joint, arXiv-format, and archived PDFs
  favicon.svg
  robots.txt
  sitemap.xml
```

## Local Preview

```bash
python3 -m http.server 8080 --directory public
```

## Adding projects

Add a record to `public/data/projects.json` with a unique `slug`, a `name`, a short `tagline` and at least one link under `links` (`live`, `pypi`, `github` or `downloads`). The carousel starts with the first project in the file and loops in both directions. The centered card opens the project and includes its individual links.

Visitors can select a side card, swipe, drag, use the arrow buttons or navigate with the arrow keys, Home and End. Search matches words across the name, slug, tagline and optional `stack` field. Link directly to any project with `/#<slug>`. Artwork is optional. To add an illustration, set `icon` to a key in `PROJECT_ART` in `public/project-art.js`. An optional matching entry in `scenes` plays once when the card centers. Hovering or focusing the card replays the animation. Visitors who prefer reduced motion see the still illustration.

## Publication updates

Paper categories start collapsed and can be opened independently. Search expands matching sections, including matches on category names. Clearing the search restores the sections you had open. Links to individual papers open their category automatically. Existing `?cat=<id>` links still filter by category. Clear the search to return to the full catalog.

Use the public research checkout for manuscript files. Add each title once to `public/data/papers.json`. A sole-author paper outside the research repository’s `papers/` folder can set `edition: "sole-author"` and `sourcePdf` to its actual repository-relative PDF path; the sync and checker then use that source without requiring a separate joint PDF. Keep the original date and use `revisedAt` and `revisionNote` for a new edition. Update the corresponding last-modified dates in `public/sitemap.xml`.

**Featured research** opens first and lists the five newest records with `"featured": true`. **Recent research** lists the five newest papers by original date and opens first if none are featured. Swipe between the lists or use the tabs. Both lists are independent of catalog filters. List papers sharing a date in newest-first order in the JSON file. An optional `shortTitle` keeps the link label concise while the catalog retains the full title.

~~~sh
python3 scripts/sync-from-research.py ../research
python3 scripts/check-catalog.py ../research
~~~

The checker compares local files with the public research checkout. An arXiv-format file is a submission edition. Link an external preprint only when a public record exists. For a revised manuscript, preserve any distinct posted version using `publishedPdf`. Cloudflare deploys from GitHub.
