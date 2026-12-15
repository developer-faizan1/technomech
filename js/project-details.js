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
    shop: '<path d="m4 4-1 5a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0l-1-5ZM5 12v8h14v-8M10 20v-5h4v5"/>',
    dome: '<path d="M4 20v-4a8 8 0 0 1 16 0v4M2 20h20M12 8V3M12 12v8"/>',
    minaret: '<path d="M10 21V8l2-5 2 5v13M8 21h8M10 12h4M10 16h4"/>',
    cross: '<path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6Z"/>',
    ward: '<path d="M3 18V7M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5"/><circle cx="7" cy="11" r="1.5"/>',
    court: '<circle cx="12" cy="9" r="6"/><path d="M12 15v6M8 21h8"/>',
    heli: '<circle cx="12" cy="12" r="9"/><path d="M9 8v8M15 8v8M9 12h6"/>',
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

  /* =====================================================================
     OTHER BUILDING TYPES: mall, mosque, hospital, centre

     A tower is a stack of floors. These buildings are a group of volumes
     (halls, wings, domes, minarets) standing on one plot, so each type has
     its own SCENE: a list of parts drawn back to front. Every part has a
     keyword pattern; the items of "projectComprisesOf" are matched to the
     parts by that pattern, and the part lights up when its label is hovered.
     Parts nobody asked for are still drawn (as scenery), so the building
     always looks complete.
     ===================================================================== */

  /* which scene to use: set "buildingType" in the JSON, or let the title decide */
  const KIND_RULES = [
    ["mosque", /mosque|masjid|jamia|jami\b/i],
    ["hospital", /hospital|clinic|medical|health/i],
    ["mall", /\bmall\b|shopping|retail|souq|souk/i],
    ["center", /cent(er|re)\b|complex|campus/i],
  ];

  function kindOf(p) {
    const set = text(p.buildingType).toLowerCase().replace("centre", "center");
    if (set) return SCENES[set] ? set : "tower"; // "tower" forces the normal stacked building
    const label = [p.title, p.projectType, p.category, p.type].map(text).join(" ");
    return KIND_RULES.find(([, re]) => re.test(label))?.[0] ?? "tower";
  }

  const PLOT = { w: 176, d: 96, x: 112, y: 228 }; // width, depth and front corner of the plot

  /* isometric toolkit: world point (p, q, z) -> screen. p runs up-right, q up-left */
  function toolkit() {
    let g; // the group the current part draws into
    const P = (p, q, z = 0) => [PLOT.x + p - q, PLOT.y - (p + q) / 2 - z];
    const lerp = (a, b, u, v = 0) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u + v];

    const k = {
      use: (node) => (g = node),
      P,

      flat: (cls, p, q, a, b, z = 0) =>
        poly(g, cls, [P(p, q, z), P(p + b, q, z), P(p + b, q + a, z), P(p, q + a, z)]),

      /* a box whose front-bottom corner is (p, q): a deep along q, b wide along p, h tall */
      box(p, q, a, b, h, z = 0) {
        const F = P(p, q, z + h), R = P(p + b, q, z + h), L = P(p, q + a, z + h), T = P(p + b, q + a, z + h);
        poly(g, "left", [L, F, P(p, q, z), P(p, q + a, z)]);
        poly(g, "right", [F, R, P(p + b, q, z), P(p, q, z)]);
        poly(g, "top", [F, R, T, L]);
        const bx = {
          F, R, L, T, a, b, h,
          left: (u, v) => lerp(L, F, u, v),
          right: (u, v) => lerp(F, R, u, v),
          top: (s, t) => [F[0] + (R[0] - F[0]) * s + (L[0] - F[0]) * t, F[1] + (R[1] - F[1]) * s + (L[1] - F[1]) * t],
        };
        bx.anchor = [bx.right(0.82, h / 2)[0] + 4, bx.right(0.82, h / 2)[1]];
        return bx;
      },

      tint: (bx, cls) => poly(g, cls, [bx.F, bx.R, bx.T, bx.L]),

      /* a horizontal band along a wall, e.g. a cornice */
      strip: (bx, side, v0, v1, cls = "band") =>
        pane(g, cls, bx[side], 0, 1, v0, v1),

      /* rows of windows on one or both walls of a box */
      glaze(bx, { rows = 1, pitch = 11, v0 = 3, v1 = bx.h - 3, sides = ["left", "right"], seed = 0 } = {}) {
        const rh = (v1 - v0) / rows;
        sides.forEach((side, s) => {
          const bays = Math.max(1, Math.round((side === "left" ? bx.a : bx.b) / pitch));
          for (let r = 0; r < rows; r++) {
            for (let c = 0; c < bays; c++) {
              const lit = (seed * 7 + c * 5 + r * 3 + s) % 11 === 0;
              pane(g, lit ? "glass lit" : `glass glass--${side}`, bx[side], (c + 0.12) / bays, (c + 0.88) / bays, v0 + r * rh + 1, v0 + (r + 1) * rh - 1);
            }
          }
        });
      },

      /* pointed arched windows (mosque) */
      arches(bx, side, n, v0 = 7) {
        const at = bx[side];
        for (let c = 0; c < n; c++) {
          const u0 = (c + 0.22) / n, u1 = (c + 0.78) / n, um = (u0 + u1) / 2;
          poly(g, "arch", [at(u0, bx.h - 2), at(u1, bx.h - 2), at(u1, v0 + 7), at(um, v0), at(u0, v0 + 7)]);
        }
      },

      /* a white plate with a red cross (hospital) */
      cross(bx, side, u, v, s = 7) {
        const du = s / (side === "left" ? bx.a : bx.b);
        const at = bx[side];
        pane(g, "sign", at, u - du, u + du, v - s, v + s);
        pane(g, "plus", at, u - du * 0.8, u + du * 0.8, v - s * 0.28, v + s * 0.28);
        pane(g, "plus", at, u - du * 0.28, u + du * 0.28, v - s * 0.8, v + s * 0.8);
      },

      pyramid(bx, rise) {
        const apex = bx.top(0.5, 0.5);
        apex[1] -= rise;
        poly(g, "glass glass--left", [bx.L, bx.F, apex]);
        poly(g, "glass glass--right", [bx.F, bx.R, apex]);
        line(g, "mullion", bx.F, apex);
      },

      dome(c, r, rise) {
        const [x, y] = c;
        const body = `M${x - r} ${y}A${r} ${rise} 0 0 1 ${x + r} ${y}A${r} ${r / 2} 0 0 1 ${x - r} ${y}Z`;
        const shade = `M${x} ${y - rise}A${r} ${rise} 0 0 1 ${x + r} ${y}A${r} ${r / 2} 0 0 1 ${x} ${y + r / 2}Z`;
        shape("path", { class: "dome", d: body }, g);
        shape("path", { class: "dome dome--shade", d: shade }, g);
        line(g, "finial", [x, y - rise], [x, y - rise - 8]);
        shape("circle", { class: "finial-ball", cx: x, cy: y - rise - 10, r: 2 }, g);
      },

      minaret(p, q, h) {
        const s = 8;
        const slabs = [h * 0.58, h * 0.86];
        let z = 0;
        for (const at of slabs) {
          k.box(p, q, s, s, at - z, z); // shaft section
          k.box(p - 2, q - 2, s + 4, s + 4, 3, at); // balcony
          z = at + 3;
        }
        const top = k.box(p, q, s, s, h - z, z);
        const apex = top.top(0.5, 0.5);
        apex[1] -= 15;
        poly(g, "dome", [top.L, top.F, apex]);
        poly(g, "dome dome--shade", [top.F, top.R, apex]);
        shape("circle", { class: "finial-ball", cx: apex[0], cy: apex[1] - 2, r: 1.8 }, g);
        return [top.R[0] + 4, top.R[1] + h * 0.45];
      },

      /* a flat car park with bay lines */
      lot(p, q, a, b) {
        k.flat("lot", p, q, a, b, 0.4);
        for (let n = 1; n < 9; n++) line(g, "bay", P(p + (b * n) / 9, q + 2, 0.4), P(p + (b * n) / 9, q + a - 2, 0.4));
        return [P(p + b, q, 0)[0] + 4, P(p + b, q + a / 2, 0)[1] - 2];
      },

      slits(bx) {
        for (const side of ["left", "right"]) {
          for (const v of [bx.h * 0.28, bx.h * 0.64]) pane(g, "slit", bx[side], 0.03, 0.97, v, v + 3.5);
        }
      },

      tree: (p, q) => tree(g, ...P(p, q)),
    };
    return k;
  }

  const part = (type, re, draw, key) => ({ type, re, draw, key });
  const scenery = (draw) => part("building", null, draw);

  /* a part's draw() returns the point its leader line points to */
  const SCENES = {
    mall: {
      slots: [[124, 6, 16, 44, 14], [74, 2, 12, 38, 12]],
      parts: (k) => [
        part("parking", /basement|park|garage/i, () => {
          const b = k.box(26, 30, 66, 128, 18);
          k.slits(b);
          return b.anchor;
        }),
        part("floors", /ground|floor|level|retail|shop|store|mall|gallery|mezzanine|podium|unit/i, (g, info) => {
          const b = k.box(30, 34, 58, 120, 46, 18);
          k.glaze(b, { rows: Math.min(info.n || 3, 5), pitch: 12, v0: 4, v1: 43, seed: 2 });
          return b.anchor;
        }),
        part("roof", /roof|plant|terrace|mep|hvac/i, (g) => {
          const b = k.box(106, 46, 16, 26, 9, 64);
          for (const f of [8, 18]) shape("ellipse", { class: "fan", cx: b.top(0.5, 0.5)[0] + f - 13, cy: b.top(0.5, 0.5)[1], rx: 4.5, ry: 2.2 }, g());
          return b.anchor;
        }),
        part("podium", /atrium|skylight|dome|glass|void|court/i, () => {
          const b = k.box(58, 52, 26, 42, 3, 64);
          k.pyramid(b, 17);
          return [b.R[0] + 4, b.R[1] - 4];
        }),
        part("ground", /entrance|lobby|portal|entry|canopy|plaza|arrival/i, () => {
          const b = k.box(70, 18, 16, 34, 46);
          k.glaze(b, { rows: 2, pitch: 10, v0: 5, v1: 43, sides: ["right"] });
          k.tint(b, "canopy");
          return b.anchor;
        }),
        part("shop", /anchor|food|cinema|entertain|hyper|restaurant|leisure|dining|cafe|theat|kids|play/i, () => {
          const b = k.box(2, 44, 52, 24, 32);
          k.glaze(b, { rows: 2, pitch: 11, v0: 4, v1: 29, sides: ["right"], seed: 5 });
          k.glaze(b, { rows: 2, pitch: 12, v0: 4, v1: 29, sides: ["left"], seed: 5 });
          return b.anchor;
        }),
        scenery(() => [[12, 12], [12, 26], [40, 8], [56, 8], [150, 6]].forEach(([p, q]) => k.tree(p, q))),
      ],
    },

    mosque: {
      slots: [[4, 4, 12, 44, 14]],
      parts: (k) => [
        part("minaret", /minaret|tower/i, () => k.minaret(22, 80, 86), "minaret"),
        part("shop", /shop|souq|retail|market|library|office|admin|school|madrasa|madrassa|imam|residen/i, () => {
          const b = k.box(104, 2, 14, 38, 16);
          k.glaze(b, { rows: 1, pitch: 11, v0: 4, v1: 13, sides: ["right"] });
          return b.anchor;
        }),
        part("court", /ablution|wudu|wash|toilet|facilit|service/i, () => {
          const b = k.box(142, 22, 22, 28, 14);
          k.arches(b, "right", 3, 4);
          return b.anchor;
        }),
        part("parking", /basement|park|garage/i, () => k.lot(2, 28, 58, 28)),
        part("podium", /prayer|hall|musalla|worship|main|ground|floor|mezzanine|women|ladies|men\b/i, () => {
          const b = k.box(36, 24, 58, 100, 36);
          k.arches(b, "right", 6, 8);
          k.arches(b, "left", 3, 8);
          k.strip(b, "left", 0, 4);
          k.strip(b, "right", 0, 4);
          return b.anchor;
        }),
        part("dome", /dome|qubba|qibla|crescent/i, () => {
          const b = { c: k.P(86, 53, 36) };
          k.dome(b.c, 24, 26);
          for (const [p, q] of [[52, 36], [120, 36]]) k.dome(k.P(p, q, 36), 9, 10);
          return [b.c[0] + 28, b.c[1] - 6];
        }),
        part("minaret", null, () => k.minaret(150, 6, 86), "minaret"),
        scenery(() => {
          k.flat("water", 56, 8, 10, 40, 0.4);
          [[56, 3], [92, 3], [124, 12]].forEach(([p, q]) => k.tree(p, q));
        }),
      ],
    },

    hospital: {
      slots: [[1, 26, 36, 8, 12], [150, 2, 14, 24, 12]],
      parts: (k) => [
        part("cross", /\bicu\b|operat|theat|surgery|surgical|radiolog|\blab|diagnos|imaging|critical|maternity|dialysis|pharmac/i, () => {
          const b = k.box(96, 72, 24, 76, 40);
          k.glaze(b, { rows: 2, pitch: 12, v0: 5, v1: 36, sides: ["right"], seed: 4 });
          return b.anchor;
        }),
        part("podium", /outpatient|opd|clinic|consult|reception|ground|podium|admin|department/i, () => {
          const b = k.box(10, 22, 46, 140, 26);
          k.glaze(b, { rows: 2, pitch: 12, v0: 4, v1: 23, seed: 3 });
          return b.anchor;
        }),
        part("ward", /ward|inpatient|bed|floor|level|tower|room|patient/i, (g, info) => {
          const b = k.box(40, 32, 34, 60, 74, 26);
          k.glaze(b, { rows: Math.min(info.n || 6, 10), pitch: 9, v0: 3, v1: 71, seed: 1 });
          k.cross(b, "right", 0.5, 12, 8);
          return b.anchor;
        }),
        part("heli", /heli|roof|terrace|plant/i, (g) => {
          const [x, y] = k.P(70, 49, 100);
          shape("ellipse", { class: "helipad", cx: x, cy: y, rx: 15, ry: 7.5 }, g());
          for (const [x0, x1, y0, y1] of [[-4, -4, -3, 3], [4, 4, -3, 3], [-4, 4, 0, 0]]) line(g(), "helipad-h", [x + x0, y + y0], [x + x1, y + y1]);
          return [x + 19, y];
        }),
        part("cross", /emergency|\ber\b|a&e|trauma|ambulance|casualty|urgent/i, () => {
          const b = k.box(86, 8, 14, 60, 16);
          k.glaze(b, { rows: 1, pitch: 12, v0: 4, v1: 14, sides: ["right"] });
          k.cross(b, "right", 0.5, 9, 5);
          const c = k.box(82, -4, 12, 68, 2, 14);
          k.tint(c, "canopy");
          return c.anchor;
        }, "er"),
        part("parking", /basement|park|garage/i, () => k.lot(8, 2, 16, 72)),
        scenery(() => [[150, 6], [2, 10], [2, 20]].forEach(([p, q]) => k.tree(p, q))),
      ],
    },

    center: {
      slots: [[124, 2, 12, 46, 14], [2, 40, 40, 9, 12]],
      parts: (k) => [
        part("floors", /floor|level|office|tower|block|main|ground|podium|unit/i, (g, info) => {
          const b = k.box(20, 36, 56, 100, 50);
          k.glaze(b, { rows: Math.min(info.n || 4, 8), pitch: 11, v0: 4, v1: 47, seed: 1 });
          return b.anchor;
        }),
        part("roof", /roof|plant|terrace|mep|hvac/i, () => {
          const b = k.box(104, 52, 16, 24, 9, 50);
          return b.anchor;
        }),
        part("podium", /atrium|skylight|glass|void|lobby|entrance|reception/i, () => {
          const b = k.box(46, 54, 24, 44, 3, 50);
          k.pyramid(b, 16);
          return [b.R[0] + 4, b.R[1] - 4];
        }),
        part("shop", /hall|auditorium|conference|exhibition|ballroom|event|mall|retail|shop|food|cafe|restaurant|theat|gym|pool|sport|class|school|lab/i, () => {
          const b = k.box(108, 8, 26, 64, 28);
          k.glaze(b, { rows: 1, pitch: 12, v0: 5, v1: 25, seed: 6 });
          return b.anchor;
        }),
        part("parking", /basement|park|garage/i, () => k.lot(4, 4, 28, 80)),
        part("court", /garden|court|landscape|plaza|green|play/i, () => {
          k.flat("lawn", 86, 4, 30, 20, 0.4);
          return [k.P(106, 19)[0] + 4, k.P(106, 19)[1]];
        }),
        scenery(() => [[92, 12], [98, 26], [2, 34], [2, 56]].forEach(([p, q]) => k.tree(p, q))),
      ],
    },
  };

  /* Draw a scene and point every list item at the part it belongs to.
     Writes level.anchorX / anchorY / start / type; returns the drawing height. */
  function drawCompound(svg, levels, kind) {
    const group = shape("g", { class: "pj-scene" }, svg);
    shape("ellipse", { class: "shadow", cx: PLOT.x + 40, cy: PLOT.y - 62, rx: 136, ry: 36 }, group);
    poly(group, "plot", [[PLOT.x, PLOT.y], [PLOT.x + PLOT.w, PLOT.y - PLOT.w / 2], [PLOT.x + PLOT.w - PLOT.d, PLOT.y - (PLOT.w + PLOT.d) / 2], [PLOT.x - PLOT.d, PLOT.y - PLOT.d / 2]]);

    const k = toolkit();
    let current = group;
    const scene = SCENES[kind];
    const parts = scene.parts(k);

    // match every list item to the first part whose pattern fits
    const owners = new Map();
    const loose = [];
    levels.forEach((level, i) => {
      const hit = parts.find((p) => p.re?.test(level.name));
      if (!hit) return loose.push(i);
      const id = hit.key ?? hit;
      owners.set(id, [...(owners.get(id) ?? []), i]);
      level.type = hit.type;
    });

    const numberIn = (ids) => Number(ids.map((i) => levels[i].name.match(/\d+/)?.[0]).find(Boolean)) || 0;
    let at = 0;
    const draw = (cls, ids, fn, info = {}) => {
      const holder = shape("g", { class: `pj-level ${cls}` }, group);
      if (ids?.length) holder.setAttribute("data-i", ids.join(" "));
      const storey = shape("g", { class: "pj-storey" }, holder);
      storey.style.setProperty("--at", `${at.toFixed(2)}s`);
      k.use(storey);
      const anchor = fn(() => storey, info);
      (ids ?? []).forEach((i, n) => {
        levels[i].start = at;
        if (anchor) [levels[i].anchorX, levels[i].anchorY] = [Math.min(anchor[0], 296), anchor[1] + n * 12];
      });
      at += 0.3;
    };

    // part functions get the current group through g() so they can add loose shapes
    parts.forEach((p) => {
      const ids = owners.get(p.key ?? p);
      draw(`pj-level--${p.type}`, ids, (g, info) => p.draw(g, info), { n: ids ? numberIn(ids) : 0 });
    });

    // items that match nothing become a small annex on a free spot of the plot
    loose.forEach((i, n) => {
      const [p, q, a, b, h] = scene.slots[n % scene.slots.length];
      levels[i].type = "building";
      draw("pj-level--building", [i], () => {
        const bx = k.box(p, q, a, b, h, Math.floor(n / scene.slots.length) * h);
        k.glaze(bx, { rows: 1, pitch: 10, v0: 3, v1: h - 3, seed: 8 });
        return bx.anchor;
      });
    });

    return PLOT.y + 24;
  }

  function measure(name) {
    const type = ICON_RULES.find(([pattern]) => pattern.test(name))?.[1] ?? "building";
    // "16 Floors" is drawn as 16 storeys
    const count = type === "floors" ? Math.min(Number(name.match(/\d+/)?.[0]) || 1, 30) : 1;
    const storey = type === "floors" ? Math.min(15, 230 / count) : 0;
    const heights = { basement: 40, ground: 38, podium: 32, roof: 9, floors: count * storey };
    return { name, type, count, storey, w: SIZES[type] ?? 100, h: heights[type] ?? 28 };
  }

  function addDefs(svg) {
    const defs = shape("defs", {}, svg);
    for (const side of ["left", "right"]) {
      const gradient = shape("linearGradient", { id: `pjGlass-${side}`, x1: 0, y1: 0, x2: 1, y2: 1 }, defs);
      shape("stop", { offset: 0, class: `stop-a-${side}` }, gradient);
      shape("stop", { offset: 1, class: `stop-b-${side}` }, gradient);
    }
  }

  /* the stacked tower: basement, ground, podium, floors, roof */
  function drawTower(svg, levels) {
    // stack the levels, roof first (top of the drawing)
    let cursor = 0;
    for (const level of [...levels].reverse()) {
      level.y = cursor;
      cursor += level.h;
    }
    const top = Math.min(...levels.map((l) => l.y - l.w / 2 - (l.type === "roof" ? 4 : 0)));
    levels.forEach((l) => (l.y += 10 - top));
    const height = Math.max(...levels.map((l) => l.y + l.h + l.w / 2)) + 26;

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
    return { height };
  }

  function drawModel(levels, kind = "tower") {
    const svg = $("pjModel");
    svg.replaceChildren();
    addDefs(svg);

    let { height, group } =
      kind === "tower"
        ? drawTower(svg, levels)
        : { height: drawCompound(svg, levels, kind), group: svg.querySelector(".pj-scene") };

    // a low building is shorter than its list of labels: centre it between them
    if (group) {
      const need = levels.length * LABEL_SPACE + 28;
      if (need > height) {
        const dy = (need - height) / 2;
        group.setAttribute("transform", `translate(0 ${dy.toFixed(1)})`);
        levels.forEach((l) => (l.anchorY += dy));
        height = need;
      }
    }

    // label positions: level with the part, pushed apart where they would touch
    const order = levels.map((_, i) => i).sort((a, b) => (levels[a].anchorY ?? levels[a].y + levels[a].h / 2) - (levels[b].anchorY ?? levels[b].y + levels[b].h / 2));
    let previous = -Infinity;
    for (const i of order) {
      const level = levels[i];
      level.anchorY ??= level.y + level.h / 2;
      level.labelY = Math.max(level.anchorY, previous + LABEL_SPACE, 24);
      previous = level.labelY;
    }
    height = Math.max(height, previous + 24);
    svg.setAttribute("viewBox", `0 0 ${VIEW_W} ${height}`);

    levels.forEach((level, i) => {
      const x = level.anchorX ?? CX + level.w + 5;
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
      node.classList.toggle("is-active", node.getAttribute("data-i").split(" ").map(Number).includes(i)),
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
    activate(Number(target.getAttribute("data-i").split(" ")[0]));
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

    const kind = kindOf(p); // tower | mall | mosque | hospital | center
    buildArea.dataset.kind = kind;
    const levels = kind === "tower" ? items.map(measure) : items.map((name) => ({ name, type: "building" }));
    const plain = kind === "tower" && levels.every((l) => l.type === "building");
    buildArea.classList.toggle("pj-build--plain", plain);
    section.style.setProperty("--count", levels.length);
    $("pjScopeName").textContent = [titleOf(p), text(p.fullAddress)].filter(Boolean).join(", ");
    drawModel(levels, kind);

    const labels = levels.map((level, i) => {
      const row = document.createElement("li");
      row.style.top = `${level.labelTop}%`;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "pj-label";
      button.dataset.i = i;
      button.style.setProperty("--at", `${(level.start + 0.6).toFixed(2)}s`);
      button.innerHTML = `<span class="pj-label__icon"><svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[level.type] ?? ICONS.building}</svg></span>`;
      const name = document.createElement("span");
      name.textContent = level.name;
      const number = document.createElement("small");
      number.textContent = String(i + 1).padStart(2, "0");
      button.append(name, number);
      row.append(button);
      return row;
    });
    // top label first, like the drawing
    labels.sort((a, b) => parseFloat(a.style.top) - parseFloat(b.style.top));
    $("pjLevels").replaceChildren(...labels);

    scopeObserver = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (!visible || section.classList.contains("is-playing")) return;
        section.classList.add("is-playing");
        playTimer = setTimeout(() => startTour(levels.length), (Math.max(...levels.map((l) => l.start)) + 2) * 1000);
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