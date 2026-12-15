/** NPGW: render Markdown, selettori di racconti e carosello Home. */
(()=>{'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lang=()=>document.documentElement.getAttribute('data-lang')==='en'?'en':'it';
const phrase=(it,en)=>lang()==='en'?en:it;
const msg=(it,en)=>{const e=document.createElement('div');e.className='npgw-editor-alert';e.dataset.it=it;e.dataset.en=en;e.textContent=phrase(it,en);return e;};
const make=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const localized=(tag,cls,it,en)=>{const n=make(tag,cls,phrase(it,en));n.dataset.it=it;n.dataset.en=en;return n;};
const url=(base,path)=>base+path.split('/').map(encodeURIComponent).join('/');
const zoomable=img=>{img.classList.add('zoomable');img.tabIndex=0;img.setAttribute('role','button');return img;};
function inline(text){return esc(text).replace(/\*\*(.+?)\*\*/g,'<strong>$1</strong>').replace(/\*([^*\n]+)\*/g,'<em>$1</em>').replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g,(_all,t,u)=>`<a href="${esc(u)}" target="_blank" rel="noopener noreferrer">${t}</a>`);}
function imageNode(src,alt){
  const frame=make('figure','npgw-editor-image');
  const img=zoomable(new Image());img.loading='lazy';img.alt=alt||'';img.src=src;
  img.onerror=()=>frame.replaceChildren(msg(`Immagine non trovata: ${src}. Controllare il percorso.`,`Image not found: ${src}. Check the file path.`));
  frame.append(img);return frame;
}
function episodeCarousel(items){
  // Stessa identica struttura delle pagine Gilde / Regolamento.
  // main.js si occupa di wrap, scroll-snap, frecce e pallini originali.
  const group=make('div','episodes');group.setAttribute('role','group');
  group.append(make('div','episode-number','No. #1'));
  items.forEach(({src,alt,missing})=>{
    const frame=make('figure','episode');
    if(src){
      const img=zoomable(new Image());img.loading='lazy';img.decoding='async';img.alt=alt||'';img.src=src;
      img.onerror=()=>frame.replaceChildren(msg(`Immagine non trovata: ${src}. Controllare il percorso.`,`Image not found: ${src}. Check the file path.`));
      frame.append(img);
    }else frame.append(msg(missing||'Immagine non trovata. Controllare il percorso.',missing||'Image not found. Check the file path.'));
    group.append(frame);
  });
  const controls=make('div','controls');
  const prev=make('button','prev','❮'),next=make('button','next','❯');
  for(const button of [prev,next])button.type='button';
  prev.setAttribute('aria-label','Immagine precedente');next.setAttribute('aria-label','Immagine successiva');
  prev.addEventListener('click',()=>window.prevEp?.(prev));
  next.addEventListener('click',()=>window.nextEp?.(next));
  controls.append(prev,next);group.append(controls);return group;
}
function initializeOriginalCarousels(){
  // I racconti e la galleria arrivano dopo DOMContentLoaded. Lasciamo che
  // main.js monti i suoi caroselli originali anche sui nuovi elementi.
  // Un secondo passaggio al prossimo frame è sicuro: main.js evita i doppi wrap.
  if(typeof window.initEpisodeRails==='function'){
    window.initEpisodeRails();
    window.requestAnimationFrame(()=>window.initEpisodeRails());
  }else{
    document.querySelectorAll('.npgw-editor-selected .episodes, [data-npgw-home-gallery] .episodes')
      .forEach(rail=>{if(!rail.dataset.carouselWarning){rail.dataset.carouselWarning='1';
        rail.before(msg('Carosello non inizializzato: controllare il caricamento di js/main.js.','Carousel not initialized: check js/main.js.'));}});
  }
}
function imagesNode(lines,base){
  const list=lines.map(x=>x.match(/^!\[([^\]]*)\]\(([^)]+)\)$/)).filter(Boolean);
  if(list.length===1)return imageNode(url(base,list[0][2]),list[0][1]);
  return episodeCarousel(list.map(([_,alt,src])=>({src:url(base,src),alt})));
}
function markdown(text,base){
  const body=make('div','npgw-editor-body');
  const lines=String(text||'').split(/\r?\n/);
  for(let i=0;i<lines.length;){
    const current=lines[i].trim();if(!current){i++;continue;}
    if(/^!\[[^\]]*\]\([^)]+\)$/.test(current)){
      const images=[];while(i<lines.length&&/^!\[[^\]]*\]\([^)]+\)$/.test(lines[i].trim()))images.push(lines[i++].trim());
      body.append(imagesNode(images,base));continue;
    }
    const heading=current.match(/^(#{1,4})\s+(.+)$/);
    if(heading){const h=make(heading[1].length<3?'h3':'h4');h.innerHTML=inline(heading[2]);body.append(h);i++;continue;}
    const paragraph=[];
    while(i<lines.length&&lines[i].trim()&&!/^!\[/.test(lines[i].trim())&&!/^#{1,4}\s/.test(lines[i].trim()))paragraph.push(lines[i++].trim());
    if(!paragraph.length){i++;continue;}
    const p=make('p');p.innerHTML=inline(paragraph.join(' '));body.append(p);
  }
  return body;
}
function showProblems(holder,diagnostics){
  const errors=diagnostics?.errors||[];
  if(errors.length){const panel=make('details','npgw-editor-errors');panel.open=true;const summary=make('summary','',phrase('Contenuti non disponibili: controllare i percorsi','Unavailable content: check file paths'));panel.append(summary);errors.forEach(s=>panel.append(msg(s,s)));holder.append(panel);}
}
async function readJson(path){
  const response=await fetch(path,{cache:'no-cache'});if(!response.ok)throw Error(`HTTP ${response.status}: ${path}`);
  return response.json();
}
function storyCard(story){
  const section=make('article','npgw-editor-story');section.id='racconto-'+story.id.replace(/[^a-z0-9]+/gi,'-');
  section.append(make('h2','',story.title||phrase('Titolo non trovato','Title not found')));
  const sub=localized('p','npgw-editor-story-meta',`${story.date||'—'} · ${story.type==='guerra'?'Guerra':'Intermezzo'}`,`${story.date||'—'} · ${story.type==='guerra'?'War':'Interlude'}`);section.append(sub);
  if(story.markdown?.trim())section.append(markdown(story.markdown,story.base));
  else section.append(msg('Testo non disponibile. Controllare racconto.md.','Text unavailable. Check racconto.md.'));
  if(story.videos?.length){const links=make('div','npgw-editor-videos');for(const video of story.videos){const a=make('a','npgw-editor-video','▶ '+video.nome);a.href=video.url;a.target='_blank';a.rel='noopener noreferrer';links.append(a);}section.append(links);}
  const back=localized('button','npgw-editor-back','↑ Torna alla Lista','↑ Back to List');back.type='button';back.addEventListener('click',()=>{document.querySelector('#npgw-story-index')?.scrollIntoView({behavior:'smooth'});});section.append(back);return section;
}
const requestedChapter=new URLSearchParams(location.search).get('chapter');
const requestedAuthor=new URLSearchParams(location.search).get('author');
const requestedStory=new URLSearchParams(location.search).get('story');
const scoresJump=story=>`guerre.html?war=${encodeURIComponent(story.chapter)}#guerre`;
function storyResultLink(story){
  const a=localized('a','npgw-editor-score-link','Risultati della Guerra','War results');
  a.href=scoresJump(story);return a;
}
function indexFor(root,stories,standardCarousel){
  const top=make('div','npgw-editor-toolbar');
  const show=localized('button','','Mostra tutti','Show all'),hide=localized('button','','Nascondi tutti','Hide all');
  show.type=hide.type='button';top.append(show,hide);
  const list=make('div','npgw-editor-index-list'),read=make('div','npgw-editor-selected');
  const summary=make('p','npgw-editor-open-summary');summary.setAttribute('role','status');summary.setAttribute('aria-live','polite');summary.setAttribute('aria-atomic','true');
  root.append(top,list,summary,read);
  const chosen=new Set(),entries=new Map(),opened=new Map();
  const initiallySelected=stories.find(s=>requestedStory?s.id===requestedStory:requestedChapter&&s.type==='guerra'&&s.chapter===requestedChapter);
  if(initiallySelected)chosen.add(initiallySelected.id);
  const renderSelection=()=>{
    for(const story of stories){
      const active=chosen.has(story.id),entry=entries.get(story.id);
      entry.row.classList.toggle('selected',active);entry.input.checked=active;entry.marker.textContent=active?'✓':'+';
      if(!active&&opened.has(story.id)){opened.get(story.id).remove();opened.delete(story.id);}
    }
    let previous=null;
    for(const story of stories)if(chosen.has(story.id)){
      let card=opened.get(story.id);
      if(!card){card=storyCard(story);opened.set(story.id,card);}
      const next=previous?previous.nextSibling:read.firstChild;
      if(next!==card)read.insertBefore(card,next);
      previous=card;
    }
    summary.replaceChildren();
    if(!chosen.size)summary.append(localized('span','','Nessun racconto aperto. Usa + per scegliere cosa leggere.','No stories open. Use + to choose what to read.'));
    else{
      summary.append(localized('strong','',`Racconti aperti (${chosen.size}): `,`Open stories (${chosen.size}): `));
      let index=0;
      for(const story of stories)if(chosen.has(story.id)){
        if(index++)summary.append(document.createTextNode(', '));
        const jump=make('a','',story.title);jump.href='#'+opened.get(story.id).id;
        summary.append(jump);
      }
    }
    initializeOriginalCarousels();
  };
  const rows=stories.map(story=>{
    const row=make('div','npgw-editor-entry');
    const label=make('label','npgw-editor-entry-label');
    const input=document.createElement('input');input.type='checkbox';input.checked=chosen.has(story.id);
    input.addEventListener('change',()=>{input.checked?chosen.add(story.id):chosen.delete(story.id);renderSelection();});
    const marker=make('span','npgw-editor-entry-marker',chosen.has(story.id)?'✓':'+');marker.setAttribute('aria-hidden','true');
    const copy=make('span','npgw-editor-entry-copy');
    copy.append(make('strong','',story.title),localized('small','',`${story.date||'—'} · ${story.type==='guerra'?'Guerra':'Intermezzo'}`,`${story.date||'—'} · ${story.type==='guerra'?'War':'Interlude'}`));
    label.append(input,marker,copy);row.append(label);
    if(story.videos?.length){const buttons=make('div','npgw-editor-videos');story.videos.forEach(v=>{const link=make('a','npgw-editor-video','▶ '+v.nome);link.href=v.url;link.target='_blank';link.rel='noopener noreferrer';buttons.append(link);});row.append(buttons);}
    if(story.type==='guerra')row.append(storyResultLink(story));
    entries.set(story.id,{row,input,marker});return row;
  });
  // Adattatore condiviso: frecce, pallini e scorrimento restano quelli di main.js.
  const rail=standardCarousel(rows,phrase('Scegli un racconto','Choose a story'));
  rail.classList.add('npgw-editor-story-rail');list.append(rail);
  show.onclick=()=>{stories.forEach(s=>chosen.add(s.id));renderSelection();};
  hide.onclick=()=>{chosen.clear();renderSelection();};renderSelection();
  if(initiallySelected)requestAnimationFrame(()=>requestAnimationFrame(()=>{
    const entry=entries.get(initiallySelected.id)?.row;
    if(entry)rail.scrollLeft=entry.offsetLeft-(rail.clientWidth-entry.offsetWidth)/2;
    read.querySelector('.npgw-editor-story')?.scrollIntoView({block:'start'});
  }));
}
async function mountStories(root){
  let data;
  try{data=await readJson('racconti/racconti.json');}
  catch(e){root.append(msg('Impossibile caricare i racconti. Controllare racconti/racconti.json.','Cannot load stories. Check racconti/racconti.json.'));return;}
  const scope=root.dataset.npgwStories;const stories=(data.stories||[]).filter(s=>s.scope===scope);
  // Leggende utilizza sempre la nuova navigazione. I vecchi esempi statici
  // non devono sostituirsi all'indice quando nessun autore ha ancora pubblicato.
  if(scope==='leggende'){
    document.querySelectorAll(root.dataset.legacyTarget).forEach(old=>{old.hidden=true;});
    document.querySelectorAll('.npgw-legend-toc').forEach(n=>{n.hidden=true;});
    document.querySelectorAll('nav a[href^="#autore-"]').forEach(link=>{link.closest('li')?.remove();});
  }
  if(!stories.length){
    root.append(msg(scope==='leggende'?'Nessun autore ha ancora pubblicato racconti.':'Nessun racconto Markdown disponibile. Controllare la cartella racconti.',scope==='leggende'?'No author has published stories yet.':'No Markdown stories available. Check the stories folder.'));
    showProblems(root,data.diagnostics);return;
  }
  document.querySelectorAll(root.dataset.legacyTarget).forEach(old=>{old.hidden=true;});
  let standardCarousel;
  try{({standardCarousel}=await import('./standard-carousel.js'));}
  catch(error){root.append(msg('Impossibile caricare la lista dei racconti.','Cannot load the story list.'));console.error(error);return;}
  if(scope==='chronicles'){
    const noble=make('div','npgw-editor-author npgw-editor-chronicles-author');
    const face=new Image();face.src='img/faces/noble.png';face.alt='';face.onerror=()=>face.replaceWith(make('span','npgw-editor-face-missing','♟'));
    noble.append(face,make('strong','', 'Noble'));root.append(noble);indexFor(root,stories,standardCarousel);
  }else{
    const authors=[...new Set(stories.map(s=>s.author))].sort((a,b)=>a.localeCompare(b,'it'));
    const heading=localized('h2','npgw-editor-select-author','Scegli un autore','Choose an author');
    const faces=make('div','npgw-editor-authors'),selected=make('div','npgw-editor-author-stories');
    root.append(heading,faces,selected);
    let author=null;
    const selectAuthor=name=>{
      author=author===name?null:name;
      faces.querySelectorAll('button').forEach(b=>{
        const active=b.dataset.author===author;
        b.classList.toggle('active',active);
        b.setAttribute('aria-pressed',String(active));
      });
      selected.replaceChildren();
      if(author)indexFor(selected,stories.filter(s=>s.author===author),standardCarousel);
      else selected.append(localized('p','npgw-editor-author-hint','Seleziona una foto per visualizzare la Lista dei racconti di quell’autore.','Select an author portrait to see their story list.'));
    };
    for(const name of authors){const b=make('button','npgw-editor-author');b.type='button';b.dataset.author=name;
      b.setAttribute('aria-pressed','false');
      const img=new Image();img.src='img/faces/'+encodeURIComponent(name.toLowerCase().replace(/\s+/g,'-'))+'.png';img.alt='';img.onerror=()=>img.replaceWith(make('span','npgw-editor-face-missing','♟'));
      b.append(img,make('strong','',name));b.onclick=()=>selectAuthor(name);faces.append(b);
    }
    selected.append(localized('p','npgw-editor-author-hint','Seleziona una foto per visualizzare la Lista dei racconti di quell’autore.','Select an author portrait to see their story list.'));
    const matching=stories.find(s=>requestedStory?s.id===requestedStory:requestedChapter&&s.type==='guerra'&&s.chapter===requestedChapter&&(!requestedAuthor||s.author.toLowerCase()===requestedAuthor.toLowerCase()));
    if(matching)selectAuthor(matching.author);
  }
  showProblems(root,data.diagnostics);
}
async function mountGallery(holder){
  // main.js ha già avvolto il carosello statico legacy al DOMContentLoaded.
  // Rimuoviamo l'intero wrapper, non solo il rail, per evitare doppi comandi.
  const old=document.querySelector(holder.dataset.legacyTarget||'#npgw-legacy-home-gallery');
  if(old)(old.closest('.episodes-wrap')||old).remove();
  let data;try{data=await readJson('racconti/home-gallery.json');}
  catch(e){holder.append(msg('Carosello non caricato. Controllare home-gallery.json.','Gallery unavailable. Check home-gallery.json.'));return;}
  if(!data.images?.length){
    holder.append(msg('Nessuna immagine nella galleria Home. Controllare racconti/home-gallery.md e rigenerare il JSON.','Home gallery is empty. Check racconti/home-gallery.md and regenerate JSON.'));
    showProblems(holder,data.diagnostics);
    return;
  }
  const images=data.images.map(item=>({src:item.src,alt:'Chronicles',missing:item.missing}));
  holder.append(images.length===1?(images[0].src?imageNode(images[0].src,images[0].alt):msg(images[0].missing,images[0].missing)):episodeCarousel(images));
  initializeOriginalCarousels();
  showProblems(holder,data.diagnostics);
}
document.addEventListener('DOMContentLoaded',()=>{
  document.querySelectorAll('[data-npgw-stories]').forEach(mountStories);
  document.querySelectorAll('[data-npgw-home-gallery]').forEach(mountGallery);
  new MutationObserver(()=>document.querySelectorAll('[data-it][data-en]').forEach(n=>{n.textContent=phrase(n.dataset.it,n.dataset.en);})).observe(document.documentElement,{attributes:true,attributeFilter:['data-lang']});
});
})();
