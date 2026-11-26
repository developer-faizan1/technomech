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