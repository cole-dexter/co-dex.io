/**
 * co-dex.io — Published Mathematics Research Catalog
 * Client-side search, faceted filtering (year, topic, venue, co-author),
 * KaTeX math rendering, URL state sync, and BibTeX citation generator.
 */

const state = {
  papers: [],
  query: "",
  subject: "all",
  venue: "all",
  year: "all",
  author: "all",
  sort: "newest",
  expanded: new Set(),
  bibtexOpen: new Set(),
};

const els = {
  searchField: document.getElementById("search-field"),
  searchInput: document.getElementById("paper-search"),
  searchClear: document.getElementById("search-clear"),
  yearSelect: document.getElementById("filter-year"),
  venueSelect: document.getElementById("filter-venue"),
  sortSelect: document.getElementById("sort-select"),
  subjectChips: Array.from(document.querySelectorAll("[data-subject]")),
  authorChips: Array.from(document.querySelectorAll("[data-author]")),
  resultsCount: document.getElementById("results-count"),
  toggleAllBtn: document.getElementById("toggle-all-abstracts"),
  resetBtn: document.getElementById("reset-filters"),
  emptyResetBtn: document.getElementById("empty-reset-btn"),
  paperList: document.getElementById("paper-list"),
  emptyState: document.getElementById("empty-state"),
  statPaperCount: document.getElementById("stat-paper-count"),
  statAlphaxivCount: document.getElementById("stat-alphaxiv-count"),
  themeToggle: document.getElementById("theme-toggle"),
  toast: document.getElementById("toast"),
};

let toastTimer = null;

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function showToast(message) {
  if (!els.toast) return;
  els.toast.textContent = message;
  els.toast.classList.add("is-visible");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    els.toast.classList.remove("is-visible");
  }, 2400);
}

function buildBibtex(paper) {
  const keySlug = paper.slug.replace(/[^a-z0-9]+/gi, "");
  const key = `dexter${paper.year}${keySlug}`;
  const authorsBib = paper.authors.join(" and ");
  const monthNames = [
    "jan", "feb", "mar", "apr", "may", "jun",
    "jul", "aug", "sep", "oct", "nov", "dec",
  ];
  const monthIdx = Math.max(0, Math.min(11, Number(paper.date.split("-")[1]) - 1));
  const month = monthNames[monthIdx] || "nov";
  const url = paper.links.alphaxiv || `https://co-dex.io/${paper.links.pdf}`;
  const noteParts = ["Lean 4.33.1 verified"];
  if (paper.links.alphaxiv) {
    noteParts.unshift("alphaXiv AI Track preprint");
  } else {
    noteParts.unshift("Published preprint on co-dex.io");
  }

  return [
    `@misc{${key},`,
    `  author       = {${authorsBib}},`,
    `  title        = {{${paper.title}}},`,
    `  year         = {${paper.year}},`,
    `  month        = ${month},`,
    `  howpublished = {\\url{${url}}},`,
    `  note         = {${noteParts.join("; ")}}`,
    `}`,
  ].join("\n");
}

function renderMath(root) {
  if (typeof window.renderMathInElement !== "function" || !root) return;
  try {
    window.renderMathInElement(root, {
      delimiters: [
        { left: "$$", right: "$$", display: true },
        { left: "$", right: "$", display: false },
      ],
      throwOnError: false,
      strict: "ignore",
    });
  } catch (err) {
    console.warn("KaTeX auto-render skipped:", err);
  }
}

function populateDynamicFilters(papers) {
  const years = Array.from(new Set(papers.map((p) => p.year))).sort((a, b) => b - a);
  els.yearSelect.innerHTML =
    '<option value="all">All years</option>' +
    years.map((y) => `<option value="${y}">${y}</option>`).join("");

  if (els.statPaperCount) {
    els.statPaperCount.textContent = String(papers.length);
  }
  if (els.statAlphaxivCount) {
    const alphaCount = papers.filter((p) => Boolean(p.links.alphaxiv)).length;
    els.statAlphaxivCount.textContent = String(alphaCount);
  }
}

function readStateFromUrl() {
  const params = new URLSearchParams(window.location.search);
  state.query = params.get("q") || "";
  state.subject = params.get("subject") || "all";
  state.venue = params.get("venue") || "all";
  state.year = params.get("year") || "all";
  state.author = params.get("author") || "all";
  state.sort = params.get("sort") || "newest";

  const hashSlug = window.location.hash.replace(/^#/, "");
  if (hashSlug && state.papers.some((p) => p.slug === hashSlug)) {
    state.expanded.add(hashSlug);
  }
}

function writeStateToUrl() {
  const params = new URLSearchParams();
  if (state.query.trim()) params.set("q", state.query.trim());
  if (state.subject !== "all") params.set("subject", state.subject);
  if (state.venue !== "all") params.set("venue", state.venue);
  if (state.year !== "all") params.set("year", state.year);
  if (state.author !== "all") params.set("author", state.author);
  if (state.sort !== "newest") params.set("sort", state.sort);

  const qs = params.toString();
  const hash = window.location.hash || "";
  const nextUrl = `${window.location.pathname}${qs ? `?${qs}` : ""}${hash}`;
  window.history.replaceState(null, "", nextUrl);
}

function syncControlsToState() {
  els.searchInput.value = state.query;
  els.searchField.classList.toggle("has-value", state.query.length > 0);
  els.yearSelect.value = state.year;
  els.venueSelect.value = state.venue;
  els.sortSelect.value = state.sort;

  for (const chip of els.subjectChips) {
    chip.setAttribute("aria-pressed", String(chip.dataset.subject === state.subject));
  }
  for (const chip of els.authorChips) {
    chip.setAttribute("aria-pressed", String(chip.dataset.author === state.author));
  }

  const hasFilters =
    state.query.trim() !== "" ||
    state.subject !== "all" ||
    state.venue !== "all" ||
    state.year !== "all" ||
    state.author !== "all";
  els.resetBtn.hidden = !hasFilters;
}

function getFilteredPapers() {
  const terms = state.query
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);

  const filtered = state.papers.filter((paper) => {
    if (state.subject !== "all" && !paper.subjects.includes(state.subject)) {
      return false;
    }
    if (state.venue !== "all" && !paper.venues.includes(state.venue)) {
      return false;
    }
    if (state.year !== "all" && String(paper.year) !== String(state.year)) {
      return false;
    }
    if (state.author !== "all" && !paper.authors.includes(state.author)) {
      return false;
    }
    if (terms.length > 0) {
      const haystack = [
        paper.title,
        paper.shortTitle,
        paper.summary,
        paper.abstract,
        paper.authors.join(" "),
        paper.subjects.join(" "),
        paper.subjectNames.join(" "),
        paper.venues.join(" "),
        paper.msc,
        paper.keywords.join(" "),
        paper.slug,
      ]
        .join(" ")
        .toLowerCase();

      return terms.every((t) => haystack.includes(t));
    }
    return true;
  });

  const sorted = [...filtered];
  if (state.sort === "title") {
    sorted.sort((a, b) => a.title.localeCompare(b.title));
  } else if (state.sort === "subject") {
    sorted.sort(
      (a, b) =>
        a.subjects[0].localeCompare(b.subjects[0]) ||
        b.date.localeCompare(a.date) ||
        a.title.localeCompare(b.title)
    );
  } else {
    // Newest first (preserve curated order on equal dates)
    sorted.sort((a, b) => b.date.localeCompare(a.date));
  }

  return sorted;
}

function formatAuthors(authors) {
  return authors
    .map((name, idx) => {
      const cls = idx === 0 ? ' class="author-lead"' : "";
      return `<span${cls}>${escapeHtml(name)}</span>`;
    })
    .join(" &middot; ");
}

function renderPaperCard(paper, isHighlighted) {
  const isExpanded = state.expanded.has(paper.slug);
  const isBibOpen = state.bibtexOpen.has(paper.slug);
  const bibtex = buildBibtex(paper);

  const subjectTags = paper.subjects
    .map((s) => `<span class="tag tag-subject">${escapeHtml(s)}</span>`)
    .join("");

  const alphaxivTag = paper.links.alphaxiv
    ? `<span class="tag tag-venue">alphaXiv AI Track</span>`
    : `<span class="tag tag-venue">arXiv Edition</span>`;

  const verifiedTag = `<span class="tag tag-verified"><span class="tag-dot" aria-hidden="true"></span>Lean 4</span>`;

  const keywordButtons = paper.keywords
    .map(
      (kw) =>
        `<button type="button" class="keyword-chip" data-keyword="${escapeHtml(kw)}">${escapeHtml(
          kw
        )}</button>`
    )
    .join("");

  const alphaxivLink = paper.links.alphaxiv
    ? `<a class="btn" href="${escapeHtml(
        paper.links.alphaxiv
      )}" target="_blank" rel="noopener noreferrer">
        alphaXiv <span aria-hidden="true">&#8599;</span>
      </a>`
    : "";

  return `
    <li class="paper-entry${isHighlighted ? " is-highlighted" : ""}" id="${escapeHtml(
    paper.slug
  )}">
      <article aria-labelledby="title-${escapeHtml(paper.slug)}">
        <div class="paper-meta-top">
          <div class="paper-tags">
            ${subjectTags}
            ${alphaxivTag}
            ${verifiedTag}
          </div>
          <time class="paper-date" datetime="${escapeHtml(paper.date)}">${escapeHtml(
    paper.displayDate
  )}</time>
        </div>

        <h2 class="paper-title" id="title-${escapeHtml(paper.slug)}">
          <button
            type="button"
            class="paper-title-btn"
            data-action="toggle-details"
            data-slug="${escapeHtml(paper.slug)}"
            aria-expanded="${isExpanded}"
            aria-controls="details-${escapeHtml(paper.slug)}"
          >${escapeHtml(paper.title)}</button>
        </h2>

        <p class="paper-authors">${formatAuthors(paper.authors)}</p>

        <p class="paper-summary">${escapeHtml(paper.summary)}</p>

        <div
          class="paper-details"
          id="details-${escapeHtml(paper.slug)}"
          ${isExpanded ? "" : "hidden"}
        >
          <p class="detail-heading">Abstract</p>
          <p class="paper-abstract">${escapeHtml(paper.abstract)}</p>

          <div class="detail-meta-grid">
            <div class="detail-meta-item">
              <p class="detail-heading">MSC 2020</p>
              <p class="mono-val">${escapeHtml(paper.msc)}</p>
            </div>
            <div class="detail-meta-item">
              <p class="detail-heading">Formal Verification</p>
              <p>${escapeHtml(paper.verification)}</p>
            </div>
          </div>

          <div class="keyword-list" aria-label="Paper keywords">
            ${keywordButtons}
          </div>
        </div>

        <div
          class="bibtex-drawer"
          id="bibtex-${escapeHtml(paper.slug)}"
          ${isBibOpen ? "" : "hidden"}
        >
          <div class="bibtex-header">
            <span>BibTeX citation</span>
            <button
              type="button"
              class="text-action-btn"
              data-action="copy-bibtex"
              data-slug="${escapeHtml(paper.slug)}"
            >
              Copy BibTeX
            </button>
          </div>
          <pre class="bibtex-pre"><code>${escapeHtml(bibtex)}</code></pre>
        </div>

        <div class="paper-actions">
          <div class="action-links">
            <a
              class="btn btn-primary"
              href="${escapeHtml(paper.links.pdf)}"
              target="_blank"
              rel="noopener noreferrer"
              id="pdf-${escapeHtml(paper.slug)}"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
              </svg>
              PDF <span class="btn-size">${paper.pdfSizeKb} KB</span>
            </a>

            <a
              class="btn"
              href="${escapeHtml(paper.links.arxivPdf)}"
              target="_blank"
              rel="noopener noreferrer"
            >
              arXiv PDF
            </a>

            ${alphaxivLink}

            <a
              class="btn"
              href="${escapeHtml(paper.links.lean)}"
              target="_blank"
              rel="noopener noreferrer"
            >
              Lean 4
            </a>

            <a
              class="btn"
              href="${escapeHtml(paper.links.note)}"
              target="_blank"
              rel="noopener noreferrer"
            >
              Note
            </a>
          </div>

          <div class="action-links">
            <button
              type="button"
              class="btn btn-subtle"
              data-action="toggle-details"
              data-slug="${escapeHtml(paper.slug)}"
              aria-expanded="${isExpanded}"
              aria-controls="details-${escapeHtml(paper.slug)}"
            >
              ${isExpanded ? "Hide abstract" : "Abstract"}
            </button>

            <button
              type="button"
              class="btn btn-subtle"
              data-action="toggle-bibtex"
              data-slug="${escapeHtml(paper.slug)}"
              aria-expanded="${isBibOpen}"
              aria-controls="bibtex-${escapeHtml(paper.slug)}"
            >
              Cite
            </button>
          </div>
        </div>
      </article>
    </li>
  `;
}

function render() {
  syncControlsToState();
  writeStateToUrl();

  const items = getFilteredPapers();
  const total = state.papers.length;
  const activeHash = window.location.hash.replace(/^#/, "");

  if (items.length === total) {
    els.resultsCount.innerHTML = `Showing <strong>${total}</strong> published papers`;
  } else {
    els.resultsCount.innerHTML = `Showing <strong>${items.length}</strong> of ${total} published papers`;
  }

  const allVisibleExpanded =
    items.length > 0 && items.every((p) => state.expanded.has(p.slug));
  els.toggleAllBtn.textContent = allVisibleExpanded
    ? "Collapse all abstracts"
    : "Expand all abstracts";
  els.toggleAllBtn.hidden = items.length === 0;

  if (items.length === 0) {
    els.paperList.innerHTML = "";
    els.emptyState.hidden = false;
    return;
  }

  els.emptyState.hidden = true;
  els.paperList.innerHTML = items
    .map((paper) => renderPaperCard(paper, paper.slug === activeHash))
    .join("");

  renderMath(els.paperList);
}

function resetFilters() {
  state.query = "";
  state.subject = "all";
  state.venue = "all";
  state.year = "all";
  state.author = "all";
  state.sort = "newest";
  render();
}

function bindEvents() {
  els.searchInput.addEventListener("input", (e) => {
    state.query = e.target.value;
    render();
  });

  els.searchClear.addEventListener("click", () => {
    state.query = "";
    els.searchInput.focus();
    render();
  });

  els.yearSelect.addEventListener("change", (e) => {
    state.year = e.target.value;
    render();
  });

  els.venueSelect.addEventListener("change", (e) => {
    state.venue = e.target.value;
    render();
  });

  els.sortSelect.addEventListener("change", (e) => {
    state.sort = e.target.value;
    render();
  });

  for (const chip of els.subjectChips) {
    chip.addEventListener("click", () => {
      state.subject = chip.dataset.subject;
      render();
    });
  }

  for (const chip of els.authorChips) {
    chip.addEventListener("click", () => {
      state.author = chip.dataset.author;
      render();
    });
  }

  els.resetBtn.addEventListener("click", resetFilters);
  els.emptyResetBtn.addEventListener("click", resetFilters);

  els.toggleAllBtn.addEventListener("click", () => {
    const visible = getFilteredPapers();
    const allExpanded = visible.every((p) => state.expanded.has(p.slug));
    if (allExpanded) {
      visible.forEach((p) => state.expanded.delete(p.slug));
    } else {
      visible.forEach((p) => state.expanded.add(p.slug));
    }
    render();
  });

  // Delegated interactions inside the publication list
  els.paperList.addEventListener("click", async (e) => {
    const kwBtn = e.target.closest("[data-keyword]");
    if (kwBtn) {
      state.query = kwBtn.dataset.keyword;
      render();
      els.searchInput.focus();
      return;
    }

    const actionBtn = e.target.closest("[data-action]");
    if (!actionBtn) return;

    const { action, slug } = actionBtn.dataset;
    if (action === "toggle-details") {
      if (state.expanded.has(slug)) {
        state.expanded.delete(slug);
      } else {
        state.expanded.add(slug);
      }
      render();
    } else if (action === "toggle-bibtex") {
      if (state.bibtexOpen.has(slug)) {
        state.bibtexOpen.delete(slug);
      } else {
        state.bibtexOpen.add(slug);
      }
      render();
    } else if (action === "copy-bibtex") {
      const paper = state.papers.find((p) => p.slug === slug);
      if (!paper) return;
      const text = buildBibtex(paper);
      try {
        await navigator.clipboard.writeText(text);
        showToast("BibTeX copied to clipboard");
      } catch {
        // Fallback selection copy
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        ta.remove();
        showToast("BibTeX copied to clipboard");
      }
    }
  });

  // Keyboard shortcuts: '/' focuses search, Escape clears search when focused
  document.addEventListener("keydown", (e) => {
    if (
      e.key === "/" &&
      !e.metaKey &&
      !e.ctrlKey &&
      !e.altKey &&
      !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "")
    ) {
      e.preventDefault();
      els.searchInput.focus();
    } else if (e.key === "Escape" && document.activeElement === els.searchInput) {
      if (state.query) {
        state.query = "";
        render();
      } else {
        els.searchInput.blur();
      }
    }
  });

  // Theme toggle (instant switch without mismatched component transition flash)
  els.themeToggle.addEventListener("click", () => {
    const root = document.documentElement;
    const isDark = root.getAttribute("data-theme") === "dark";
    const next = isDark ? "light" : "dark";
    root.classList.add("theme-switching");
    root.setAttribute("data-theme", next);
    void root.offsetHeight;
    root.classList.remove("theme-switching");
    try {
      localStorage.setItem("codex-theme", next);
    } catch {}
  });

  // Hash navigation (deep-link to paper)
  window.addEventListener("hashchange", () => {
    const slug = window.location.hash.replace(/^#/, "");
    if (slug && state.papers.some((p) => p.slug === slug)) {
      state.expanded.add(slug);
      render();
    }
  });

  // Re-run KaTeX once deferred KaTeX scripts finish loading
  window.addEventListener("load", () => {
    renderMath(els.paperList);
  });
}

async function init() {
  bindEvents();
  try {
    const res = await fetch("data/papers.json", { cache: "no-cache" });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const payload = await res.json();
    state.papers = Array.isArray(payload.papers) ? payload.papers : [];
    populateDynamicFilters(state.papers);
    readStateFromUrl();
    render();

    const hashSlug = window.location.hash.replace(/^#/, "");
    if (hashSlug) {
      const target = document.getElementById(hashSlug);
      if (target) {
        target.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  } catch (err) {
    console.error("Failed to load publications catalog:", err);
    els.resultsCount.textContent = "Unable to load publications catalog.";
    els.paperList.innerHTML =
      '<li class="empty-state"><h3>Catalog unavailable</h3><p>Please refresh the page or browse the papers directly on <a href="https://github.com/cole-dexter/research/tree/main/papers">GitHub</a>.</p></li>';
  }
}

init();
