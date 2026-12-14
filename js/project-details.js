document.addEventListener("DOMContentLoaded", async () => {
  const PROJECTS_URL = "./projectsData.json";
  const PAGE = "project-details.html";
  
  const PLACEHOLDER =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1500 1000">' +
        '<rect width="1500" height="1000" fill="#eaecf2"/>' +
        '<text x="750" y="515" text-anchor="middle" font-family="sans-serif" font-size="44" fill="#5f6376">Photo coming soon</text>' +
        "</svg>",
    );

  const $ = (id) => document.getElementById(id);
  const text = (v) => String(v ?? "").trim();
  const slugOf = (p) => text(p.slug);
  const titleOf = (p) => text(p.title) || "Untitled project";
  const urlFor = (p) => `${PAGE}?slug=${encodeURIComponent(slugOf(p))}`;

  const viewer = $("pjViewer");
  const figure = $("pjFigure");

  let projects = [];
  let position = 0;
  let images = [];
  let index = 0;

  /* Leave room for the header only when it overlaps the page */
  const header = $("siteHeader");
  const setOffset = () => {
    const overlaps = header && getComputedStyle(header).position === "fixed";
    $("pjPage").style.setProperty(
      "--pj-offset",
      overlaps ? `${header.offsetHeight}px` : "0px",
    );
  };
  setOffset();
  addEventListener("resize", setOffset);

  const fallback = (img) => {
    img.addEventListener("error", () => {
      if (img.src !== PLACEHOLDER) img.src = PLACEHOLDER;
    });
  };
  fallback($("pjImage"));
  fallback($("pjViewerImage"));

  /* ---------- Gallery ---------- */
  function show(i) {
    index = (i + images.length) % images.length;
    const alt = `${titleOf(projects[position])}, photo ${index + 1}`;
    const count = `${index + 1} / ${images.length}`;

    for (const img of [$("pjImage"), $("pjViewerImage")]) {
      img.src = images[index];
      img.alt = alt;
    }
    $("pjCount").textContent = count;
    $("pjViewerCount").textContent = count;
    figure.classList.remove("is-zoomed");

    const strip = $("pjThumbs");
    [...strip.children].forEach((t, n) =>
      t.setAttribute("aria-pressed", String(n === index)),
    );
    const active = strip.children[index];
    if (active) {
      strip.scrollTo({
        left:
          active.offsetLeft -
          strip.offsetLeft -
          (strip.clientWidth - active.clientWidth) / 2,
        behavior: "smooth",
      });
    }
  }

  function buildGallery(p) {
    const list = [p.image, ...[p.images, p.gallery].flatMap((a) => (Array.isArray(a) ? a : []))]
      .map((item) =>
        text(typeof item === "string" ? item : (item?.src ?? item?.url ?? item?.image)),
      )
      .filter(Boolean);
    images = [...new Set(list)];
    if (!images.length) images = [PLACEHOLDER];

    const single = images.length < 2;
    document.querySelectorAll("[data-step]").forEach((b) => (b.hidden = single));
    $("pjCount").hidden = single;
    $("pjThumbs").hidden = single;

    $("pjThumbs").replaceChildren(
      ...images.map((src, i) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "pj-thumb";
        button.setAttribute("aria-label", `Show photo ${i + 1}`);
        const img = new Image();
        img.alt = "";
        img.loading = "lazy";
        fallback(img);
        img.src = src;
        button.append(img);
        button.addEventListener("click", () => show(i));
        return button;
      }),
    );
    show(0);
  }

  /* ---------- Project information ---------- */
  function renderFacts(p) {
    const done = /complete/i.test(text(p.status));
    const rows = [
      ["Project no.", text(p.projectNumber).toUpperCase()],
      ["Status", p.status],
      ["Client", p.client],
      ["Consultant", p.consultant],
      ["Start date", p.startDate],
      [done ? "Completed" : "Completion", p.completionDate],
    ].filter(([, value]) => text(value));

    $("pjFacts").replaceChildren(
      ...rows.map(([label, value]) => {
        const row = document.createElement("div");
        const dt = document.createElement("dt");
        const dd = document.createElement("dd");
        dt.textContent = label;
        dd.textContent = text(value);
        row.append(dt, dd);
        return row;
      }),
    );

    const raw = text(p.progress?.overall);
    const value = Number(raw);
    const valid = raw !== "" && Number.isFinite(value);
    $("pjProgress").hidden = !valid;
    if (valid) {
      const pct = Math.min(100, Math.max(0, value));
      $("pjBar").value = pct;
      $("pjPercent").textContent = `${pct}%`;
    }
  }

  /* ---------- Project comprises of ---------- */
  const ICONS = {
    basement: '<path d="M3 10h18M6 10V4h12v6M5 14v6h14v-6M12 13v5m-2-2 2 2 2-2"/>',
    ground: '<path d="M3 21h18M5 21V4h14v17M9 21v-7h6v7M12 14v7M8 8h2m4 0h2"/>',
    podium: '<path d="M3 21h18M4 21v-7h16v7M8 14V4h8v10M11 8h2m-2 3h2M7 17h2m3 0h0m3 0h2"/>',
    floors: '<path d="m12 3 9 5-9 5-9-5 9-5ZM3 12.5l9 5 9-5M3 17l9 5 9-5"/>',
    roof: '<path d="m3 11 9-7 9 7M6 10v10h12V10M10 20v-5h4v5"/>',
    parking: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M10 16V8h3a2.5 2.5 0 0 1 0 5h-3"/>',
    pool: '<path d="M8 15V5a2 2 0 0 1 4 0M16 15V5a2 2 0 0 1 4 0M8 8h8M8 12h8M3 19c1.5-1.5 3-1.5 4.500 0s3 1.500 4.500 0 3-1.500 4.500 0 3 1.500 4.500 0"/>',
    gym: '<path d="M3 10v4m3-7v10m12-10v10m3-7v4M6 12h12"/>',
    building: '<path d="M3 21h18M6 21V3h12v18M10 7h1m3 0h0m-4 4h1m3 0h0m-4 4h1m3 0h0"/>',
  };

  /* first keyword found in the name picks the icon */
  const ICON_RULES = [
    [/basement/i, "basement"],
    [/ground/i, "ground"],
    [/podium/i, "podium"],
    [/roof|penthouse/i, "roof"],
    [/park/i, "parking"],
    [/pool/i, "pool"],
    [/gym|fitness/i, "gym"],
    [/floor|level|mezzanine/i, "floors"],
  ];

  /* ----- architectural building model (isometric SVG) ----- */
  const NS = "http://www.w3.org/2000/svg";
  const CX = 158; // centre line of the building
  const VIEW_W = 360;
  const LABEL_SPACE = 46; // minimum distance between two labels
  const SIZES = { basement: 130, ground: 118, podium: 138, floors: 78, roof: 80 };

  const shape = (tag, attrs, parent) => {
    const node = document.createElementNS(NS, tag);
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
    parent?.append(node);
    return node;
  };

  const poly = (parent, cls, points) =>
    shape("polygon", { class: cls, points: points.map((p) => p.join(",")).join(" ") }, parent);

  const line = (parent, cls, a, b) =>
    shape("line", { class: cls, x1: a[0], y1: a[1], x2: b[0], y2: b[1] }, parent);

  /* a point on a wall: u = 0..1 along the wall, v = distance below its top edge */
  const wall = (side, w, y) => (u, v) =>
    side === "left"
      ? [CX - w + w * u, y + (w / 2) * u + v]
      : [CX + w * u, y + (w / 2) * (1 - u) + v];

  const pane = (parent, cls, at, u0, u1, v0, v1) =>
    poly(parent, cls, [at(u0, v0), at(u1, v0), at(u1, v1), at(u0, v1)]);

  const diamond = (w, y, x = CX) => [[x, y - w / 2], [x + w, y], [x, y + w / 2], [x - w, y]];

  function block(parent, w, y, h, x = CX) {
    const d = w / 2;
    poly(parent, "left", [[x - w, y], [x, y + d], [x, y + d + h], [x - w, y + h]]);
    poly(parent, "right", [[x, y + d], [x + w, y], [x + w, y + h], [x, y + d + h]]);
    poly(parent, "top", diamond(w, y, x));
  }

  /* a row of windows on both walls; some are lit */
  function glazing(parent, w, y, bays, v0, v1, seed = 0) {
    ["left", "right"].forEach((side, s) => {
      const at = wall(side, w, y);
      for (let b = 0; b < bays; b++) {
        const lit = (seed * 7 + b * 5 + s * 3) % 11 === 0;
        pane(parent, lit ? "glass lit" : `glass glass--${side}`, at, (b + 0.1) / bays, (b + 0.9) / bays, v0, v1);
      }
    });
  }

  function tree(parent, x, y) {
    line(parent, "trunk", [x, y], [x, y - 9]);
    shape("circle", { class: "leaf", cx: x, cy: y - 14, r: 7 }, parent);
    shape("circle", { class: "leaf leaf--light", cx: x - 2, cy: y - 16, r: 4 }, parent);
  }

  const DRAW = {
    basement(g, { w, y, h }) {
      block(g, w, y, h);
      ["left", "right"].forEach((side) => {
        const at = wall(side, w, y);
        for (let c = 0; c <= 5; c++) pane(g, "column", at, c / 5.2, c / 5.2 + 0.035, 4, h);
        line(g, "pipe pipe--supply", at(0.04, h * 0.32), at(0.96, h * 0.32));
        line(g, "pipe pipe--return", at(0.04, h * 0.5), at(0.96, h * 0.5));
        pane(g, "slab", at, 0, 1, h - 4, h);
      });
    },

    ground(g, { w, y, h }) {
      block(g, w, y, h);
      glazing(g, w, y, 9, 7, h - 2, 3);
      const at = wall("right", w, y);
      pane(g, "door", at, 0.4, 0.6, h - 24, h);
      line(g, "mullion", at(0.5, h - 24), at(0.5, h));
      // entrance canopy projecting from the front wall
      const out = ([px, py]) => [px + 14, py + 7];
      const a = at(0.32, h - 29);
      const b = at(0.68, h - 29);
      poly(g, "canopy", [a, b, out(b), out(a)]);
      line(g, "post", out(a), [out(a)[0], out(a)[1] + 29]);
      line(g, "post", out(b), [out(b)[0], out(b)[1] + 29]);
    },

    podium(g, { w, y, h }) {
      block(g, w, y, h);
      const left = wall("left", w, y);
      const right = wall("right", w, y);
      for (let b = 0; b < 26; b++) pane(g, "fin", left, b / 26 + 0.008, b / 26 + 0.022, 6, h - 5);
      for (let b = 0; b < 8; b++) pane(g, "glass glass--right", right, (b + 0.08) / 8, (b + 0.92) / 8, 8, h - 7);
      [left, right].forEach((at) => pane(g, "band", at, 0, 1, 0, 4));
      // landscaped terrace
      poly(g, "terrace", diamond(w - 9, y));
      for (const [dx, dy] of [[-104, 0], [-84, 10], [-64, 20], [104, 0], [84, 10], [64, 20]]) {
        tree(g, CX + dx, y + dy + 4);
      }
    },

    floor(g, { w, y, h }, n) {
      block(g, w, y, h);
      glazing(g, w, y, 7, 2, h - 2, n + 1);
      // balconies on the left wall, a projecting slab under every floor
      const left = wall("left", w, y);
      for (const u of [0.14, 0.57]) pane(g, "rail", left, u, u + 0.29, h - 6, h - 1);
      // slab edge only: a full slab top would hide the windows above it
      const front = y + w / 2 + h;
      const side = y + h;
      poly(g, "left", [[CX - w - 2, side - 2], [CX, front - 1], [CX, front + 1.2], [CX - w - 2, side + 0.2]]);
      poly(g, "right", [[CX, front - 1], [CX + w + 2, side - 2], [CX + w + 2, side + 0.2], [CX, front + 1.2]]);
      line(g, "corner", [CX, y + w / 2], [CX, y + w / 2 + h]);
    },

    roof(g, { w, y, h }) {
      block(g, w, y, h);
      poly(g, "terrace", diamond(w - 6, y));
      // rooftop plant: lift room, two chillers and pipework
      block(g, 24, y - 32, 24);
      for (const dx of [-42, 40]) {
        block(g, 17, y - 7, 9, CX + dx);
        for (const fx of [-6, 6]) {
          shape("ellipse", { class: "fan", cx: CX + dx + fx, cy: y - 7, rx: 5, ry: 2.5 }, g);
        }
      }
      line(g, "pipe pipe--supply", [CX - 36, y + 1], [CX, y + 17]);
      line(g, "pipe pipe--return", [CX + 34, y + 1], [CX, y + 18]);
    },

    other(g, { w, y, h }) {
      block(g, w, y, h);
      glazing(g, w, y, 7, 5, h - 5, 2);
    },
  };

  function measure(name) {
    const type = ICON_RULES.find(([pattern]) => pattern.test(name))?.[1] ?? "building";
    // "16 Floors" is drawn as 16 storeys
    const count = type === "floors" ? Math.min(Number(name.match(/\d+/)?.[0]) || 1, 30) : 1;
    const storey = type === "floors" ? Math.min(15, 230 / count) : 0;
    const heights = { basement: 40, ground: 38, podium: 32, roof: 9, floors: count * storey };
    return { name, type, count, storey, w: SIZES[type] ?? 100, h: heights[type] ?? 28 };
  }

  function drawModel(levels) {
    const svg = $("pjModel");
    svg.replaceChildren();

    // stack the levels, roof first (top of the drawing)
    let cursor = 0;
    for (const level of [...levels].reverse()) {
      level.y = cursor;
      cursor += level.h;
    }
    const top = Math.min(...levels.map((l) => l.y - l.w / 2 - (l.type === "roof" ? 4 : 0)));
    levels.forEach((l) => (l.y += 10 - top));
    let height = Math.max(...levels.map((l) => l.y + l.h + l.w / 2)) + 26;

    const defs = shape("defs", {}, svg);
    for (const side of ["left", "right"]) {
      const gradient = shape("linearGradient", { id: `pjGlass-${side}`, x1: 0, y1: 0, x2: 1, y2: 1 }, defs);
      shape("stop", { offset: 0, class: `stop-a-${side}` }, gradient);
      shape("stop", { offset: 1, class: `stop-b-${side}` }, gradient);
    }

    // soft shadow and site boundary
    const lowest = levels[0];
    shape("ellipse", { class: "shadow", cx: CX, cy: lowest.y + lowest.h + lowest.w / 2 - 12, rx: 150, ry: 26 }, svg);
    const site = levels.find((l) => l.type === "basement");
    if (site) poly(svg, "site", diamond(152, site.y));

    let at = 0; // seconds into the build sequence
    levels.forEach((level, i) => {
      const group = shape("g", { class: `pj-level pj-level--${level.type}`, "data-i": i }, svg);
      const storey = () => {
        const g = shape("g", { class: "pj-storey" }, group);
        g.style.setProperty("--at", `${at.toFixed(2)}s`);
        return g;
      };
      level.start = at;
      if (level.type === "floors") {
        for (let n = 0; n < level.count; n++) {
          const y = level.y + level.h - (n + 1) * level.storey;
          DRAW.floor(storey(), { w: level.w, y, h: level.storey }, n);
          at += 0.07;
        }
        at += 0.2;
      } else {
        (DRAW[level.type] ?? DRAW.other)(storey(), level);
        at += 0.35;
      }
    });

    // label positions: level with the floor, pushed apart where they would touch
    const order = levels.map((_, i) => i).reverse(); // top to bottom
    let previous = -Infinity;
    for (const i of order) {
      const level = levels[i];
      level.anchorY = level.y + level.h / 2;
      level.labelY = Math.max(level.anchorY, previous + LABEL_SPACE, 24);
      previous = level.labelY;
    }
    height = Math.max(height, previous + 24);
    svg.setAttribute("viewBox", `0 0 ${VIEW_W} ${height}`);

    levels.forEach((level, i) => {
      const x = CX + level.w + 5;
      const bend = 312;
      const lead = shape("g", { class: "pj-lead", "data-i": i }, svg);
      lead.style.setProperty("--at", `${(level.start + 0.4).toFixed(2)}s`);
      const d = `M${x} ${level.anchorY}H${bend}L${bend + 16} ${level.labelY}H${VIEW_W}`;
      for (const cls of ["pj-lead__line", "pj-lead__pulse"]) {
        shape("path", { class: cls, d, pathLength: 1 }, lead);
      }
      shape("circle", { cx: x, cy: level.anchorY, r: 3.5 }, lead);
      level.labelTop = (level.labelY / height) * 100;
    });
  }

  /* ----- highlight, tour and start on scroll ----- */
  let scopeObserver;
  let tour;
  let playTimer;
  let visible = false;
  let hovering = false;
  let active = -1;

  function activate(i) {
    active = i;
    document.querySelectorAll("#pjBuild [data-i]").forEach((node) =>
      node.classList.toggle("is-active", Number(node.getAttribute("data-i")) === i),
    );
  }

  /* walks up the building until the visitor takes over */
  function startTour(count) {
    clearInterval(tour);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    tour = setInterval(() => {
      if (visible && !hovering) activate((active + 1) % count);
    }, 2200);
  }

  const buildArea = $("pjBuild");
  const pick = (e) => {
    const target = e.target.closest("[data-i]");
    if (!target) return;
    hovering = true;
    activate(Number(target.getAttribute("data-i")));
  };
  for (const type of ["pointerover", "focusin", "click"]) buildArea.addEventListener(type, pick);
  buildArea.addEventListener("pointerleave", () => (hovering = false));
  buildArea.addEventListener("focusout", () => (hovering = false));

  function renderScope(p) {
    const section = $("pjScope");
    const items = (Array.isArray(p.projectComprisesOf) ? p.projectComprisesOf : [])
      .map(text)
      .filter(Boolean);

    scopeObserver?.disconnect();
    clearInterval(tour);
    clearTimeout(playTimer);
    section.classList.remove("is-playing");
    section.hidden = !items.length;
    active = -1;
    hovering = false;
    if (!items.length) return;

    const levels = items.map(measure); // listed from the bottom level up
    const plain = levels.every((l) => l.type === "building");
    buildArea.classList.toggle("pj-build--plain", plain);
    section.style.setProperty("--count", levels.length);
    $("pjScopeName").textContent = [titleOf(p), text(p.fullAddress)].filter(Boolean).join(", ");
    drawModel(levels);

    const labels = levels.map((level, i) => {
      const row = document.createElement("li");
      row.style.top = `${level.labelTop}%`;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "pj-label";
      button.dataset.i = i;
      button.style.setProperty("--at", `${(level.start + 0.6).toFixed(2)}s`);
      button.innerHTML = `<span class="pj-label__icon"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[level.type]}</svg></span>`;
      const name = document.createElement("span");
      name.textContent = level.name;
      const number = document.createElement("small");
      number.textContent = String(i + 1).padStart(2, "0");
      button.append(name, number);
      row.append(button);
      return row;
    });
    $("pjLevels").replaceChildren(...labels.reverse()); // top level first, like the drawing

    scopeObserver = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (!visible || section.classList.contains("is-playing")) return;
        section.classList.add("is-playing");
        playTimer = setTimeout(() => startTour(levels.length), (levels.at(-1).start + 2) * 1000);
      },
      { threshold: 0.25 },
    );
    scopeObserver.observe(section);
  }

  function renderPager() {
    const many = projects.length > 1;
    $("pjPager").hidden = !many;
    $("pjSwitch").hidden = !many;
    if (!many) return;

    const prev = projects[(position - 1 + projects.length) % projects.length];
    const next = projects[(position + 1) % projects.length];

    for (const [ids, project] of [
      [["pjPrev", "pjPrevTop"], prev],
      [["pjNext", "pjNextTop"], next],
    ]) {
      ids.forEach((id) => {
        $(id).href = urlFor(project);
        $(id).title = titleOf(project);
      });
      $(ids[0]).querySelector("strong").textContent = titleOf(project);
    }
  }

  function render(pos) {
    position = pos;
    const p = projects[pos];
    const title = titleOf(p);
    document.title = `${title} | TECHNOMECH`;
    $("pjTitle").textContent = title;
    const address = text(p.fullAddress) || text(p.projectLocation);
    $("pjPlace").hidden = !address;
    $("pjAddress").textContent = address;

    renderFacts(p);
    renderPager();
    buildGallery(p);
    renderScope(p);
  }

  /* ---------- Events ---------- */
  document.querySelectorAll("[data-step]").forEach((button) =>
    button.addEventListener("click", () => show(index + Number(button.dataset.step))),
  );

  $("pjOpen").addEventListener("click", () => viewer.showModal());
  $("pjClose").addEventListener("click", () => viewer.close());

  $("pjViewerImage").addEventListener("click", (e) => {
    const r = figure.getBoundingClientRect();
    e.target.style.transformOrigin = `${e.clientX - r.left}px ${e.clientY - r.top}px`;
    figure.classList.toggle("is-zoomed");
  });

  viewer.addEventListener("close", () => figure.classList.remove("is-zoomed"));

  viewer.addEventListener("keydown", (e) => {
    if (images.length < 2) return;
    if (e.key === "ArrowLeft") show(index - 1);
    if (e.key === "ArrowRight") show(index + 1);
  });

  for (const area of [$("pjStage"), figure]) {
    let x = 0;
    let y = 0;
    area.addEventListener(
      "touchstart",
      (e) => ({ clientX: x, clientY: y } = e.changedTouches[0]),
      { passive: true },
    );
    area.addEventListener("touchend", (e) => {
      const dx = e.changedTouches[0].clientX - x;
      const dy = e.changedTouches[0].clientY - y;
      if (images.length > 1 && Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy)) {
        e.preventDefault(); // a swipe should not also open the viewer
        show(index + (dx < 0 ? 1 : -1));
      }
    });
  }

  /* Previous / next project without reloading the page */
  for (const id of ["pjPrev", "pjNext", "pjPrevTop", "pjNextTop"]) {
    $(id).addEventListener("click", (e) => {
      if (e.ctrlKey || e.metaKey || e.shiftKey) return;
      e.preventDefault();
      const url = new URL(e.currentTarget.href);
      const pos = projects.findIndex((p) => slugOf(p) === url.searchParams.get("slug"));
      if (pos === -1) return;
      history.pushState(null, "", url);
      render(pos);
      $("pjPage").scrollIntoView();
    });
  }

  const currentSlug = () => text(new URLSearchParams(location.search).get("slug"));

  addEventListener("popstate", () => {
    const pos = projects.findIndex((p) => slugOf(p) === currentSlug());
    if (pos !== -1) render(pos);
  });

  /* ---------- Load ---------- */
  try {
    const slug = currentSlug();
    if (!slug) throw new Error("The project link is incomplete.");

    const res = await fetch(PROJECTS_URL, { cache: "no-cache" });
    if (!res.ok) throw new Error(`Project data could not be loaded (${res.status}).`);

    const data = await res.json();
    projects = Array.isArray(data) ? data : data.projects;
    if (!Array.isArray(projects)) throw new Error("Project data is not in the expected format.");

    const found = projects.findIndex((p) => slugOf(p) === slug);
    if (found === -1) throw new Error("This project was not found.");

    render(found);
  } catch (err) {
    console.error(err);
    $("pjContent").hidden = true;
    $("pjError").hidden = false;
    $("pjErrorText").textContent = err.message;
  }
});