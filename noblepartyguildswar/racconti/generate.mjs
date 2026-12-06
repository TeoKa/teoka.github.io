import { readErrataCorrige } from './errata-corrige.mjs';
// Generatore editoriale NPGW, senza dipendenze npm.
// Esegui dalla directory noblepartyguildswar: node racconti/generate.mjs
import { readFileSync, writeFileSync, readdirSync, existsSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root=dirname(fileURLToPath(import.meta.url));
const site=dirname(root);
const errors=[];
const notices=[];
const fileExists=path=>existsSync(path)&&statSync(path).isFile();
const str=(value)=>String(value??'').trim();
const safeUrl=(path)=>relative(site,path).split(sep).map(encodeURIComponent).join('/');
function folders(path){return existsSync(path)?readdirSync(path,{withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>d.name).sort((a,b)=>a.localeCompare(b,'it')):[];}
function frontmatter(source,file){
  const match=source.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*\r?\n?/);
  if(!match){errors.push(`${file}: intestazione --- mancante.`);return {meta:{},body:source};}
  const meta={};let list=null;
  for(const line of match[1].split(/\r?\n/)){
    const key=line.match(/^([\w]+):\s*(.*)$/);
    if(key){list=null;meta[key[1]]=key[2].replace(/^(['"])(.*)\1$/,'$2');if(key[1]==='video'&&!key[2]){meta.video=[];list=meta.video;}}
    else if(list&&/^\s*-\s+/.test(line))list.push(line.replace(/^\s*-\s+/,'').trim());
    else if(list&&/^\s+(nome|url):\s*/.test(line)){
      // video supportati come sequenza - nome: ... / url: ...
      const [,keyName,value]=line.match(/^\s+(nome|url):\s*(.*)$/);if(typeof list.at(-1)==='object')list.at(-1)[keyName]=value;
    }
  }
  return {meta,body:source.slice(match[0].length).trim()};
}
function parseVideos(meta,source){
  const block=source.match(/^video:\s*\r?\n((?:[ \t]+.*\r?\n?)*)/m);
  if(!block)return [];
  const videos=[];let current=null;
  for(const line of block[1].split(/\r?\n/)){
    const name=line.match(/^\s*-\s+nome:\s*(.+)$/);
    const url=line.match(/^\s+url:\s*(.+)$/);
    if(name){current={nome:name[1].trim(),url:''};videos.push(current);}
    else if(url&&current)current.url=url[1].trim();
    else if(/^\s*-\s+https?:/.test(line))videos.push({nome:'Video',url:line.replace(/^\s*-\s+/, '').trim()});
  }
  return videos.filter(v=>/^https?:\/\//.test(v.url));
}
function imageRefs(markdown){return [...markdown.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g)].map(m=>m[1].trim());}
function walkImages(path,result=[]){
  if(!existsSync(path))return result;
  for(const item of readdirSync(path,{withFileTypes:true})){
    const entry=join(path,item.name);
    if(item.isDirectory())walkImages(entry,result);
    else if(/\.(png|jpe?g|webp|gif|avif)$/i.test(item.name))result.push(entry);
  }
  return result;
}
// Legge CSV sia UTF-8 sia Windows-1252 (export Excel), senza modificarne i byte.
function readCsvText(path){
  const bytes=readFileSync(path);
  let content;
  try { content=new TextDecoder('utf-8',{fatal:true}).decode(bytes); }
  catch { content=new TextDecoder('windows-1252').decode(bytes); }
  return content.replace(/^\uFEFF/,'');
}

// CSV NPGW: delimitatori e righe quotate secondo RFC4180.
function csvRows(source){
  // Excel può esportare risultati.csv con separatore ',' oppure ';'.
  // Rileviamo il separatore dall'intestazione, senza chiedere una conversione manuale.
  const firstLine=source.split(/\r?\n/,1)[0]||'';
  const separator=(firstLine.match(/;/g)||[]).length>(firstLine.match(/,/g)||[]).length?';':',';
  const rows=[];let row=[],cell='',quoted=false;
  for(let i=0;i<source.length;i++){const c=source[i];if(c==='"'){if(quoted&&source[i+1]==='"'){cell+='"';i++;}else quoted=!quoted;}else if(c===separator&&!quoted){row.push(cell);cell='';}else if((c==='\r'||c==='\n')&&!quoted){if(c==='\r'&&source[i+1]==='\n')i++;row.push(cell);cell='';if(row.some(Boolean))rows.push(row);row=[];}else cell+=c;}
  if(row.length||cell){row.push(cell);rows.push(row);}return rows;
}
function csvWars(){
  const paths=[join(site,'scores_engine_npgw','risultati.csv'),join(site,'risultati.csv')];
  const path=paths.find(fileExists);
  if(!path){notices.push('CSV risultati non presente: corrispondenze delle Guerre non verificabili.');return null;}
  const rows=csvRows(readCsvText(path)),header=rows.shift();
  const chapter=header.indexOf('Capitolo'),date=header.indexOf('Data');
  if(chapter<0||date<0){errors.push('risultati.csv: colonne Capitolo/Data assenti.');return null;}
  const result=new Map();
  for(const row of rows){const name=str(row[chapter]);if(!name)continue;const stamp=str(row[date]);if(!result.has(name)){const [d,m,y]=stamp.split('/');result.set(name,/^\d{4}$/.test(y||'')?`${y}-${m.padStart(2,'0')}-${d.padStart(2,'0')}`:stamp);}}
  return result;
}
const wars=csvWars();
function csvPlayers(){
  const path=[join(site,'scores_engine_npgw','risultati.csv'),join(site,'risultati.csv')].find(fileExists);
  if(!path)return null;
  const rows=csvRows(readCsvText(path)),header=rows.shift();
  const playerIx=header.indexOf('Player');
  return playerIx<0?null:new Set(rows.map(row=>str(row[playerIx])).filter(Boolean));
}
const players=csvPlayers();
const stories=[];
function addStory(path,scope,author='Noble'){
  const file=join(path,'racconto.md'),rel=safeUrl(file);
  if(!fileExists(file)){errors.push(`${rel}: racconto.md non trovato. Controllare il percorso.`);return;}
  const source=readFileSync(file,'utf8'),{meta,body}=frontmatter(source,rel);
  const type=str(meta.tipo).toLowerCase(),title=str(meta.titolo),chapter=str(meta.capitolo);
  if(!title)errors.push(`${rel}: titolo mancante.`);
  if(!body)errors.push(`${rel}: testo del racconto mancante.`);
  if(!['guerra','intermezzo'].includes(type))errors.push(`${rel}: tipo non valido (guerra/intermezzo).`);
  let date=str(meta.data);
  if(type==='guerra'){
    if(!chapter)errors.push(`${rel}: capitolo mancante per il tipo guerra.`);
    if(wars&&!wars.has(chapter))errors.push(`${rel}: guerra '${chapter}' non trovata nel CSV.`);
    if(wars?.has(chapter))date=wars.get(chapter);
    if(!date)notices.push(`${rel}: data non disponibile finché la Guerra non è in risultati.csv.`);
  }else if(!/^\d{4}-\d{2}-\d{2}$/.test(date)||Number.isNaN(Date.parse(date)))errors.push(`${rel}: data intermezzo assente o non valida (AAAA-MM-GG).`);
  const imgs=imageRefs(body);for(const src of imgs){
    if(src.startsWith('http'))continue;
    if(src.includes('..')||src.startsWith('/')){errors.push(`${rel}: percorso immagine non consentito: ${src}`);continue;}
    if(!fileExists(join(path,src)))errors.push(`${rel}: immagine non trovata: ${src}. Controllare il percorso.`);
  }
  stories.push({id:safeUrl(path),scope,author,title,type,chapter: type==='guerra'?chapter:null,date,markdown:body,base:safeUrl(path)+'/',videos:parseVideos(meta,source),images:imgs,source:rel});
}
for(const name of folders(join(root,'chronicles')))addStory(join(root,'chronicles',name),'chronicles');
for(const author of folders(join(root,'leggende'))){
  // Su Windows i percorsi possono essere minuscoli, mentre il CSV conserva
  // la grafia ufficiale del giocatore (Karmic anziché karmic).
  const canonical=players?[...players].find(p=>p.toLocaleLowerCase('it')===author.toLocaleLowerCase('it')):null;
  if(players&&!canonical)errors.push(`leggende/${author}: autore non trovato in risultati.csv.`);
  for(const name of folders(join(root,'leggende',author)))addStory(join(root,'leggende',author,name),'leggende',canonical||author);
}
const seen=new Set();for(const story of stories){if(story.type!=='guerra')continue;const id=`${story.scope}/${story.author}/${story.chapter}`;if(seen.has(id))errors.push(`${story.source}: più racconti della stessa Guerra per lo stesso autore.`);seen.add(id);}
stories.sort((a,b)=>(a.date||'9999').localeCompare(b.date||'9999')||a.title.localeCompare(b.title,'it'));
const images=walkImages(join(root,'chronicles')).concat(walkImages(join(root,'leggende')));
const galleryFile=join(root,'home-gallery.md'),gallery=[];
if(fileExists(galleryFile)){
  for(const line of readFileSync(galleryFile,'utf8').split(/\r?\n/)){
    const match=line.match(/^\s*-\s+(.+?)\s*$/);if(!match)continue;
    const search=match[1].trim(),isPath=search.includes('/'),found=images.filter(p=>isPath?relative(root,p).split(sep).join('/')===search:p.split(sep).at(-1)===search).sort();
    if(!found.length){const message=`home-gallery.md: immagine non trovata: ${search}. Controllare il percorso.`;errors.push(message);gallery.push({missing:message});}
    else for(const path of found)gallery.push({src:safeUrl(path)});
  }
}
if(!gallery.length)errors.push('home-gallery.md: nessuna immagine selezionata o file assente. Controllare racconti/home-gallery.md.');
const errataCorrige=readErrataCorrige(site,csvRows,readCsvText,errors);
const diagnostics={errors,notices};
writeFileSync(join(root,'racconti.json'),JSON.stringify({version:1,stories,errataCorrige,diagnostics},null,2)+'\n');
writeFileSync(join(root,'home-gallery.json'),JSON.stringify({version:1,images:gallery,diagnostics},null,2)+'\n');
console.log(`Racconti: ${stories.length}; immagini Home: ${gallery.length}; errori: ${errors.length}`);
for(const error of errors)console.warn('ATTENZIONE:',error);
// Gli errori editoriali entrano nel JSON, visibili anche al lettore.
// Non interrompiamo la pubblicazione: la pagina mostra i placeholder.
