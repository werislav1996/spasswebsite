"""Alte v2-Stände mit den Originalrouten von zehn Git-Versionen erzeugen und laden."""
from pathlib import Path
import subprocess
from io import BytesIO
from zipfile import ZipFile
import argparse
from tempfile import TemporaryDirectory

parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--main',action='store_true',help='Nur den letzten Stand vor der Umstellung prüfen.')
parser.add_argument('--side',action='store_true',help='Nur Einsätze und Zweite Schicht prüfen.')
args=parser.parse_args()
MAIN='c0d761e84e012e0ebea56178a9645d887dc21f84'
VOR_FOKUS='ac20615a3bc215889270a9673967c6e9dbf7724d'
GAME=Path(__file__).resolve().parents[1]
LATEST='e0ff3fca22cfb640c4d8d929dd1793d1df8f6ff5'
PHASE4='79e31203da433a6a3903e48e17386c7167f3f244'
PHASE5='9ec421ea2aef857556b6bb6162ee24b17b975d8a'
PHASE6='b3bf9b69085a29c5d123988a6210b614f531c864'
VERSIONS=[
    (MAIN,['direkt','leise','erkunden','einsatz']),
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
CHECK="""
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
 assert.equal(s.energy,old.energy??200);assert.equal(s.focusUsed,old.focusUsed??false)
 for(const field of ['checkpoint','t','stats'])assert.deepEqual(s[field],old[field])
 for(const [key,item] of Object.entries(old.items))assert.deepEqual(s.items[key],item)
 for(const k of Object.keys(s.items))if(!Object.hasOwn(old.items,k))assert(['flare','rivet','air','shield','baton'].includes(k))
 assert.deepEqual(s.w.slots,old.w.slots)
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
    if args.side or args.main and commit!=MAIN:continue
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
 for(const k of ['stage','checkpoint','t','p','stats'])assert.deepEqual(s[k],old[k])
 for(const k of ['lift','riding','crane','duplicate','hotelLift','buchwand','emilWeg','laraWeg','presseWeg','secret'])
  assert.equal(s.flags[k],old.flags[k],old.op+' / '+k)
 assert.equal(s.energy,old.energy??200);assert.equal(s.focusUsed,old.focusUsed??false)
 if(old.op==='server')assert.equal(!!s.flags.bandBereit,!!old.flags.bankrot)
 assert(pending(s).length,old.op+' / Ziel fehlt')
 const copy=restore(JSON.stringify({...s,energy:0}),old.op)
 assert(copy,old.op+' / Zweites Laden');assert.equal(copy.energy,0)
 assert.deepEqual(copy.flags,s.flags)
 assert.deepEqual(copy.p,s.p)
 assert.deepEqual(s.w.slots,old.w.slots)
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
 assert.equal(history.length,shift?39:35)
}else assert.equal(stages.size,ops.length*4)
console.log(route+' – alle '+stages.size+' Abschnitte aus '+history.length+' alten Sicherungen geladen und fortgesetzt.')
"""
for commit in [MAIN,VOR_FOKUS,'bffb6f5893d74da9508856853f08719deafb79a6',LATEST,PHASE4,PHASE5,PHASE6]:
    if args.main and commit!=MAIN:continue
    with TemporaryDirectory(prefix='fehldruck-archiv-') as tmp:
        target=Path(tmp)
        (target/'tests').mkdir()
        copy_modules(commit,target)
        (target/'vergleich.mjs').write_text(SIDE.replace('GAME/',GAME.as_uri()+'/'),encoding='utf-8')
        print('Sondereinsätze aus',commit[:7],flush=True)
        subprocess.run(['node','vergleich.mjs'],cwd=target,check=True)
        if commit in [MAIN,VOR_FOKUS]:
            subprocess.run(['node','vergleich.mjs','--schicht'],cwd=target,check=True)
