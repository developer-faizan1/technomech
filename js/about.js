/* ==========================================================================
   PROCESS SECTION
   - arms the entrance animation, plays it when the section scrolls into view
   - cycles the active step (auto-play); hover / tap a step or bar to jump
   - moves the axis fill + spotlight, updates the chart and the % counter
   ========================================================================== */
(function () {
  "use strict";

  var AUTOPLAY_MS = 3200;
  var PERCENTS = [10, 25, 45, 68, 88, 100]; // must match --h on the bars

  function init() {
    var graph = document.getElementById("processGraph");
    var chart = document.getElementById("processChart");
    if (!graph) return;

    var steps = Array.prototype.slice.call(graph.querySelectorAll(".process__step"));
    var bars = chart ? Array.prototype.slice.call(chart.querySelectorAll(".process__bar")) : [];
    var labels = chart ? Array.prototype.slice.call(chart.querySelectorAll(".process__label")) : [];
    var statusEl = chart ? chart.querySelector("[data-status]") : null;
    var pctEl = chart ? chart.querySelector("[data-pct]") : null;
    var section = graph.closest(".process") || graph;

    var mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    var mqWide = window.matchMedia("(min-width: 992px)");

    var current = 0;
    var timer = 0;
    var paused = false;
    var started = false;
    var pctShown = 0;
    var pctRaf = 0;

    /* ---- axis progress (0..1) measured from the real node position ---- */
    function progressFor(i) {
      var node = steps[i].querySelector(".process__node");
      var g = graph.getBoundingClientRect();
      var n = node.getBoundingClientRect();
      var p = mqWide.matches
        ? (n.left + n.width / 2 - g.left) / g.width
        : (n.top + n.height / 2 - g.top) / g.height;
      return Math.max(0, Math.min(1, p));
    }

    /* ---- % counter tween ---- */
    function tweenPct(to) {
      window.cancelAnimationFrame(pctRaf);
      if (!pctEl) return;
      if (mqReduced.matches) {
        pctShown = to;
        pctEl.textContent = String(to);
        return;
      }
      var from = pctShown;
      var start = performance.now();
      var dur = 900;
      function tick(now) {
        var t = Math.min((now - start) / dur, 1);
        var eased = 1 - Math.pow(1 - t, 3);
        pctShown = Math.round(from + (to - from) * eased);
        pctEl.textContent = String(pctShown);
        if (t < 1) pctRaf = window.requestAnimationFrame(tick);
      }
      pctRaf = window.requestAnimationFrame(tick);
    }

    function setActive(i) {
      current = i;

      steps.forEach(function (el, idx) {
        el.classList.toggle("is-active", idx === i);
        el.classList.toggle("is-done", idx < i);
      });
      bars.forEach(function (el, idx) {
        el.classList.toggle("is-active", idx === i);
        el.classList.toggle("is-done", idx < i);
      });
      labels.forEach(function (el, idx) {
        el.classList.toggle("is-active", idx === i);
        el.classList.toggle("is-done", idx < i);
      });

      graph.style.setProperty("--p", progressFor(i).toFixed(4));

      if (statusEl) {
        var title = steps[i].querySelector(".process__title");
        statusEl.textContent =
          "Step 0" + (i + 1) + " / 0" + steps.length + " \u00B7 " + (title ? title.textContent : "");
      }
      tweenPct(PERCENTS[i] != null ? PERCENTS[i] : 0);
    }

    /* ---- auto-play ---- */
    function stop() {
      window.clearInterval(timer);
      timer = 0;
    }

    function play() {
      stop();
      if (mqReduced.matches || paused || !started) return;
      timer = window.setInterval(function () {
        setActive((current + 1) % steps.length);
      }, AUTOPLAY_MS);
    }

    function jump(i) {
      setActive(i);
      play(); // restart the timer so the chosen step stays a full beat
    }

    steps.forEach(function (el, i) {
      el.addEventListener("pointerenter", function (e) {
        if (e.pointerType === "mouse") {
          paused = true;
          stop();
          setActive(i);
        }
      });
      el.addEventListener("pointerleave", function (e) {
        if (e.pointerType === "mouse") {
          paused = false;
          play();
        }
      });
      el.addEventListener("click", function () {
        jump(i);
      });
    });

    bars.forEach(function (el, i) {
      el.addEventListener("click", function () {
        jump(i);
      });
      el.style.cursor = "pointer";
    });

    window.addEventListener(
      "resize",
      function () {
        graph.style.setProperty("--p", progressFor(current).toFixed(4));
      },
      { passive: true }
    );

    /* ---- entrance ---- */
    if (mqReduced.matches || !("IntersectionObserver" in window)) {
      // no animation: show everything, finished state
      started = false;
      setActive(steps.length - 1);
      return;
    }

    graph.classList.add("is-armed");
    graph.style.setProperty("--p", "0");
    if (chart) chart.classList.add("is-armed");
    if (pctEl) pctEl.textContent = "0";

    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          io.disconnect();
          graph.classList.add("is-in");
          if (chart) chart.classList.add("is-in");

          // let the nodes pop in, then start the sequence
          window.setTimeout(function () {
            started = true;
            setActive(0);
            play();
          }, 1100);
        });
      },
      { threshold: 0.2 }
    );
    io.observe(section);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();