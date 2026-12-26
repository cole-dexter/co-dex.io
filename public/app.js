/**
 * co-dex.io — renders searchable, categorized work from data/papers.json.
 * List same-day papers newest first in public/data/papers.json.
 */

const projectList = document.getElementById("project-list");
const searchRow = document.getElementById("search-row");
const searchInput = document.getElementById("paper-search");
const searchStatus = document.getElementById("search-status");
const searchClear = document.getElementById("search-clear");
const catNav = document.getElementById("cat-nav");
const catalog = document.getElementById("catalog");
const updates = document.querySelector(".updates");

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
    p.revisionNote || "",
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
  const title = esc(p.title);
  const titleContent = p.featured ? `<mark>${title}</mark>` : title;
  const description = p.featured ? ' aria-describedby="featured-description"' : "";

  const links = [
    link(p.links.pdf, p.edition === "sole-author" ? "published pdf" : "joint pdf"),
    p.links.alphaxiv && (p.links.publishedPdf || p.links.arxivPdf) && link(p.links.publishedPdf || p.links.arxivPdf, p.alphaxivVersion === 2 && p.links.publishedPdf ? "posted v1 pdf" : "published pdf"),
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
        ${p.revisedAt ? `<p class="revision">revised <time datetime="${esc(p.revisedAt)}">${esc(p.revisedAt)}</time></p>` : ""}
        <div class="work-meta">
          ${subjects ? `<span class="work-info work-subj-desktop">${subjects}</span>` : ""}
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

function renderRecentPapers() {
  // Use the full date-sorted catalog, independent of the current filters.
  const recent = state.papers.slice(0, 5);
  const dateLabel = new Intl.DateTimeFormat("en-US", {
    month: "short", day: "numeric", timeZone: "UTC",
  });
  updates.querySelector("ul").innerHTML = recent.map((p) => `
    <li>
      <time datetime="${esc(p.date)}">${dateLabel.format(new Date(p.date)).toLowerCase()}</time>
      <a href="#${esc(p.slug)}" title="${esc(p.title)}">${esc(p.shortTitle || p.title)}</a>
    </li>`).join("");
  updates.hidden = !recent.length;
  renderMath(updates);
}

function renderMath(element = catalog) {
  if (typeof window.renderMathInElement !== "function") return;
  window.renderMathInElement(element, {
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
  morpho: `
    <path opacity=".4" stroke-dasharray="2 3" d="M0 30Q15 12 30 24C46 36 23 44 24 31S45 17 57 22"/>
    <path d="M86 23C81 12 51-6 58 10Q60 22 70 24C56 32 70 50 81 35L86 25M70 24l17-1M59 7l25 15M69 38l15-14"/>
    <path d="M88 23Q99 6 114 4v7h-5v6h-6v6H89l13 4v6h5v6q-9 4-18-14M90 22l18-12M88 18q-1-7-6-10m6 10q1-7 6-10"/>
    <ellipse cx="87.5" cy="25" rx="1.5" ry="8" fill="currentColor"/>
    <g class="pixels">
      <path d="M116 13h5v5h-5zM108 21h5v5h-5zM116 30h4v4h-4zM131 23h4v4h-4zM145 9h3v3h-3z"/>
      <path fill="currentColor" stroke="none" d="M122 3h4v4h-4zM125 20h3v3h-3zM132 10h3v3h-3zM127 35h3v3h-3zM143 29h3v3h-3zM151 17h2v2h-2zM160 34h2v2h-2zM171 11h2v2h-2z"/>
    </g>`,
  document: `
    <g opacity=".4">
      <path d="M8 11h28M0 16h36M13 21h17M5 26h31M19 31h17M42 21h20m-5-5 5 5-5 5M140 21h17m-5-5 5 5-5 5"/>
      <path d="M72 7h-4v35h29v-4M164 9h26v19h-13l-6 6v-6h-7zM169 15h16m-16 6h11"/>
    </g>
    <path d="M73 2h21l8 8v27H73zM94 2v8h8M78 9h11m-11 5h19M78 19h19v13H78zM78 25h19M85 19v13"/>
    <path d="M108 13h27v17h-16l-6 6v-6h-5z"/>
    <path class="trend" pathLength="100" stroke-width="1.7" d="M116 21l4 4 7-8"/>`,
  bellwater: `
    <g opacity=".35">
      <circle cx="136" cy="16" r="11"/>
      <path d="M0 29h192M0 33h25m93 0h38m8 0h28M130 37h16m8 0h26M15 10q3-2 6 1 2-4 6-3M109 9q3-2 5 1 2-3 5-2"/>
      <path d="M112 29v-7h8v-5h5v12m22 0v-5h7v-4h8v9m8 0V8l18 7h-18m12 0v6"/>
    </g>
    <g fill="var(--bg)">
      <path d="M16 32V21l10-6 10 6v11m0 0V19h14v13m14 0V17h12l7 6v9"/>
      <path d="M50 32V11L57 2l7 9v21M48 11h18"/>
      <circle cx="57" cy="17" r="4.5"/>
      <path d="M79 34V21q0-3 3-3h25q3 0 3 3v13zM79 21h31M79 29h31M87 21v13m6-13v8m6-8v8m6-8v8M91 18l4-4 4 4"/>
    </g>
    <path class="clock-hands" d="M57 14v3l2 1"/>
    <path d="M0 32h79m-58-9v5m5-5v5m5-5v5m12-6v6m14-3v7m13-11v7M8 43q25-7 71-7h33M43 43q16-5 36-5h33"/>
    <path d="M8 32V22m0 5-4-4m4 2 4-5M116 36v-8m0 6-4-4m4 1 5-6"/>
    <path d="M3 24a5 5 0 0 1 0-8 6 6 0 0 1 11 1 5 5 0 0 1-1 8M111 27a5 5 0 0 1 1-7 5 5 0 0 1 9 2 5 5 0 0 1 0 7"/>`,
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

function projectCard(proj) {
  const primaryUrl = proj.links?.live || proj.links?.pypi || proj.links?.github || proj.links?.downloads;
  const name = esc(proj.name);
  const art = PROJECT_ART[proj.icon];
  const blurb = proj.tagline || proj.description || "";
  const links = [
    proj.links?.live && link(proj.links.live, "live"),
    proj.links?.pypi && link(proj.links.pypi, "pypi"),
    proj.links?.downloads && link(proj.links.downloads, "downloads"),
    proj.links?.github && link(proj.links.github, "github"),
  ].filter(Boolean);

  return `
    <div class="project">
      ${art ? `<svg class="project-art" viewBox="0 0 192 44" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true">${art}</svg>` : ""}
      ${primaryUrl
        ? `<a class="project-name" href="${esc(primaryUrl)}" target="_blank" rel="noopener noreferrer">${name}</a>`
        : `<span class="project-name">${name}</span>`}
      ${blurb ? `<p class="project-desc">${esc(blurb)}</p>` : ""}
      <div class="project-foot">
        <span class="project-links">${links.join("")}</span>
        ${proj.stack ? `<span class="project-stack">${esc(proj.stack)}</span>` : ""}
      </div>
    </div>`;
}

function initProjects(projects) {
  if (!projects.length) return;
  const section = document.getElementById("projects");
  const input = document.getElementById("project-search");
  const clear = document.getElementById("project-clear");
  const status = document.getElementById("project-status");
  const empty = document.getElementById("project-empty");
  const prev = document.getElementById("project-prev");
  const next = document.getElementById("project-next");
  const narrow = window.matchMedia("(max-width: 560px)");
  const searchText = projects.map((p) =>
    normalizeSearch([p.name, p.slug, p.tagline || p.description, p.stack].join(" "))
  );
  let matches = [];
  let position = 0;
  const wrap = (i) => ((i % matches.length) + matches.length) % matches.length;

  // Keep adjacent cards moving in the same direction across the last/first seam.
  // Only the data index wraps. One extra card on each side fades in during a drag.
  const frames = new Map();
  function placeCards(drag = 0) {
    for (const [i, frame] of frames) {
      const slot = i - position + drag;
      frame.style.setProperty("--slot", slot);
      frame.style.zIndex = Math.round(100 - Math.abs(slot) * 10);
    }
  }

  function createFrame(i) {
    const p = matches[wrap(i)];
    const frame = document.createElement("li");
    frame.className = "project-frame";
    frame.innerHTML = `${projectCard(p)}
      <button type="button" class="select-project" tabindex="-1"
        title="Show ${esc(p.name)}" aria-label="Show ${esc(p.name)}"></button>`;
    projectList.append(frame);
    frames.set(i, frame);
    return frame;
  }

  function show(index) {
    if (!matches.length) return;
    position = index;
    const current = wrap(position);
    status.innerHTML = `${current + 1} of ${matches.length}<span class="sr-only">, ${esc(matches[current].name)}</span>`;

    const radius = matches.length >= 5 && !narrow.matches ? 2 : matches.length > 1 ? 1 : 0;
    const buffer = radius ? radius + 1 : 0;
    projectList.style.setProperty("--radius", radius);
    for (const [i, frame] of frames) {
      if (Math.abs(i - position) <= buffer) continue;
      frame.remove();
      frames.delete(i);
    }
    for (let i = position - buffer; i <= position + buffer; i++) {
      const frame = frames.get(i) || createFrame(i);
      const offset = i - position;
      frame.inert = Math.abs(offset) > radius;
      frame.dataset.offset = offset;
      // Only the centered card owns the deep link and interactive project links.
      const card = frame.firstElementChild;
      card.inert = offset !== 0;
      if (!offset) card.id = matches[current].slug;
      else card.removeAttribute("id");
    }
    placeCards();
  }

  function filterProjects() {
    const terms = normalizeSearch(input.value).split(/\s+/).filter(Boolean);
    matches = projects.filter((_, i) => terms.every((term) => searchText[i].includes(term)));
    clear.hidden = !input.value;
    empty.hidden = matches.length > 0;
    prev.disabled = next.disabled = matches.length <= 1;
    projectList.hidden = !matches.length;
    frames.clear();
    projectList.replaceChildren();
    position = 0;
    if (matches.length) show(0);
    else status.textContent = "0 matches";
  }

  function resetSearch() {
    input.value = "";
    filterProjects();
    input.focus();
  }

  function revealProject() {
    const slug = location.hash.slice(1);
    if (!slug || !projects.some((p) => p.slug === slug)) return;
    if (!matches.some((p) => p.slug === slug)) {
      input.value = "";
      filterProjects();
    }
    show(matches.findIndex((p) => p.slug === slug));
    section.scrollIntoView({ block: "nearest" });
  }

  section.hidden = false;
  narrow.addEventListener("change", () => show(position));
  input.addEventListener("input", filterProjects);
  clear.addEventListener("click", resetSearch);
  empty.querySelector("button").addEventListener("click", resetSearch);
  prev.addEventListener("click", () => show(position - 1));
  next.addEventListener("click", () => show(position + 1));
  section.addEventListener("keydown", (event) => {
    if (matches.length < 2 || event.target === input || event.altKey || event.ctrlKey || event.metaKey) return;
    const indices = { ArrowLeft: position - 1, ArrowRight: position + 1, Home: 0, End: matches.length - 1 };
    if (!Object.hasOwn(indices, event.key)) return;
    event.preventDefault();
    const focusCard = projectList.contains(event.target);
    show(indices[event.key]);
    if (focusCard) frames.get(position).querySelector("a")?.focus({ preventScroll: true });
  });

  // Capture only horizontal drags. Vertical gestures still scroll the page.
  let start = null;
  let drag = 0;
  projectList.addEventListener("dragstart", (event) => event.preventDefault());
  projectList.addEventListener("pointerdown", (event) => {
    if (!event.isPrimary || event.button !== 0) return;
    drag = 0;
    if (matches.length > 1) {
      start = event.clientX;
      event.target.setPointerCapture(event.pointerId);
    }
  });
  projectList.addEventListener("pointermove", (event) => {
    if (start === null || !event.isPrimary || !frames.size) return;
    const dx = event.clientX - start;
    if (!projectList.classList.contains("dragging") && Math.abs(dx) < 6) return;
    projectList.setPointerCapture(event.pointerId);
    projectList.classList.add("dragging");
    drag = Math.max(-1, Math.min(1, dx / (frames.get(position).offsetWidth * 0.8)));
    placeCards(drag);
  });
  function finishDrag(event) {
    if (start === null || !event.isPrimary) return;
    start = null;
    projectList.classList.remove("dragging");
    if (event.type === "pointerup" && Math.abs(drag) > 0.2) show(position - Math.sign(drag));
    else placeCards();
  }
  projectList.addEventListener("pointerup", finishDrag);
  projectList.addEventListener("pointercancel", finishDrag);
  projectList.addEventListener("click", (event) => {
    if (drag && event.detail) {
      event.preventDefault();
      return;
    }
    const frame = event.target.closest(".project-frame");
    if (frame && frame.dataset.offset !== "0") show(position + Number(frame.dataset.offset));
  });

  // Treat a trackpad swipe and its momentum as one step.
  let wheel = 0;
  let wheelEnd;
  projectList.addEventListener("wheel", (event) => {
    if (matches.length < 2 || event.ctrlKey || Math.abs(event.deltaY) >= Math.abs(event.deltaX)) return;
    event.preventDefault();
    clearTimeout(wheelEnd);
    wheelEnd = setTimeout(() => { wheel = 0; }, 150);
    if (Math.abs(wheel) >= 36) return;
    wheel += event.deltaX;
    if (Math.abs(wheel) >= 36) show(position + Math.sign(wheel));
  }, { passive: false });

  window.addEventListener("beforeprint", () => {
    projectList.innerHTML = matches.map((p) => `<li>${projectCard(p)}</li>`).join("");
  });
  window.addEventListener("afterprint", () => projectList.replaceChildren(...frames.values()));

  filterProjects();
  revealProject();
  window.addEventListener("hashchange", revealProject);
}

async function init() {
  syncThemeColor();
  try {
    const [papersRes, projectsRes] = await Promise.all([
      fetch("data/papers.json", { cache: "no-cache" }),
      fetch("data/projects.json", { cache: "no-cache" }).catch(() => null),
    ]);

    const projData = projectsRes?.ok ? await projectsRes.json().catch(() => null) : null;
    initProjects(Array.isArray(projData?.projects) ? projData.projects : []);

    const data = await papersRes.json();
    state.categories = Array.isArray(data.categories) ? data.categories : [];
    state.categories.sort((a, b) => a.label.localeCompare(b.label, "en"));
    const catLabels = new Map(state.categories.map((c) => [c.id, c.label]));
    state.papers = (Array.isArray(data.papers) ? data.papers : []).map((p) => ({
      ...p,
      _search: buildSearchText(p, catLabels),
    }));
    state.papers.sort((a, b) => b.date.localeCompare(a.date));
    renderRecentPapers();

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
    updates.addEventListener("click", (event) => {
      const link = event.target.closest('a[href^="#"]');
      if (link && link.hash === window.location.hash) revealPaper();
    });

    window.addEventListener("load", () => {
      renderMath(updates);
      renderMath();
    });
  } catch (err) {
    console.error(err);
    catalog.innerHTML = `<ol class="work-list"><li class="work"><span></span><div>${link(
      "https://github.com/cole-dexter/research/tree/main/papers",
      "view papers on github"
    )}</div></li></ol>`;
  }
}

init();
