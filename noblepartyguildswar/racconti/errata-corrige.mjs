import {readdirSync,readFileSync,existsSync} from 'node:fs';
import {join} from 'node:path';
/** Un Markdown per Guerra. Il nome del file è libero; capitolo e match n. sono le chiavi. */
export function readErrataCorrige(site,csvRows,readCsvText,errors) {
 const folder=join(site,'racconti','errata-corrige');if(!existsSync(folder))return [];
 const csv=csvRows(readCsvText(join(site,'scores_engine_npgw','risultati.csv'))),header=csv.shift();
 const ci=header.indexOf('Capitolo'),mi=header.indexOf('match n.');
 const matches=new Map();for(const row of csv){const chapter=row[ci]?.trim();if(!matches.has(chapter))matches.set(chapter,new Set());matches.get(chapter).add(Number(row[mi]));}
 const result=[],seen=new Set();
 for(const name of readdirSync(folder).filter(n=>n.endsWith('.md')&&!n.startsWith('TEMPLATE'))){
  const source=readFileSync(join(folder,name),'utf8');const front=source.match(/^---\s*\r?\n([\s\S]*?)\r?\n---\s*/);
  const chapter=front?.[1].match(/^capitolo:\s*(.*?)\s*$/m)?.[1]?.replace(/^['"]|['"]$/g,'');
  if(!matches.has(chapter)){errors.push(`errata-corrige/${name}: capitolo non trovato nel CSV: ${chapter||'mancante'}.`);continue;}
  const body=source.slice(front[0].length),blocks=[...body.matchAll(/^## (?:Partita\s+#?(\d+)|(Guerra))\s*\r?$/gm)];
  if(!blocks.length)errors.push(`errata-corrige/${name}: aggiungere ## Partita NUMERO oppure ## Guerra.`);
  for(let i=0;i<blocks.length;i++){
   const match=blocks[i],matchNumber=match[1]?Number(match[1]):null,key=chapter+'|'+matchNumber;
   if(matchNumber!==null&&!matches.get(chapter).has(matchNumber)){errors.push(`errata-corrige/${name}: partita ${matchNumber} non appartenente a ${chapter}.`);continue;}
   if(seen.has(key)){errors.push(`errata-corrige/${name}: spiegazione duplicata per ${key}.`);continue;}seen.add(key);
   const text=body.slice(match.index+match[0].length,blocks[i+1]?.index??body.length).trim();
   const languages=text.split(/^### EN\s*$/m);const markdown=languages[0].replace(/^### IT\s*\r?\n?/m,'').trim();
   result.push({chapter,matchNumber,markdown,markdownEn:languages[1]?.trim()||null,source:`racconti/errata-corrige/${name}`});
  }
 }
 return result;
}
