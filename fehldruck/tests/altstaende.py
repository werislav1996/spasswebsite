"""Alte v2-Stände mit den Originalrouten zweier bekannter Git-Versionen erzeugen und laden."""
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

GAME=Path(__file__).resolve().parents[1]
VERSIONS=[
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
 assert.deepEqual(s.marks,[]);assert.deepEqual(s.damage,{})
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
        for name in files:
            data=subprocess.check_output(['git','show',commit+':fehldruck/'+name],cwd=GAME)
            (target/name).write_bytes(data)
        (target/'vergleich.mjs').write_text(CHECK.replace('GAME/',GAME.as_uri()+'/'),encoding='utf-8')
        for route in routes:
            subprocess.run(['node','vergleich.mjs',route],cwd=target,stdout=subprocess.DEVNULL,check=True)
            print(commit[:7],route,'6 von 6 Kontrollpunkten geladen und fortgesetzt.',flush=True)
