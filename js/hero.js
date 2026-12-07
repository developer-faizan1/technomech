/* ==========================================================================
   1. COUNTER SECTION
   ========================================================================== */
(() => {
  const section = document.querySelector(".counter");
  if (!section) return;

  const values = section.querySelectorAll(".counter__value");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DURATION = 1800; // ms

  // easeOutExpo: fast start, soft landing
  const ease = (t) => (t === 1 ? 1 : 1 - Math.pow(2, -10 * t));

  function animate(el) {
    const target = parseInt(el.dataset.target, 10) || 0;

    if (reduceMotion) {
      el.textContent = target;
      return;
    }

    const start = performance.now();

    function tick(now) {
      const progress = Math.min((now - start) / DURATION, 1);
      el.textContent = Math.round(target * ease(progress));
      if (progress < 1) requestAnimationFrame(tick);
    }

    requestAnimationFrame(tick);
  }

  const observer = new IntersectionObserver(
    (entries, obs) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        section.classList.add("is-visible");
        values.forEach(animate);
        obs.unobserve(entry.target); // run once
      });
    },
    { threshold: 0.4 }
  );

  observer.observe(section);
})();

/* ==========================================================================
   2. PROCESS SECTION (Think / Execute / Plan)
   Own scope + unique names, so it never clashes with the code above.
   - reveals the section on scroll
   - 3D tilt + glare on the cards (mouse only)
   ========================================================================== */
(() => {
  const processSection = document.getElementById("process");
  if (!processSection) return;

  const processCards = processSection.querySelectorAll(".pcard");
  const processReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const processFinePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  const MAX_TILT_Y = 9; // deg, left/right
  const MAX_TILT_X = 7; // deg, up/down

  /* ---------- reveal on scroll ---------- */
  function revealProcess() {
    processSection.classList.add("is-visible");

    // once the entrance animation is done, switch cards to snappy hover timing
    window.setTimeout(() => {
      processCards.forEach((card) => card.classList.add("is-ready"));
    }, 1600);
  }

  if (!("IntersectionObserver" in window)) {
    revealProcess();
  } else {
    const processObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          revealProcess();
          obs.unobserve(entry.target); // run once
        });
      },
      { threshold: 0.25 }
    );
    processObserver.observe(processSection);
  }

  /* ---------- tilt + glare ---------- */
  if (processReduced || !processFinePointer) return;

  processCards.forEach((card) => {
    let frame = 0;
    let px = 0.5;
    let py = 0.5;

    function paintTilt() {
      frame = 0;
      card.style.setProperty("--ry", ((px - 0.5) * 2 * MAX_TILT_Y).toFixed(2) + "deg");
      card.style.setProperty("--rx", ((0.5 - py) * 2 * MAX_TILT_X).toFixed(2) + "deg");
      card.style.setProperty("--gx", (px * 100).toFixed(1) + "%");
      card.style.setProperty("--gy", (py * 100).toFixed(1) + "%");
    }

    card.addEventListener("pointermove", (e) => {
      if (e.pointerType !== "mouse") return;
      const r = card.getBoundingClientRect();
      px = Math.min(Math.max((e.clientX - r.left) / r.width, 0), 1);
      py = Math.min(Math.max((e.clientY - r.top) / r.height, 0), 1);
      card.classList.add("is-tilting");
      if (!frame) frame = window.requestAnimationFrame(paintTilt);
    });

    card.addEventListener("pointerleave", () => {
      if (frame) {
        window.cancelAnimationFrame(frame);
        frame = 0;
      }
      card.classList.remove("is-tilting");
      card.style.setProperty("--rx", "0deg");
      card.style.setProperty("--ry", "0deg");
    });
  });
})();


/* HOME: scroll reveal + stat counters (standalone) */
(function () {
  "use strict";

  var root = document.documentElement;
  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hasIO = "IntersectionObserver" in window;

  root.classList.add("x-js");

  function ready(fn) {
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", fn);
    else fn();
  }

  function observe(items, options, onEnter) {
    var io = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          onEnter(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, options);
    items.forEach(function (el) {
      io.observe(el);
    });
  }

  ready(function () {
    /* reveal */
    var items = Array.prototype.slice.call(document.querySelectorAll("[data-reveal-up]"));
    if (!hasIO || reduced) {
      items.forEach(function (el) {
        el.classList.add("is-in");
      });
    } else {
      observe(items, { threshold: 0.15, rootMargin: "0px 0px -6% 0px" }, function (el) {
        el.classList.add("is-in");
      });
    }

    /* counters */
    var nums = Array.prototype.slice.call(document.querySelectorAll("[data-count]"));
    if (!nums.length || reduced || !hasIO) return;

    nums.forEach(function (el) {
      el.textContent = "0";
    });

    observe(nums, { threshold: 0.6 }, function (el) {
      var target = parseInt(el.getAttribute("data-count"), 10) || 0;
      var start = null;

      function step(ts) {
        if (start === null) start = ts;
        var p = Math.min((ts - start) / 1500, 1);
        el.textContent = Math.round(target * (1 - Math.pow(1 - p, 4)));
        if (p < 1) window.requestAnimationFrame(step);
      }
      window.requestAnimationFrame(step);
    });
  });
})();