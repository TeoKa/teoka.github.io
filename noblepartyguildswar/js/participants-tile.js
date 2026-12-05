import { COLORS, MAIN_LEADERS, playerImagePath } from './tiles-config.js';
import { playerFullName } from './players-registry.js';

const playerUrl = shortName => `scores.html?player=${encodeURIComponent(shortName)}#consulta-giocatore`;

const el = (tag, className, value) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (value !== undefined) node.textContent = value;
  return node;
};

/** Elenco senza selettore: solo i giocatori presenti nel JSON dei risultati. */
export function renderParticipantsTile(container, snapshot) {
  container.replaceChildren();
  const players = new Map();
  for (const [shortName, data] of Object.entries(snapshot.players ?? {})) {
    const previous = players.get(shortName) ?? {};
    players.set(shortName, { ...previous, class: data.class ?? previous.class });
  }
  const groups = [
    { id: 'principali', label: 'Leaders Principali', en: 'Main Leaders', members: [] },
    { id: 'leader', label: 'Leaders', en: 'Leaders', members: [] },
    { id: 'mercenari', label: 'Mercenari', en: 'Mercenaries', members: [] },
  ];
  for (const [shortName, data] of players) {
    const group = Object.hasOwn(MAIN_LEADERS, shortName) ? groups[0]
      : data.class === 'Leader' ? groups[1] : groups[2];
    group.members.push({ shortName, name: playerFullName(shortName) });
  }
  for (const group of groups) {
    group.members.sort((a, b) => a.name.localeCompare(b.name, 'it'));
    const section = el('section', 'npgw-participants-group');
    const heading = el('h3', 'npgw-participants-heading');
    const it = el('span', '', `${group.label} (${group.members.length})`);
    it.lang = 'it';
    const en = el('span', '', `${group.en} (${group.members.length})`);
    en.lang = 'en';
    heading.append(it, en);
    const list = el('div', 'npgw-participants-list');
    for (const member of group.members) {
      const card = el('div', 'npgw-participant');
      const avatar = el('span', 'npgw-player-avatar npgw-participant-avatar');
      const guild=MAIN_LEADERS[member.shortName];
      avatar.dataset.playerRole=guild?'principal':players.get(member.shortName)?.class==='Leader'?'leader':'mercenario';
      if(guild)avatar.style.setProperty('--portrait-border-color',COLORS[guild]);
      const fallback = el('span', 'npgw-avatar-placeholder', '♟');
      const portrait = el('img', 'npgw-participant-face');
      portrait.alt = '';
      portrait.loading = 'lazy';
      portrait.addEventListener('error', () => portrait.remove(), { once: true });
      portrait.src = playerImagePath(member.shortName);
      const link = el('a', 'npgw-participant-name', member.name);
      link.href = playerUrl(member.shortName);
      card.classList.add('npgw-participant-clickable');
      card.tabIndex = 0;
      card.setAttribute('role','link');
      const scoresUrl=playerUrl(member.shortName);
      card.setAttribute('aria-label',`Consulta giocatore ${member.name}`);
      card.addEventListener('click',event=>{if(event.target.closest('a'))return;location.href=scoresUrl;});
      card.addEventListener('keydown',event=>{if(event.target===card&&(event.key==='Enter'||event.key===' ')){event.preventDefault();location.href=scoresUrl;}});
      avatar.append(fallback, portrait);
      card.append(avatar, link);
      list.append(card);
    }
    section.append(heading, list);
    container.append(section);
  }
}
