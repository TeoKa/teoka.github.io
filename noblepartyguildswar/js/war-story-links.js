/** Collegamenti tra guerre e racconti, ricavati dal JSON editoriale esistente. */
let indexPromise;
const stories=()=>indexPromise??=fetch(new URL('../racconti/racconti.json',import.meta.url))
  .then(response=>{if(!response.ok)throw Error(`HTTP ${response.status}`);return response.json();})
  .then(data=>data.stories||[]).catch(()=>[]);
const link=(href,it,en)=>{
  const a=document.createElement('a');a.className='npgw-war-story-link';a.href=href;
  const first=document.createElement('span');first.lang='it';first.textContent=it;
  const second=document.createElement('span');second.lang='en';second.textContent=en;
  a.append(first,second);return a;
};
export const warScoresUrl=chapter=>`guerre.html?war=${encodeURIComponent(chapter)}#guerre`;
export const chapterStoryUrl=story=>`${story.scope}.html?chapter=${encodeURIComponent(story.chapter)}${story.scope==='leggende'?`&author=${encodeURIComponent(story.author)}`:''}#npgw-story-index`;
export function attachWarLinks(host,chapter,{scores=true,videos=false}={}){
  if(!chapter)return;
  const bar=document.createElement('div');bar.className='npgw-war-story-links';
  if(scores)bar.append(link(warScoresUrl(chapter),'Risultati della Guerra','War results'));
  host.append(bar);
  stories().then(all=>{
    if(!bar.isConnected)return;
    for(const story of all.filter(s=>s.type==='guerra'&&s.chapter===chapter)){
      const isChronicle=story.scope==='chronicles';
      bar.append(link(chapterStoryUrl(story),isChronicle?'Leggi Chronicles':`Leggende · ${story.author}`,isChronicle?'Read Chronicles':`Legends · ${story.author}`));
    }
    if(videos){
      const seen = new Set();
      const available = all.filter(story => story.type === 'guerra' && story.chapter === chapter)
        .flatMap(story => story.videos || []);
      for(const video of available){
        let destination;
        try { destination = new URL(video.url); } catch { continue; }
        if(!['https:', 'http:'].includes(destination.protocol) || seen.has(destination.href)) continue;
        seen.add(destination.href);
        const name = video.nome || 'Video';
        const highlights = /highlight/i.test(name);
        const button = link(destination.href, highlights ? '▶ Highlights' : '▶ ' + name, highlights ? '▶ Highlights' : '▶ ' + name);
        button.target = '_blank';
        button.rel = 'noopener noreferrer';
        bar.append(button);
      }
    }
    if(!bar.children.length)bar.remove();
  });
}
