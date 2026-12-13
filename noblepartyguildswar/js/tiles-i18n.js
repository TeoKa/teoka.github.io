/** Traduzioni UI delle tile, collegate al selettore IT/EN già presente in main.js.
 * Non traduce mai dati JSON, nomi propri, punteggi o calcoli. */
const EN = {
  'Andamento':'Progression','Confronto storico':'Historical comparison','Statistiche':'Statistics',
  'Categorie o Gilde':'Categories or Guilds','Metrica dello storico':'History metric',
  'Le presenze sono cumulative: ogni punto mostra il totale fino a quella partita.':'Appearances are cumulative: each point shows the total up to that match.',
  'Posizioni relative alla classe di ciascun giocatore; per le Gilde si usa la classifica Paladini. Clicca sulle foto per mostrare o nascondere le curve.':'Ranks are relative to each player’s class; Guilds use the Paladin rankings. Click the portraits to show or hide the curves.',
  'Nessun giocatore ha ancora una posizione disponibile per questa selezione.':'Neither player has an available rank for this selection.',
  'Classifica Gilde':'Guild Ranking',
  'La sua ultima Guerra':'Their latest War',
  'Risultati della Guerra':'War results',
  'L — Media della Lega':'L — League average',
  'k — Mediana delle presenze':'k — Median appearances',
  'Storico non disponibile: rigenera lo snapshot con il motore aggiornato.':'History unavailable: regenerate the snapshot with the updated engine.',
  'Nessun parametro disponibile.':'No parameters available.',
  'Viaggiatore usa gli stessi L e k di Guerre.':'Viaggiatore uses the same L and k as Guerre.',
  'Gli stessi parametri di Guerre.':'Same parameters as Guerre.',
  'La classifica Champions conta le vittorie, non il BWA.':'Champions rankings count wins, not BWA.',
  'Giocatore':'Player','Giocatori':'Players','Giocatore A':'Player A','Giocatore B':'Player B','Gilda':'Guild','Gilde':'Guilds','Gilda A':'Guild A','Gilda B':'Guild B',
  'Classe':'Class','Leader Principale':'Main Leader','Leader della Gilda':'Guild Leader','Leader':'Leader','Mercenario':'Mercenary','Mercenari':'Mercenaries',
  'Leggi le sue gesta':'Read their story','Consulta giocatore':'View player','Confronta questo giocatore':'Compare this player','Consulta Gilda':'View guild','Consulta Leader Principale':'View Main Leader',
  'Confronta Gilde':'Compare guilds','Confronta Gilda':'Compare guild','Consulta':'View','Collegamenti della Gilda':'Guild links','Gilda migliore':'Best guild','Gilde del cuore':'Favorite guilds',
  'Presenze':'Appearances','Partecipante':'Participant','Panchina':'Bench','Piazzamenti':'Placements','5° o inferiore':'5th or lower',
  'Presente':'Present','Assente':'Absent','Partecipato':'Participated',
  'Categorie':'Categories','Categoria':'Category','Performance per categoria':'Performance by category','Performance per Gilda':'Performance by guild',
  'BWA GUERRE':'WAR BWA','BWA GILDA':'GUILD BWA','Pos.':'Rank','Classifica':'Ranking','CLASSIFICA':'RANKING',
  'Performance BWA':'BWA performance','Posizione in classifica':'Ranking position','Presenze cumulative':'Cumulative appearances',
  'Andamento partita per partita':'Match-by-match progression','Andamento BWA':'BWA progression','Andamento posizione in classifica':'Ranking progression',
  'Confronto storico BWA':'Historical BWA comparison','Confronto Storico':'Historical comparison','Categoria o Gilda dello storico':'Historical category or guild',
  'Modalità e attrezzatura':'Modes and equipment','Equipaggiamento speciale (GA)':'Special equipment (GA)','Errata Corrige':'Errata Corrige',
  '1 Leader e Mercenari':'1 Leader and Mercenaries','Solo Mercenari':'Mercenaries only',
  '+2 Leaders e Mercenari':'2+ Leaders and Mercenaries','Solo Leaders':'Leaders only',
  'Gilda sbilanciata: penalizzato':'Unbalanced guild: penalized','Gilda sbilanciata':'Unbalanced guild','Composizione Gilda':'Guild composition',
  'Relazioni':'Relationships','Alleato del cuore':'Closest ally','Acerrimo nemico':'Arch-enemy','Primi posti Champions (partecipante)':'Champions wins (participant)',
  'Accessi ancora da raggiungere':'Eligibility requirements remaining','Non classificato':'Not ranked','Accesso non ancora raggiunto':'Not yet eligible','Accesso raggiunto':'Eligible',
  'Accesso agli Award':'Award eligibility','Con almeno un accesso':'With at least one eligibility','Tutti i giocatori':'All players',
  'Cerca giocatore':'Search player','Nome giocatore':'Player name','Nessun giocatore trovato.':'No player found.',
  'Giocato CON':'Played WITH','Giocato CONTRO':'Played AGAINST','Per giocatore':'By player','Matrice completa':'Full matrix',
  'Stato':'Status','Tutte le partite della Guerra':'All matches in this war','Primo posto':'First place',
  'CON':'WITH','CONTRO':'AGAINST','partite':'matches','Partite':'Matches','Partite insieme':'Matches together','Partite contro':'Matches against',
  'Partite':'Matches','Punti':'Points','Classifica giocatori e punti':'Player standings and points',
  'Armate e piazzamenti':'Armies and placements','Incontri diretti':'Head-to-head','Pareggio: entrambe le Armate ricevono +1.':'Tie: both armies receive +1.',
  'Guerra non trovata.':'War not found.','Guerra non ancora disputata. Nessuna partita da mostrare.':'War not yet played. No matches to display.',
  'Campagna Ufficiale':'Official campaign','CAMPAGNA UFFICIALE':'OFFICIAL CAMPAIGN','Campagna Side Quest':'Side Quest campaign',
  'Campagne della Gilda':'Guild campaigns','Da giocare':'Not played','Disponibile':'Available',
  'Armata 1':'Army 1','Armata 2':'Army 2','Armata 1:':'Army 1:','Armata 2:':'Army 2:','Azzera selezione':'Clear selection',
  'Completa le Armate':'Complete the armies','Combinazione non valida':'Invalid combination',
  'Già disputata':'Already played','Guerra ufficiale prevista':'Scheduled official war',
  'Proponibile':'Can be proposed','Non proponibile':'Cannot be proposed',
  'Seleziona almeno una Gilda per ciascuna Armata.':'Select at least one guild for each army.',
  'Una Gilda non può appartenere a entrambe le Armate.':'A guild cannot belong to both armies.',
  'Le due Armate devono avere lo stesso numero di Gilde.':'Both armies must have the same number of guilds.',
  'Sono ammesse al massimo quattro Gilde per Armata.':'Up to four guilds are allowed per army.',
  'La Guerra a otto Gilde è prevista soltanto nella Campagna Ufficiale.':'The eight-guild war is reserved for the Official Campaign.',
  'Le Guerre 4 VS 4 non possono essere proposte. Esiste soltanto la Guerra Finale della Campagna Ufficiale, con due Armate fisse e un’unica combinazione ammessa.':'4 VS 4 wars cannot be proposed. Only the Official Campaign Final War is allowed, with two fixed armies and one permitted combination.',
  'Scegli le Gilde delle due Armate. Il controllo usa le Guerre e gli slot presenti nello snapshot corrente.':'Choose the guilds in each army. The check uses wars and slots from the current snapshot.',
  'Classifica Provvisoria delle Gilde':'Provisional Guild Ranking','Award GILDA SOVRANA':'SOVEREIGN GUILD Award',
  'Paladini Leader':'Leader Paladins','Paladini Mercenari':'Mercenary Paladins','Performance Paladini':'Paladin performance',
  'Performance Paladini (Leader)':'Paladin performance (Leaders)','Performance Paladini (Mercenari)':'Paladin performance (Mercenaries)',
  '1° Paladini':'1st-place Paladins','2° Paladini':'2nd-place Paladins','3° Paladini':'3rd-place Paladins',
  'la Gilda che ha ottenuto la migliore performance globale su tutte le partite':'the guild with the best overall performance across all matches',
  'Icona Award Gilda Sovrana':'Sovereign Guild Award icon',
  'Da assegnare':'To be awarded','Nessun Paladino classificato.':'No ranked Paladins.',
  'Nessuna performance disponibile.':'No performance available.','Nessuna classifica disponibile.':'No ranking available.',
  'Storico aggiornato dopo ogni partita. Prima dell’accesso alla classifica non vengono disegnati valori fittizi. Il BWA è arrotondato a tre decimali solo nella visualizzazione.':'History updates after each match. No artificial values are plotted before eligibility. BWA is rounded to three decimals only for display.',
  'Classifica ordinata per BWA della Gilda. I BWA vengono arrotondati a tre decimali solo nella visualizzazione. In caso di parità, le Gilde condividono la stessa posizione.':'Guilds ranked by BWA. Values are rounded to three decimals for display only. Tied guilds share a rank.',
  'BWA mostrati a tre decimali soltanto nella visualizzazione. I Paladini sono classificati separatamente per classe.':'BWA is displayed to three decimals only. Paladins are ranked separately by class.',
  'BWA mostrati a tre decimali; confronto basato sui valori non arrotondati. Posizioni di classifica diverse per classe non sono confrontate direttamente.':'BWA displayed to three decimals; comparisons use unrounded values. Rankings from different classes are not directly compared.',
  'BWA visualizzati a tre decimali, senza arrotondamenti utilizzati nei calcoli.':'BWA displayed to three decimals, without rounding in calculations.',
  'Nessun giocatore classificato.':'No ranked players.','Nessuno storico disponibile.':'No history available.',
  'Nessuna posizione disponibile: accesso non ancora raggiunto.':'Ranking unavailable: eligibility not yet reached.',
  'Nessun giocatore ha ancora BWA disponibile per questa selezione.':'No player has an available BWA for this selection.',
  'Nessun valore disponibile per le serie selezionate.':'No values available for the selected series.',
  'Seleziona due Gilde diverse.':'Select two different guilds.','Seleziona due giocatori diversi per confrontarli.':'Select two different players to compare.',
  'Giocatore non trovato.':'Player not found.','Gilda non trovata.':'Guild not found.',
  'Strategici':'Strategists','Sanguinari':'Bloodthirsty','Scatenati':'Unrestrained','Erranti':'Wanderers','Guerrieri':'Warriors',
  'Leader Sanguinari':'Bloodthirsty Leaders','Mercenari Sanguinari':'Bloodthirsty Mercenaries',
  'Leader Strategici':'Strategist Leaders','Mercenari Strategici':'Strategist Mercenaries',
  'Leader Scatenati':'Unrestrained Leaders','Mercenari Scatenati':'Unrestrained Mercenaries',
  'Leader Erranti':'Wandering Leaders','Mercenari Erranti':'Wandering Mercenaries',
  'Leader Guerrieri':'Warrior Leaders','Mercenari Guerrieri':'Warrior Mercenaries',
  'il numero maggiore di vittorie in partite Champion':'the most wins in Champions matches',
  'la migliore performance sulle partite Standard':'the best performance in Standard matches',
  'la migliore performance sulle partite Social':'the best performance in Social matches',
  'la migliore performance sulle partite Sketch':'the best performance in Sketch matches',
  'la migliore performance come Viaggiatore':'the best Traveler performance',
  'la migliore performance come Guerre':'the best overall War performance',
  'Award Guerre: la medaglia deve essere superiore a quella già ottenuta in Viaggiatore.':'War Award: the medal must be higher than the one already earned in Traveler.',
  'Classifica provvisoria Guerre: i giocatori con accesso a Viaggiatore restano visibili e sono segnalati.':'Provisional War ranking: Traveler-eligible players remain visible and are flagged.',
  'Punteggio Champions: +1 per ogni primo posto da Partecipante. Le presenze in Panchina non assegnano vittorie.':'Champions score: +1 for each first place as Participant. Bench appearances do not award wins.',
  'Valori Champions: numero di vittorie.':'Champions values: number of wins.',
  'BWA visualizzati a tre decimali, senza arrotondamenti utilizzati nei calcoli.':'BWA displayed to three decimal places; calculations are not rounded.',
  'Presenze per Gilda e categoria. ✓ = requisito raggiunto; — = accesso non raggiunto.':'Appearances by guild and category. ✓ = eligible; — = not yet eligible.',
  'Accesso a Viaggiatore':'Traveler eligible','Accesso a Viaggiatore raggiunto':'Traveler eligibility reached',
  'Si contano soltanto le partite in cui entrambi erano Partecipanti.':'Only matches in which both players were Participants count.',
  'Cinque slot indipendenti per Gilda: due 1 VS 1, due 2 VS 2 e uno 3 VS 3.':'Five independent slots per guild: two 1 VS 1, two 2 VS 2 and one 3 VS 3.',
  'Una Guerra Side Quest può essere nell’archivio globale anche se non occupa uno slot della roadmap di una determinata Gilda.':'A Side Quest war may appear in the global archive even when it fills no slot in a particular guild’s roadmap.',
  'Per ottenere anche un Award Guerre, la medaglia deve essere superiore a quella ottenuta in Viaggiatore. Classifica provvisoria e BWA Guerre restano invariati.':'To also receive a War Award, the medal must be higher than the one earned in Traveler. The provisional ranking and War BWA remain unchanged.',
  '🏅 Accesso all’Award Viaggiatore':'🏅 Eligible for the Traveler Award',
  'BWA a 3 decimali solo in visualizzazione, senza arrotondamenti nei calcoli. “—” = accesso non raggiunto. Se non hai partecipato, L e k possono comunque cambiare la performance.':'BWA is displayed to three decimals only; calculations are not rounded. “—” = not eligible. L and k may change performance even without participation.',
  'Posizione = classifica Paladini (Leader e Mercenari separati; Leader Principali esclusi). Le assenze possono comunque modificare il BWA.':'Rank = Paladin rankings (Leaders and Mercenaries separate; Main Leaders excluded). BWA can change even without participation.',
  'Posizione = classifica della propria classe. Per Champions il ranking dipende solo dai primi posti da Partecipante, mentre il grafico BWA mostra la performance Champions.':'Rank = ranking within the player’s class. Champions rank depends only on wins as Participant; the BWA chart shows Champions performance.',
  'Questo JSON non contiene ancora lo storico. Usa il current.json generato dallo Step 15.':'This JSON has no history yet. Use a current.json generated with match history.',
  'Clicca sulle foto per mostrare o nascondere i giocatori. Le icone senza BWA disponibile non sono selezionabili.':'Click portraits to show or hide players. Icons without an available BWA cannot be selected.',
  'Attiva un’icona giocatore per visualizzare il grafico.':'Select a player portrait to show the chart.',
};

const PATTERNS = [
  [/^(.+) · Classifica non disponibile per (.+)$/, '$1 · Ranking unavailable for $2'],
  [/^Consulta la Classifica Provvisoria di (.+)$/, 'View the Provisional Ranking for $1'],
  [/^L \/ k — (.+)$/, 'L / k — $1'],
  [/^Parametri finali L \/ k — (.+)$/, 'Final L / k parameters — $1'],
  [/^Guerra già disputata: (.+)\.$/, 'War already played: $1.'],
  [/^Guerra della Campagna Ufficiale già prevista: (.+)\.$/, 'Scheduled Official Campaign war: $1.'],
  [/^Le stesse Gilde sono già state coinvolte nella Guerra «(.+)», con Armate differenti\.$/, 'These guilds already fought in “$1”, with different armies.'],
  [/^Le stesse Gilde sono già previste nella Guerra «(.+)», con Armate differenti\.$/, 'These guilds are already scheduled for “$1”, with different armies.'],
  [/^Nessuna delle Gilde selezionate ha uno slot (\d+ VS \d+) disponibile\.$/, 'None of the selected guilds has a free $1 slot.'],
  [/^Nuova Side Quest (\d+ VS \d+) proponibile in base ai risultati disponibili\.$/, 'New $1 Side Quest may be proposed based on current results.'],
  [/^Slot disponibili per: (.+)\.$/, 'Available slots for: $1.'],
  [/^Senza slot libero \(possono comunque partecipare\): (.+)\.$/, 'No free slot (may still participate): $1.'],
  [/^(\d+) partite$/, '$1 matches'],
  [/^Partita #(\d+)$/, 'Match #$1'],
  [/^Partita (\d+): (.+)$/, 'Match $1: $2'],
  [/^(.+) · Partita #(\d+)$/, '$1 · Match #$2'],
  [/^(.+) · Partita #(\d+) · (.+) · (Presente|Assente)$/, (_m,name,id,value,status)=>`${name} · Match #${id} · ${value} · ${status==='Presente'?'Present':'Absent'}`],
  [/^(.+) · Partita #(\d+) · (.+)$/, '$1 · Match #$2 · $3'],
  [/^Confronto storico (classifica|BWA) tra (.+) e (.+)$/, (_m,type,a,b)=>`Historical ${type==='classifica'?'ranking':'BWA'} comparison of ${a} and ${b}`],
  [/^(.+)\. Andamento dopo ogni partita dal numero (\d+) al (\d+)\.$/, '$1. Progression after every match from $2 to $3.'],
  [/^(\d+) partite con pareggio: in queste entrambe le Armate ottengono \+1, quindi la somma dei punteggi può superare il numero delle partite\.$/, '$1 tied matches: both armies get +1, so the total score may exceed the number of matches.'],
  [/^Primo posto: (.+)\.$/, 'First place: $1.'],
  [/^(\d+) Guerre disputate su (\d+) previste$/, '$1 of $2 wars played'],
  [/^(\d+) pareggi: \+1 a entrambe le Armate, quindi il totale può superare 4 punti\.$/, '$1 ties: +1 for both armies; the total can exceed 4 points.'],
  [/^([A-Za-zÀ-ÿ]+): mancano (\d+) partite$/, '$1: $2 matches remaining'],
  [/^Guerre: (.+)$/, 'Wars: $1'],
  [/^Viaggiatore: (.+)$/, 'Traveler: $1'],
  [/^serve prima Guerre$/, 'War eligibility required first'],
  [/^mancano le Gilde (.+)$/, 'Missing guilds: $1'],
  [/^Mancano: (.+)$/, 'Missing: $1'],
  [/^Manca(?:no)? (\d+) partite$/, '$1 matches remaining'],
  [/^Gilde mancanti: (.+)$/, 'Missing guilds: $1'],
  [/^(.+) · (.+): (\d+)\/(\d+) presenze( · accesso raggiunto)?$/, '$1 · $2: $3/$4 appearances$5'],
  [/^(.+) · (.+): (\d+)\/(\d+) presenze$/, '$1 · $2: $3/$4 appearances'],
  [/^(.+) (con|contro) (.+): (\d+) partite$/, (_m,a,relation,b,n)=>`${a} ${relation==='con'?'with':'against'} ${b}: ${n} matches`],
  [/^Foto di (.+)$/, 'Portrait of $1'],
  [/^Ritratto di (.+)$/, 'Portrait of $1'],
  [/^Mostra andamento (.+)$/, 'Show $1 trend'],
  [/^Nascondi andamento (.+)$/, 'Hide $1 trend'],
  [/^Mostra (.+)$/, 'Show $1'],
  [/^Nascondi (.+)$/, 'Hide $1'],
  [/^Immagine di (.+)$/, 'Image of $1'],
  [/^Stemma di (.+)$/, 'Crest of $1'],
  [/^Stemma (.+)$/, 'Crest of $1'],
  [/^Ritratto (.+)$/, 'Portrait of $1'],
  [/^Consulta (.+)$/, 'View $1'],
  [/^Esplora la dimora (.+)$/, 'Explore the home of $1'],
  [/^Accesso all’Award (.+)$/, 'Eligible for the $1 Award'],
  [/^Leader Principale: (.+)$/, 'Main Leader: $1'],
  [/^BWA Guerre: (.+)$/, 'War BWA: $1'],
  [/^Roadmap non disponibile per (.+)\.$/, 'Roadmap unavailable for $1.'],
  [/^Impossibile caricare i dati NPGW: (.+)$/, 'Unable to load NPGW data: $1'],
];

export function translateTileText(text,lang='it'){
  if(lang!=='en')return text;
  const match=text.match(/^(\s*)([\s\S]*?)(\s*)$/);
  if(!match)return text;
  const core=match[2];
  let result=EN[core];
  if(result===undefined){for(const [regex,replacement] of PATTERNS)if(regex.test(core)){result=core.replace(regex,replacement);break;}}
  return result===undefined?text:match[1]+result+match[3];
}

const originals=new WeakMap();
const attributeOriginals=new WeakMap();
const ATTRIBUTES=['title','aria-label','placeholder','label'];
function translateNode(node,language){
  if(node.nodeType===Node.TEXT_NODE){
    const state=originals.get(node);
    if(!state||node.nodeValue!==state.last)originals.set(node,{source:node.nodeValue,last:node.nodeValue});
    const value=translateTileText(originals.get(node).source,language);
    originals.get(node).last=value;
    if(node.nodeValue!==value)node.nodeValue=value;
  }else if(node.nodeType===Node.ELEMENT_NODE){
    if(['SCRIPT','STYLE'].includes(node.tagName.toUpperCase()))return;
    for(const attr of ATTRIBUTES)if(node.hasAttribute(attr)){
      const current=node.getAttribute(attr);
      let state=attributeOriginals.get(node);
      if(!state){state={};attributeOriginals.set(node,state);}
      if(!state[attr]||state[attr].last!==current)state[attr]={source:current,last:current};
      const translated=translateTileText(state[attr].source,language);
      state[attr].last=translated;
      if(current!==translated)node.setAttribute(attr,translated);
    }
    for(const child of node.childNodes)translateNode(child,language);
  }
}

let installed=false;
const hosts=new Set();
const observedHosts=new WeakSet();
function currentLanguage(){
  const explicit=document.documentElement.getAttribute('data-lang');
  if(explicit==='en'||explicit==='it')return explicit;
  try{return localStorage.getItem('bm-lang')==='en'?'en':'it';}catch{return 'it';}
}
function refresh(){const language=currentLanguage();for(const host of hosts)if(host.isConnected)translateNode(host,language);else hosts.delete(host);}
/** Richiamare una volta su ogni contenitore; il listener IT/EN è condiviso. */
export function watchTileLanguage(host){
  hosts.add(host);
  if(!installed){
    installed=true;
    new MutationObserver(mutations=>{
      if(mutations.some(m=>m.type==='attributes'&&m.attributeName==='data-lang'))refresh();
    }).observe(document.documentElement,{attributes:true,attributeFilter:['data-lang']});
  }
  if(!observedHosts.has(host)){
    observedHosts.add(host);
    const observer=new MutationObserver(()=>translateNode(host,currentLanguage()));
    observer.observe(host,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:ATTRIBUTES});
  }
  translateNode(host,currentLanguage());
}
