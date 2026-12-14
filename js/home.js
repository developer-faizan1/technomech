/* Home page animations. Content stays visible if this script fails. */
(function () {
  if (!("IntersectionObserver" in window) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.documentElement.classList.add("tm-anim");

  function count(el) {
    var end = Number(el.dataset.count), start = null;
    requestAnimationFrame(function step(now) {
      if (start === null) start = now;
      var p = Math.min((now - start) / 1800, 1);
      el.textContent = Math.round(end * (1 - Math.pow(1 - p, 3))) + "+";
      if (p < 1) requestAnimationFrame(step);
    });
  }

  document.querySelectorAll("[data-count]").forEach(function (el) { el.textContent = "0+"; });

  // Observe the unclipped wrappers; their children do the animating.
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add("is-in");
      e.target.querySelectorAll("[data-count]").forEach(count);
      io.unobserve(e.target);
    });
  }, { threshold: 0.15 });

  document.querySelectorAll("[data-anim]").forEach(function (group) {
    Array.prototype.forEach.call(group.querySelectorAll("li, .tm-frame"), function (child, i) {
      child.style.setProperty("--d", i * 0.12 + "s");
    });
    io.observe(group);
  });

  // About parallax
  var media = document.querySelector(".tm-about__media"), queued = false;
  function parallax() {
    queued = false;
    var r = media.getBoundingClientRect();
    var p = (r.top + r.height / 2 - innerHeight / 2) / innerHeight;
    media.style.setProperty("--shift", Math.max(-1, Math.min(1, p)) * 36 + "px");
  }
  if (media) {
    addEventListener("scroll", function () {
      if (!queued) { queued = true; requestAnimationFrame(parallax); }
    }, { passive: true });
    parallax();
  }
})();