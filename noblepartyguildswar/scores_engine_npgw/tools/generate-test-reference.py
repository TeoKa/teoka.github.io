"""Independent Decimal calculation from the pinned CSV, no JS engine imports."""
from pathlib import Path
from decimal import Decimal as D, getcontext
import csv,io,json,hashlib,statistics
getcontext().prec=50
root=Path(__file__).resolve().parents[1]
raw=(root/'test/fixtures/risultati.csv').read_bytes()
rows=list(csv.DictReader(io.StringIO(raw.decode('cp1252')),delimiter=';'))
classes=['Leader','Mercenario']; cats=['Guerre','Sketch','Standard','Social','Champions']
main={'Valore':'Noble','Bastione':'Copter','Cobra':'Colt','Sciabola':'Karmic','Ade':'Swine','Aquila':'Baudo','Valchiria':'Drius','Pericolo':'Puffo'}
names=sorted({r['Player'] for r in rows}); players={}
parameters={}
def points(rs):return sum((D(x['points'].replace(',','.')) for x in rs),D(0))
def category(rs,cat):return rs if cat=='Guerre' else [r for r in rs if ('Champions' if r['Categoria']=='Special' else r['Categoria'])==cat]
for cls in classes:
 rs=[r for r in rows if r['Classe']==cls];members=sorted({r['Player'] for r in rs});parameters[cls]={}
 for cat in cats:
  selected=category(rs,cat);X=points(selected);Y=len(selected)
  counts=[sum(r['Player']==n for r in selected) for n in members];positive=[D(n) for n in counts if n]
  parameters[cls][cat]={'X':X,'Y':Y,'L':X/Y if Y else D(0),'k':statistics.median(positive) if positive else D(0)}
for name in names:
 rs=[r for r in rows if r['Player']==name];cls=rs[0]['Classe'];counts={c:len(category(rs,c)) for c in cats}
 eligible={c:counts[c]>=n for c,n in [('Sketch',4),('Standard',6),('Social',6),('Champions',1)]};eligible['Guerre']=all(eligible[c] for c in ['Sketch','Standard','Social'])
 out={'class':cls,'categories':{},'guilds':{}}
 for cat in cats:
  selected=category(rs,cat);p=parameters[cls][cat];X=points(selected);Y=len(selected);bwa=(X+p['k']*p['L'])/(Y+p['k']) if Y+p['k'] else None
  out['categories'][cat]={'points':X,'appearances':Y,'rawBwa':bwa,'bwa':bwa if eligible[cat] else D(0),'eligible':eligible[cat]}
 for guild in main:
  selected=[r for r in rs if r['Gilda']==guild];p=parameters[cls]['Guerre'];X=points(selected);Y=len(selected);bwa=(X+p['k']*p['L'])/(Y+p['k']) if Y+p['k'] else None
  out['guilds'][guild]={'points':X,'appearances':Y,'rawBwa':bwa,'bwa':bwa if Y>=4 else D(0),'eligible':Y>=4}
 players[name]=out
def rank(entries):
 groups={}
 for name,value in entries:
  if value is not None and value>0:groups.setdefault(value,[]).append(name)
 return [{'rank':i+1,'score':score,'players':sorted(names)} for i,(score,names) in enumerate(sorted(groups.items(),reverse=True))]
rankings={'Guerre':{cls:rank([(n,p['categories']['Guerre']['bwa']) for n,p in players.items() if p['class']==cls]) for cls in classes}}
guilds={}
for guild in main:
 avg={};counts={}
 for cls in classes:
  values=[p['guilds'][guild]['bwa'] for p in players.values() if p['class']==cls and p['guilds'][guild]['eligible']]
  counts[cls]=len(values);avg[cls]=sum(values,D(0))/len(values) if values else None
 qualified=counts['Leader']>=2 and counts['Mercenario']>=3
 score=(avg['Leader']*counts['Leader']+avg['Mercenario']*counts['Mercenario'])/(counts['Leader']+counts['Mercenario']) if qualified else None
 guilds[guild]={'score':score,'leaderAverage':avg['Leader'],'mercAverage':avg['Mercenario'],'leaderCount':counts['Leader'],'mercenaryCount':counts['Mercenario']}
rankings['guilds']=rank([(g,p['score']) for g,p in guilds.items()])
rankings['Ade']={cls:rank([(n,p['guilds']['Ade']['bwa']) for n,p in players.items() if p['class']==cls and n!=main['Ade']]) for cls in classes}
output={'sourceSha256':hashlib.sha256(raw).hexdigest(),'method':'Python csv + Decimal (50 digits), independent from JS engine; thresholds 4/6/6 and guild 4','firstRowPoints':D(rows[0]['points'].replace(',','.')),'parameters':parameters,'players':players,'rankings':rankings,'guilds':guilds}
(root/'test/fixtures/reference.json').write_text(json.dumps(output,default=lambda v:float(v) if isinstance(v,D) else v,ensure_ascii=False,indent=2)+'\n')
print('Independent reference generated for',len(players),'players and',len(rows),'rows')
