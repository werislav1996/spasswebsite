"""Alte v2-Stände mit den Originalrouten aus der Git-Historie erzeugen und laden."""
from pathlib import Path
import subprocess
from io import BytesIO
from zipfile import ZipFile
import argparse
from tempfile import TemporaryDirectory

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--neu',action='store_true',help='Nur den letzten Stand vor dem Waffenumbau prüfen.')
parser.add_argument('--main',action='store_true',help='Nur die letzten Stände vor Werksschutz und Ausbau prüfen.')
parser.add_argument('--side',action='store_true',help='Nur Einsätze und Zweite Schicht prüfen.')
parser.add_argument('--schicht',action='store_true',help='Nur die bisherigen Generationen der Zweiten Schicht prüfen.')
args=parser.parse_args()
MONTAGE='7ea30e146db381c576fe03f09f8ec673e7578f2c'
VOR_UMBAU='2651977d262ccc5db3a16cbbcca8be9bddf6413d'
VOR_AUSBAU='18cd5fd2912d5d2a5690ef297d275b13b02ef940'
MAIN='19b7547c0e8ef783c89559ee5edd7c4b3e2e1abd'
FOKUS='c0d761e84e012e0ebea56178a9645d887dc21f84'
VOR_FOKUS='ac20615a3bc215889270a9673967c6e9dbf7724d'
GAME=Path(__file__).resolve().parents[1]
LATEST='e0ff3fca22cfb640c4d8d929dd1793d1df8f6ff5'
PHASE4='79e31203da433a6a3903e48e17386c7167f3f244'
PHASE5='9ec421ea2aef857556b6bb6162ee24b17b975d8a'
PHASE6='b3bf9b69085a29c5d123988a6210b614f531c864'
VERSIONS=[
    (MONTAGE,['direkt','leise','erkunden','einsatz']),
    (VOR_UMBAU,['direkt','leise','erkunden','einsatz']),
    (VOR_AUSBAU,['direkt','leise','erkunden','einsatz']),
    (MAIN,['direkt','leise','erkunden','einsatz']),
    (FOKUS,['direkt','leise','erkunden','einsatz']),
    (VOR_FOKUS,['direkt','leise','erkunden','einsatz']),
    (PHASE6,['direkt','leise','erkunden','einsatz']),
    (PHASE5,['direkt','leise','erkunden','einsatz']),
    (PHASE4,['direkt','leise','erkunden','einsatz']),
    (LATEST,['direkt','leise','erkunden','einsatz']),
    ('9e8733418306dadfcd6e9df66f5c115c51da3b36',['direkt','leise','erkunden','einsatz']),
    ('e1c083cc7aa7f33af3bbf70e5bf47acc53862c9a',['direkt','leise','erkunden','einsatz']),
    ('07cd94772b838af2449b54d8ab78d3ae37056da1',['direkt','leise','erkunden']),
    ('01ebe88d8928a4cf98abe90565e328b8e07a5b7f',['direkt','leise','erkunden','einsatz']),
]
# Ein fehlender Commit ist eine Lücke des lokalen Klons. Das Laden eines
# existierenden Stands wird davon unabhängig geprüft.
SCHICHT=[MONTAGE,VOR_UMBAU,VOR_AUSBAU,MAIN,FOKUS,VOR_FOKUS]
SIDE_VERSIONS=[*SCHICHT,'bffb6f5893d74da9508856853f08719deafb79a6',LATEST,PHASE4,PHASE5,PHASE6]
if args.neu:wanted=[MONTAGE]
elif args.main:wanted=[MONTAGE,VOR_UMBAU,VOR_AUSBAU,MAIN]
elif args.schicht:wanted=SCHICHT
else:wanted=list(dict.fromkeys(SIDE_VERSIONS+([] if args.side else [c for c,_ in VERSIONS])))
missing=[c for c in wanted if subprocess.run(['git','cat-file','-e',c+':fehldruck/mission.js'],cwd=GAME.parent,stderr=subprocess.DEVNULL).returncode]
if missing:print("Git-Historie fehlt, Migration dieser Stände nicht geprüft.",*missing,flush=True)

GUARDS="""
import {newGame as dienstbeginn} from 'GAME/mission.js'
function pruefeExemplar(g,alt,quelle=false){
 if(['paint','air','baton'].includes(alt?.id))return assert(g==null)
 if(!alt)return assert.deepEqual(g,alt)
 assert(g)
 for(const [key,value] of Object.entries(alt)){
  if(alt.id==='dual'&&quelle&&['mag','reserve'].includes(key)){
   // In der Loge wurde früher ausschliesslich der Inhalt von left übernommen.
   assert.equal(g[key],0);continue
  }
  if(alt.id==='dual'&&!quelle&&key==='id'){assert.equal(g.id,'pistol');assert(g.akimbo);continue}
  if(alt.id==='dual'&&!quelle&&key==='alt'){assert.equal(g.silencer,alt.silencer);continue}
  if(alt.id==='pistol'&&key==='silencer'){assert.equal(g.silencer,alt.alt||alt.silencer);continue}
  assert.deepEqual(g[key],value,alt.id+' / '+key)
 }
}
function pruefeSlots(s,old){
 assert.equal(s.w.slot,['paint','air','baton'].includes(old.w.slots[old.w.slot].id)?0:old.w.slot)
 for(const [j,g] of old.w.slots.entries())pruefeExemplar(s.w.slots[j],g)
 for(const [j,e] of old.enemies.entries())if(e.rearm){
  assert.equal(s.enemies[j].rearm.from,e.rearm.from)
  pruefeExemplar(s.enemies[j].rearm.gun,e.rearm.gun)
 }
}
const versetzt=old=>old.op==='hotel'&&!old.seefluegel||old.op==='zug'&&!old.wagenplan
function pruefeGrundriss(old,s){
 const a=old.p,b=s.p
 if(!versetzt(old))return assert.deepEqual(b,a)
 // Nur der Standort wechselt. Gesundheit, Haltung und Blick bleiben gleich.
 const rest=({x,y,z,...p})=>p
 assert.deepEqual(rest(b),rest(a))
 assert(stand(s,b.x,b.y,b.z,.32,1.74))
 if(s.op==='hotel'){
  assert.equal(s.seefluegel,1)
  // ac20615 sicherte Abschnitt 4 noch am Seebalkon vor der Dachtreppe.
  assert.equal(b.y,a.y>9.7?10:a.y)
  if(s.stage===4&&a.y===5)assert(b.z>=39.7&&b.z<43)
  if(s.stage===1)assert(b.z<10)
  if(s.stage===2)assert(Math.hypot(b.x-24,b.z-25.6)<1.6)
  if(s.stage===3)assert(b.z>=28&&b.z<=42)
 }else{
  assert.equal(s.wagenplan,1)
  assert.equal(b.y,a.y===5?3.2:0)
  const marken=[[0,0],[12,19],[27,81],[60,151],[82,192],[90,202]]
  const i=marken.findIndex(([z],i)=>i&&z>=a.z)
  const [z0,v0]=marken[i-1],[z1,v1]=marken[i]
  const z=a.y===5?32+(a.z-26)*134/15:v0+(a.z-z0)*(v1-v0)/(z1-z0)
  assert(Math.abs(b.z-z)<=5.601)
  assert.equal(a.z>82,b.z>192)
 }
}
function pruefeAltdienst(old,s){
 const plan=versetzt(old)&&dienstbeginn(false,s.op,s.schutzplan)

 assert.equal(s.enemies.length,old.enemies.length)
 for(const [i,before] of old.enemies.entries()){
  const e=s.enemies[i]
  for(const k of ['id','kind','hp','resigned','escaped','disarmed','assisting','rescuedBy','shield'])
   assert.deepEqual(e[k],before[k],(s.op||'Werk')+' / '+i+' / '+k)
  if(before.hp===0)assert.equal(e.state,before.state)
  if(plan){
   assert.deepEqual(e.home,plan.enemies[i].home)
   assert.equal(e.slot,plan.enemies[i].slot)
   assert(stand(s,e.x,e.y,e.z,.31,e.hp>0?1.71:.51),JSON.stringify([s.op,i,e.x,e.y,e.z]))
   continue
  }
  assert.deepEqual(e.home,before.home)
  assert.equal(e.y,before.y)
  if(e.x!==before.x||e.z!==before.z){
   if(!s.op&&before.kind==='boss'&&!old.flags?.swap&&before.hp===300&&before.x===51&&before.y===5&&before.z===38){
    assert.deepEqual([e.x,e.z],[54.24,34.26])
   }else assert(Math.hypot(e.x-before.x,e.z-before.z)<=2.401,JSON.stringify([s.op,i,before.x,before.z,e.x,e.z]))
   assert(stand(s,e.x,e.y,e.z,.32,e.hp>0?1.71:.51))
  }
 }
}
"""
CHECK="""
import {stand} from 'GAME/space.js'
"""+GUARDS+"""
import assert from 'node:assert/strict'
import {load} from 'GAME/save.js'
import {step} from 'GAME/mission.js'
import {remapWatch} from 'GAME/progress.js'
let raw
const history=[]
Object.defineProperty(globalThis,'localStorage',{value:{
 setItem(key,value){assert.equal(key,'nassfutter.fehldruck.v2');raw=value;history.push(value)},
 getItem(){return raw??null}
}})
await import('./tests/route.mjs')
assert.deepEqual(history.map(value=>JSON.parse(value).checkpoint),[1,2,3,4,5,6])
for(raw of history){
 const old=JSON.parse(raw),s=load()
 assert(s,'Abgelehnter Kontrollpunkt '+old.checkpoint)
 pruefeAltdienst(old,s)
 assert.equal(s.energy,old.energy??200);assert.equal(s.focusUsed,old.focusUsed??false)
 for(const field of ['checkpoint','t','stats'])assert.deepEqual(s[field],old[field])
 for(const [key,item] of Object.entries(old.items))pruefeExemplar(s.items[({air:'flamer',paint:'mp5',baton:'fern'})[key]??key],item,true)
 for(const k of Object.keys(s.items))if(!Object.hasOwn(old.items,k))assert(['flare','rivet','mp5','shield','fern','flamer'].includes(k))
 pruefeSlots(s,old)
 assert.deepEqual(s.marks,old.marks??[]);assert.deepEqual(s.damage,old.damage??{})
 if(s.checkpoint>=5)assert(Number.isFinite(s.dispatchLift))
 if(s.armory===4){
  const modern=remapWatch(s)
  assert(modern,'Keine Umstellung möglich '+(s.op||'Werk')+' / '+s.stage)
  assert.deepEqual(modern.w.slots,s.w.slots)
  assert.deepEqual(modern.stats,s.stats)
  assert.deepEqual(modern.flags,s.flags)
  assert.equal(modern.armory,5)
  for(let j=0;j<12;j++)step(modern,{},1/120)
  assert(modern.t>old.t)
 }
 for(let j=0;j<12;j++)step(s,{},1/120)
 assert(s.t>old.t)
}
"""
def copy_modules(commit,target):
    raw=subprocess.check_output(['git','archive','--format=zip',commit+':fehldruck','*.js','tests/*.mjs'],cwd=GAME.parent)
    with ZipFile(BytesIO(raw)) as files:
        for name in files.namelist():
            path=Path(name)
            if path.parent in [Path('.'),Path('tests')] and path.suffix in ['.mjs','.js']:
                (target/path).write_bytes(files.read(name))

for commit,routes in VERSIONS:
    if args.side or args.schicht or commit not in wanted or commit in missing:continue
    with TemporaryDirectory(prefix='fehldruck-v2-') as tmp:
        target=Path(tmp)
        (target/'tests').mkdir()
        copy_modules(commit,target)
        (target/'vergleich.mjs').write_text(CHECK.replace('GAME/',GAME.as_uri()+'/'),encoding='utf-8')
        for route in routes:
            subprocess.run(['node','vergleich.mjs',route],cwd=target,stdout=subprocess.DEVNULL,check=True)
            print(commit[:7],route,'6 von 6 Kontrollpunkten geladen und fortgesetzt.',flush=True)

# Die Originalfahrten erzeugen die damals tatsächlich geschriebenen Kontrollpunkte.
SIDE="""
import {stand} from 'GAME/space.js'
import {schichtZiel} from 'GAME/schicht-weg.js'
"""+GUARDS+"""
import assert from 'node:assert/strict'
import {step} from 'GAME/mission.js'
import {remapWatch,resumeMission} from 'GAME/progress.js'
import {restore} from 'GAME/save.js'
import {pending} from 'GAME/assignments.js'
import {editions} from 'GAME/extras.js'
import {checkpoint as original} from './progress.js'
import {newGame as start} from './mission.js'
const memory=new Map(),history=[]
Object.defineProperty(globalThis,'localStorage',{value:{
 setItem(k,v){memory.set(k,v);if(k.includes('.mission.'))history.push([k,v])},
 getItem(k){return memory.get(k)??null}
}})
const vierzigplus=process.argv.includes('--vierzigplus'),ausbau=process.argv.includes('--ausbau')
const shift=process.argv.includes('--schicht')
const ops=shift?['bahnhof','hotel','server','zug','sturm','villa']:Object.keys(editions)
for(const op of ops)original(start(false,op))
const route=shift?'zweite-schicht':'sondereinsaetze'
if(shift)process.argv.splice(2)
await import('./tests/'+route+'.mjs')
const stages=new Set(),failed=[]
for(const [key,value] of history){
 const old=JSON.parse(value)
 memory.set(key,value)
 const s=resumeMission(old.op,'normal')
 if(!s){failed.push([old.op,old.stage,old.p.x,old.p.y,old.p.z]);continue}
 pruefeAltdienst(old,s)
 if(shift){
  assert.equal(s.schutzplan,old.schutzplan??1)
  if(!old.schutzplan)assert.equal(s.umgestellt,true)
  for(const [i,e] of s.enemies.entries()){
   assert.equal(e.slot,old.enemies[i].slot??i);assert(e.posten.startsWith(old.op+'/'))
   if(old.enemies[i].posten)assert.equal(e.posten,old.enemies[i].posten)
   assert.equal(e.ko,old.enemies[i].ko)
   pruefeExemplar(e.drop?.gun,old.enemies[i].drop?.gun)
  }
 }
 pruefeGrundriss(old,s)
 for(const k of ['stage','checkpoint','t','stats'])assert.deepEqual(s[k],old[k])
 for(const k of ['lift','riding','crane','duplicate','hotelLift','buchwand','emilWeg','laraWeg','presseWeg','secret'])
  assert.equal(s.flags[k],old.flags[k],old.op+' / '+k)
 assert.equal(s.energy,old.energy??200);assert.equal(s.focusUsed,old.focusUsed??false)
 if(old.op==='server')assert.equal(!!s.flags.bandBereit,old.schichtWeg?!!old.flags.bandBereit:!!old.flags.bankrot)
 if(old.op==='server'&&old.schichtWeg&&old.flags.bankrot){
  assert(s.flags.bankrot&&!pending(s).length)
  assert.equal(s.actionAt.bankrot,old.actionAt.bankrot)
  assert.match(schichtZiel(s)[0],/Laderampe|Seitengang|Rampe|Lastenlift/)
 }else if(old.op==='villa'&&old.flags.druckLaeuft){
  assert(s.flags.druckLaeuft&&s.druckStart===old.druckStart)
  assert.equal(pending(s).length,0)
  assert.match(schichtZiel(s)[0],/Presse läuft/)
 }else assert(pending(s).length,old.op+' / Ziel fehlt')
 const copy=restore(JSON.stringify({...s,energy:0}),old.op)
 assert(copy,old.op+' / Zweites Laden');assert.equal(copy.energy,0)
 assert.deepEqual(copy.flags,s.flags)
 assert.deepEqual(copy.p,s.p)
 pruefeSlots(s,old)
 if(s.armory===4){
  const modern=remapWatch(s)
  assert(modern,'Keine Umstellung möglich '+(s.op||'Werk')+' / '+s.stage)
  assert.deepEqual(modern.w.slots,s.w.slots)
  assert.deepEqual(modern.stats,s.stats)
  assert.deepEqual(modern.flags,s.flags)
  assert.equal(modern.armory,5)
  for(let j=0;j<12;j++)step(modern,{},1/120)
  assert(modern.t>old.t)
 }
 for(let j=0;j<12;j++)step(s,{},1/120)
 assert(s.t>old.t)
 stages.add(old.op+old.stage)
}
assert.deepEqual(failed,[],'Abgelehnte alte Positionen '+JSON.stringify(failed))
// Der frühe Gepäckfang und die Archivabkürzung erlauben im Fokus-Stand
// absichtlich übersprungene Abschnitte. Sämtliche real erzeugten Stände
// müssen sich laden lassen, auch wenn ein Weg früh endet.
const realStages=new Set(history.map(([,v])=>{const q=JSON.parse(v);return q.op+q.stage}))
assert.deepEqual(stages,realStages)
for(const id of ops)assert(stages.has(id+'1')&&[2,3,4].some(i=>stages.has(id+i)),id+' / Start und Spielfortschritt')
if(history.some(([,v])=>JSON.parse(v).energy!==undefined)){
 assert.equal(stages.size,shift?24:19)
 assert.equal(history.length,shift?(vierzigplus?43:39):ausbau?34:35)
}else assert.equal(stages.size,ops.length*4)
console.log(route+' – alle '+stages.size+' Abschnitte aus '+history.length+' alten Sicherungen geladen und fortgesetzt.')
"""
for commit in SIDE_VERSIONS:
    if commit not in wanted or commit in missing:continue
    with TemporaryDirectory(prefix='fehldruck-archiv-') as tmp:
        target=Path(tmp)
        (target/'tests').mkdir()
        copy_modules(commit,target)
        (target/'vergleich.mjs').write_text(SIDE.replace('GAME/',GAME.as_uri()+'/'),encoding='utf-8')
        if not args.schicht:
            print('Sondereinsätze aus',commit[:7],flush=True)
            subprocess.run(['node','vergleich.mjs']+(['--ausbau'] if commit in (MONTAGE,VOR_UMBAU) else []),cwd=target,check=True)
        if commit in SCHICHT:
            print('Zweite Schicht aus',commit[:7],flush=True)
            subprocess.run(['node','vergleich.mjs','--schicht']+(['--vierzigplus'] if commit in (MAIN,VOR_AUSBAU,VOR_UMBAU,MONTAGE) else [])+(['--ausbau'] if commit in (MONTAGE,VOR_UMBAU) else []),cwd=target,check=True)
if missing:raise SystemExit('Unvollständige Git-Historie. Die übrigen Stände bestanden.')
