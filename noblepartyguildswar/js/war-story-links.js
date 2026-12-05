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
export const warScoresUrl=chapter=>`scores.html?war=${encodeURIComponent(chapter)}#guerre`;
export const chapterStoryUrl=story=>`${story.scope}.html?chapter=${encodeURIComponent(story.chapter)}${story.scope==='leggende'?`&author=${encodeURIComponent(story.author)}`:''}#npgw-story-index`;
export function attachWarLinks(host,chapter,{scores=true}={}){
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
    if(!bar.children.length)bar.remove();
  });
}
