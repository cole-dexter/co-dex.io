#!/usr/bin/env python3
"""Sync compiled PDFs from cole-dexter/research into public/papers/.

Usage:
    python3 scripts/sync-from-research.py [path/to/local/research]

If no local path is given, clones cole-dexter/research shallowly into a
temporary directory using git. Updates pdfSizeKb in public/data/papers.json
and reports any newly added PDFs in cole-dexter/research that are not yet
cataloged in public/data/papers.json.
"""

from __future__ import annotations

import json
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
PUBLIC_PAPERS = ROOT / "public" / "papers"
PUBLIC_ARXIV = PUBLIC_PAPERS / "arxiv"
CATALOG_PATH = ROOT / "public" / "data" / "papers.json"
REPO_URL = "https://github.com/cole-dexter/research.git"


def sync_from_dir(research_dir: Path) -> None:
    src_papers = research_dir / "papers"
    src_arxiv = src_papers / "arxiv"
    if not src_papers.is_dir():
        raise SystemExit(f"Could not find papers/ directory in {research_dir}")

    PUBLIC_PAPERS.mkdir(parents=True, exist_ok=True)
    PUBLIC_ARXIV.mkdir(parents=True, exist_ok=True)

    copied = 0
    found_slugs: set[str] = set()
    for pdf in sorted(src_papers.glob("*.pdf")):
        shutil.copy2(pdf, PUBLIC_PAPERS / pdf.name)
        found_slugs.add(pdf.stem)
        copied += 1

    arxiv_copied = 0
    if src_arxiv.is_dir():
        for pdf in sorted(src_arxiv.glob("*.pdf")):
            shutil.copy2(pdf, PUBLIC_ARXIV / pdf.name)
            arxiv_copied += 1

    for pdf in sorted((src_papers / "alphaxiv").rglob("*.pdf")):
        archive_path = PUBLIC_PAPERS / pdf.relative_to(src_papers)
        archive_path.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy2(pdf, archive_path)

    catalog = json.loads(CATALOG_PATH.read_text(encoding="utf-8"))
    cataloged_slugs: set[str] = set()
    for paper in catalog.get("papers", []):
        slug = paper["slug"]
        cataloged_slugs.add(slug)
        local_pdf = PUBLIC_PAPERS / f"{slug}.pdf"
        if "sourcePdf" in paper:
            source = research_dir / paper["sourcePdf"]
            if not source.is_file():
                raise SystemExit(f"Could not find {source}")
            shutil.copy2(source, local_pdf)
        if local_pdf.exists():
            paper["pdfSizeKb"] = round(local_pdf.stat().st_size / 1024)

    CATALOG_PATH.write_text(json.dumps(catalog, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    print(f"Synced {copied} joint PDFs and {arxiv_copied} arXiv-edition PDFs.")
    missing = sorted(found_slugs - cataloged_slugs)
    if missing:
        print("New PDFs not yet listed in public/data/papers.json:")
        for slug in missing:
            print(f"  - {slug}")
    else:
        print("All PDFs in cole-dexter/research are present in public/data/papers.json.")


def main() -> None:
    if len(sys.argv) > 1:
        sync_from_dir(Path(sys.argv[1]).resolve())
        return

    with tempfile.TemporaryDirectory() as tmp:
        dest = Path(tmp) / "research"
        subprocess.run(
            ["git", "clone", "--depth=1", REPO_URL, str(dest)],
            check=True,
        )
        sync_from_dir(dest)


if __name__ == "__main__":
    main()
