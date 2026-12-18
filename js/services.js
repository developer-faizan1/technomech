/* ==========================================================================
   MECHANICAL SERVICES PAGE
   - hides placeholder images that have not been added yet (no broken icons)
   - marks "Services" as the active item in the header
   ========================================================================== */
(function () {
  "use strict";

  function ready(fn) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn);
    } else {
      fn();
    }
  }

  ready(function () {
    /* Missing images: hide the broken-image icon, keep the soft placeholder behind it */
    document.querySelectorAll(".ms img").forEach(function (img) {
      function hide() {
        img.classList.add("is-missing");
      }

      if (img.complete && img.naturalWidth === 0) hide();
      img.addEventListener("error", hide);
      img.addEventListener("load", function () {
        img.classList.remove("is-missing");
      });
    });

    /* Smooth 3D tilt on the service cards (mouse only, skipped for reduced motion) */
    var canTilt =
      window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (canTilt) {
      var MAX_TILT = 8; /* degrees */
      var EASE = 0.12; /* 0-1, lower = smoother / slower */

      document.querySelectorAll(".sv-card").forEach(function (card) {
        var tx = 0, ty = 0; /* target rotation */
        var cx = 0, cy = 0; /* current rotation */
        var raf = null;

        function frame() {
          cx += (tx - cx) * EASE;
          cy += (ty - cy) * EASE;
          card.style.setProperty("--rx", cx.toFixed(3) + "deg");
          card.style.setProperty("--ry", cy.toFixed(3) + "deg");

          if (Math.abs(tx - cx) < 0.01 && Math.abs(ty - cy) < 0.01) {
            raf = null;
            if (tx === 0 && ty === 0) card.classList.remove("is-tilting");
            return;
          }
          raf = requestAnimationFrame(frame);
        }

        function run() {
          if (!raf) raf = requestAnimationFrame(frame);
        }

        card.addEventListener("pointermove", function (e) {
          var r = card.getBoundingClientRect();
          var px = (e.clientX - r.left) / r.width - 0.5; /* -0.5 .. 0.5 */
          var py = (e.clientY - r.top) / r.height - 0.5;
          ty = px * MAX_TILT * 2;
          tx = -py * MAX_TILT * 2;
          card.classList.add("is-tilting");
          run();
        });

        card.addEventListener("pointerleave", function () {
          tx = 0;
          ty = 0;
          run();
        });
      });
    }

    /* Active state in the header (Services parent + Mechanical sublink) */
    var parent = document.querySelector(".has-dropdown > .site-nav__link");
    if (parent) {
      parent.classList.add("is-active");
      parent.setAttribute("aria-current", "page");
    }

    var sub = document.querySelector('.site-nav__sublink[href$="mechanical-services.html"]');
    if (sub) {
      sub.setAttribute("aria-current", "page");
      sub.style.color = "var(--hf-accent)";
    }
  });
})();