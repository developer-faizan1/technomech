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


