/**
 * co-dex.io — renders searchable, categorized work from data/papers.json.
 * To add work, append an entry to public/data/papers.json.
 */

const projectList = document.getElementById("project-list");
const projectsCount = document.getElementById("projects-count");
const papersCount = document.getElementById("papers-count");
const searchRow = document.getElementById("search-row");
const searchInput = document.getElementById("paper-search");
const searchStatus = document.getElementById("search-status");
const searchClear = document.getElementById("search-clear");
const catNav = document.getElementById("cat-nav");
const catalog = document.getElementById("catalog");

const state = {
  categories: [],
  papers: [],
  activeCategory: "all",
  query: "",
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

function buildSearchText(p, catLabels) {
  return normalizeSearch([
    p.title,
    p.shortTitle || "",
    p.seriesPart || "",
    (p.authors || []).join(" "),
    (p.subjects || []).join(" "),
    (p.subjectNames || []).join(" "),
    catLabels.get(p.category) || p.category || "",
    p.date || "",
    p.revisedAt || "",
    p.revisedAt ? "revised" : "",
    p.scope || "",
    (p.venues || []).join(" "),
    p.displayDate || "",
    p.slug || "",
    p.msc || "",
    (p.keywords || []).join(" "),
    p.summary || "",
    p.abstract || "",
  ]
    .join(" "));
}

function normalizeSearch(text) {
  return text.normalize("NFKD").replace(/\p{M}/gu, "").replace(/[‐‑–—-]/g, " ").toLowerCase();
}

function getQueryMatches() {
  const terms = normalizeSearch(state.query).trim()
    .split(/\s+/)
    .filter(Boolean);
  if (terms.length === 0) return state.papers;
  return state.papers.filter((p) => terms.every((t) => p._search.includes(t)));
}

function renderItem(p) {
  const coauthors = p.authors.filter((a) => a !== "Cole Dexter");
  const title = esc(p.title);
  const titleContent = p.featured ? `<mark>${title}</mark>` : title;
  const description = p.featured ? ' aria-describedby="featured-description"' : "";

  const links = [
    link(p.links.pdf, "joint pdf"),
    p.links.alphaxiv && link(p.links.publishedPdf || p.links.arxivPdf, "published pdf"),
    p.links.alphaxiv && link(p.links.alphaxiv, "alphaxiv"),
    p.links.note && link(p.links.note, "notes"),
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
      <span class="work-date">${ym}${p.seriesPart ? `<br>${esc(p.seriesPart)}` : ""}</span>
      <div class="work-body">
        <div class="work-head-mobile">
          <span>${ym}${p.seriesPart ? ` · ${esc(p.seriesPart)}` : ""}</span>
          <span>${subjects}</span>
        </div>
        <a class="work-title" href="${esc(p.links.pdf)}" target="_blank" rel="noopener noreferrer"${description}>${titleContent}</a>
        ${p.revisedAt ? `<p class="revision">revised <time datetime="${esc(p.revisedAt)}">${esc(p.revisedAt)}</time> · ${esc(p.revisionNote)}</p>` : ""}
        ${p.scope ? `<p class="revision">${esc(p.scope)}</p>` : ""}
        <div class="work-meta">
          ${desktopInfo ? `<span class="work-info">${desktopInfo}</span>` : ""}
          <span class="work-links">${links.join("")}</span>
        </div>
      </div>
    </li>`;
}

function renderNav(queryMatches) {
  const totalCounts = new Map();
  for (const p of state.papers) {
    totalCounts.set(p.category, (totalCounts.get(p.category) || 0) + 1);
  }

  const matchCounts = new Map();
  for (const p of queryMatches) {
    matchCounts.set(p.category, (matchCounts.get(p.category) || 0) + 1);
  }

  const hasQuery = state.query.trim().length > 0;

  const buttons = [
    `<button type="button" class="cat-btn${
      hasQuery && queryMatches.length === 0 ? " is-empty" : ""
    }" data-cat="all" aria-pressed="${
      state.activeCategory === "all"
    }">all<span class="cat-count">${queryMatches.length}</span></button>`,
    ...state.categories
      .filter((c) => totalCounts.get(c.id) > 0)
      .map((c) => {
        const count = matchCounts.get(c.id) || 0;
        const emptyCls = hasQuery && count === 0 ? " is-empty" : "";
        return `<button type="button" class="cat-btn${emptyCls}" data-cat="${esc(
          c.id
        )}" aria-pressed="${state.activeCategory === c.id}">${esc(
          c.label
        )}<span class="cat-count">${count}</span></button>`;
      }),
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

function syncUrl() {
  const params = new URLSearchParams(window.location.search);
  const q = state.query.trim();
  if (q) params.set("q", q);
  else params.delete("q");

  if (state.activeCategory === "all") params.delete("cat");
  else params.set("cat", state.activeCategory);

  const qs = params.toString();
  const next = `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash}`;
  window.history.replaceState(null, "", next);
}

function render(updateUrl = true) {
  const queryMatches = getQueryMatches();
  const hasQuery = state.query.trim().length > 0;

  searchRow.classList.toggle("has-query", hasQuery);
  searchClear.hidden = !hasQuery;

  const visibleCats =
    state.activeCategory === "all"
      ? state.categories
      : state.categories.filter((c) => c.id === state.activeCategory);

  const visibleItems =
    state.activeCategory === "all"
      ? queryMatches
      : queryMatches.filter((p) => p.category === state.activeCategory);

  searchStatus.textContent = hasQuery
    ? `${visibleItems.length}/${state.papers.length}`
    : "";

  renderNav(queryMatches);

  const sections = visibleCats
    .map((cat) => {
      const items = queryMatches.filter((p) => p.category === cat.id);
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

  if (sections.length === 0) {
    const activeCatObj = state.categories.find((c) => c.id === state.activeCategory);
    const otherMatches = state.activeCategory !== "all" ? queryMatches.length : 0;
    const msg =
      otherMatches > 0
        ? `no matches in ${esc(activeCatObj ? activeCatObj.label : state.activeCategory)} — <button type="button" class="empty-action" data-action="show-all-cat">search all (${otherMatches})</button>`
        : `no matching papers — <button type="button" class="empty-action" data-action="clear-all">clear</button>`;
    catalog.innerHTML = `<div class="empty-state">${msg}</div>`;
  } else {
    catalog.innerHTML =
      `<span id="featured-description" hidden>Featured paper</span>` + sections.join("");
    renderMath();
  }

  if (updateUrl) syncUrl();
}

searchInput.addEventListener("input", (e) => {
  state.query = e.target.value;
  render(true);
});

searchClear.addEventListener("click", () => {
  state.query = "";
  searchInput.value = "";
  searchInput.focus();
  render(true);
});

catNav.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-cat]");
  if (!btn) return;
  const nextCat = btn.dataset.cat;
  state.activeCategory =
    nextCat === "all" || state.categories.some((c) => c.id === nextCat) ? nextCat : "all";
  render(true);
  const activeBtn = catNav.querySelector(`[data-cat="${state.activeCategory}"]`);
  if (activeBtn) {
    activeBtn.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
  }
});

catalog.addEventListener("click", (e) => {
  const actionBtn = e.target.closest("[data-action]");
  if (!actionBtn) return;
  if (actionBtn.dataset.action === "show-all-cat") {
    state.activeCategory = "all";
    render(true);
  } else if (actionBtn.dataset.action === "clear-all") {
    state.query = "";
    state.activeCategory = "all";
    searchInput.value = "";
    searchInput.focus();
    render(true);
  }
});

document.addEventListener("keydown", (e) => {
  if (
    e.key === "/" &&
    !e.metaKey &&
    !e.ctrlKey &&
    !e.altKey &&
    !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "")
  ) {
    e.preventDefault();
    searchInput.focus();
  } else if (e.key === "Escape" && document.activeElement === searchInput) {
    if (state.query) {
      state.query = "";
      searchInput.value = "";
      render(true);
    } else {
      searchInput.blur();
    }
  }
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

const PROJECT_ICONS = {
  voyager: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M3 5a11.3 11.3 0 0 0 16 16L3 5ZM11 13l6-6M8 19l-2 3h10"/>
    <circle cx="17" cy="7" r="1" fill="currentColor"/>
    <path d="M13 2a9 9 0 0 1 9 9" opacity="0.55"/>
  </svg>`,
  // Rising breakthrough index / constellation trajectory
  novum: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square" stroke-linejoin="miter" aria-hidden="true">
    <path d="M3 20H21"/>
    <path d="M4 16L9 12L13 14L20 5"/>
    <circle cx="9" cy="12" r="1.5" fill="currentColor" stroke="none"/>
    <circle cx="13" cy="14" r="1.5" fill="currentColor" stroke="none"/>
    <circle cx="20" cy="5" r="2" fill="currentColor" stroke="none"/>
    <path d="M4 9H7M4 5H10" opacity="0.45"/>
  </svg>`,
  // Topographic climate contours & wildfire spread front
  climate: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M12 3.5C14.8 7 17 9.6 17 13a5 5 0 0 1-10 0c0-2 1-3.9 2.3-5.6.3 1.5 1.1 2.2 2 2.4C10.9 7.6 11.4 5.5 12 3.5Z"/>
    <path d="M12 18a2 2 0 0 0 2-2c0-1.1-.8-2-2-3.2-1.2 1.2-2 2.1-2 3.2a2 2 0 0 0 2 2Z" opacity="0.55"/>
    <path d="M3.5 19.5c2.2-1 4.2-1 6.4 0s4.2 1 6.4 0 3.2-.8 4.2-.3" opacity="0.45"/>
  </svg>`,
  default: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="square" aria-hidden="true">
    <rect x="4" y="4" width="16" height="16"/>
    <path d="M8 9l3 3-3 3M13 15h3"/>
  </svg>`,
};

function renderProjects(projects) {
  if (!projectList) return;
  if (projectsCount) projectsCount.textContent = String(projects.length);
  projectList.innerHTML = projects
    .map((proj) => {
      const primaryUrl = proj.links?.live || proj.links?.github || "#";
      const iconSvg = PROJECT_ICONS[proj.icon] || PROJECT_ICONS.default;
      const blurb = proj.tagline || proj.description || "";
      const links = [
        proj.links?.live && link(proj.links.live, "live"),
        proj.links?.github && link(proj.links.github, "github"),
      ].filter(Boolean);

      return `
        <li class="project" id="${esc(proj.slug)}">
          <div class="project-top">
            <span class="project-icon">${iconSvg}</span>
            <div class="project-heading">
              <a class="project-name" href="${esc(primaryUrl)}" target="_blank" rel="noopener noreferrer">${esc(
        proj.name
      )}</a>
            </div>
          </div>
          ${blurb ? `<p class="project-desc">${esc(blurb)}</p>` : ""}
          <div class="project-foot">
            <span class="project-links">${links.join("")}</span>
            ${proj.stack ? `<span class="project-stack">${esc(proj.stack)}</span>` : ""}
          </div>
        </li>`;
    })
    .join("");
}

async function init() {
  syncThemeColor();
  try {
    const [papersRes, projectsRes] = await Promise.all([
      fetch("data/papers.json", { cache: "no-cache" }),
      fetch("data/projects.json", { cache: "no-cache" }).catch(() => null),
    ]);

    if (projectsRes && projectsRes.ok) {
      const projData = await projectsRes.json();
      renderProjects(Array.isArray(projData.projects) ? projData.projects : []);
    }

    const data = await papersRes.json();
    state.categories = Array.isArray(data.categories) ? data.categories : [];
    const catLabels = new Map(state.categories.map((c) => [c.id, c.label]));
    state.papers = (Array.isArray(data.papers) ? data.papers : []).map((p) => ({
      ...p,
      _search: buildSearchText(p, catLabels),
    }));
    state.papers.sort((a, b) => b.date.localeCompare(a.date));

    if (papersCount) papersCount.textContent = String(state.papers.length);
    searchInput.placeholder = `search ${state.papers.length} papers...`;

    const params = new URLSearchParams(window.location.search);
    state.query = params.get("q") || "";
    searchInput.value = state.query;
    const urlCat = params.get("cat") || "all";
    state.activeCategory =
      urlCat === "all" || state.categories.some((c) => c.id === urlCat) ? urlCat : "all";

    render(false);

    function revealPaper() {
      const id = window.location.hash.slice(1);
      if (!id || !state.papers.some((p) => p.slug === id)) return;
      if (!document.getElementById(id)) {
        state.activeCategory = "all";
        state.query = "";
        searchInput.value = "";
        render(true);
      }
      document.getElementById(id)?.scrollIntoView();
    }

    revealPaper();
    window.addEventListener("hashchange", revealPaper);
    document.querySelector(".updates").addEventListener("click", (event) => {
      const link = event.target.closest('a[href^="#"]');
      if (link && link.hash === window.location.hash) revealPaper();
    });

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
