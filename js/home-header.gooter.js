/* ==========================================================================
   TECHNOMECH – HEADER, MOBILE NAV & FOOTER  
   ========================================================================== */

/* =========================================================
    INITIALIZATION
========================================================= */



(function () {
  "use strict";

  AOS.init({
  offset: 150,
  delay: 100,
  duration: 400,
  easing: "ease",
  once: false,
  mirror: false,
  anchorPlacement: "top-bottom",
});


  if (window.__technomechShellInit) return;
  window.__technomechShellInit = true;

  var THEME_KEY = "technomech-theme";

  var root = document.documentElement;
  var mqDark = window.matchMedia("(prefers-color-scheme: dark)");
  var mqFine = window.matchMedia("(hover: hover) and (pointer: fine)");
  var mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  var mqDesktopNav = window.matchMedia("(min-width: 992px)");

  /* Safari < 14 only supports addListener */
  function onMediaChange(mq, handler) {
    if (mq.addEventListener) mq.addEventListener("change", handler);
    else if (mq.addListener) mq.addListener(handler);
  }

  function ready(fn) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn);
    } else {
      fn();
    }
  }

  ready(function () {
    var header = document.getElementById("siteHeader");
    var footer = document.getElementById("siteFooter");

    initTheme();
    initMobileNav();
    initActiveLink();
    initScrollEffects();
    initGlow(header);
    initGlow(footer);
    initFooter();

    /* ------------------------------------------------------------------
       THEME  (uses the existing data-theme="light|dark" on <html>)
       The inline script in <head> already set the initial theme.
    ------------------------------------------------------------------ */
    function initTheme() {
      var toggles = Array.prototype.slice.call(
        document.querySelectorAll(".js-theme-toggle")
      );
      var switchTimer = 0;

      function readStored() {
        try {
          var v = localStorage.getItem(THEME_KEY);
          return v === "light" || v === "dark" ? v : null;
        } catch (e) {
          return null;
        }
      }

      function store(value) {
        try {
          localStorage.setItem(THEME_KEY, value);
        } catch (e) {}
      }

      function current() {
        return root.getAttribute("data-theme") === "dark" ? "dark" : "light";
      }

      function syncToggles(theme) {
        toggles.forEach(function (btn) {
          btn.setAttribute(
            "aria-label",
            theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
          );
        });
      }

      function apply(theme) {
        root.setAttribute("data-theme", theme);
        syncToggles(theme);
      }

      /* Make sure a valid theme is present even if the head script was skipped */
      apply(readStored() || (mqDark.matches ? "dark" : "light"));

      toggles.forEach(function (btn) {
        btn.addEventListener("click", function () {
          var next = current() === "dark" ? "light" : "dark";

          if (!mqReduced.matches) {
            root.classList.add("theme-switching");
            window.clearTimeout(switchTimer);
            switchTimer = window.setTimeout(function () {
              root.classList.remove("theme-switching");
            }, 450);
          }

          apply(next);
          store(next);
        });
      });

      /* Follow the system theme only while the visitor has not chosen one */
      onMediaChange(mqDark, function (e) {
        if (!readStored()) apply(e.matches ? "dark" : "light");
      });
    }

    /* ------------------------------------------------------------------
       NAV  (ONE <nav id="siteNav">: inline bar on desktop, slide-in drawer
       on mobile. Focus trap, scroll lock, Services accordion.)
    ------------------------------------------------------------------ */
    function initMobileNav() {
      var toggle = document.getElementById("navToggle");
      var panel = document.getElementById("siteNav");
      var overlay = document.getElementById("navOverlay");
      if (!toggle || !panel || !overlay) return;

      var isOpen = false;
      var lastFocused = null;

      function isMobile() {
        return !mqDesktopNav.matches;
      }

      function focusables() {
        var list = Array.prototype.slice
          .call(panel.querySelectorAll("a[href], button:not([disabled])"))
          .filter(function (el) {
            return window.getComputedStyle(el).visibility !== "hidden";
          });
        return [toggle].concat(list);
      }

      function setExpanded(item, on) {
        item.classList.toggle("is-expanded", on);
        var l = item.querySelector(".site-nav__link");
        if (l) l.setAttribute("aria-expanded", on ? "true" : "false");
      }

      /* Off-screen drawer must not be reachable by keyboard / screen readers */
      function syncPanel() {
        if (isMobile() && !isOpen) panel.setAttribute("inert", "");
        else panel.removeAttribute("inert");

        Array.prototype.forEach.call(
          panel.querySelectorAll(".has-dropdown"),
          function (item) {
            var l = item.querySelector(".site-nav__link");
            if (!l) return;
            if (isMobile()) {
              if (!l.hasAttribute("aria-expanded")) l.setAttribute("aria-expanded", "false");
            } else {
              l.removeAttribute("aria-expanded");
              item.classList.remove("is-expanded");
            }
          }
        );
      }

      function open() {
        if (isOpen) return;
        isOpen = true;
        lastFocused = document.activeElement;

        var scrollbar = window.innerWidth - root.clientWidth;
        if (scrollbar > 0) document.body.style.paddingRight = scrollbar + "px";

        root.classList.add("has-mobile-nav");
        panel.classList.add("is-open");
        overlay.classList.add("is-open");
        overlay.setAttribute("aria-hidden", "false");
        toggle.setAttribute("aria-expanded", "true");
        toggle.setAttribute("aria-label", "Close menu");
        syncPanel();

        var first = panel.querySelector(".site-nav__link");
        if (first) first.focus({ preventScroll: true });
      }

      function close(returnFocus) {
        if (!isOpen) return;
        isOpen = false;

        root.classList.remove("has-mobile-nav");
        document.body.style.paddingRight = "";
        panel.classList.remove("is-open");
        overlay.classList.remove("is-open");
        overlay.setAttribute("aria-hidden", "true");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open menu");
        Array.prototype.forEach.call(panel.querySelectorAll(".has-dropdown"), function (i) {
          setExpanded(i, false);
        });
        syncPanel();

        if (returnFocus) {
          var target = lastFocused && document.contains(lastFocused) ? lastFocused : toggle;
          target.focus({ preventScroll: true });
        }
      }

      toggle.addEventListener("click", function () {
        if (isOpen) close(true);
        else open();
      });

      overlay.addEventListener("click", function () {
        close(true);
      });

      panel.addEventListener("click", function (e) {
        if (!isMobile()) return;
        var link = e.target.closest ? e.target.closest("a[href]") : null;
        if (!link) return;

        /* "Services" opens/closes its sub-menu instead of navigating */
        var item = link.parentNode;
        if (item.classList.contains("has-dropdown") && link.classList.contains("site-nav__link")) {
          e.preventDefault();
          var on = !item.classList.contains("is-expanded");
          Array.prototype.forEach.call(panel.querySelectorAll(".has-dropdown"), function (i) {
            setExpanded(i, i === item && on);
          });
          return;
        }
        close(false);
      });

      document.addEventListener("keydown", function (e) {
        if (!isOpen) return;

        if (e.key === "Escape") {
          e.preventDefault();
          close(true);
          return;
        }

        if (e.key === "Tab") {
          var items = focusables();
          var first = items[0];
          var last = items[items.length - 1];

          if (e.shiftKey && document.activeElement === first) {
            e.preventDefault();
            last.focus();
          } else if (!e.shiftKey && document.activeElement === last) {
            e.preventDefault();
            first.focus();
          }
        }
      });

      /* Crossing the breakpoint: tidy up and reset */
      onMediaChange(mqDesktopNav, function () {
        if (isOpen) close(false);
        syncPanel();
      });

      syncPanel();
    }

    /* ------------------------------------------------------------------
       ACTIVE MENU LINK: highlights the page the visitor is on
    ------------------------------------------------------------------ */
    function initActiveLink() {
      /* "/", "/index.html" and "/index" all count as the same page */
      function pageName(path) {
        var last = path.split("/").pop().toLowerCase().replace(/\.html$/, "");
        return last || "index";
      }

      var here = pageName(window.location.pathname);
      var links = document.querySelectorAll(".site-nav__link, .site-nav__sublink");

      Array.prototype.forEach.call(links, function (a) {
        if (pageName(a.pathname) !== here) return;

        a.classList.add("is-active");
        a.setAttribute("aria-current", "page");

        /* on a service page, highlight "Services" too */
        var dropdown = a.closest(".has-dropdown");
        if (dropdown) {
          dropdown.querySelector(".site-nav__link").classList.add("is-active");
        }
      });
    }

    /* ------------------------------------------------------------------
       SCROLL EFFECTS: header state, active link (scroll spy), progress ring
    ------------------------------------------------------------------ */
    function initScrollEffects() {
      var links = Array.prototype.slice.call(
        document.querySelectorAll(".site-nav__link")
      );
      var backToTop = document.getElementById("backToTop");
      var ticking = false;

      /* Only watch sections that actually exist on the page */
      var ids = [];
      links.forEach(function (a) {
        var href = a.getAttribute("href") || "";
        if (href.length > 1 && href.charAt(0) === "#" && ids.indexOf(href.slice(1)) === -1) {
          ids.push(href.slice(1));
        }
      });
      var sections = ids
        .map(function (id) {
          return document.getElementById(id);
        })
        .filter(Boolean);

      function setActive(id) {
        links.forEach(function (a) {
          var on = a.getAttribute("href") === "#" + id;
          a.classList.toggle("is-active", on);
          if (on) a.setAttribute("aria-current", "location");
          else a.removeAttribute("aria-current");
        });
      }

      if ("IntersectionObserver" in window && sections.length) {
        var spy = new IntersectionObserver(
          function (entries) {
            entries.forEach(function (entry) {
              if (entry.isIntersecting) setActive(entry.target.id);
            });
          },
          { rootMargin: "-40% 0px -55% 0px", threshold: 0 }
        );
        sections.forEach(function (section) {
          spy.observe(section);
        });
      }

      function update() {
        var y = window.pageYOffset || root.scrollTop || 0;
        var max = Math.max(root.scrollHeight - window.innerHeight, 1);

        if (header) header.classList.toggle("is-scrolled", y > 24);

        if (backToTop) {
          backToTop.style.setProperty("--progress", Math.min(y / max, 1).toFixed(3));
          backToTop.classList.toggle("is-visible", y > 400);
        }

        if (sections.length) {
          if (y < 80 && document.getElementById("home")) {
            setActive("home");
          } else if (window.innerHeight + y >= root.scrollHeight - 4) {
            setActive(sections[sections.length - 1].id);
          }
        }

        ticking = false;
      }

      function onScroll() {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(update);
      }

      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll, { passive: true });
      update();
    }

    /* ------------------------------------------------------------------
       CURSOR GLOW (header + footer share this)
       Smoothly follows a real mouse; disabled for touch and reduced motion
       (CSS then shows a static glow instead).
    ------------------------------------------------------------------ */
    function initGlow(host) {
      if (!host) return;

      var cur = { x: 0, y: 0 };
      var tgt = { x: 0, y: 0 };
      var raf = 0;
      var inside = false;

      function canTrack(e) {
        return e.pointerType === "mouse" && mqFine.matches && !mqReduced.matches;
      }

      function paint() {
        var r = host.getBoundingClientRect();
        host.style.setProperty("--mx", (cur.x - r.left).toFixed(1) + "px");
        host.style.setProperty("--my", (cur.y - r.top).toFixed(1) + "px");
      }

      function frame() {
        cur.x += (tgt.x - cur.x) * 0.09;
        cur.y += (tgt.y - cur.y) * 0.09;
        paint();

        var settled =
          Math.abs(tgt.x - cur.x) < 0.2 && Math.abs(tgt.y - cur.y) < 0.2;

        if (inside || !settled) raf = window.requestAnimationFrame(frame);
        else raf = 0;
      }

      function start() {
        if (!raf) raf = window.requestAnimationFrame(frame);
      }

      host.addEventListener("pointerenter", function (e) {
        if (!canTrack(e)) return;
        inside = true;
        cur.x = tgt.x = e.clientX;
        cur.y = tgt.y = e.clientY;
        paint();
        host.classList.add("is-glow-active");
        start();
      });

      host.addEventListener("pointermove", function (e) {
        if (!canTrack(e)) return;
        if (!inside) {
          inside = true;
          cur.x = e.clientX;
          cur.y = e.clientY;
          host.classList.add("is-glow-active");
        }
        tgt.x = e.clientX;
        tgt.y = e.clientY;
        start();
      });

      host.addEventListener("pointerleave", function () {
        inside = false;
        host.classList.remove("is-glow-active");
      });
    }

    /* ------------------------------------------------------------------
       FOOTER: scroll reveal, year, back-to-top
    ------------------------------------------------------------------ */
    function initFooter() {
      if (!footer) return;

      var year = document.getElementById("footerYear");
      if (year) year.textContent = String(new Date().getFullYear());

      var items = footer.querySelectorAll("[data-reveal]");
      if (items.length && "IntersectionObserver" in window && !mqReduced.matches) {
        footer.classList.add("has-reveal");

        var io = new IntersectionObserver(
          function (entries, observer) {
            entries.forEach(function (entry) {
              if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                observer.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.15 }
        );

        Array.prototype.forEach.call(items, function (item) {
          io.observe(item);
        });
      }

      var backToTop = document.getElementById("backToTop");
      if (backToTop) {
        backToTop.addEventListener("click", function () {
          window.scrollTo({
            top: 0,
            left: 0,
            behavior: mqReduced.matches ? "auto" : "smooth"
          });
        });
      }
    }
  });
})();