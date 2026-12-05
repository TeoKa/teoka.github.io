import { GUILD_IMAGES } from './tiles-config.js';
import { warScoresUrl } from './war-story-links.js';

const element = (tag, text) => {
  const node = document.createElement(tag);
  if(text !== undefined) node.textContent = text;
  return node;
};

export function renderGuildWarsTile(container, snapshot, guild){
  container.replaceChildren();
  container.classList.add('npgw-guild-wars');
  const wars = [...(snapshot.wars?.official || []), ...(snapshot.wars?.sideQuest || [])]
    .filter(war => war.games?.length && war.armies.some(army => army.includes(guild)))
    .sort((a, b) => b.earliestMatch - a.earliestMatch);
  if(!wars.length){
    const it = element('p', 'Nessuna Guerra disputata.');
    it.lang = 'it';
    const en = element('p', 'No Wars played yet.');
    en.lang = 'en';
    container.append(it, en);
    return;
  }
  const viewport = element('div');
  viewport.className = 'npgw-guild-wars-scroll';
  viewport.tabIndex = 0;
  viewport.setAttribute('role', 'region');
  viewport.setAttribute('aria-label', guild + ' · Guerre / Wars');
  const list = element('ul');
  for(const war of wars){
    const item = element('li');
    const heading = element('span', war.chapter);
    heading.className = 'npgw-guild-wars-title';
    heading.title = war.chapter;
    const date = element('span', war.games[0]?.date || '');
    date.className = 'npgw-guild-wars-date';
    const matchup = element('span');
    matchup.className = 'npgw-guild-wars-armies';
    war.armies.forEach((army, index) => {
      if(index) matchup.append(element('span', 'VS'));
      const group = element('span');
      group.className = 'npgw-guild-wars-army';
      for(const name of army){
        const badge = element('span');
        badge.className = 'npgw-guild-wars-badge';
        badge.title = name;
        const image = element('img');
        image.src = GUILD_IMAGES[name];
        image.alt = name;
        image.loading = 'lazy';
        image.addEventListener('error', () => badge.replaceChildren(element('span', name)));
        badge.append(image);
        group.append(badge);
      }
      matchup.append(group);
    });
    const score = element('strong', war.score.join(' – '));
    const link = element('a');
    link.className = 'npgw-war-story-link';
    link.href = warScoresUrl(war.chapter);
    const it = element('span', 'Risultati della Guerra');
    it.lang = 'it';
    const en = element('span', 'War results');
    en.lang = 'en';
    link.append(it, en);
    item.append(date, heading, matchup, score, link);
    list.append(item);
  }
  viewport.append(list);
  container.append(viewport);
}
