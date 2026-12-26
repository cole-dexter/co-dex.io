/**
 * co-dex.io — renders searchable, categorized work from data/papers.json.
 * List same-day papers newest first in public/data/papers.json.
 */

import { PROJECT_ART, projectMotion } from "./project-art.js?v=20261226-8";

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
  openCategories: new Set(),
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
          <a class="work-title" href="${esc(p.links.pdf)}" target="_blank" rel="noopener noreferrer">${title}</a>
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

function initResearchLists() {
  if (!state.papers.length) return;
  const lists = updates.querySelector(".research-lists");
  const tabs = [...updates.querySelectorAll('[role="tab"]')];
  const panels = [...lists.children];
  const dateLabel = new Intl.DateTimeFormat("en-US", {
    month: "short", day: "numeric", timeZone: "UTC",
  });

  // Both lists use the full date-sorted catalog, independent of search and filters.
  const featured = state.papers.filter((p) => p.featured);
  [featured, state.papers].forEach((papers, i) => {
    panels[i].querySelector("ul").innerHTML = papers.slice(0, 5).map((p) => `
      <li>
        <time datetime="${esc(p.date)}">${dateLabel.format(new Date(p.date)).toLowerCase()}</time>
        <a href="#${esc(p.slug)}" title="${esc(p.title)}">${esc(p.shortTitle || p.title)}</a>
      </li>`).join("");
  });
  updates.hidden = false;
  renderMath(updates);

  // Keep only the selected panel in the tab order and accessibility tree.
  let active = 0;
  function select(index) {
    if (index === active) return;
    active = index;
    tabs.forEach((tab, i) => {
      tab.setAttribute("aria-selected", String(i === active));
      tab.tabIndex = i === active ? 0 : -1;
      panels[i].inert = i !== active;
    });
  }

  if (!featured.length) {
    tabs[0].hidden = panels[0].hidden = true;
    select(1);
    return;
  }

  function goTo(index) {
    select(index);
    lists.scrollTo({ left: index * lists.clientWidth });
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => goTo(i));
    tab.addEventListener("keydown", (event) => {
      const next = { ArrowLeft: 1 - i, ArrowRight: 1 - i, Home: 0, End: 1 };
      if (!Object.hasOwn(next, event.key) || event.altKey || event.metaKey || event.ctrlKey) return;
      event.preventDefault();
      tabs[next[event.key]].focus();
      goTo(next[event.key]);
    });
  });

  // Follow native touch and trackpad swipes when the list snaps into place.
  lists.addEventListener("scroll", () => {
    if (lists.scrollLeft <= 1) select(0);
    else if (lists.scrollLeft >= lists.scrollWidth - lists.clientWidth - 1) select(1);
  });

  // Let a mouse drag the same strip without following a paper link on release.
  let start;
  lists.addEventListener("dragstart", (event) => event.preventDefault());
  lists.addEventListener("pointerdown", (event) => {
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    start = { x: event.clientX, index: active };
    event.target.setPointerCapture(event.pointerId);
  });
  lists.addEventListener("pointermove", (event) => {
    if (!start || event.pointerType !== "mouse") return;
    const dx = event.clientX - start.x;
    if (Math.abs(dx) < 6 && !lists.classList.contains("dragging")) return;
    lists.setPointerCapture(event.pointerId);
    lists.classList.add("dragging");
    lists.scrollLeft = start.index * lists.clientWidth - dx;
  });
  function finishDrag(event) {
    if (!start || event.pointerType !== "mouse") return;
    const { x, index } = start;
    start = null;
    if (!lists.classList.contains("dragging")) return;
    const dx = x - event.clientX;
    lists.classList.remove("dragging");
    goTo(event.type === "pointerup" && Math.abs(dx) > 40 ? (dx > 0 ? 1 : 0) : index);
  }
  lists.addEventListener("pointerup", finishDrag);
  lists.addEventListener("pointercancel", finishDrag);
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

// Searching or filtering opens matches temporarily. Keep the visitor's choices
// for when they return to the full catalog.
catalog.addEventListener("toggle", ({ target }) => {
  if (!target.matches(".category-section") || state.query.trim() || state.activeCategory !== "all") return;
  if (target.open) state.openCategories.add(target.id);
  else state.openCategories.delete(target.id);
}, true);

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
      const id = `cat-${cat.id}`;
      const open = hasQuery || state.activeCategory !== "all" || state.openCategories.has(id);
      return `
        <details class="category-section" id="${esc(id)}"${open ? " open" : ""}>
          <summary>
            <h3 class="section-label" id="heading-${esc(cat.id)}">
              ${esc(cat.label)}
              <span class="section-count">${items.length}<span class="sr-only"> ${items.length === 1 ? "paper" : "papers"}</span></span>
            </h3>
          </summary>
          <ol class="work-list">${items.map(renderItem).join("")}</ol>
        </details>`;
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
    catalog.innerHTML = sections.join("");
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

const contact = document.querySelector(".contact");
document.addEventListener("click", (event) => {
  if (contact.open && !contact.contains(event.target)) contact.open = false;
});
contact.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && contact.open) {
    contact.open = false;
    contact.querySelector("summary").focus();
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
      ${art ? `<svg class="project-art" data-icon="${esc(proj.icon)}" viewBox="-2 -2 196 48" fill="none" stroke="currentColor" stroke-width="1.2" aria-hidden="true">${art}</svg>` : ""}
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
  const selectArt = projectMotion(projectList);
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
    selectArt(frames.get(position));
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
    else {
      selectArt(null);
      status.textContent = "0 matches";
    }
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
    selectArt(null);
    projectList.innerHTML = matches.map((p) => `<li>${projectCard(p)}</li>`).join("");
  });
  window.addEventListener("afterprint", () => {
    projectList.replaceChildren(...frames.values());
    selectArt(frames.get(position));
  });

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
    initResearchLists();

    searchInput.placeholder = `search ${state.papers.length} papers...`;

    const params = new URLSearchParams(window.location.search);
    state.query = params.get("q") || "";
    searchInput.value = state.query;
    const urlCat = params.get("cat") || "all";
    state.activeCategory =
      urlCat === "all" || state.categories.some((c) => c.id === urlCat) ? urlCat : "all";

    render(false);
    if (location.hash === "#research") updates.scrollIntoView();
    if (location.hash === "#papers") document.getElementById("papers").scrollIntoView();

    function revealPaper() {
      const id = window.location.hash.slice(1);
      if (!id || !state.papers.some((p) => p.slug === id)) return;
      if (!document.getElementById(id)) {
        state.activeCategory = "all";
        state.query = "";
        searchInput.value = "";
        render(true);
      }
      const paper = document.getElementById(id);
      paper.closest(".category-section").open = true;
      paper.scrollIntoView();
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
