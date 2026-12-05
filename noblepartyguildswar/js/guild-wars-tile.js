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
  const list = element('ul');
  for(const war of wars){
    const item = element('li');
    const heading = element('h3', war.chapter);
    const date = element('p', war.games[0]?.date || '');
    const matchup = element('p', war.armies.map(army => army.join(' + ')).join(' VS '));
    const score = element('strong', war.score.join(' – '));
    const link = element('a');
    link.className = 'npgw-war-story-link';
    link.href = warScoresUrl(war.chapter);
    const it = element('span', 'Apri il tabellino');
    it.lang = 'it';
    const en = element('span', 'Open War results');
    en.lang = 'en';
    link.append(it, en);
    item.append(heading, date, matchup, score, link);
    list.append(item);
  }
  container.append(list);
}
