/* Schede Esplora condivise: aggiorna QUI titoli, testi, immagini e destinazioni. */
(function () {
  'use strict';
  // Il componente carica da sé lo stile: vale anche per pagine con CSS della Home in cache.
  const scriptUrl=document.currentScript?.src;
  if(!document.getElementById('npgw-explore-styles')){
    const stylesheet=document.createElement('link');
    stylesheet.id='npgw-explore-styles';stylesheet.rel='stylesheet';
    stylesheet.href=scriptUrl
      ? new URL('../css/esplora.css?v=20261206-2',scriptUrl).href
      : 'css/esplora.css?v=20261206-2';
    document.head.appendChild(stylesheet);
  }

  const cards = [
    { page:'regolamento.html', image:'img/game_on/regolamento.webp', alt:'Come si gioca', title:'Come si gioca', enTitle:'How to play',
      it:'Prima di giocare, leggi il Regolamento: tutte le regole e i punteggi di Guilds War.',
      en:'Before playing, explore the Rules: everything about the championship rules and scores.' },
    { page:'punti-performance.html', image:'img/game_on/punti_e_performance.png', alt:'Punti e performance', title:'Punti e performance', enTitle:'Points and performance',
      it:'Consulta il calcolo dei punti, i bonus e i criteri di performance.',
      en:'Explore points, bonuses and performance criteria.' },
    { page:'campionato.html', image:'img/game_on/campionato.png', alt:'Campagne e Side Quest', title:'Campagne e Side Quest', enTitle:'Campaigns and Side Quests',
      it:'Segui il Campionato: Guerre, risultati, roadmap e Side Quest ancora proponibili.',
      en:'Follow the Championship: Wars, results, roadmap and Side Quests you can still propose.' },
    { page:'agora.html', image:'img/game_on/agora.webp', alt:'Giocatori', title:'Giocatori', enTitle:'Players',
      it:'Entra nell’Agorà, dove Leaders e Mercenari attendono e nascono nuove alleanze.',
      en:'Enter the Agora, where Leaders and Mercenaries gather and new alliances are forged.' },
    { page:'chronicles.html', image:'img/game_on/chronicles.webp', alt:'Racconti', title:'Racconti', enTitle:'Chronicles',
      it:'Le Guerre del Campionato prendono vita nelle cronache di NobleBrassMan, tra imprese, rivalità e momenti indimenticabili.',
      en:'The Championship Wars come alive in NobleBrassMan’s chronicles, filled with heroic feats, rivalries and unforgettable moments.' },
    { page:'leggende.html', image:'img/game_on/leggende-tab.png', alt:'Leggende', title:'Leggende', enTitle:'Legends',
      it:'Le storie originali nate dalla fantasia dei partecipanti: avventure, ricordi e leggende di Guilds War.',
      en:'Original tales from the imagination of the participants: adventures, memories and legends of Guilds War.' },
    { page:'backlog.html', image:'img/game_on/backlog.webp', alt:'Mappe e modalità', title:'Mappe e modalità', enTitle:'Maps and modes',
      it:'Esplora Mappe e modalità: le sfide e le attività disponibili per le Gilde.',
      en:'Explore Maps and modes: challenges and activities available to the Guilds.' },
    { page:'awards.html', image:'img/game_on/awards.webp', alt:'Premi', title:'Premi', enTitle:'Awards',
      it:'Scopri gli Award e i premi assegnati ai migliori giocatori e alle Gilde.',
      en:'Discover the Awards and honors earned by the best players and Guilds.' },
    { page:'guerre.html', image:'img/game_on/guerre.png', alt:'Guerre', title:'Guerre', enTitle:'Wars',
      it:'Apri i tabellini delle Guerre, i racconti e i video disponibili.',
      en:'View War results, stories and available videos.' },
    { page:'scores.html', image:'img/game_on/scores.webp', alt:'Risultati e classifiche', title:'Risultati e classifiche', enTitle:'Results and rankings',
      it:'Consulta le classifiche, le performance e le statistiche aggiornate del Campionato.',
      en:'Explore the championship rankings, performances and latest statistics.' },
    { page:'storia.html', image:'img/game_on/storia.webp', alt:'Storia ufficiale delle Gilde', title:'Storia ufficiale delle Gilde', enTitle:'Official Guild History',
      it:'Scopri la Storia Ufficiale di Guilds War: l’Aetherium, le sue origini e gli eventi che danno vita al Campionato.',
      en:'Discover the Official Story of Guilds War: the Aetherium, its origins and the events that bring the Championship to life.' }
  ];
  const guilds = ['Ade','Aquila','Bastione','Cobra','Pericolo','Sciabola','Valchiria','Valore'];

  function renderGuilds(current) {
    const article=document.createElement('article');
    article.className='npgw-explore-card npgw-gameon-guild-card';
    const figure=document.createElement('figure');figure.className='npgw-explore-cover';figure.setAttribute('aria-hidden','true');
    const cover=document.createElement('img');
    cover.src='img/game_on/gilde.webp';cover.alt='';cover.loading='lazy';cover.decoding='async';
    figure.append(cover);
    const bio=document.createElement('section');bio.className='npgw-explore-body';
    const heading=document.createElement('h2');heading.className='mb-1';
    const it=document.createElement('span');it.lang='it';it.textContent='Gilde';
    const en=document.createElement('span');en.lang='en';en.textContent='Guilds';
    heading.append(it,en);
    const grid=document.createElement('div');grid.className='npgw-gameon-guilds';
    for(const guild of guilds) {
      const slug=guild.toLowerCase();
      if(current===`${slug}.html`)continue;
      const link=document.createElement('a');link.href=`${slug}.html`;
      link.setAttribute('aria-label',guild);link.title=guild;
      const icon=document.createElement('img');icon.src=`img/icons/${slug}.png`;
      icon.alt=guild;icon.loading='lazy';icon.decoding='async';
      link.append(icon);grid.append(link);
    }
    bio.append(heading,grid);article.append(figure,bio);
    return article;
  }

  function render() {
    const mount = document.querySelector('[data-npgw-game-on]');
    if (!mount) return;
    const current = decodeURIComponent(window.location.pathname.split('/').pop() || 'home.html').toLowerCase();
    mount.replaceChildren();
    const header = document.createElement('h1');
    header.className = 'highlight';
    const titleIt = document.createElement('span');
    titleIt.lang = 'it';
    titleIt.textContent = 'Esplora';
    const titleEn = document.createElement('span');
    titleEn.lang = 'en';
    titleEn.textContent = 'Explore';
    header.append(titleIt, titleEn);
    mount.appendChild(header);
    mount.appendChild(renderGuilds(current));
    for (const card of cards) {
      if (card.page === current) continue;
      const article = document.createElement('article');
      article.className = 'npgw-explore-item';
      const figure = document.createElement('figure');
      figure.className = 'npgw-explore-cover';figure.setAttribute('aria-hidden','true');
      const image = document.createElement('img');
      image.src = card.image;
      image.alt = '';
      image.loading = 'lazy';
      image.decoding = 'async';
      figure.appendChild(image);
      const bio = document.createElement('section');
      bio.className = 'npgw-explore-body';
      const link = document.createElement('a');
      link.className = 'npgw-explore-card npgw-gameon-link';
      link.href = card.page;
      const title = document.createElement('h2');
      title.className = 'mb-1';
      if (card.enTitle) {
        const it = document.createElement('span'); it.lang = 'it'; it.textContent = card.title;
        const en = document.createElement('span'); en.lang = 'en'; en.textContent = card.enTitle;
        title.append(it, en);
      } else title.textContent = card.title;
      const paragraph = document.createElement('p');
      for (const lang of ['it','en']) {
        const span = document.createElement('span');
        span.lang = lang;
        span.textContent = card[lang];
        paragraph.appendChild(span);
      }
      bio.append(title,paragraph);
      link.append(figure,bio);
      article.append(link);
      mount.appendChild(article);
    }
  }
  // Script incluso dopo <main>: monta prima che main.js inizializzi il cambio lingua.
  render();
})();
