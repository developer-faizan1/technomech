/* ==========================================================
   1. PROJECT DATA
   One entry per project. `src` can be a single path or an array.
   The first image is used as the card cover.
   ========================================================== */

const images = [
 {
    projectNumber: "129",
    slug: "P-129 (B+G+32) HOTEL-BUILDING",
    src: [
      "../assets/projects/129.jpg",
      "../assets/projects/129v2.jpg",
    ],
  },
  {
    projectNumber: "85",
    slug: "P-085 (2B+G+M+12+R) COMMERCIAL RESIDENTIAL BUILDING",
    src: "../assets/projects/85.jpg",
  },
  {
    projectNumber: "95",
    slug: "P-095 (2B+G+15) RESIDENTIAL COMMERCIAL BUILDING",
    src: ["../assets/projects/95.jpg", "../assets/projects/95v2.jpg"],
  },
  {
    projectNumber: "99",
    slug: "P-099 (2B+G+30) RESIDENTIAL COMMERCIAL BUILDING",
    src: "../assets/projects/99.jpg",
  },
  {
    projectNumber: "152",
    slug: "P-152 (3B+G+13) COMMERCIAL-RESIDENTIAL-BUILDING",
    src: "assets/projects/152.jpg",
  },
  {
    projectNumber: "117",
    slug: "P-117 (2B+G+11+R) COMMERCIAL RESIDENTIAL BUILDING",
    src: ["../assets/projects/117v1.jpg","../assets/projects/117v2.jpg"],
  },

  {
    projectNumber: "132",
    slug: "P-132 (B+G+7F+R) COMMERCIAL RESIDENTIAL BUILDING",
    src: ["../assets/projects/132.jpg", "../assets/projects/132v2.jpg"],
  },
  {
    projectNumber: "77",
    slug: "P-077 (B+G+UG+12) Commercial & Residential Building",
    src: ["../assets/projects/77.jpg","../assets/projects/77v2.jpg"],
  },
  {
    projectNumber: "133",
    slug: "P-133 (B+G+7+R) COMMERCIAL RESIDENTIAL BUILDING",
    src: ["../assets/projects/133.jpg","../assets/projects/133v2.jpg"],
  },
  {
    projectNumber: "177",
    slug: "P-177 PROPOSED (B+G+13+R) COMMERCIAL RESIDENTIAL BUILDING",
    src: ["../assets/projects/177v2.jpg","../assets/projects/177v3.jpg"],
  },
  {
    projectNumber: "134",
    slug: "P-134 (B+G+7+R) COMMERCIAL RESIDENTIAL BUILDING",
    src: ["../assets/projects/134.jpg","../assets/projects/134v2.jpg"],
  },
  {
    projectNumber: "118",
    slug: "P-118 (B+G+M+3) RESIDENTIAL COMMERCIAL BUILDING",
    src: "../assets/projects/118.jpg",
  },
  {
    projectNumber: "135",
    slug: "P-135 (B+G+12+R) COMMERCIAL RESIDENTIAL BUILDING (2 BLDGS)",
    src: ["../assets/projects/135.jpg", "../assets/projects/135v2.jpg"],
  },
  {
    projectNumber: "159",
    slug: "P-159 PROPOSED (B+G+8+R) COMMERCIAL AND RESIDENTIAL",
    src: ["../assets/projects/159.jpg", "../assets/projects/159v2.jpg"],
  },
  {
    projectNumber: "162",
    slug: "P-162 SRG ALT TOWER",
    src: ["../assets/projects/162.jpg","../assets/projects/162v2.jpg"],
  },
  {
    projectNumber: "172",
    slug: "P-172 PROPOSED (B+G+P+8+R) COMMERCIAL RESIDENTIAL BUILDING",
    src: ["../assets/projects/172.jpg","../assets/projects/172v2.jpg"],
  },
  {
    projectNumber: "173",
    slug: "P-173 PROPOSED (B+G+P+8+R) COMMERCIAL RESIDENTIAL BUILDING",
    src: ["../assets/projects/173.jpg","../assets/projects/173v2.jpg"],
  },
  {
    projectNumber: "176",
    slug: "P-176 PROPOSED (B+G+P+8+R) COMMERCIAL RESIDENTIAL BUILDING",
    src: ["../assets/projects/176v1.jpg","../assets/projects/176v2.jpg"],
  },
  {
    projectNumber: "188",
    slug: "P-188 PROPOSED (B+G+8+R) COMMERCIAL RESIDENTIAL BUILDING",
    src: ["../assets/projects/188.jpg","../assets/projects/188v2.jpg"],
  },
  {
    projectNumber: "189",
    slug: "P-189 PROPOSED (B+G+8+R) COMMERCIAL RESIDENTIAL BUILDING",
    src:[ "../assets/projects/189v2.jpg", "../assets/projects/189v3.jpg"],
  },
  {
    projectNumber: "190",
    slug: "P-190 PROPOSED (B+G+13+R) COMMERCIAL RESIDENTIAL BUILDING",
    src: ["../assets/projects/190.jpg","../assets/projects/190v2.jpg"],
  },
  {
    projectNumber: "195",
    slug: "P-195 (G+1) SHOPPING MALL",
    src: ["../assets/projects/195v1.jpg","../assets/projects/195.jpg"],
  },
  {
    projectNumber: "197",
    slug: "P-197 PROPOSED (B+G+8+R) COMMERCIAL RESIDENTIAL BUILDING",
    src: "../assets/projects/197.jpg",
  },
  {
    projectNumber: "82",
    slug: "P-082 (2B+G+14+FLOORS)",
    src: "../assets/projects/82.jpg",
  },
  {
    projectNumber: "109",
    slug: "P-109 (3B+G+4+Gym) COMMERCIAL RESIDENTIAL BUILDING",
    src: "../assets/projects/109.jpg",
  },
  {
    projectNumber: "198",
    slug: "P-198 PROPOSED (B+G+8+R) COMMERCIAL RESIDENTIAL BUILDING",
    src: "../assets/projects/198.jpg",
  },

  {
    projectNumber: "166",
    slug: "P-166 PROPOSED (B+G+P+8F+R) BUILDING",
    src: "../assets/projects/166v2.jpg",
  },
  {
    projectNumber: "165",
    slug: "P-165 PROPOSED (G+M+7F+Gym)",
    src: "../assets/projects/165.jpg",
  },
  {
    projectNumber: "164",
    slug: "P-164 PROPOSED (G+4F+R)",
    src: "../assets/projects/164.jpg",
  },

];

/* ==========================================================
   2. NORMALIZED IMAGE LIST
   Flat list of every individual image (used by the lightbox).
   ========================================================== */

const toArray = (value) => (Array.isArray(value) ? value : [value]);

const galleryImages = images.flatMap((project) =>
  toArray(project.src).map((src) => ({
    projectNumber: project.projectNumber,
    slug: project.slug,
    src,
  })),
);

(function () {
  "use strict";

  /* ========================================================
     3.1  ELEMENTS & SETTINGS
     ======================================================== */

  const $ = (id) => document.getElementById(id);

  const galleryGrid = $("galleryGrid");
  const lightbox = $("lightbox");
  const lightboxImage = $("lightboxImage");

  const closeBtn = $("closeBtn");
  const prevBtn = $("prevBtn");
  const nextBtn = $("nextBtn");
  const imageCounter = $("imageCounter");

  // Optional elements
  const stage = $("lightboxStage");
  const thumbsEl = $("lightboxThumbs");
  const progressEl = $("lightboxProgress");
  const playBtn = $("playBtn");
  const countEl = $("galleryCount");

  if (!galleryGrid || !lightbox || !lightboxImage) return;

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  const AUTOPLAY_MS = 4000;
  const total = galleryImages.length;

  // Bento pattern – repeats every 12 projects
  const SHAPES = [
    "is-big",
    "",
    "",
    "is-tall",
    "",
    "is-wide",
    "",
    "",
    "is-tall",
    "",
    "",
    "is-wide",
  ];

  const ARROW_ICON =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 17 17 7M8 7h9v9"/></svg>';

  // Lightbox state
  const state = {
    index: 0,
    lastFocus: null,
    token: 0, // guards against out-of-order image loads
    playing: false,
    playTimer: null,
  };

  document.documentElement.classList.add("gl-js");

  if (countEl) countEl.textContent = total;

  /* ========================================================
     3.2  HELPERS
     ======================================================== */

  /* ---- Reveal on scroll ---- */

  const observer =
    "IntersectionObserver" in window
      ? new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;

            const el = entry.target;
            el.classList.add("is-in");
            observer.unobserve(el);
            // Remove stagger delay once the reveal has finished
            if (el.classList.contains("gl-card")) {
              setTimeout(() => el.style.setProperty("--d", "0ms"), 1300);
            }
          });
        },
        { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
      )
      : null;

  function reveal(el) {
    if (observer) observer.observe(el);
    else el.classList.add("is-in");
  }

  document.querySelectorAll("[data-gl-reveal]").forEach(reveal);

  /* ---- Image preloading (cached) ---- */

  const preloadCache = new Map();

  function preload(src) {
    if (preloadCache.has(src)) return preloadCache.get(src);

    const promise = new Promise((resolve) => {
      const img = new Image();
      img.onload = img.onerror = () => resolve();
      img.decoding = "async";
      img.src = src;
    });

    preloadCache.set(src, promise);
    return promise;
  }

  /* ========================================================
     3.3  PROJECT CARDS
     ======================================================== */

  function createCard(project, i) {
    const { projectNumber, slug } = project;

    const projectUrl = `project-details.html?slug=${encodeURIComponent(slug)}`;
    const cover = toArray(project.src)[0];

    const card = document.createElement("div");
    card.className = `gl-card ${SHAPES[i % SHAPES.length]}`.trim();
    card.style.setProperty("--d", (i % 4) * 80 + "ms");

    card.innerHTML = `
      <a href="${projectUrl}"
         class="gl-card__link"
         aria-label="View project ${projectNumber} details">
        <img src="${cover}"
             alt="Project P-${projectNumber}"
             loading="lazy"
             decoding="async">
      </a>

      <div class="gl-card__info">
        <a href="${projectUrl}"
           class="gl-tag"
           aria-label="View project ${projectNumber} details">
          <span class="gl-tag__dot"></span>
          <span class="gl-tag__label"></span>
          <span class="gl-tag__num">P-${projectNumber}</span>
        </a>

        <button type="button"
                class="gl-btn"
                aria-label="View gallery for project ${projectNumber}">
          <span class="gl-btn__text">View Gallery</span>
          <span class="gl-btn__icon">${ARROW_ICON}</span>
        </button>
      </div>
    `;

    // Image loading states
    const img = card.querySelector("img");
    const markLoaded = () => card.classList.add("is-loaded");

    img.addEventListener("load", markLoaded, { once: true });
    img.addEventListener("error", () => card.classList.add("is-error"), {
      once: true,
    });
    if (img.complete && img.naturalWidth) markLoaded();

    // "View gallery" opens the lightbox at this project's first image
    const viewBtn = card.querySelector(".gl-btn");

    viewBtn.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();

      const firstIndex = galleryImages.findIndex(
        (image) => image.projectNumber === projectNumber,
      );

      openLightbox(firstIndex, viewBtn);
    });

    return card;
  }

  function renderCards() {
    const frag = document.createDocumentFragment();

    images.forEach((project, i) => {
      const card = createCard(project, i);
      frag.appendChild(card);
      reveal(card);
    });

    galleryGrid.appendChild(frag);
  }

  renderCards();

  /* ========================================================
     3.4  LIGHTBOX
     ======================================================== */

  const thumbBtns = [];

  /* ---- Thumbnail strip (all images from all projects) ---- */

  function buildThumbs() {
    if (!thumbsEl || thumbBtns.length) return;

    galleryImages.forEach((image, i) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "gl-lb__thumb";
      btn.tabIndex = -1;
      btn.setAttribute(
        "aria-label",
        `Project ${image.projectNumber}, image ${i + 1}`,
      );

      const img = document.createElement("img");
      img.src = image.src;
      img.alt = "";
      img.loading = "lazy";
      img.decoding = "async";
      btn.appendChild(img);

      btn.addEventListener("click", () => show(i, i > state.index ? 1 : -1));

      thumbsEl.appendChild(btn);
      thumbBtns.push(btn);
    });
  }

  /* ---- Counter, progress bar, active thumbnail ---- */

  function updateMeta() {
    if (imageCounter) {
      imageCounter.textContent = `${state.index + 1} / ${total}`;
    }

    if (progressEl) {
      progressEl.style.transform = `scaleX(${(state.index + 1) / total})`;
    }

    thumbBtns.forEach((btn, i) => {
      const active = i === state.index;
      btn.classList.toggle("is-active", active);

      if (active) {
        btn.setAttribute("aria-current", "true");
        btn.scrollIntoView({
          block: "nearest",
          inline: "center",
          behavior: reduceMotion.matches ? "auto" : "smooth",
        });
      } else {
        btn.removeAttribute("aria-current");
      }
    });
  }

  /* ---- Show one image ---- */

  async function show(index, dir = 0, instant = false) {
    if (!total) return;

    state.index = (index + total) % total;
    const mine = ++state.token;

    const image = galleryImages[state.index];
    updateMeta();

    const canAnimate =
      !reduceMotion.matches && typeof lightboxImage.animate === "function";

    // Old image slides out
    if (canAnimate && !instant && lightboxImage.getAttribute("src")) {
      lightboxImage.animate(
        [
          { opacity: 1, transform: "none" },
          { opacity: 0, transform: `translateX(${-dir * 48}px) scale(0.97)` },
        ],
        { duration: 200, easing: "ease-in", fill: "forwards" },
      );
    }

    // Loading spinner (only if the image is slow)
    const loaderTimer = setTimeout(() => {
      if (stage) stage.classList.add("is-loading");
    }, 140);

    await preload(image.src);
    clearTimeout(loaderTimer);

    if (mine !== state.token) return; // a newer request replaced this one

    if (stage) stage.classList.remove("is-loading");

    lightboxImage.src = image.src;
    lightboxImage.alt = `Project ${image.projectNumber}`;
    lightboxImage.getAnimations().forEach((a) => a.cancel());

    // New image slides in
    if (canAnimate) {
      lightboxImage.animate(
        [
          { opacity: 0, transform: `translateX(${dir * 48}px) scale(0.97)` },
          { opacity: 1, transform: "none" },
        ],
        { duration: 460, easing: "cubic-bezier(0.22, 1, 0.36, 1)" },
      );
    }

    // Preload neighbours
    preload(galleryImages[(state.index + 1) % total].src);
    preload(galleryImages[(state.index - 1 + total) % total].src);

    if (state.playing) scheduleNext();
  }

  /* ---- Navigation ---- */

  const nextImage = () => show(state.index + 1, 1);
  const previousImage = () => show(state.index - 1, -1);

  /* ---- Slideshow ---- */

  function scheduleNext() {
    clearTimeout(state.playTimer);
    state.playTimer = setTimeout(nextImage, AUTOPLAY_MS);
  }

  function setPlaying(on) {
    state.playing = on;
    clearTimeout(state.playTimer);

    if (playBtn) {
      playBtn.classList.toggle("is-playing", on);
      playBtn.setAttribute("aria-pressed", String(on));
      playBtn.setAttribute(
        "aria-label",
        on ? "Pause slideshow" : "Start slideshow",
      );
    }

    if (on) scheduleNext();
  }

  /* ---- Open / close ---- */

  const isOpen = () => lightbox.classList.contains("active");

  function openLightbox(index, trigger) {
    state.lastFocus = trigger || document.activeElement;

    buildThumbs();

    lightbox.classList.add("active");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";

    setPlaying(false);
    show(index, 0, true);

    if (closeBtn) closeBtn.focus({ preventScroll: true });
  }

  function closeLightbox() {
    if (!isOpen()) return;

    lightbox.classList.remove("active");
    lightbox.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";

    state.token++;
    setPlaying(false);

    if (stage) stage.classList.remove("is-loading");

    if (state.lastFocus && typeof state.lastFocus.focus === "function") {
      state.lastFocus.focus({ preventScroll: true });
    }
  }

  /* ========================================================
     3.5  EVENTS
     ======================================================== */

  /* ---- Buttons ---- */

  if (closeBtn) closeBtn.addEventListener("click", closeLightbox);
  if (nextBtn) nextBtn.addEventListener("click", nextImage);
  if (prevBtn) prevBtn.addEventListener("click", previousImage);
  if (playBtn)
    playBtn.addEventListener("click", () => setPlaying(!state.playing));

  /* ---- Backdrop click closes ---- */

  lightbox.addEventListener("click", (e) => {
    const t = e.target;

    if (
      t === lightbox ||
      t === stage ||
      (t.classList && t.classList.contains("gl-lb__figure"))
    ) {
      closeLightbox();
    }
  });

  /* ---- Keyboard ---- */

  function trapFocus(e) {
    const focusable = lightbox.querySelectorAll("button:not(.gl-lb__thumb)");
    if (!focusable.length) return;

    const first = focusable[0];
    const last = focusable[focusable.length - 1];

    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  document.addEventListener("keydown", (e) => {
    if (!isOpen()) return;

    switch (e.key) {
      case "Escape":
        closeLightbox();
        break;
      case "ArrowRight":
        nextImage();
        break;
      case "ArrowLeft":
        previousImage();
        break;
      case "Home":
        show(0, -1);
        break;
      case "End":
        show(total - 1, 1);
        break;
      case "Tab":
        trapFocus(e);
        break;
    }
  });

  /* ---- Touch swipe ---- */

  if (stage) {
    let startX = 0;
    let startY = 0;

    stage.addEventListener(
      "touchstart",
      (e) => {
        const t = e.changedTouches[0];
        startX = t.clientX;
        startY = t.clientY;
      },
      { passive: true },
    );

    stage.addEventListener(
      "touchend",
      (e) => {
        const t = e.changedTouches[0];
        const dx = t.clientX - startX;
        const dy = t.clientY - startY;

        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) {
          if (dx < 0) nextImage();
          else previousImage();
        }
      },
      { passive: true },
    );
  }
})();
