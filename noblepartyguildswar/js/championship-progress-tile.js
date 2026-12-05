/** Progresso del campionato NPGW: legge soltanto il JSON dello snapshot. */
const MATCHES_PER_WAR = 4;
const OFFICIAL_WAR_COUNT = 11;
const SIDE_QUEST_SLOT_COUNT = 40; // 8 Gilde × 5 slot personali.

export function calculateChampionshipProgress(snapshot) {
  const official = snapshot?.wars?.official ?? [];
  const sideQuest = snapshot?.wars?.sideQuest ?? [];
  const officialTotal = Math.max(official.length, OFFICIAL_WAR_COUNT);
  const roadmaps = Object.values(snapshot?.wars?.roadmaps ?? {});
  const allocatedSlots = roadmaps.reduce((sum, item) => sum + (item?.slots?.length ?? 0), 0);
  const sideTotal = allocatedSlots || SIDE_QUEST_SLOT_COUNT;
  const officialPlayed = official.filter(w => w.played).length;
  const sidePlayed = sideQuest.filter(w => w.played).length;
  const officialMatches = official.filter(w => w.played).reduce((sum,w)=>sum+(w.games?.length ?? MATCHES_PER_WAR),0);
  const sideMatches = sideQuest.filter(w => w.played).reduce((sum,w)=>sum+(w.games?.length ?? MATCHES_PER_WAR),0);
  const pct = (played,total) => total ? played / total * 100 : 0;
  return {
    playedMatches: [officialMatches+sideMatches, officialMatches, sideMatches],
    playedWars: [officialPlayed+sidePlayed, officialPlayed, sidePlayed],
    plannedWars: [officialTotal+sideTotal, officialTotal, sideTotal],
    plannedMatches: [(officialTotal+sideTotal)*MATCHES_PER_WAR,officialTotal*MATCHES_PER_WAR,sideTotal*MATCHES_PER_WAR],
    completed: [pct(officialPlayed+sidePlayed,officialTotal+sideTotal),pct(officialPlayed,officialTotal),pct(sidePlayed,sideTotal)]
  };
}

const lang = (it,en) => {
  const a=document.createElement('span');a.lang='it';a.textContent=it;
  const b=document.createElement('span');b.lang='en';b.textContent=en;
  const fragment=document.createDocumentFragment();fragment.append(a,b);return fragment;
};

export function renderChampionshipProgressTile(container,snapshot) {
  const stats=calculateChampionshipProgress(snapshot);
  container.replaceChildren();container.classList.add('npgw-championship-progress');
  const table=document.createElement('table');table.className='npgw-progress-table';
  const thead=document.createElement('thead');const header=document.createElement('tr');
  for (const [it,en] of [
    ['Voce','Item'],['Campagna e Side Quest','Campaign and Side Quests'],
    ['Campagna','Campaign'],['Side Quest','Side Quests']
  ]) {const th=document.createElement('th');th.append(lang(it,en));header.append(th);}
  thead.append(header);table.append(thead);
  const tbody=document.createElement('tbody');
  for(const [key,it,en] of [
    ['playedMatches','Totale Partite Giocate','Total Matches Played'],
    ['playedWars','Totale Guerre Giocate','Total Wars Played'],
    ['plannedWars','Tutte le Guerre NPGW','All NPGW Wars'],
    ['plannedMatches','Tradotto in Partite NPGW','Translated into NPGW Matches'],
    ['completed','Evento Completato al','Event Completed at']
  ]) {
    const tr=document.createElement('tr'),name=document.createElement('th');
    name.scope='row';name.append(lang(it,en));tr.append(name);
    for(const value of stats[key]) {
      const td=document.createElement('td');
      if(key==='completed') {
        td.className='npgw-progress-percent';
        const itVal=`${value.toFixed(2).replace('.',',')}%`, enVal=`${value.toFixed(2)}%`;
        td.append(lang(itVal,enVal));
      } else td.textContent=String(value);
      tr.append(td);
    }
    tbody.append(tr);
  }
  table.append(tbody);container.append(table);
}
