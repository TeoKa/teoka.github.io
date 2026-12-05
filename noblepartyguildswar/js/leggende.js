/* Caroselli indipendenti per ogni racconto (senza librerie esterne). */
document.querySelectorAll('[data-legends-carousel]').forEach(carousel => {
  const slides=[...carousel.querySelectorAll('.npgw-legends-slides > figure')];
  if(!slides.length)return;
  let index=0;
  const counter=carousel.querySelector('.npgw-legends-counter');
  const update=()=>{
    slides.forEach((slide,i)=>{
      slide.classList.toggle('is-active',i===index);
      slide.setAttribute('aria-hidden',i===index?'false':'true');
    });
    if(counter)counter.textContent=`${index+1} / ${slides.length}`;
  };
  carousel.querySelector('[data-legends-prev]')?.addEventListener('click',()=>{
    index=(index+slides.length-1)%slides.length;update();
  });
  carousel.querySelector('[data-legends-next]')?.addEventListener('click',()=>{
    index=(index+1)%slides.length;update();
  });
  update();
});
