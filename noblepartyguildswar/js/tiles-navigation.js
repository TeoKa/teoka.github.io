/** Navigazione fra tile NPGW, nella stessa pagina oppure fra pagine diverse. */
const defaults = {
  'guild-ranking': { target: '#classifica-gilde', page: 'scores.html' },
  category: { target: '#consulta-award', page: 'scores.html' },
  player: { target: '#consulta-giocatore', page: 'scores.html' },
  compare: { target: '#consulta-giocatore', page: 'scores.html' },
  guild: { target: '#consulta-classifica-gilde', page: 'scores.html' },
  'guild-compare': { target: '#consulta-classifica-gilde', page: 'scores.html' },
};

function config(kind) {
  const navigation=globalThis.NPGW_TILE_NAVIGATION||{};
  const fallback=kind==='compare'?'player':kind==='guild-compare'?'guild':kind;
  const configured=(fallback!==kind?navigation[fallback]:null)||navigation[kind]||{};
  const base = { ...defaults[kind], ...configured };
  if (!configured.page && location.pathname.endsWith('-offline.html')) {
    base.page = defaults[kind].page.replace('.html', '-offline.html');
  }
  return base;
}

function params(kind, player) {
  if(kind==='guild-ranking')return {};
  return kind === 'compare' ? { first: player,mode:'compare' } :
    kind === 'guild-compare' ? { firstGuild:player,mode:'compare' } :
    kind === 'guild' ? { guild: player } : kind === 'category' ? { award: player } : { player };
}

export function tileDestination(kind, player) {
  const { page, target } = config(kind);
  const url = new URL(page, location.href);
  for (const [key, value] of Object.entries(params(kind, player))) url.searchParams.set(key, value);
  if (target?.startsWith('#')) url.hash = target;
  return url.href;
}

function localHost(kind) {
  const { target } = config(kind);
  const configured = target ? document.querySelector(target) : null;
  const compatible=kind==='compare'?'player':kind==='guild-compare'?'guild':kind==='category'?'award':kind;
  return [kind,compatible].includes(configured?.dataset.npgwTile) ? configured :
    document.querySelector(`[data-npgw-tile="${compatible}"]`)||document.querySelector(`[data-npgw-tile="${kind}"]`);
}

export function selectTilePlayer(host, kind, player) {
  // Apri anche la sezione Scores se l’utente l’aveva compressa.
  document.dispatchEvent(new CustomEvent('npgw:reveal-section', { detail: { id: host.id } }));
  if(kind==='guild-ranking'){
    host.scrollIntoView({ behavior: 'smooth', block: 'start' });return true;
  }
  if(host.npgwCompositeController)return host.npgwCompositeController.navigate(kind,player);
  const first = host.querySelector('[data-npgw-select="first"]');
  if (!first || ![...first.options].some(option => option.value === player)) return false;
  first.value = player;
  if (kind === 'compare') {
    const second = host.querySelector('[data-npgw-select="second"]');
    if (second && second.value === player) {
      const different = [...second.options].find(option => option.value !== player);
      if (different) second.value = different.value;
    }
  }
  first.dispatchEvent(new Event('change', { bubbles: true }));
  host.scrollIntoView({ behavior: 'smooth', block: 'start' });
  return true;
}

export function tileActionLink(label, kind, player) {
  const link = document.createElement('a');
  link.className = 'npgw-action-link';
  link.textContent = label;
  link.href = tileDestination(kind, player);
  link.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const source=link.closest('[data-npgw-tile]');
    if(source?.npgwCompositeController){
      const requested=new CustomEvent('npgw:local-navigation',{bubbles:true,cancelable:true,detail:{kind,entity:player}});
      source.dispatchEvent(requested);
      if(requested.defaultPrevented){event.preventDefault();return;}
    }
    const host = localHost(kind);
    if (!host || !selectTilePlayer(host, kind, player)) return;
    event.preventDefault();
  });
  return link;
}
