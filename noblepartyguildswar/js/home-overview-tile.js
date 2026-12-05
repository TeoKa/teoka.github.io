/** Indicatore sintetico per la homepage: utilizza il medesimo snapshot delle altre tile. */
export function renderHomeOverviewTile(container,snapshot){
  container.replaceChildren();
  container.classList.add('npgw-home-overview');
  const official=snapshot.wars?.official||[];
  const done=official.filter(w=>w.played).length;
  const total=official.length;
  const card=document.createElement('div');card.className='npgw-home-progress-card';
  const count=document.createElement('strong');count.textContent=`${done} / ${total}`;
  const text=document.createElement('div');
  const it=document.createElement('span');it.lang='it';it.textContent='Guerre ufficiali completate';
  const en=document.createElement('span');en.lang='en';en.textContent='Official wars completed';
  text.append(it,en);
  const track=document.createElement('div');track.className='npgw-home-progress-track';
  const fill=document.createElement('div');fill.className='npgw-home-progress-fill';fill.style.width=`${total?100*done/total:0}%`;track.append(fill);
  const link=document.createElement('a');link.href='campionato.html';link.className='npgw-home-action';
  const linkIt=document.createElement('span');linkIt.lang='it';linkIt.textContent='Esplora il Campionato';
  const linkEn=document.createElement('span');linkEn.lang='en';linkEn.textContent='Explore the Championship';link.append(linkIt,linkEn);
  card.append(count,text,track,link);container.append(card);
}
