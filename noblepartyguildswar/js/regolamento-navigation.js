/* Navigazione del Regolamento: la navbar apre automaticamente il contenuto. */
(()=>{'use strict';
document.addEventListener('DOMContentLoaded',()=>{
  const ids=['riepilogo','definizioni','regole','calcolo','performance','approfondimenti'];
  const sections=ids.map(id=>document.getElementById(id)).filter(Boolean);
  const toolbar=document.createElement('div');toolbar.className='npgw-regole-toolbar container';toolbar.id='npgw-regole-indice';
  const all=document.createElement('button'),none=document.createElement('button');
  all.type=none.type='button';
  const nav=document.createElement('div');nav.className='npgw-regole-links';
  for(const section of sections){
    const button=document.createElement('button');button.type='button';button.dataset.target=section.id;
    button.textContent=section.querySelector('h1')?.querySelector('[lang="it"]')?.textContent||section.id;
    button.onclick=()=>activate(section.id,true);nav.append(button);
    const back=document.createElement('button');back.type='button';back.className='npgw-regole-back';back.textContent='↑ Torna all’indice / Back to index';
    back.onclick=()=>toolbar.scrollIntoView({behavior:'smooth'});
    section.append(back);
  }
  toolbar.append(all,none,nav);
  const localize=()=>{
    const en=document.documentElement.dataset.lang==='en';
    all.textContent=en?'Expand all':'Espandi tutto';none.textContent=en?'Collapse all':'Comprimi tutto';
    sections.forEach((section,index)=>{
      nav.children[index].textContent=section.querySelector('h1')?.querySelector(`[lang="${en?'en':'it'}"]`)?.textContent||section.id;
      section.querySelector('.npgw-regole-back').textContent=en?'↑ Back to index':'↑ Torna all’indice';
    });
  };
  localize();new MutationObserver(localize).observe(document.documentElement,{attributes:true,attributeFilter:['data-lang']});
  sections[0]?.before(toolbar);
  const toggle=(section,open)=>{section.classList.toggle('npgw-rule-collapsed',!open);section.dataset.open=String(open);};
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
