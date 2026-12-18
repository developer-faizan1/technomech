/* =========================================
   TECHNOMECH – PROJECTS PAGE
========================================= */
(function () {
  "use strict";

  const JSON_URL = "./projectsData.json";
  const DETAILS_PAGE = "project-details.html";
  const PER_PAGE = 9;

  const $ = (id) => document.getElementById(id);
  const list = $("projectsList");
  const empty = $("projectsEmpty");
  const pagination = $("projectsPagination");
  const typeSelect = $("projectTypeFilter");
  const locationSelect = $("projectLocationFilter");
  const sortSelect = $("projectSort");
  const statusSelect = $("projectStatusFilter");
  const searchInput = $("projectSearch");
  const searchClear = $("searchClear");
  const voiceBtn = $("voiceSearch");
  const voiceOverlay = $("voiceOverlay");
  const voiceTitle = $("voiceTitle");
  const voiceText = $("voiceText");
  const voiceHint = $("voiceHint");
  const voiceClose = $("voiceClose");
  const voiceBigMic = $("voiceBigMic");

  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  let projects = [];
  let page = 1;
  let observer;

  /* ---------- helpers ---------- */
  const text = (v) => String(v ?? "").trim();
  const key = (v) => text(v).toLowerCase().replace(/[\s_-]+/g, " ");
  const escapeHTML = (v) =>
    text(v).replace(/[&<>"']/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

  const getStatus = (p) => (key(p.status).includes("complete") ? "Completed" : "Running");
  const getLocation = (p) => text(p.projectLocation || p.area);
  const getTime = (v) => Date.parse(v) || 0;
  const getImages = (p) =>
    [...new Set([p.image, p.images].flat().map(text).filter(Boolean))];

  /* building height code such as B+G+8+R, read from the project text */
  const getConfig = (p) => {
    const match = `${text(p.slug)} ${text(p.projectDescription)}`.match(
      /\b(?:\d?B|G)\s*\+[A-Z0-9+\s.]*?(?:Roof|R|\d+F?)(?=[\s)]|$)/i);
    return match ? match[0].replace(/\s+/g, "") : "";
  };

  /* unique values, ignoring differences in capital letters */
  const unique = (values) =>
    [...new Map(values.filter(Boolean).map((v) => [key(v), v])).values()]
      .sort((a, b) => a.localeCompare(b));

  function fillSelect(select, values) {
    values.forEach((v) => select.add(new Option(v, v)));
  }

  /* every typed word must appear somewhere in the project's text */
  const matchesSearch = (p, words) => {
    const haystack = key([
      p.title, p.projectNumber, p.projectType, getLocation(p),
      p.projectDescription, p.slug, getStatus(p),
    ].map(text).join(" "));
    return words.every((w) => haystack.includes(w));
  };

  /* ---------- card ---------- */
  function cardHTML(p, index) {
    const images = getImages(p);
    const title = escapeHTML(p.title || "Project");
    const state = getStatus(p);
    const year = getTime(p.startDate) ? new Date(p.startDate).getFullYear() : "";
    const chips = [getConfig(p), year].filter(Boolean);
    const slug = encodeURIComponent(text(p.slug || p.id));

    return `
      <article class="pj-item" style="--delay:${(index % 3) * 0.1}s">
        <a class="pj-card" href="${DETAILS_PAGE}?slug=${slug}" aria-label="${title}, ${escapeHTML(p.projectNumber)}, ${escapeHTML(getLocation(p))}">
          <div class="pj-media">
            <img src="${escapeHTML(images[0])}" data-next="${escapeHTML(images[1] || "")}" alt="${title}" loading="${index < 3 ? "eager" : "lazy"}" decoding="async">
            ${images[1] ? `<img class="pj-img--alt" src="${escapeHTML(images[1])}" alt="" loading="lazy" decoding="async">` : ""}
            <span class="pj-status pj-status--${state.toLowerCase()}">${state}</span>
            ${p.projectNumber ? `<span class="pj-number">${escapeHTML(p.projectNumber)}</span>` : ""}
          </div>
          <div class="pj-body">
            <span class="pj-type">${escapeHTML(p.projectType)}</span>
            <h2 class="pj-title">${title}</h2>
            <p class="pj-location">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></svg>
              <span>${escapeHTML(getLocation(p))}</span>
            </p>
            <div class="pj-foot">
              <div class="pj-chips">${chips.map((c) => `<span>${escapeHTML(c)}</span>`).join("")}</div>
              <span class="pj-arrow"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg></span>
            </div>
          </div>
        </a>
      </article>`;
  }

  /* ---------- animation ---------- */
  function reveal() {
    const items = list.querySelectorAll(".pj-item");
    observer?.disconnect();

    if (reduced || !("IntersectionObserver" in window)) {
      items.forEach((item) => item.classList.add("is-visible"));
      return;
    }

    observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.1 });

    items.forEach((item) => observer.observe(item));
  }

  function addPointerEffects() {
    if (reduced || !finePointer) return;

    list.querySelectorAll(".pj-card").forEach((card) => {
      const tilt = 6;

      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        card.style.setProperty("--mx", `${x * 100}%`);
        card.style.setProperty("--my", `${y * 100}%`);
        card.style.setProperty("--ry", `${(x - 0.5) * tilt}deg`);
        card.style.setProperty("--rx", `${(0.5 - y) * tilt}deg`);
      });

      card.addEventListener("pointerleave", () => {
        card.style.setProperty("--rx", "0deg");
        card.style.setProperty("--ry", "0deg");
      });
    });
  }

  /* ---------- pagination ---------- */
  const arrowIcon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;

  function pageButton(target, label, content, extra = "") {
    return `<button type="button" class="pj-page${target === page && !extra ? " is-active" : ""}" data-page="${target}" aria-label="${label}" ${extra}>${content}</button>`;
  }

  function renderPagination(totalPages) {
    pagination.hidden = totalPages < 2;
    if (pagination.hidden) {
      pagination.innerHTML = "";
      return;
    }

    const numbers = Array.from({ length: totalPages }, (_, i) => {
      const n = i + 1;
      const html = pageButton(n, `Page ${n}`, n);
      return n === page ? html.replace("<button", '<button aria-current="page"') : html;
    }).join("");

    pagination.innerHTML =
      pageButton(page - 1, "Previous page", arrowIcon("M15 6l-6 6 6 6"), page === 1 ? "disabled" : 'data-arrow="prev"') +
      numbers +
      pageButton(page + 1, "Next page", arrowIcon("M9 6l6 6-6 6"), page === totalPages ? "disabled" : 'data-arrow="next"');
  }

  /* ---------- filter, sort, render ---------- */
  function render() {
    const words = key(searchInput.value).split(" ").filter(Boolean);

    const result = projects.filter((p) =>
      (!words.length || matchesSearch(p, words)) &&
      (!statusSelect.value || getStatus(p) === statusSelect.value) &&
      (!typeSelect.value || key(p.projectType) === key(typeSelect.value)) &&
      (!locationSelect.value || key(getLocation(p)) === key(locationSelect.value)));

    const sorters = {
      latest: (a, b) => getTime(b.startDate) - getTime(a.startDate),
      oldest: (a, b) => getTime(a.startDate) - getTime(b.startDate),
      title: (a, b) => text(a.title).localeCompare(text(b.title)),
    };
    if (sorters[sortSelect.value]) result.sort(sorters[sortSelect.value]);

    const totalPages = Math.max(1, Math.ceil(result.length / PER_PAGE));
    page = Math.min(Math.max(page, 1), totalPages);
    const start = (page - 1) * PER_PAGE;

    list.innerHTML = result.slice(start, start + PER_PAGE).map(cardHTML).join("");
    list.hidden = !result.length;
    empty.hidden = result.length > 0;
    renderPagination(totalPages);

    /* if a photo path is wrong, try the project's second photo */
    list.querySelectorAll("img[data-next]").forEach((img) => {
      img.addEventListener("error", () => {
        if (img.dataset.next) img.src = img.dataset.next;
        img.removeAttribute("data-next");
      }, { once: true });
    });

    reveal();
    addPointerEffects();
  }

  function reset() {
    statusSelect.value = "";
    typeSelect.value = "";
    locationSelect.value = "";
    sortSelect.value = "default";
    searchInput.value = "";
    searchClear.hidden = true;
    page = 1;
    render();
  }

  /* ---------- search (typed + voice) ---------- */
  let searchTimer;
  function runSearch() {
    searchClear.hidden = !searchInput.value;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => {
      page = 1;
      render();
    }, 150);
  }

  searchInput.addEventListener("input", runSearch);
  searchClear.addEventListener("click", () => {
    searchInput.value = "";
    runSearch();
    searchInput.focus();
  });

  /* voice search: YouTube-style popup, closes by itself once it has the result */
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (SpeechRecognition) {
    voiceBtn.hidden = false;

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.maxAlternatives = 1;

    let heard = "";
    let cancelled = false;
    let closeTimer;

    const setState = (state, title, hint = "") => {
      voiceOverlay.dataset.state = state;
      voiceTitle.textContent = title;
      voiceHint.textContent = hint;
    };

    const closeVoice = () => {
      clearTimeout(closeTimer);
      voiceOverlay.hidden = true;
      voiceBtn.focus({ preventScroll: true });
    };

    const cancelVoice = () => {
      cancelled = true;
      try { recognition.abort(); } catch (err) { /* not running */ }
      closeVoice();
    };

    function startVoice() {
      clearTimeout(closeTimer);
      heard = "";
      cancelled = false;
      voiceText.textContent = "";
      setState("listening", "Listening...", "Say a project name, type or location");
      voiceOverlay.hidden = false;
      voiceClose.focus({ preventScroll: true });
      try { recognition.start(); } catch (err) { /* already running */ }
    }

    recognition.addEventListener("result", (e) => {
      heard = [...e.results].map((r) => r[0].transcript).join(" ").trim();
      voiceText.textContent = heard;
    });

    recognition.addEventListener("error", (e) => {
      if (cancelled || e.error === "aborted") return;
      const messages = {
        "not-allowed": ["Microphone is blocked", "Allow microphone access in your browser, then tap the mic"],
        "service-not-allowed": ["Microphone is blocked", "Allow microphone access in your browser, then tap the mic"],
        "audio-capture": ["No microphone found", "Connect a microphone and try again"],
        "network": ["Connection problem", "Check your internet and tap the mic to try again"],
        "no-speech": ["Didn't catch that", "Tap the mic and try again"],
      };
      const [title, hint] = messages[e.error] || ["Something went wrong", "Tap the mic and try again"];
      setState("error", title, hint);
    });

    recognition.addEventListener("end", () => {
      if (cancelled || voiceOverlay.dataset.state === "error") return;

      const query = heard.replace(/[.?!,]+$/, "").trim();
      if (!query) {
        setState("error", "Didn't catch that", "Tap the mic and try again");
        return;
      }

      searchInput.value = query;
      runSearch();
      setState("done", "Showing results", "");
      voiceText.textContent = `\u201C${query}\u201D`;
      closeTimer = setTimeout(closeVoice, 900);
    });

    voiceBtn.addEventListener("click", startVoice);
    voiceClose.addEventListener("click", cancelVoice);
    voiceOverlay.addEventListener("click", (e) => {
      if (e.target === voiceOverlay) cancelVoice();
    });
    voiceBigMic.addEventListener("click", () => {
      if (voiceOverlay.dataset.state === "listening") {
        try { recognition.stop(); } catch (err) { /* not running */ }
      } else {
        startVoice();
      }
    });
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !voiceOverlay.hidden) cancelVoice();
    });
  }

  [statusSelect, typeSelect, locationSelect, sortSelect].forEach((s) =>
    s.addEventListener("change", () => {
      page = 1;
      render();
    }));
  pagination.addEventListener("click", (e) => {
    const button = e.target.closest(".pj-page");
    if (!button || button.disabled) return;
    page = Number(button.dataset.page);
    render();
    pagination.querySelector('[aria-current="page"]')?.focus({ preventScroll: true });
    $("projects").scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  });
  $("clearFilters").addEventListener("click", reset);
  $("emptyClearFilters").addEventListener("click", reset);

  async function load() {
    try {
      const response = await fetch(JSON_URL, { cache: "no-cache" });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      projects = data.filter((p) => p && getImages(p).length);

      fillSelect(typeSelect, unique(projects.map((p) => text(p.projectType))));
      fillSelect(locationSelect, unique(projects.map(getLocation)));

      render();
    } catch (error) {
      list.innerHTML = '<p class="pj-loading">Unable to load projects...</p>';
    }
  }

  load();
})();


const voiceToSerach = () =>{
  const getVoice = document.getElementById("voice");
  const text = document.createElement("div");
  let resVoice = document
}