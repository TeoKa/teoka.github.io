/** Navigazione a sezioni degli Scores; Informazioni rimane sempre visibile. */
(()=>{'use strict';
document.addEventListener('DOMContentLoaded',()=>{
  const ids=['categoria','gilde','statistiche','accesso'];
  const sections=ids.map(id=>document.getElementById(id)).filter(Boolean);
  if(!sections.length)return;
  const disclosures=new Map();
  const updateDisclosureLabel=section=>{
    const button=disclosures.get(section)?.button;
    if(!button)return;
    const en=document.documentElement.dataset.lang==='en';
    button.textContent=section.dataset.open==='true'?(en?'Collapse':'Comprimi'):(en?'Expand':'Espandi');
  };
  const toolbar=document.createElement('div');toolbar.id='npgw-scores-indice';toolbar.className='npgw-regole-toolbar container';
  const all=document.createElement('button'),none=document.createElement('button');all.type=none.type='button';
  const buttons=document.createElement('div');buttons.className='npgw-regole-links';
  const entries=[];
  const open=(section,enabled)=>{
    section.classList.toggle('npgw-rule-collapsed',!enabled);section.dataset.open=String(enabled);
    const disclosure=disclosures.get(section);
    if(disclosure){
      disclosure.content.hidden=!enabled;
      disclosure.button.setAttribute('aria-expanded',String(enabled));
      updateDisclosureLabel(section);
    }
  };
  const activate=(id,scroll)=>{
    const target=document.getElementById(id);if(!target)return;
    const section=sections.find(s=>s===target||s.contains(target));if(!section)return;
    open(section,true);
    if(scroll){history.pushState(null,'',`#${encodeURIComponent(id)}`);requestAnimationFrame(()=>target.scrollIntoView({behavior:'smooth',block:'start'}));}
  };
  for(const section of sections){
    const heading=section.querySelector('h1');
    const content=document.createElement('div');
    content.className='npgw-section-content';
    content.id=section.id+'-contenuto';
    if(heading){
      if(!heading.id)heading.id=section.id+'-titolo';
      content.setAttribute('role','region');
      content.setAttribute('aria-labelledby',heading.id);
    }
    for(const child of [...section.childNodes])if(child!==heading)content.append(child);
    section.append(content);
    const disclosure=document.createElement('button');
    disclosure.type='button';
    disclosure.className='npgw-section-toggle';
    disclosure.setAttribute('aria-controls',content.id);
    if(heading)heading.after(disclosure);else section.prepend(disclosure);
    disclosures.set(section,{button:disclosure,content});
    disclosure.onclick=()=>{
      const expanding=section.dataset.open!=='true';
      open(section,expanding);
      if(!expanding)section.scrollIntoView({behavior:'smooth',block:'start'});
    };

    const button=document.createElement('button');button.type='button';button.onclick=()=>activate(section.id,true);buttons.append(button);
    const back=document.createElement('button');back.type='button';back.className='npgw-regole-back';back.onclick=()=>toolbar.scrollIntoView({behavior:'smooth',block:'start'});content.append(back);
    entries.push({section,button,back});open(section,false);
  }
  all.onclick=()=>sections.forEach(s=>open(s,true));none.onclick=()=>sections.forEach(s=>open(s,false));
  toolbar.append(all,none,buttons);document.getElementById('risultati')?.after(toolbar);
  const localize=()=>{
    const en=document.documentElement.dataset.lang==='en';all.textContent=en?'Expand all':'Espandi tutto';none.textContent=en?'Collapse all':'Comprimi tutto';
    for(const {section,button,back} of entries){button.textContent=section.querySelector('h1')?.querySelector(`[lang="${en?'en':'it'}"]`)?.textContent||section.querySelector('h1')?.textContent||section.id;back.textContent=en?'↑ Back to index':'↑ Torna alla lista';}
  };
  const localizeAll=()=>{localize();sections.forEach(updateDisclosureLabel);};
  localizeAll();new MutationObserver(localizeAll).observe(document.documentElement,{attributes:true,attributeFilter:['data-lang']});
  document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',e=>{
    const id=decodeURIComponent(a.hash.slice(1));if(!sections.some(s=>s.id===id||s.querySelector(`#${CSS.escape(id)}`)))return;
    e.preventDefault();activate(id,true);
  }));
  const openHash=()=>{
    const id=decodeURIComponent(location.hash.slice(1));if(!id)return;
    activate(id,false);
    const target=document.getElementById(id);
    if(!target||!sections.some(s=>s===target||s.contains(target)))return;
    requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));
  };
  document.addEventListener('npgw:reveal-section',event=>activate(event.detail?.id,false));
  window.addEventListener('hashchange',openHash);window.addEventListener('popstate',openHash);openHash();
  // Le tile vengono riempite asincronamente dal JSON: lo scroll nativo
  // iniziale precede spesso il caricamento della Gilda sopra il Giocatore.
  // Aspettiamo la tile effettiva per completare il jump profondo.
  const deepId=decodeURIComponent(location.hash.slice(1));
  if(['consulta-award','consulta-giocatore','consulta-classifica-gilde','tabellino-guerra','con-contro','giocato-con','giocato-contro'].includes(deepId)){
    const host=document.getElementById(['con-contro','giocato-con','giocato-contro'].includes(deepId)?'consulta-giocatore':deepId);
    if(host){
      let completed=false;
      const settle=()=>{
        if(completed||location.hash!==`#${deepId}`||!host.querySelector('.npgw-tile-content > :first-child'))return;
        completed=true;observer.disconnect();
        requestAnimationFrame(()=>requestAnimationFrame(()=>host.scrollIntoView({block:'start',behavior:'instant'})));
        setTimeout(()=>{if(location.hash===`#${deepId}`)host.scrollIntoView({block:'start',behavior:'instant'});},350);
      };
      const observer=new MutationObserver(settle);
      observer.observe(host,{childList:true,subtree:true});settle();
      setTimeout(()=>observer.disconnect(),12000);
    }
  }
});
})();
