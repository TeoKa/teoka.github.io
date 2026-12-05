// Conserva i link già condivisi verso i tabellini in Scores.
(() => {
  const current = new URL(location.href);
  if(current.hash === '#errata-corrige'){
    const destination = new URL('guerre.html#errata-corrige', current);
    location.replace(destination.href);
    return;
  }
  if (!current.searchParams.has('war') && !['#guerre', '#tabellino-guerra'].includes(current.hash)) return;
  const destination = new URL('guerre.html', current);
  destination.search = current.search;
  destination.hash = '#guerre';
  location.replace(destination.href);
})();
