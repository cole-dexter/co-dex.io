/**
 * co-dex.io — renders the work list from data/papers.json.
 * To add work, append an entry to public/data/papers.json.
 */

const list = document.getElementById("work-list");

function esc(s) {
  return String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function link(href, label) {
  return `<a href="${esc(href)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
}

function renderItem(p) {
  const coauthors = p.authors.filter((a) => a !== "Cole Dexter");
  const title = esc(p.title);
  const titleContent = p.featured ? `<mark>${title}</mark>` : title;
  const description = p.featured ? ' aria-describedby="featured-description"' : "";
  const links = [
    link(p.links.pdf, "joint pdf"),
    p.links.alphaxiv && link(p.links.publishedPdf || p.links.arxivPdf, "published pdf"),
    p.links.alphaxiv
      ? link(p.links.alphaxiv, "alphaxiv")
      : p.links.note && link(p.links.note, "repository manuscript"),
    p.links.lean && link(p.links.lean, "lean"),
    ...(p.links.leanAdditional || []).map((url, index) => link(url, `lean ${index + 2}`)),
  ].filter(Boolean);

  const meta = [
    coauthors.length ? `w/ ${esc(coauthors.join(", "))}` : "",
    esc(p.subjects.join(" ")),
    links.join(" · "),
  ].filter(Boolean);

  const [y, m] = p.date.split("-");
  return `
    <li class="work" id="${esc(p.slug)}">
      <span class="work-date">${y}-${m}</span>
      <div>
        <a class="work-title" href="${esc(p.links.pdf)}" target="_blank" rel="noopener noreferrer"${description}>${titleContent}</a>
        <div class="work-meta">${meta.join(" · ")}</div>
      </div>
    </li>`;
}

function renderMath() {
  if (typeof window.renderMathInElement !== "function") return;
  window.renderMathInElement(list, {
    delimiters: [{ left: "$", right: "$", display: false }],
    throwOnError: false,
  });
}

async function init() {
  try {
    const res = await fetch("data/papers.json", { cache: "no-cache" });
    const { papers } = await res.json();
    papers.sort((a, b) => b.date.localeCompare(a.date));
    list.innerHTML = papers.map(renderItem).join("");
    renderMath();
    if (window.location.hash) {
      const paper = document.getElementById(window.location.hash.slice(1));
      if (paper && list.contains(paper)) paper.scrollIntoView();
    }
    window.addEventListener("load", renderMath);
  } catch (err) {
    console.error(err);
    list.innerHTML = `<li class="work"><span></span><div>${link(
      "https://github.com/cole-dexter/research/tree/main/papers",
      "view papers on github"
    )}</div></li>`;
  }
}

function syncThemeColor() {
  const dark = document.documentElement.getAttribute("data-theme") === "dark";
  document
    .querySelectorAll('meta[name="theme-color"]')
    .forEach((m) => m.setAttribute("content", dark ? "#000000" : "#ffffff"));
}

document.getElementById("theme-toggle").addEventListener("click", () => {
  const root = document.documentElement;
  const next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  root.setAttribute("data-theme", next);
  syncThemeColor();
  try {
    localStorage.setItem("codex-theme", next);
  } catch {}
});

syncThemeColor();
init();
