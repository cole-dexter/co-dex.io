/**
 * co-dex.io — renders searchable, categorized work from data/papers.json.
 * List same-day papers newest first in public/data/papers.json.
 */

import { PROJECT_ART, projectMotion } from "./project-art.js?v=20261230-2";

const projectSection = document.getElementById("projects");
const projectList = document.getElementById("project-list");
const filterBar = document.querySelector(".filter-bar");
const searchInput = document.getElementById("site-search");
const searchStatus = document.getElementById("search-status");
const searchClear = document.getElementById("search-clear");
const emptySearch = document.getElementById("search-empty");
const paperSection = document.getElementById("papers");
const paperCount = document.getElementById("paper-count");
const catalog = document.getElementById("catalog");
const updates = document.querySelector(".updates");

let carousel;

const state = {
  categories: [],
  papers: [],
  activeCategory: "all",
  savedCategories: null,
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

new ResizeObserver(() => {
  filterBar.closest(".page").style.setProperty("--filter-height", filterBar.offsetHeight + "px");
}).observe(filterBar);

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
  // A stale paper or project fragment would override a shared search on reload.
  const hash = q ? "" : window.location.hash;
  const next = `${window.location.pathname}${qs ? `?${qs}` : ""}${hash}`;
  window.history.replaceState(null, "", next);
}

function render(updateUrl = true) {
  const terms = normalizeSearch(state.query).split(/\s+/).filter(Boolean);
  const matches = (text) => terms.every((term) => text.includes(term));
  const searching = state.query.trim().length > 0;
  const filtered = searching || state.activeCategory !== "all";
  const projectCount = carousel?.filter(matches, searching) ?? 0;
  const queryMatches = state.papers.filter((p) => matches(p._search));

  // Read the open headings before replacing them, even if a toggle event is
  // still pending. Keep that selection until the visitor clears all filters.
  const openCategories = state.savedCategories ?? new Set(
    Array.from(catalog.querySelectorAll(".category-section[open]"), (section) => section.id)
  );
  state.savedCategories = filtered ? openCategories : null;

  filterBar.classList.toggle("has-query", filtered);
  searchClear.hidden = !filtered;

  const visibleItems =
    state.activeCategory === "all"
      ? queryMatches
      : queryMatches.filter((p) => p.category === state.activeCategory);

  const total = projectCount + visibleItems.length;
  searchStatus.textContent = searching ? `${total} result${total === 1 ? "" : "s"}` : "";
  paperCount.textContent = state.papers.length ? visibleItems.length : "";
  updates.hidden = searching || !state.papers.length;
  paperSection.hidden = state.papers.length > 0 && !queryMatches.length;
  emptySearch.hidden = !paperSection.hidden || projectCount > 0;

  const sections = state.categories
    .map((cat) => {
      const items = visibleItems.filter((p) => p.category === cat.id);
      if (items.length === 0) return "";
      const id = `cat-${cat.id}`;
      const open = filtered || openCategories.has(id);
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

  if (!state.papers.length) {
    showPaperFallback();
  } else if (queryMatches.length && !visibleItems.length) {
    const category = state.categories.find((c) => c.id === state.activeCategory);
    catalog.innerHTML = `<div class="empty-state">no matches in ${esc(category.label)} — <button type="button" class="empty-action" data-action="show-all-cat">search all (${queryMatches.length})</button></div>`;
  } else {
    catalog.innerHTML = sections.join("");
    renderMath();
  }

  if (updateUrl) {
    syncUrl();
    // The sticky field can be used from anywhere in the catalog.
    const first = [emptySearch, projectSection, updates, paperSection].find((el) => !el.hidden);
    if (first.getBoundingClientRect().top < filterBar.offsetHeight) first.scrollIntoView();
  }
}

searchInput.addEventListener("input", (e) => {
  state.query = e.target.value;
  render(true);
});

function resetSearch() {
  state.query = "";
  state.activeCategory = "all";
  searchInput.value = "";
  render(true);
}

function clearSearch() {
  resetSearch();
  searchInput.focus({ preventScroll: true });
}

searchClear.addEventListener("click", clearSearch);
emptySearch.querySelector("button").addEventListener("click", clearSearch);

catalog.addEventListener("click", (e) => {
  if (!e.target.closest('[data-action="show-all-cat"]')) return;
  state.activeCategory = "all";
  render(true);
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
    if (state.query || state.activeCategory !== "all") clearSearch();
    else searchInput.blur();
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
  const status = document.getElementById("project-status");
  const prev = document.getElementById("project-prev");
  const next = document.getElementById("project-next");
  const selectArt = projectMotion(projectList);
  const narrow = window.matchMedia("(max-width: 560px)");
  const searchText = projects.map((p) =>
    normalizeSearch([p.name, p.slug, p.tagline || p.description, p.stack].join(" "))
  );
  let savedProject;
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

  function filter(test, searching) {
    const current = matches.length ? matches[wrap(position)] : null;
    if (searching && !savedProject) savedProject = current || projects[0];
    const target = searching ? current : savedProject || current;
    if (!searching) savedProject = null;

    const results = projects.filter((_, i) => test(searchText[i]));
    // Avoid restarting the card animation while refining the same matches.
    if (target === current && results.length === matches.length &&
        results.every((p, i) => matches[i] === p)) return results.length;
    matches = results;
    projectSection.hidden = !matches.length;
    prev.disabled = next.disabled = matches.length <= 1;
    frames.clear();
    projectList.replaceChildren();
    if (matches.length) show(Math.max(0, matches.indexOf(target)));
    else {
      selectArt(null);
      status.textContent = "";
    }
    return matches.length;
  }

  function revealProject() {
    const slug = location.hash.slice(1);
    if (!slug || !projects.some((p) => p.slug === slug)) return;
    if (!matches.some((p) => p.slug === slug)) resetSearch();
    show(matches.findIndex((p) => p.slug === slug));
    projectSection.scrollIntoView({ block: "nearest" });
  }

  narrow.addEventListener("change", () => show(position));
  prev.addEventListener("click", () => show(position - 1));
  next.addEventListener("click", () => show(position + 1));
  projectSection.addEventListener("keydown", (event) => {
    if (matches.length < 2 || event.altKey || event.ctrlKey || event.metaKey) return;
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

  window.addEventListener("hashchange", revealProject);
  return { filter, revealProject };
}

function showPaperFallback() {
  paperSection.hidden = false;
  catalog.innerHTML = `<ol class="work-list"><li class="work"><span></span><div>${link(
    "https://github.com/cole-dexter/research/tree/main/papers",
    "view papers on github"
  )}</div></li></ol>`;
}

async function init() {
  syncThemeColor();
  try {
    const [papersRes, projectsRes] = await Promise.all([
      fetch("data/papers.json", { cache: "no-cache" }).catch(() => null),
      fetch("data/projects.json?v=20261230-1", { cache: "no-cache" }).catch(() => null),
    ]);

    const projData = projectsRes?.ok ? await projectsRes.json().catch(() => null) : null;
    carousel = initProjects(Array.isArray(projData?.projects) ? projData.projects : []);

    const data = papersRes?.ok ? await papersRes.json().catch(() => null) : null;
    state.categories = Array.isArray(data?.categories) ? data.categories : [];
    state.categories.sort((a, b) => a.label.localeCompare(b.label, "en"));
    const catLabels = new Map(state.categories.map((c) => [c.id, c.label]));
    state.papers = (Array.isArray(data?.papers) ? data.papers : []).map((p) => ({
      ...p,
      _search: buildSearchText(p, catLabels),
    }));
    state.papers.sort((a, b) => b.date.localeCompare(a.date));
    initResearchLists();

    const params = new URLSearchParams(window.location.search);
    state.query = params.get("q") || "";
    searchInput.value = state.query;
    // Older category links still narrow the catalog until the search is cleared.
    const urlCat = params.get("cat") || "all";
    state.activeCategory =
      urlCat === "all" || state.categories.some((c) => c.id === urlCat) ? urlCat : "all";

    render(false);
    carousel?.revealProject();

    function revealTarget() {
      const id = window.location.hash.slice(1);
      const section = [projectSection, updates, paperSection].find((el) => el.id === id);
      if (section) {
        if (section.hidden && state.query) resetSearch();
        section.scrollIntoView();
        return;
      }
      if (!id || !state.papers.some((p) => p.slug === id)) return;
      if (!document.getElementById(id)) resetSearch();
      const paper = document.getElementById(id);
      const category = paper.closest(".category-section");
      // A deep link needs the final layout before measuring its scroll position.
      category.classList.add("jump");
      category.open = true;
      paper.scrollIntoView();
      category.classList.remove("jump");
    }

    revealTarget();
    window.addEventListener("hashchange", revealTarget);
    updates.addEventListener("click", (event) => {
      const link = event.target.closest('a[href^="#"]');
      if (link && link.hash === window.location.hash) revealTarget();
    });

    window.addEventListener("load", () => {
      renderMath(updates);
      renderMath();
    });
  } catch (err) {
    console.error(err);
    showPaperFallback();
  }
}

init();
