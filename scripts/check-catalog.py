"""Compare the portfolio with a local public research checkout. Standard library only."""
import argparse
import json
import re
from pathlib import Path
from urllib.parse import urlsplit
from xml.etree import ElementTree

parser = argparse.ArgumentParser(description=__doc__)
parser.add_argument("research", type=Path, help="Path to cole-dexter/research")
research = parser.parse_args().research
public = Path(__file__).resolve().parents[1] / "public"
data = json.loads((public / "data/papers.json").read_text())
catalog = (research / "papers/README.md").read_text()
catalog_records = {
    str(Path(path.removeprefix("../") if path.startswith("../") else "papers/" + path)): record
    for path, record in re.findall(
        r"^\| \*\*\[.*?\]\(([^)]+\.pdf)\)\*\*.*?\[alphaXiv\]\(([^)]+)\)",
        catalog, re.M)
}
categories = {c["id"] for c in data["categories"]}
slugs = set()
records = set()
pdfs = set()
sitemap = {
    node.findtext("{*}loc"): node.findtext("{*}lastmod")
    for node in ElementTree.parse(public / "sitemap.xml").getroot()
}
errors = []
for paper in data["papers"]:
    slug = paper["slug"]
    if slug in slugs or paper["category"] not in categories:
        errors.append(f"Duplicate slug or unknown category for {slug}")
    slugs.add(slug)
    links = paper["links"]
    record = links["alphaxiv"]
    if record != catalog_records.pop(paper.get("sourcePdf", links["pdf"]), None):
        errors.append(f"alphaXiv link differs from the research catalog for {slug}")
    if record:
        if record in records:
            errors.append(f"Duplicate alphaXiv record for {slug}")
        records.add(record)
    url = data["meta"]["website"] + "/" + links["pdf"]
    if sitemap.get(url) != paper.get("revisedAt", paper["date"]):
        errors.append(f"Missing or stale sitemap date for {slug}")
    for key in ("pdf", "arxivPdf", "publishedPdf", "firstEdition"):
        if key not in links:
            continue
        path = links[key]
        pdfs.add(path)
        source = paper.get("sourcePdf", path) if key == "pdf" else path
        if not (public/path).is_file() or not (research/source).is_file():
            errors.append(f"Missing {path} or source {source}")
        elif (public/path).read_bytes() != (research/source).read_bytes():
            errors.append(f"Outdated {path}")
    for key in ("tex", "note", "lean", "leanAdditional", "arxivTex", "checker"):
        value = links.get(key)
        for address in value if isinstance(value, list) else [value]:
            if not address:
                continue
            parts = urlsplit(address).path.split("/", 5)
            if len(parts) == 6 and parts[1:3] == ["cole-dexter", "research"]:
                if not (research/parts[-1]).exists():
                    errors.append(f"Unresolved {key} for {slug}")
for folder in (research, public):
    for file in (folder / "papers").rglob("*.pdf"):
        if str(file.relative_to(folder)) not in pdfs:
            errors.append(f"Unlisted PDF {file}")
if catalog_records:
    errors.append(f"Missing portfolio papers: {sorted(catalog_records)}")
if errors:
    raise SystemExit("\n".join(errors))
print(f"{len(slugs)} titles, {len(records)} preprint records, {len(pdfs)} matching PDFs")
