"""Alte v2-Stände mit den Originalrouten vier bekannter Git-Versionen erzeugen und laden."""
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

GAME=Path(__file__).resolve().parents[1]
VERSIONS=[
    ('9e8733418306dadfcd6e9df66f5c115c51da3b36',['direkt','leise','erkunden','einsatz']),
    ('e1c083cc7aa7f33af3bbf70e5bf47acc53862c9a',['direkt','leise','erkunden','einsatz']),
    ('07cd94772b838af2449b54d8ab78d3ae37056da1',['direkt','leise','erkunden']),
    ('01ebe88d8928a4cf98abe90565e328b8e07a5b7f',['direkt','leise','erkunden','einsatz']),
]
CHECK="""
import assert from 'node:assert/strict'
import {load} from 'GAME/save.js'
import {step} from 'GAME/mission.js'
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
 for(const field of ['checkpoint','t','stats','items'])assert.deepEqual(s[field],old[field])
 assert.deepEqual(s.w.slots,old.w.slots)
 assert.deepEqual(s.marks,old.marks??[]);assert.deepEqual(s.damage,old.damage??{})
 if(s.checkpoint>=5)assert(Number.isFinite(s.dispatchLift))
 for(let j=0;j<12;j++)step(s,{},1/120)
 assert(s.t>old.t)
}
"""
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
        for name in files:
            data=subprocess.check_output(['git','show',commit+':fehldruck/'+name],cwd=GAME)
            (target/name).write_bytes(data)
        (target/'vergleich.mjs').write_text(CHECK.replace('GAME/',GAME.as_uri()+'/'),encoding='utf-8')
        for route in routes:
            subprocess.run(['node','vergleich.mjs',route],cwd=target,stdout=subprocess.DEVNULL,check=True)
            print(commit[:7],route,'6 von 6 Kontrollpunkten geladen und fortgesetzt.',flush=True)
