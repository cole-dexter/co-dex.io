/**
 * co-dex.io — renders categorized work from data/papers.json.
 * To add work, append an entry to public/data/papers.json.
 */

const catNav = document.getElementById("cat-nav");
const catalog = document.getElementById("catalog");

const state = {
  categories: [],
  papers: [],
  activeCategory: "all",
};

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

  const [y, m] = p.date.split("-");
  const ym = `${y}-${m}`;
  const subjects = esc(p.subjects.join(" "));
  const coauthorStr = coauthors.length ? `w/ ${esc(coauthors.join(", "))}` : "";

  const desktopInfo = [
    coauthorStr,
    subjects ? `<span class="work-subj-desktop">${subjects}</span>` : "",
  ]
    .filter(Boolean)
    .join(`<span class="work-subj-desktop"> · </span>`);

  return `
    <li class="work" id="${esc(p.slug)}">
      <span class="work-date">${ym}</span>
      <div class="work-body">
        <div class="work-head-mobile">
          <span>${ym}</span>
          <span>${subjects}</span>
        </div>
        <a class="work-title" href="${esc(p.links.pdf)}" target="_blank" rel="noopener noreferrer"${description}>${titleContent}</a>
        <div class="work-meta">
          ${desktopInfo ? `<span class="work-info">${desktopInfo}</span>` : ""}
          <span class="work-links">${links.join("")}</span>
        </div>
      </div>
    </li>`;
}

function renderNav() {
  const counts = new Map();
  for (const p of state.papers) {
    counts.set(p.category, (counts.get(p.category) || 0) + 1);
  }

  const buttons = [
    `<button type="button" class="cat-btn" data-cat="all" aria-pressed="${
      state.activeCategory === "all"
    }">all<span class="cat-count">${state.papers.length}</span></button>`,
    ...state.categories
      .filter((c) => counts.get(c.id) > 0)
      .map(
        (c) =>
          `<button type="button" class="cat-btn" data-cat="${esc(c.id)}" aria-pressed="${
            state.activeCategory === c.id
          }">${esc(c.label)}<span class="cat-count">${counts.get(c.id)}</span></button>`
      ),
  ];

  catNav.innerHTML = buttons.join("");
}

function renderMath() {
  if (typeof window.renderMathInElement !== "function") return;
  window.renderMathInElement(catalog, {
    delimiters: [{ left: "$", right: "$", display: false }],
    throwOnError: false,
  });
}

function renderCatalog() {
  const visibleCats =
    state.activeCategory === "all"
      ? state.categories
      : state.categories.filter((c) => c.id === state.activeCategory);

  const sections = visibleCats
    .map((cat) => {
      const items = state.papers.filter((p) => p.category === cat.id);
      if (items.length === 0) return "";
      return `
        <section class="category-section" id="cat-${esc(cat.id)}" aria-labelledby="heading-${esc(
        cat.id
      )}">
          <div class="section-header">
            <h2 class="section-label" id="heading-${esc(cat.id)}">${esc(cat.label)}</h2>
            <span class="section-count">${items.length}</span>
          </div>
          <ol class="work-list">${items.map(renderItem).join("")}</ol>
        </section>`;
    })
    .filter(Boolean);

  catalog.innerHTML =
    `<span id="featured-description" hidden>Featured paper</span>` + sections.join("");
  renderMath();
}

function setCategory(catId, updateUrl = true) {
  const valid = catId === "all" || state.categories.some((c) => c.id === catId);
  state.activeCategory = valid ? catId : "all";
  renderNav();
  renderCatalog();

  if (updateUrl) {
    const params = new URLSearchParams(window.location.search);
    if (state.activeCategory === "all") {
      params.delete("cat");
    } else {
      params.set("cat", state.activeCategory);
    }
    const qs = params.toString();
    const next = `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash}`;
    window.history.replaceState(null, "", next);
  }
}

catNav.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-cat]");
  if (!btn) return;
  setCategory(btn.dataset.cat);
  btn.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
});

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

async function init() {
  syncThemeColor();
  try {
    const res = await fetch("data/papers.json", { cache: "no-cache" });
    const data = await res.json();
    state.categories = Array.isArray(data.categories) ? data.categories : [];
    state.papers = Array.isArray(data.papers) ? data.papers : [];
    state.papers.sort((a, b) => b.date.localeCompare(a.date));

    const urlCat = new URLSearchParams(window.location.search).get("cat") || "all";
    setCategory(urlCat, false);

    if (window.location.hash) {
      const targetId = window.location.hash.slice(1);
      let target = document.getElementById(targetId);
      if (!target && state.activeCategory !== "all") {
        setCategory("all", false);
        target = document.getElementById(targetId);
      }
      if (target && catalog.contains(target)) target.scrollIntoView();
    }

    window.addEventListener("load", renderMath);
  } catch (err) {
    console.error(err);
    catalog.innerHTML = `<ol class="work-list"><li class="work"><span></span><div>${link(
      "https://github.com/cole-dexter/research/tree/main/papers",
      "view papers on github"
    )}</div></li></ol>`;
  }
}

init();
