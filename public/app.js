/**
 * co-dex.io — renders searchable, categorized work from data/papers.json.
 * To add work, append an entry to public/data/papers.json.
 */

const projectList = document.getElementById("project-list");
const projectsCount = document.getElementById("projects-count");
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
    p.links.doi || "",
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
    p.links.alphaxiv && link(p.links.publishedPdf || p.links.arxivPdf, p.alphaxivVersion === 2 && p.links.publishedPdf ? "posted v1 pdf" : "published pdf"),
    p.links.alphaxiv && link(p.links.alphaxiv, "alphaxiv"),
    p.links.doi && link(p.links.doi, `DOI (v${esc(p.alphaxivVersion)})<span class="sr-only"> for ${title}</span>`),
    p.links.firstEdition && link(p.links.firstEdition, "v1 pdf"),
    p.links.checker && link(p.links.checker, "checker"),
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
        <div class="title-row">
          <a class="work-title" href="${esc(p.links.pdf)}" target="_blank" rel="noopener noreferrer"${description}>${titleContent}</a>
          <button class="copy-link" type="button" aria-label="Copy link to ${title}" title="Copy paper link">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" aria-hidden="true">
              <path d="M10 14l4-4M8 11l-3 3a4 4 0 0 0 5.7 5.7l3-3M16 13l3-3a4 4 0 0 0-5.7-5.7l-3 3"/>
            </svg>
          </button>
        </div>
        ${p.revisedAt ? `<p class="revision">revised <time datetime="${esc(p.revisedAt)}">${esc(p.revisedAt)}</time> · ${esc(p.revisionNote)}</p>` : ""}
        ${p.scope ? `<p class="revision">${esc(p.scope)}</p>` : ""}
        <div class="work-meta">
          ${desktopInfo ? `<span class="work-info">${desktopInfo}</span>` : ""}
          <span class="work-links">${links.join("")}</span>
        </div>
      </div>
    </li>`;
}

catalog.addEventListener("click", async (event) => {
  const button = event.target.closest(".copy-link");
  if (!button) return;
  const url = new URL(location.pathname, location.origin);
  url.hash = button.closest(".work").id;
  try {
    await navigator.clipboard.writeText(url.href);
    const status = document.getElementById("copy-status");
    status.textContent = "Paper link copied";
    button.classList.add("copied");
    setTimeout(() => {
      button.classList.remove("copied");
      status.textContent = "";
    }, 1600);
  } catch {
    window.prompt("Copy paper link", url.href);
  }
});

const filterBar = document.querySelector(".filter-bar");
function updateFilterLayout() {
  filterBar.closest(".papers-section").style.setProperty("--filter-height", filterBar.offsetHeight + "px");
  updateFades();
}

function updateFades() {
  catNav.classList.toggle("fade-left", catNav.scrollLeft > 1);
  catNav.classList.toggle("fade-right", catNav.scrollLeft + catNav.clientWidth < catNav.scrollWidth - 1);
}

new ResizeObserver(updateFilterLayout).observe(filterBar);
catNav.addEventListener("scroll", updateFades);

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
  updateFilterLayout();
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

  if (updateUrl) {
    syncUrl();
    // A filter change from deep in the catalog should show the first match.
    if (catalog.getBoundingClientRect().top < filterBar.offsetHeight) catalog.scrollIntoView();
  }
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
    activeBtn.focus({ preventScroll: true });
    catNav.scrollLeft = activeBtn.offsetLeft - (catNav.clientWidth - activeBtn.offsetWidth) / 2;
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
  root.classList.add("switching-theme");
  root.setAttribute("data-theme", next);
  setTimeout(() => root.classList.remove("switching-theme"), 180);
  syncThemeColor();
  try {
    localStorage.setItem("codex-theme", next);
  } catch {}
});

const PROJECT_ART = {
  audit: `
    <g opacity=".35">
      <path d="M0 31l18-10 12 4 11-2 16 8m86 0 17-10 9 2 10-7 13 5M0 37h192M27 41h33m17 0h40m22 0h25"/>
      <circle cx="111" cy="13" r="9"/>
      <path d="M42 31v-9m8 9V16m17 15V13m8 18V20m8 11v-7m8 7v-5m10 5v-5m8 5v-7m8 7V20m8 11V13m17 18V16m8 15v-9"/>
    </g>
    <path d="M0 31h192M56 36V2h5v34m70 0V2h5v34M54 36h9m66 0h9M56 10h5m-5 8h5m-5 8h5m70-16h5m-5 8h5m-5 8h5"/>
    <path class="trend" pathLength="100" d="M0 30Q42 30 58.5 4Q96 49 133.5 4Q150 30 192 30"/>`,
  voyager: `
    <g opacity=".35">
      <ellipse cx="49" cy="23" rx="34" ry="10" transform="rotate(-14 49 23)"/>
      <path d="M1 40Q52 19 191 6" stroke-dasharray="2 4"/>
      <path d="M96 9h5m-2.5-2.5v5M162 33h5m-2.5-2.5v5M13 7h3m-1.5-1.5v3"/>
    </g>
    <circle cx="49" cy="23" r="13" fill="var(--bg)"/>
    <path d="M41 13q16 7 8 23M15 31q4 12 57-6"/>
    <g class="probe">
      <g transform="translate(120 15) rotate(-9)">
        <path d="M-8 0h23M-5-4v8M-2-7v14M-2-7Q12 0-2 7M3 0l7 6"/>
        <path d="M-10-2h5v4h-5z" fill="currentColor"/>
      </g>
    </g>`,
  novum: `
    <path d="M0 8H192M0 22H192M0 36H192" stroke-dasharray="1 4" opacity=".35"/>
    <path d="M0 32L24 23 39 26 68 13 85 22 111 17 130 23 158 10 192 15" opacity=".3"/>
    <path class="trend" pathLength="100" d="M0 38L24 30 39 35 68 21 85 29 111 11 130 17 158 5 174 10 192 3"/>
    <g fill="currentColor"><circle cx="68" cy="21" r="1.7"/><circle cx="111" cy="11" r="1.7"/><circle cx="158" cy="5" r="1.7"/></g>`,
  climate: `
    <g class="contours">
      ${Array.from({ length: 12 }, (_, i) => `
        <path transform="translate(0 ${i * 5 - 28})" opacity="${i % 4 ? .4 : 1}"
          d="M-30 10C12 53 40 -15 68 12S112 50 136 16S185 9 225 24"/>`).join("")}
    </g>`,
};

function renderProjects(projects) {
  if (!projectList) return;
  if (projectsCount) projectsCount.textContent = String(projects.length);
  projectList.innerHTML = projects
    .map((proj) => {
      const primaryUrl = proj.links?.live || proj.links?.github || "#";
      const art = PROJECT_ART[proj.icon];
      const blurb = proj.tagline || proj.description || "";
      const links = [
        proj.links?.live && link(proj.links.live, "live"),
        proj.links?.github && link(proj.links.github, "github"),
      ].filter(Boolean);

      return `
        <li class="project" id="${esc(proj.slug)}">
          ${art ? `<svg class="project-art" viewBox="0 0 192 44" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true">${art}</svg>` : ""}
          <a class="project-name" href="${esc(primaryUrl)}" target="_blank" rel="noopener noreferrer">${esc(proj.name)}</a>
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
    const archived = state.papers.filter((p) => p.links.doi).length;
    const doiCount = document.getElementById("doi-count");
    if (doiCount) doiCount.textContent = `${archived} with DOIs`;
    state.papers.sort((a, b) => b.date.localeCompare(a.date));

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
