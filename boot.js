/* Runs before first paint: marks JS as available and decides whether to show the loading screen. */
(function () {
  var d = document.documentElement;
  d.classList.add('js');
  try {
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var seen = sessionStorage.getItem('ap_loaded');
    var deep = location.hash.length > 1 || /[?&]noload\b/.test(location.search);
    if (!reduced && !seen && !deep) {
      d.classList.add('is-loading');
      /* Safety net: never leave the loading screen up if app.js fails to load. */
      setTimeout(function () { if (!window.__apAlive) d.classList.remove('is-loading'); }, 4500);
    }
  } catch (e) { /* storage blocked: skip the loading screen */ }
})();
