/* Navigazione del Regolamento: la navbar apre automaticamente il contenuto. */
(()=>{'use strict';
document.addEventListener('DOMContentLoaded',()=>{
  const ids=['riepilogo','definizioni','regole','calcolo','performance','approfondimenti'];
  const sections=ids.map(id=>document.getElementById(id)).filter(Boolean);
  const disclosures=new Map();
  const updateDisclosureLabel=section=>{
    const button=disclosures.get(section)?.button;
    if(!button)return;
    const en=document.documentElement.dataset.lang==='en';
    button.textContent=section.dataset.open==='true'?(en?'Collapse':'Comprimi'):(en?'Expand':'Espandi');
  };
  const toolbar=document.createElement('div');toolbar.className='npgw-regole-toolbar container';toolbar.id='npgw-regole-indice';
  const all=document.createElement('button'),none=document.createElement('button');
  all.type=none.type='button';
  const nav=document.createElement('div');nav.className='npgw-regole-links';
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
      toggle(section,expanding);
      if(!expanding)section.scrollIntoView({behavior:'smooth',block:'start'});
    };

    const button=document.createElement('button');button.type='button';button.dataset.target=section.id;
    button.textContent=section.querySelector('h1')?.querySelector('[lang="it"]')?.textContent||section.querySelector('h1')?.textContent?.trim()||section.id;
    button.onclick=()=>activate(section.id,true);nav.append(button);
    const back=document.createElement('button');back.type='button';back.className='npgw-regole-back';back.textContent='↑ Torna all’indice / Back to index';
    back.onclick=()=>toolbar.scrollIntoView({behavior:'smooth'});
    content.append(back);
  }
  toolbar.append(all,none,nav);
  const localize=()=>{
    const en=document.documentElement.dataset.lang==='en';
    all.textContent=en?'Expand all':'Espandi tutto';none.textContent=en?'Collapse all':'Comprimi tutto';
    sections.forEach((section,index)=>{
      nav.children[index].textContent=section.querySelector('h1')?.querySelector(`[lang="${en?'en':'it'}"]`)?.textContent||section.querySelector('h1')?.textContent?.trim()||section.id;
      section.querySelector('.npgw-regole-back').textContent=en?'↑ Back to index':'↑ Torna all’indice';
    });
  };
  const localizeAll=()=>{localize();sections.forEach(updateDisclosureLabel);};
  localizeAll();new MutationObserver(localizeAll).observe(document.documentElement,{attributes:true,attributeFilter:['data-lang']});
  sections[0]?.before(toolbar);
  const toggle=(section,open)=>{
    section.classList.toggle('npgw-rule-collapsed',!open);section.dataset.open=String(open);
    const disclosure=disclosures.get(section);
    if(disclosure){
      disclosure.content.hidden=!open;
      disclosure.button.setAttribute('aria-expanded',String(open));
      updateDisclosureLabel(section);
    }
  };
  const activate=(id,scroll)=>{
    const target=document.getElementById(id);if(!target)return;
    const host=sections.find(section=>section===target||section.contains(target));
    if(host)toggle(host,true);
    if(scroll){if(location.hash!==`#${id}`)history.pushState(null,'',`#${id}`);requestAnimationFrame(()=>target.scrollIntoView({behavior:'smooth',block:'start'}));}
  };
  all.onclick=()=>sections.forEach(section=>toggle(section,true));
  none.onclick=()=>sections.forEach(section=>toggle(section,false));
  sections.forEach(section=>toggle(section,false));
  document.querySelectorAll('a[href^="#"]').forEach(link=>link.addEventListener('click',event=>{
    const id=decodeURIComponent(link.hash.slice(1)),target=document.getElementById(id);
    if(!target)return;
    if(sections.some(section=>section===target||section.contains(target))){
      event.preventDefault();activate(id,true);
    }
  }));
  const openFromHash=()=>{const id=decodeURIComponent(location.hash.slice(1));if(!id)return;const target=document.getElementById(id);if(target){activate(id,false);requestAnimationFrame(()=>target.scrollIntoView({block:'start'}));}};
  window.addEventListener('hashchange',openFromHash);
  window.addEventListener('popstate',openFromHash);
  openFromHash();
});
})();
