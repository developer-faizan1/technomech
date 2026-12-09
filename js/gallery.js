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

(() => {
  const $ = (id) => document.getElementById(id);
  const wall = $("blWall");
  if (!wall) return;

  const el = (tag, props) => Object.assign(document.createElement(tag), props);
  const photos = images.flatMap((p) => {
    const token = (p.slug.match(/\(([^)]+)\)/)?.[1] || "").split("+").find((t) => /^\d+F?$/.test(t));
    return [].concat(p.src).map((s) => ({
      src: s.replace(/^(\.\.\/)?/, "./"),
      id: p.projectNumber,
      floors: token ? parseInt(token, 10) : 0,
      num: "P-" + p.projectNumber.padStart(3, "0"),
      name: p.slug.replace(/^P-\d+\s*/, ""),
      url: "project-details.html?slug=" + encodeURIComponent(p.slug),
    }));
  });

  const track = $("spTrack"), dialog = $("blFull");
  const TURN = 40, PX = 130;
  let list = photos.map((_, i) => i); // photos that pass the filters
  let target = 0, now = 0, frame = 0, current = 0, tour = 0;
  const isGrid = () => track.classList.contains("is-grid");
  const isMap = () => track.classList.contains("is-map");
  const isSpiral = () => !isGrid() && !isMap();

  // Grid tiles fade up as they scroll into view
  const reveal = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("is-in"); reveal.unobserve(e.target); }
  }), { rootMargin: "0px 0px -8% 0px" });

  /* ---- Viewer ---- */
  function show(pos) {
    current = (pos + list.length) % list.length;
    const p = photos[list[current]];
    $("blImg").src = p.src;
    $("blImg").alt = p.num;
    $("blNum").textContent = `${p.num} (${current + 1} of ${list.length})`;
    $("blName").textContent = p.name;
    $("blLink").href = p.url;
    const same = list.map((i, n) => [photos[i], n]).filter(([q]) => q.id === p.id);
    $("blThumbs").replaceChildren(...(same.length > 1 ? same : []).map(([q, n]) => {
      const b = el("button", { type: "button", onclick: () => show(n) });
      b.setAttribute("aria-label", "Photo of " + q.num);
      b.setAttribute("aria-pressed", n === current);
      b.append(el("img", { src: q.src, alt: "" }));
      return b;
    }));
  }

  const cards = photos.map((p, i) => {
    const card = el("button", { type: "button" });
    card.setAttribute("aria-label", `Open photo of ${p.num}`);
    card.append(el("img", { src: p.src, alt: "", loading: "lazy" }));
    const tag = el("span", { className: "sp-tag" });
    tag.append(el("b", { textContent: p.num }), el("em", { textContent: p.floors ? p.floors + " floors" : "" }), el("i", { textContent: "\u2197" }));
    card.append(tag);
    card.onclick = () => { stopTour(); show(list.indexOf(i)); dialog.showModal(); };
    card.onfocus = () => { if (!card.matches(":focus-visible")) return;
      if (isSpiral()) go(list.indexOf(i));
    };
    wall.append(card);
    return card;
  });

  /* ---- Spiral ---- */
  function go(pos) {
    const top = track.getBoundingClientRect().top + scrollY;
    scrollTo({ top: top + Math.min(list.length - 1, Math.max(0, pos)) * PX, behavior: "instant" });
  }

  function paint() {
    const p = photos[list[Math.round(now)]];
    if (!p) return;
    $("spNum").textContent = $("spGhost").textContent = p.num;
    $("spCount").textContent = `${Math.round(now) + 1} of ${list.length}`;
    $("spBar").style.transform = `scaleX(${(now + 1) / list.length})`;
  }

  function draw() {
    frame = 0;
    if (!isSpiral()) return;
    now += (target - now) * 0.09;
    if (Math.abs(target - now) < 0.002) now = target;
    wall.style.setProperty("--p", now);
    list.forEach((photo, n) => {
      const d = Math.abs(n - now);
      const facing = Math.cos((d * TURN * Math.PI) / 180);
      const style = cards[photo].style;
      style.opacity = Math.max(0.08, (facing + 1) / 2) * Math.max(0, 1 - d / 16);
      style.pointerEvents = facing > 0.5 && d < 5 ? "auto" : "none";
    });
    paint();
    if (now !== target) frame = requestAnimationFrame(draw);
  }

  function update() {
    if (!isSpiral()) return;
    target = Math.min(Math.max(0, list.length - 1), Math.max(0, -track.getBoundingClientRect().top / PX));
    if (!frame) frame = requestAnimationFrame(draw);
  }

  function layout() {
    const spiral = isSpiral();
    track.style.height = !spiral ? "auto" : `calc(100vh + ${Math.max(0, list.length - 1) * PX}px)`;
    cards.forEach((c) => { c.style.cssText = ""; });
    const sizes = ["l", "", "", "t", "", "w", ""]; // mosaic rhythm for grid view
    list.forEach((photo, n) => {
      cards[photo].style.setProperty("--i", n);
      cards[photo].dataset.size = sizes[n % 7];
      cards[photo].classList.remove("is-in");
      if (isGrid()) reveal.observe(cards[photo]);
    });
    $("spEmpty").hidden = list.length > 0;
    $("spCaption").hidden = $("spGhost").hidden = !spiral || !list.length;
    $("spTour").hidden = !spiral;
    buildMap();
    // Page height changed, so let the footer animation recalculate its position
    const refreshAos = () => window.AOS && AOS.refreshHard();
    refreshAos();
    setTimeout(refreshAos, 150);
    now = 0;
    scrollTo({ top: 0, behavior: "instant" });
    update();
  }

  /* ---- Filters and search ---- */
  function filter() {
    stopTour();
    const { min, max } = $("spFilters").querySelector('[aria-pressed="true"]').dataset;
    const query = $("spSearch").value.replace(/\D/g, "");
    list = [];
    photos.forEach((p, i) => {
      const inRange = min === "0" || (p.floors >= +min && p.floors <= +max);
      const ok = inRange && p.id.padStart(3, "0").includes(query);
      cards[i].hidden = !ok;
      if (ok) list.push(i);
    });
    layout();
  }

  $("spFilters").onclick = (e) => {
    if (!e.target.dataset.min) return;
    [...$("spFilters").children].forEach((b) => b.setAttribute("aria-pressed", b === e.target));
    filter();
  };
  $("spSearch").oninput = filter;

  /* ---- Tour, view switch, keys, drag ---- */
  function stopTour() {
    clearInterval(tour);
    tour = 0;
    $("spTour").textContent = "Play tour";
    $("spTour").setAttribute("aria-pressed", "false");
  }

  $("spTour").onclick = () => {
    if (tour) return stopTour();
    if (!list.length) return;
    $("spTour").textContent = "Pause tour";
    $("spTour").setAttribute("aria-pressed", "true");
    tour = setInterval(() => go((Math.round(target) + 1) % list.length), 2200);
  };
  ["wheel", "touchstart"].forEach((type) => $("spStage").addEventListener(type, (e) => {
    if (e.target !== $("spTour")) stopTour();
  }, { passive: true }));

  $("spViews").onclick = (e) => {
    const view = e.target.dataset.view;
    if (!view) return;
    stopTour();
    track.classList.toggle("is-grid", view === "grid");
    track.classList.toggle("is-map", view === "map");
    [...$("spViews").children].forEach((b) => b.setAttribute("aria-pressed", b === e.target));
    layout();
  };

  /* ---- Endless canvas: tiles repeat so there are never gaps ---- */
  const map = $("spMap");
  const pan = { x: 0, y: 0 }, eased = { x: 0, y: 0 };
  let tiles = [], size = { w: 0, h: 0 }, mapFrame = 0, drag = null, dragged = 0;
  let learned = false, nudge = 0; // hint stays until the visitor has dragged once
  const wrap = (v, s) => ((((v + s / 2) % s) + s) % s) - s / 2;

  function buildMap() {
    map.replaceChildren();
    tiles = [];
    pan.x = pan.y = eased.x = eased.y = 0;
    clearTimeout(nudge);
    $("spHint").hidden = learned || !isMap() || !list.length;
    if (!isMap() || !list.length) return;
    const w = Math.min(300, Math.max(150, map.clientWidth * 0.2)), h = Math.round(w * 0.76);
    const sx = w + 16, sy = h + 16;
    let cols = Math.max(Math.ceil(map.clientWidth / sx) + 2, Math.ceil(Math.sqrt(list.length)));
    cols += cols % 2;
    const rows = Math.max(Math.ceil(map.clientHeight / sy) + 2, Math.ceil(list.length / cols));
    size = { w: cols * sx, h: rows * sy };
    for (let k = 0; k < cols * rows; k++) {
      const pos = k % list.length, p = photos[list[pos]];
      const tile = el("button", { type: "button", tabIndex: k < list.length ? 0 : -1 });
      const x = (k % cols) * sx, y = Math.floor(k / cols) * sy + ((k % cols) % 2) * (sy / 2);
      tile.style.cssText = `width:${w}px;height:${h}px;margin:${-h / 2}px 0 0 ${-w / 2}px`;
      tile.setAttribute("aria-label", `Open photo of ${p.num}`);
      tile.append(el("img", { src: p.src, alt: "", draggable: false }), el("span", { textContent: p.num }));
      tile.onclick = () => { if (dragged < 8) { show(pos); dialog.showModal(); } };
      tile.onfocus = () => {
        if (tile.matches(":focus-visible")) { pan.x = -x; pan.y = -y; moveMap(); }
      };
      map.append(tile);
      tiles.push({ tile, x, y });
    }
    drawMap();
    // A short glide shows that the canvas can move
    if (!learned && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      pan.x = -90;
      moveMap();
      nudge = setTimeout(() => { pan.x = 0; moveMap(); }, 700);
    }
  }

  function drawMap() {
    mapFrame = 0;
    eased.x += (pan.x - eased.x) * 0.14;
    eased.y += (pan.y - eased.y) * 0.14;
    const cx = map.clientWidth / 2, cy = map.clientHeight / 2;
    tiles.forEach(({ tile, x, y }) => {
      const dx = wrap(x + eased.x, size.w), dy = wrap(y + eased.y, size.h);
      const scale = Math.max(0.82, 1 - Math.hypot(dx, dy) / (cx * 8));
      tile.style.transform = `translate(${cx + dx}px, ${cy + dy}px) scale(${scale})`;
    });
    if (Math.abs(pan.x - eased.x) + Math.abs(pan.y - eased.y) > 0.5) moveMap();
  }
  function moveMap() {
    if (!mapFrame) mapFrame = requestAnimationFrame(drawMap);
  }

  map.addEventListener("pointerdown", (e) => {
    clearTimeout(nudge);
    drag = { x: e.clientX, y: e.clientY, vx: 0, vy: 0 };
    dragged = 0;
  });
  addEventListener("pointermove", (e) => {
    if (!drag) return;
    drag.vx = e.clientX - drag.x;
    drag.vy = e.clientY - drag.y;
    drag.x = e.clientX;
    drag.y = e.clientY;
    dragged += Math.abs(drag.vx) + Math.abs(drag.vy);
    if (dragged > 30) {
      learned = true;
      $("spHint").hidden = true;
    }
    pan.x += drag.vx;
    pan.y += drag.vy;
    moveMap();
  });
  ["pointerup", "pointercancel"].forEach((type) => addEventListener(type, () => {
    if (!drag) return;
    pan.x += drag.vx * 8;
    pan.y += drag.vy * 8;
    drag = null;
    moveMap();
  }));
  addEventListener("resize", () => isMap() && buildMap());

  addEventListener("keydown", (e) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!step || e.target.matches("input")) return;
    if (dialog.open) show(current + step);
    else if (isSpiral()) { stopTour(); go(Math.round(target) + step); }
  });

  let lastX = null, moved = 0;
  wall.addEventListener("pointerdown", (e) => { lastX = e.clientX; moved = 0; stopTour(); });
  wall.addEventListener("dragstart", (e) => e.preventDefault());
  addEventListener("pointermove", (e) => {
    if (lastX === null || !isSpiral()) return;
    const dx = e.clientX - lastX;
    lastX = e.clientX;
    moved += Math.abs(dx);
    scrollBy({ top: -dx * 1.5, behavior: "instant" });
  });
  ["pointerup", "pointercancel"].forEach((type) => addEventListener(type, () => (lastX = null)));
  wall.addEventListener("click", (e) => { if (moved > 8) e.stopPropagation(); moved = 0; }, true);

  $("blPrev").onclick = () => show(current - 1);
  $("blNext").onclick = () => show(current + 1);
  $("blClose").onclick = () => dialog.close();
  let x = 0;
  $("blImg").addEventListener("touchstart", (e) => (x = e.touches[0].clientX), { passive: true });
  $("blImg").addEventListener("touchend", (e) => {
    const dx = e.changedTouches[0].clientX - x;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1));
  });

  addEventListener("scroll", update, { passive: true });
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) $("spViews").querySelector('[data-view="grid"]').click();
  else layout();
})();