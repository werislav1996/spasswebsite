"""Alte v2-Stände mit den Originalrouten acht bekannter Git-Versionen erzeugen und laden."""
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

GAME=Path(__file__).resolve().parents[1]
LATEST='e0ff3fca22cfb640c4d8d929dd1793d1df8f6ff5'
PHASE4='79e31203da433a6a3903e48e17386c7167f3f244'
PHASE5='9ec421ea2aef857556b6bb6162ee24b17b975d8a'
PHASE6='b3bf9b69085a29c5d123988a6210b614f531c864'
VERSIONS=[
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
def modules(commit):
    names=subprocess.check_output(['git','ls-tree','--full-tree','--name-only',commit+':fehldruck'],cwd=GAME).decode().splitlines()
    return [n for n in names if n.endswith('.js')]

for commit,routes in VERSIONS:
    with TemporaryDirectory(prefix='fehldruck-v2-') as tmp:
        target=Path(tmp)
        (target/'tests').mkdir()
        files=['mission.js','layout.js','combat.js','save.js','space.js','weapons.js','tests/route.mjs']
        if 'einsatz' in routes:
            files.append('spuren.js')
        if commit.startswith(('9e87334','e1c083c')):
            files.append('environment.js')
        if commit.startswith('9e87334'):
            files.extend(['extras.js','assignments.js'])
        if commit in (LATEST,PHASE4,PHASE5,PHASE6):
            files=modules(commit)+['tests/route.mjs','tests/stufen.mjs']
        for name in files:
            data=subprocess.check_output(['git','show',commit+':fehldruck/'+name],cwd=GAME)
            (target/name).write_bytes(data)
        (target/'vergleich.mjs').write_text(CHECK.replace('GAME/',GAME.as_uri()+'/'),encoding='utf-8')
        for route in routes:
            subprocess.run(['node','vergleich.mjs',route],cwd=target,stdout=subprocess.DEVNULL,check=True)
            print(commit[:7],route,'6 von 6 Kontrollpunkten geladen und fortgesetzt.',flush=True)

# Die vier früheren Fassungen mit fünf Sondereinsätzen erzeugen eigene Stände.
SIDE="""
import assert from 'node:assert/strict'
import {step} from 'GAME/mission.js'
import {remapWatch} from 'GAME/progress.js'
import {resumeMission} from 'GAME/progress.js'
import {editions} from 'GAME/extras.js'
import {checkpoint as original} from './progress.js'
import {newGame as start} from './mission.js'
const memory=new Map(),history=[]
Object.defineProperty(globalThis,'localStorage',{value:{
 setItem(k,v){memory.set(k,v);if(k.includes('.mission.'))history.push([k,v])},
 getItem(k){return memory.get(k)??null}
}})
for(const op of Object.keys(editions))original(start(false,op))
await import('./tests/sondereinsaetze.mjs')
const stages=new Set()
for(const [key,value] of history){
 const old=JSON.parse(value)
 memory.set(key,value)
 const s=resumeMission(old.op,'normal')
 assert(s,old.op+' / '+old.stage)
 for(const k of ['stage','flags','p','stats'])assert.deepEqual(s[k],old[k])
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
 stages.add(old.op+s.stage)
}
assert.equal(stages.size,20)
console.log('Sondereinsätze – alle 20 Abschnitte aus '+history.length+' alten Sicherungen geladen und fortgesetzt.')
"""
for commit in ['bffb6f5893d74da9508856853f08719deafb79a6',LATEST,PHASE4,PHASE5,PHASE6]:
    with TemporaryDirectory(prefix='fehldruck-archiv-') as tmp:
        target=Path(tmp)
        (target/'tests').mkdir()
        files=modules(commit)+['tests/sondereinsaetze.mjs']
        if commit in (LATEST,PHASE4,PHASE5,PHASE6):
            files.append('tests/stufen.mjs')
        for name in files:
            data=subprocess.check_output(['git','show',commit+':fehldruck/'+name],cwd=GAME)
            (target/name).write_bytes(data)
        (target/'vergleich.mjs').write_text(SIDE.replace('GAME/',GAME.as_uri()+'/'),encoding='utf-8')
        print('Sondereinsätze aus',commit[:7],flush=True)
        subprocess.run(['node','vergleich.mjs'],cwd=target,check=True)
