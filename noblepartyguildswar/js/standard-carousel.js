/** Adattatore di contenuti: usa esclusivamente il carosello episodes di main.js. */
export function standardCarousel(items,label='Slides') {
  const rail=document.createElement('div');rail.className='episodes npgw-card-rail';
  rail.setAttribute('role','group');rail.setAttribute('aria-label',label);
  for(const item of items){item.classList.add('episode');rail.append(item);}
  const controls=document.createElement('div');controls.className='controls';
  for(const [cls,text,action]of [['prev','❮','prevEp'],['next','❯','nextEp']]){
    const button=document.createElement('button');button.type='button';button.className=cls;
    button.textContent=text;button.setAttribute('aria-label',cls==='prev'?'Previous':'Next');
    button.addEventListener('click',()=>globalThis[action]?.(button));controls.append(button);
  }
  rail.append(controls);
  queueMicrotask(()=>globalThis.initEpisodeRails?.());
  return rail;
}
