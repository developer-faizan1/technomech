/* TECHNOMECH cinematic hero: word rotator, mouse + scroll parallax */
(function () {
  var hero = document.querySelector(".cine");
  if (!hero) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  /* 1. Rotating service word */
  var word = hero.querySelector(".cine__word");
  var words = ["Mechanical", "Electrical", "Plumbing", "Fire Safety", "ELV Systems"];
  var index = 0;
  var visible = true;

  setInterval(function () {
    if (!word || !visible || document.hidden) return;
    word.classList.add("is-out");
    setTimeout(function () {
      index = (index + 1) % words.length;
      word.textContent = words[index];
      word.classList.remove("is-out");
    }, 350);
  }, 2600);

  /* 2. Parallax (smoothed with requestAnimationFrame) */
  var target = { x: 0, y: 0, s: 0 };
  var current = { x: 0, y: 0, s: 0 };
  var frame = null;

  function render() {
    var moving = false;
    ["x", "y", "s"].forEach(function (key) {
      var diff = target[key] - current[key];
      if (Math.abs(diff) > 0.001) {
        current[key] += diff * 0.08;
        moving = true;
      }
    });
    hero.style.setProperty("--mx", current.x.toFixed(3));
    hero.style.setProperty("--my", current.y.toFixed(3));
    hero.style.setProperty("--scroll", current.s.toFixed(3));
    frame = moving ? requestAnimationFrame(render) : null;
  }

  function start() {
    if (!frame) frame = requestAnimationFrame(render);
  }

  if (window.matchMedia("(min-width: 992px) and (hover: hover) and (pointer: fine)").matches) {
    hero.addEventListener("pointermove", function (e) {
      target.x = (e.clientX / window.innerWidth - 0.5) * 2;
      target.y = (e.clientY / window.innerHeight - 0.5) * 2;
      start();
    });
  }

  function onScroll() {
    target.s = Math.min(Math.max(window.scrollY / hero.offsetHeight, 0), 1);
    start();
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* 3. Pause animations when the hero is not on screen */
  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      hero.classList.toggle("is-paused", !visible);
    }).observe(hero);
  }
})();