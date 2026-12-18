/* TECHNOMECH hero FX: intro, letter split, x-ray lens, magnetic buttons */
(function () {
  var hero = document.querySelector(".cine");
  if (!hero || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  /* split the giant word into letters */
  var giant = hero.querySelector(".cine__giant > span");
  if (giant) {
    giant.innerHTML = giant.textContent.trim().split("").map(function (c, i) {
      return '<em style="--n:' + i + '">' + c + "</em>";
    }).join("");
  }

  /* intro: plays once per visit */
  var intro = document.querySelector(".fx-intro-screen");
  var seen = false;
  try { seen = sessionStorage.getItem("tm-intro") === "1"; } catch (e) {}

  if (intro && !seen) {
    var count = intro.querySelector("b");
    var start = null;
    intro.hidden = false;
    document.documentElement.classList.add("fx-loading");
    requestAnimationFrame(function tick(now) {
      if (start === null) start = now;
      var p = Math.min((now - start) / 1800, 1);
      intro.style.setProperty("--load", p);
      count.textContent = Math.round(p * 100) + "%";
      if (p < 1) return requestAnimationFrame(tick);
      intro.classList.add("is-done");
      document.documentElement.classList.remove("fx-loading");
      setTimeout(function () { intro.hidden = true; }, 1000);
      try { sessionStorage.setItem("tm-intro", "1"); } catch (e) {}
    });
  }

  /* x-ray lens: follows the mouse, drifts by itself on touch / idle */
  var xray = hero.querySelector(".fx-xray");
  if (xray) {
    var pos = { x: 0.72, y: 0.45, r: 0 };
    var mouse = null;
    var lastMove = -9999;
    var onScreen = true;

    hero.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      var box = hero.getBoundingClientRect();
      mouse = { x: (e.clientX - box.left) / box.width, y: (e.clientY - box.top) / box.height };
      lastMove = performance.now();
    });

    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (en) { onScreen = en[0].isIntersecting; }).observe(hero);
    }

    requestAnimationFrame(function loop(t) {
      requestAnimationFrame(loop);
      if (!onScreen || document.documentElement.classList.contains("fx-loading")) return;
      var active = mouse && t - lastMove < 3000;
      var tx = active ? mouse.x : 0.68 + Math.sin(t / 2600) * 0.2;
      var ty = active ? mouse.y : 0.45 + Math.cos(t / 3400) * 0.14;
      var tr = window.innerWidth < 768 ? 110 : active ? 230 : 180;
      pos.x += (tx - pos.x) * 0.09;
      pos.y += (ty - pos.y) * 0.09;
      pos.r += (tr - pos.r) * 0.04;
      xray.style.setProperty("--lx", (pos.x * 100).toFixed(2) + "%");
      xray.style.setProperty("--ly", (pos.y * 100).toFixed(2) + "%");
      xray.style.setProperty("--lr", pos.r.toFixed(1) + "px");
    });
  }

  /* magnetic buttons (desktop only) */
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    hero.querySelectorAll(".cine__actions .btn").forEach(function (btn) {
      btn.addEventListener("pointermove", function (e) {
        var b = btn.getBoundingClientRect();
        var x = (e.clientX - b.left - b.width / 2) * 0.18;
        var y = (e.clientY - b.top - b.height / 2) * 0.3;
        btn.style.translate = x + "px " + y + "px";
      });
      btn.addEventListener("pointerleave", function () { btn.style.translate = ""; });
    });
  }
})();

/* TECHNOMECH hero FX 2: HUD ring on the x-ray lens, junction nodes,
   click shockwave, live telemetry. Reads the lens position from hero-fx.js. */
(function () {
  var hero = document.querySelector(".cine");
  if (!hero || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  var xray = hero.querySelector(".fx-xray");
  if (!xray) return;

  var NS = "http://www.w3.org/2000/svg";
  var svg = xray.querySelector("svg");

  /* 1. JUNCTION NODES inside the x-ray svg (only visible through the lens) */
  var nodes = [
    { x: 420, y: 360, t: "AHU-01", s: "AIR HANDLING" },
    { x: 980, y: 360, t: "DB-02", s: "DISTRIBUTION" },
    { x: 980, y: 190, t: "FCU-14", s: "FAN COIL" },
    { x: 600, y: 300, t: "FA-03", s: "FIRE PANEL" },
    { x: 1240, y: 520, t: "SPR-07", s: "SPRINKLER" },
    { x: 760, y: 440, t: "CHW-02", s: "CHILLED WATER" },
    { x: 700, y: 560, t: "MCC-01", s: "MOTOR CONTROL" },
    { x: 300, y: 610, t: "ELV-05", s: "ELV RACK" }
  ];
  if (svg) {
    var g = document.createElementNS(NS, "g");
    nodes.forEach(function (n, i) {
      var grp = document.createElementNS(NS, "g");
      grp.innerHTML =
        '<circle class="fx-node-pulse" cx="' + n.x + '" cy="' + n.y + '" r="9" style="--nd:' + (i * 0.3) + 's"/>' +
        '<circle class="fx-node-dot" cx="' + n.x + '" cy="' + n.y + '" r="5"/>' +
        '<path d="M' + n.x + " " + n.y + "l22 -26h110" + '" fill="none" stroke="rgba(253,254,255,.55)" stroke-width="1"/>' +
        '<rect class="fx-node-box" x="' + (n.x + 24) + '" y="' + (n.y - 62) + '" width="150" height="36" rx="4"/>' +
        '<text class="fx-node-text" x="' + (n.x + 34) + '" y="' + (n.y - 42) + '">' + n.t + "</text>" +
        '<text class="fx-node-sub" x="' + (n.x + 34) + '" y="' + (n.y - 30) + '">' + n.s + "</text>";
      g.appendChild(grp);
    });
    svg.appendChild(g);
  }

  /* 2. HUD ring */
  var hud = document.createElement("div");
  hud.className = "fx-hud";
  hud.setAttribute("aria-hidden", "true");
  hud.innerHTML =
    '<div class="fx-hud__ring"><div class="fx-hud__sweep"></div><div class="fx-hud__ticks"></div><div class="fx-hud__arc"></div></div>' +
    '<div class="fx-hud__cross"><i></i></div>' +
    '<div class="fx-hud__tag"><b>MEP scan · live</b><span class="fx-hud__xy">X 000 · Y 000</span><span class="fx-hud__near">—</span></div>';
  hero.appendChild(hud);
  var xy = hud.querySelector(".fx-hud__xy");
  var near = hud.querySelector(".fx-hud__near");

  /* 3. Telemetry + scroll cue */
  var rows = [
    { name: "Chilled water", c: "#8fd0ff", v: 6.2, min: 5.6, max: 7.2, unit: "°C", dec: 1 },
    { name: "Fire loop", c: "#ff4a50", v: 8.4, min: 8.0, max: 9.0, unit: "bar", dec: 1 },
    { name: "Power load", c: "#ffd166", v: 78, min: 62, max: 92, unit: "%", dec: 0 }
  ];
  var panel = document.createElement("aside");
  panel.className = "fx-telemetry";
  panel.setAttribute("aria-hidden", "true");
  panel.innerHTML =
    '<div class="fx-telemetry__head">Systems online</div>' +
    rows.map(function (r) {
      return '<div class="fx-row" style="--c:' + r.c + '"><div class="fx-row__top"><span>' + r.name +
        '</span><div><b>0</b><small>' + r.unit + '</small></div></div><div class="fx-row__bar"><i></i></div></div>';
    }).join("");
  hero.appendChild(panel);

  var cue = document.createElement("div");
  cue.className = "fx-scroll";
  cue.setAttribute("aria-hidden", "true");
  cue.innerHTML = "Scroll<i></i>";
  hero.appendChild(cue);

  var els = panel.querySelectorAll(".fx-row");
  function tickTelemetry() {
    rows.forEach(function (r, i) {
      r.v += (Math.random() - 0.5) * (r.max - r.min) * 0.18;
      r.v = Math.min(r.max, Math.max(r.min, r.v));
      els[i].querySelector("b").textContent = r.v.toFixed(r.dec);
      els[i].querySelector(".fx-row__bar i").style.setProperty("--v", ((r.v - r.min) / (r.max - r.min) * 0.7 + 0.25).toFixed(3));
    });
  }
  tickTelemetry();
  var tele = setInterval(function () { if (!document.hidden) tickTelemetry(); }, 1600);

  /* 4. Click shockwave */
  hero.addEventListener("pointerdown", function (e) {
    if (e.pointerType !== "mouse" || e.target.closest("a, button")) return;
    var box = hero.getBoundingClientRect();
    var s = document.createElement("span");
    s.className = "fx-shock";
    s.style.left = e.clientX - box.left + "px";
    s.style.top = e.clientY - box.top + "px";
    hero.appendChild(s);
    setTimeout(function () { s.remove(); }, 1200);
  });

  /* 5. Follow the lens every frame */
  var onScreen = true;
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (en) { onScreen = en[0].isIntersecting; }).observe(hero);
  }
  function num(v) { return parseFloat(v) || 0; }

  requestAnimationFrame(function loop() {
    requestAnimationFrame(loop);
    if (!onScreen) return;
    var W = hero.clientWidth, H = hero.clientHeight;
    var lx = num(xray.style.getPropertyValue("--lx")) / 100;
    var ly = num(xray.style.getPropertyValue("--ly")) / 100;
    var lr = num(xray.style.getPropertyValue("--lr"));
    var px = lx * W, py = ly * H;

    hud.style.setProperty("--hx", px.toFixed(1) + "px");
    hud.style.setProperty("--hy", py.toFixed(1) + "px");
    hud.style.setProperty("--hr", lr.toFixed(1) + "px");
    hud.style.setProperty("--ha", Math.min(lr / 120, 1).toFixed(2));

    xy.textContent = "X " + String(Math.round(lx * 1000)).padStart(3, "0") + " · Y " + String(Math.round(ly * 1000)).padStart(3, "0");

    /* nearest junction, converted to screen space (svg uses "slice") */
    var k = Math.max(W / 1600, H / 900);
    var ox = (W - 1600 * k) / 2, oy = (H - 900 * k) / 2;
    var best = null, bd = 1e9;
    nodes.forEach(function (n) {
      var d = Math.hypot(n.x * k + ox - px, n.y * k + oy - py);
      if (d < bd) { bd = d; best = n; }
    });
    near.textContent = best && bd < lr ? "Locked · " + best.t : "Searching…";
  });

  window.addEventListener("pagehide", function () { clearInterval(tele); });
})();


// this funtion is used to hold animation status

function isAnimated(){
  const hxr = document.createElement("div")
  const span = document.createElement("span");
  const p = document.createElement("p");
  const footer = document.createElement("footer");
  const button = document.createElement("button");

  hxr.classList.add("center");
  span.classList.toggle("nav");
  p.classList.remove("container");
  footer.classList.add("footer-btn");
  button.classList.toggle("active-btn");

  hxr.innerHTML = "Plimbing";
  span.innerText = "Next";
  p.textContent = "Pre";
  
}

