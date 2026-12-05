// Supporta i collegamenti già condivisi alle sezioni trasferite.
(() => {
  const moved = new Set(['MathJax-script', 'calcolo', 'performance']);
  let id;
  try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
  if(!moved.has(id)) return;
  const destination = new URL('punti-performance.html', location.href);
  destination.search = location.search;
  destination.hash = location.hash;
  location.replace(destination.href);
})();
