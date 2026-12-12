import { getNpgwSnapshot } from './tiles-loader.js';
import { COLORS, GUILD_IMAGES } from './tiles-config.js';
import { tileActionLink } from './tiles-navigation.js';
import { warScoresUrl } from './war-story-links.js';

const element = (tag, className, text) => {
  const node = document.createElement(tag);
  if(className) node.className = className;
  if(text !== undefined) node.textContent = text;
  return node;
};

function localized(tag, it, en, className){
  const node = element(tag, className);
  for(const [language, text] of [['it', it], ['en', en]]){
    const span = element('span', '', text);
    span.lang = language;
    node.append(span);
  }
  return node;
}

function dateStamp(value){
  const parts = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value || '');
  return parts ? Number(parts[3] + parts[2] + parts[1]) : 0;
}

export function latestWar(snapshot){
  return [...(snapshot.wars?.official || []), ...(snapshot.wars?.sideQuest || [])]
    .filter(war => war.games?.length)
    .sort((a, b) => Math.max(...b.games.map(game => dateStamp(game.date))) -
      Math.max(...a.games.map(game => dateStamp(game.date))) ||
      b.earliestMatch - a.earliestMatch)[0];
}

export function latestStory(stories){
  return stories.filter(story => ['chronicles', 'leggende'].includes(story.scope) && story.id && story.date)
    .sort((a, b) => b.date.localeCompare(a.date) ||
      Number(b.scope === 'chronicles') - Number(a.scope === 'chronicles'))[0];
}

export function storyDestination(story){
  const query = new URLSearchParams({story: story.id});
  if(story.scope === 'leggende') query.set('author', story.author);
  return story.scope + '.html?' + query + '#npgw-story-index';
}

export function renderLatestWar(host, snapshot, actionHost = host){
  host.replaceChildren(localized('h2', 'Ultima Guerra', 'Latest War'));
  if(actionHost !== host) actionHost.replaceChildren();
  const war = latestWar(snapshot);
  if(!war){
    host.append(localized('p', 'Nessuna Guerra disputata.', 'No Wars played yet.'));
    return;
  }
  host.append(element('h3', '', war.chapter));
  const game = [...war.games].sort((a, b) => dateStamp(b.date) - dateStamp(a.date))[0];
  host.append(element('p', '', game.date || ''));
  const matchup = element('div', 'npgw-home-war-armies npgw-campaign-versus');
  war.armies.forEach((army, index) => {
    if(index) matchup.append(element('span', 'npgw-campaign-vs', 'VS'));
    const group = element('div', 'npgw-home-war-army npgw-campaign-army');
    for(const guild of army){
      const badge = tileActionLink('', 'guild', guild);
      badge.className = 'npgw-home-war-guild';
      badge.setAttribute('aria-label', `Consulta Gilda: ${guild}`);
      badge.title = guild;
      const image = element('img');
      image.src = GUILD_IMAGES[guild];
      image.alt = '';
      image.addEventListener('error', () => image.remove());
      const name = element('span', 'npgw-home-war-guild-name', guild);
      name.style.color = COLORS[guild] || 'inherit';
      badge.append(image, name);
      group.append(badge);
    }
    matchup.append(group);
  });
  const link = localized('a', 'Risultati della Guerra', 'War results', 'npgw-home-action');
  link.href = warScoresUrl(war.chapter);
  const result = element('div', 'npgw-campaign-slot-result');
  result.append(element('strong', 'npgw-home-war-score npgw-campaign-score', war.score.join(' – ')));
  host.append(matchup, result);
  actionHost.append(link);
}

export function renderRelatedStories(host, stories, latest){
  host.replaceChildren();
  if(latest.type !== 'guerra' || !latest.chapter) return;
  const seen = new Set([latest.id]);
  for(const story of stories){
    if(story.type !== 'guerra' || story.chapter !== latest.chapter ||
      !['chronicles', 'leggende'].includes(story.scope) || !story.id || seen.has(story.id)) continue;
    seen.add(story.id);
    const title = story.scope === 'leggende' ? 'Leggende · ' + story.author : 'Chronicles';
    const english = story.scope === 'leggende' ? 'Legends · ' + story.author : 'Chronicles';
    const button = localized('a', title, english, 'npgw-home-action');
    button.href = storyDestination(story);
    button.title = story.title;
    host.append(button);
  }
}

export async function mountHomeHighlights(root = document){
  const warHost = root.querySelector('[data-npgw-home-latest-war]');
  const storyLink = root.querySelector('[data-npgw-home-latest-story]');
  const warTask = async () => {
    if(!warHost) return;
    try {
      renderLatestWar(warHost, await getNpgwSnapshot(), root.querySelector('[data-npgw-home-war-action]') || warHost);
    } catch {
      warHost.replaceChildren(localized('h2', 'Ultima Guerra', 'Latest War'),
        localized('p', 'Risultati non disponibili.', 'Results unavailable.'));
      const link = localized('a', 'Apri Guerre', 'Open Wars', 'npgw-home-action');
      link.href = 'guerre.html';
      warHost.append(link);
    } finally {
      warHost.setAttribute('aria-busy', 'false');
    }
  };
  const storyTask = async () => {
    if(!storyLink) return;
    try {
      const response = await fetch(new URL('../racconti/racconti.json', import.meta.url));
      if(!response.ok) throw new Error('Story index unavailable');
      const data = await response.json();
      const story = latestStory(data.stories || []);
      if(!story) return;
      storyLink.href = storyDestination(story);
      storyLink.title = story.title + (story.author ? ' · ' + story.author : '');
      const related = root.querySelector('[data-npgw-home-related-stories]');
      if(related) renderRelatedStories(related, data.stories || [], story);
    } catch {
      // The static Chronicles link remains usable when the story index is unavailable.
    }
  };
  await Promise.allSettled([warTask(), storyTask()]);
}
