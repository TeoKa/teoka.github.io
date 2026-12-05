/** Schede statiche personaggi: i contenuti non dipendono dal BWA. */
const image = (container, variant, paths) => {
  const frame = document.createElement('div');
  frame.className = `npgw-character-image npgw-character-image--${variant}`;
  const img = document.createElement('img');
  img.alt = '';
  img.loading = 'lazy';
  frame.append(img);
  const attempt = index => {
    if (index >= paths.length) {
      img.remove();
      frame.classList.add('is-placeholder');
      const fallback = document.createElement('span');
      fallback.className = 'npgw-character-image-placeholder';
      fallback.setAttribute('aria-hidden', 'true');
      fallback.textContent = '♟';
      frame.append(fallback);
      return;
    }
    img.onerror = () => attempt(index + 1);
    img.src = paths[index];
  };
  attempt(0);
  container.append(frame);
};

export async function mountCharacterCards(root = document, { filterResults = false } = {}) {
  const cards=[...root.querySelectorAll('[data-npgw-character]')];
  let players = null;
  if(filterResults){
    cards.forEach(card => { card.hidden = true; });
    try {
      const url = new URL('../scores_engine_npgw/snapshots/current.json', import.meta.url);
      const response = await fetch(url);
      if(!response.ok)throw new Error(`HTTP ${response.status}`);
      const snapshot = await response.json();
      players = snapshot.players ?? {};
    } catch(error) {
      const host = root.querySelector('#mercenari') ?? root.querySelector('#leaders');
      if(host){const message=document.createElement('p');message.className='npgw-tile-error';message.textContent='Impossibile verificare i partecipanti dai risultati NPGW.';host.prepend(message);}
      return;
    }
  }
  for (const card of cards) {
    const code = card.dataset.npgwCharacter;
    if(players && !Object.hasOwn(players,code))continue;
    card.hidden = false;
    if (card.dataset.npgwMounted === 'true') continue;
    card.dataset.npgwMounted = 'true';
    const key = code.toLowerCase();
    const gallery = card.querySelector('[data-npgw-character-images]');
    if (!gallery) continue;
    const isLeader = card.dataset.npgwRole === 'main-leader';
    // Stessi bordi della Face della tile Consulta Giocatore.
    // Per i Leader Principali il colore dipende dalla Gilda rappresentata.
    const guildColors = {
      Valore:'#e7c349', Bastione:'#b88c63', Cobra:'#a5af53',
      Sciabola:'#f59a43', Ade:'#b88be5', Aquila:'#77a9fa',
      Valchiria:'#6bd3e3', Pericolo:'#fa747b'
    };
    const mainLeaderGuilds = {
      karmic:'Sciabola', noble:'Valore', baudo:'Aquila', swine:'Ade',
      colt:'Cobra', puffo:'Pericolo', drius:'Valchiria', copter:'Bastione'
    };
    const border = isLeader ? guildColors[mainLeaderGuilds[key]] || '#939AA3'
      : card.dataset.npgwRole === 'leader' ? '#4B5563' : '#939AA3';
    card.style.setProperty('--npgw-character-face-border', border);
    const third = isLeader ? [card.dataset.npgwLegacy].filter(Boolean)
      : [`img/mercenari/${key}.png`, `img/mercenari/${code}.png`, card.dataset.npgwLegacy].filter(Boolean);
    image(gallery, 'face', [`img/faces/${key}.png`, `img/faces/${code}.png`]);
    image(gallery, 'nickname', [`img/nickname/${key}.png`, `img/nickname/${code}.png`]);
    // Artwork al livello della card, non nella galleria in primo piano:
    // evita che copra Face e Nickname quando cambia il layout mobile.
    image(card, 'art', third);
    const jump=document.createElement('a');jump.className='npgw-character-scores-link';
    jump.href=`scores.html?player=${encodeURIComponent(code)}#consulta-giocatore`;
    const it=document.createElement('span');it.lang='it';it.textContent=filterResults?'Vedi statistiche':'Consulta giocatore';
    const en=document.createElement('span');en.lang='en';en.textContent=filterResults?'View statistics':'View player';
    jump.append(it,en);card.querySelector('.npgw-character-description')?.append(jump);
  }
  // Un target inizialmente nascosto (Agorà) non viene raggiunto dallo scroll
  // nativo del browser: esegui il salto dopo aver verificato lo snapshot.
  const jumpToHash = () => {
    const hash=decodeURIComponent(window.location.hash.slice(1));
    const target=hash && root.getElementById(hash);
    if(!target || target.hidden)return;
    target.scrollIntoView({block:'start',behavior:'auto'});
  };
  // Il layout può spostarsi quando finiscono di caricarsi CSS, font e immagini;
  // ripristina la destinazione dopo il rendering senza modificare la card.
  requestAnimationFrame(()=>requestAnimationFrame(jumpToHash));
  window.setTimeout(jumpToHash,250);
  window.setTimeout(jumpToHash,850);
  if(document.readyState!=='complete')window.addEventListener('load',jumpToHash,{once:true});
  if(!root.npgwHashListenerInstalled){
    root.npgwHashListenerInstalled=true;
    window.addEventListener('hashchange',()=>requestAnimationFrame(jumpToHash));
  }
}
