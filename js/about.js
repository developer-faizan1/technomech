/* About Us tabs, years counter and service dial */
(function () {
  "use strict";

  /* years in business stays current */
  document.querySelectorAll("[data-since]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear() - Number(el.dataset.since));
  });

  /* expertise: service dial */
  var WAIT_SECONDS = 4; /* time each service stays before the next one */
  var hub = document.querySelector(".hub");
  if (hub) {
    var nodes = Array.prototype.slice.call(hub.querySelectorAll(".hub__node"));
    var glyphs = hub.querySelectorAll(".hub__glyph");
    var bar = hub.querySelector(".hub__progress i");
    var current = 0;
    var turn = 0;
    var timer = 0;
    var auto = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    hub.querySelector(".hub__nodes").setAttribute("role", "tablist");
    nodes.forEach(function (node) {
      var panel = document.getElementById(node.dataset.panel);
      node.setAttribute("role", "tab");
      node.setAttribute("aria-controls", panel.id);
      panel.setAttribute("role", "tabpanel");
      panel.setAttribute("aria-labelledby", node.id);
    });

    var show = function (index) {
      /* rotate the arc the shortest way round */
      var step = ((index - current + nodes.length + 3) % nodes.length) - 3;
      turn += step * 60;
      current = index;
      hub.style.setProperty("--turn", turn + "deg");

      nodes.forEach(function (node, i) {
        var on = i === index;
        node.setAttribute("aria-selected", String(on));
        node.tabIndex = on ? 0 : -1;
        glyphs[i].classList.toggle("is-active", on);
        document.getElementById(node.dataset.panel).classList.toggle("is-active", on);
      });

      /* restart the countdown */
      bar.style.animation = "none";
      void bar.offsetWidth;
      bar.style.animation = "";
      schedule();
    };

    var schedule = function () {
      window.clearTimeout(timer);
      if (!auto) return;
      timer = window.setTimeout(function () {
        show((current + 1) % nodes.length);
      }, WAIT_SECONDS * 1000);
    };

    nodes.forEach(function (node, i) {
      node.addEventListener("click", function () {
        show(i); /* auto change carries on from here */
      });
      node.addEventListener("keydown", function (e) {
        var dir = /ArrowRight|ArrowDown/.test(e.key) ? 1 : /ArrowLeft|ArrowUp/.test(e.key) ? -1 : 0;
        if (!dir) return;
        e.preventDefault();
        var next = (i + dir + nodes.length) % nodes.length;
        show(next);
        nodes[next].focus();
      });
    });

    hub.classList.add("is-ready");
    hub.style.setProperty("--wait", WAIT_SECONDS + "s");
    if (auto) hub.classList.add("is-auto");
    show(0);
  }

  var wrap = document.querySelector(".abx__tabs");
  if (!wrap) return;

  var list = wrap.querySelector(".abx__tablist");
  var tabs = Array.prototype.slice.call(wrap.querySelectorAll(".abx__tab"));

  list.setAttribute("role", "tablist");
  tabs.forEach(function (tab) {
    var panel = document.getElementById(tab.dataset.panel);
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", panel.id);
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", tab.id);
  });

  function select(index) {
    tabs.forEach(function (tab, i) {
      var on = i === index;
      tab.setAttribute("aria-selected", String(on));
      tab.tabIndex = on ? 0 : -1;
      document.getElementById(tab.dataset.panel).classList.toggle("is-active", on);
    });
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener("click", function () {
      select(i);
    });
    tab.addEventListener("keydown", function (e) {
      var next;
      if (e.key === "ArrowRight") next = (i + 1) % tabs.length;
      else if (e.key === "ArrowLeft") next = (i - 1 + tabs.length) % tabs.length;
      else return;
      e.preventDefault();
      select(next);
      tabs[next].focus();
    });
  });

  wrap.classList.add("is-tabbed");
  select(0);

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