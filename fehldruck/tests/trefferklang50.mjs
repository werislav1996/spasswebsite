// node tests/trefferklang50.mjs
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {koerper} from '../impact-pose.js'
import {injure} from '../combat.js'
import {GUNS} from '../weapons.js'
import {trefferBank,trefferArt} from '../audio/treffer50.js'
import {brandMischer} from '../audio/brand50.js'
import {trefferKlang,salvoKlang} from '../trefferklang.js'

const clips=new Map(),kennungen=new Set()
trefferBank({createBuffer(c,n,hz){
 assert.equal(c,1);assert.equal(hz,32000)
 const data=new Float32Array(n)
 return {getChannelData:()=>data}
}},clips)
for(const [name,b] of clips){
 const a=b.getChannelData(0)
 assert(a.every(v=>Number.isFinite(v)&&Math.abs(v)<.8),name)
 assert(a.reduce((sum,v)=>sum+v*v,0)/a.length>.002,name)
 assert(a[0]===0&&a.at(-1)===0,name)
 kennungen.add(a.slice(320,448).join())
}
assert.equal(kennungen.size,10)
assert.equal(trefferArt({helm:true}),'helmKontakt')
assert.equal(trefferArt({helm:true,kopfStufe:2}),'kopfSchwer')
assert.equal(trefferArt({helm:true,kopfStufe:3}),'kopfPlatz')
assert.equal(trefferArt({explosive:true}),'sprengTreffer')
assert.equal(trefferArt({material:'visor',kopfStufe:3}),undefined)
const s=newGame('combat'),e=s.enemies[0],salvo={},hits=[],emit=v=>hits.push(v)
const info={zone:'arm',distance:4,at:e,weight:.6}
trefferKlang(emit,e,{salvo},info,5,5)
trefferKlang(emit,e,{salvo},{...info,zone:'head',head:true,kopfStufe:3,lethal:true},48,48)
salvoKlang(emit,salvo);salvoKlang(emit,salvo)
assert.equal(hits.length,1)
assert.equal(hits[0].detail.pellets,2)
assert.equal(hits[0].detail.schmerz,false)
assert.equal(trefferArt(hits[0].detail),'kopfPlatz')
trefferKlang(emit,e,{},{...info},35,35)
trefferKlang(emit,e,{brand:true},info,35,35)
assert(hits[1].detail.schmerz&&!hits[2].detail.schmerz)

// Schwere und normale Kontakte durch die gemeinsame Schadensberechnung.
for(const [id,zone,explosive,klang] of [
 ['m82','head',false,'kopfPlatz'],['m95','head',false,'kopfPlatz'],
 ['s18','head',false,'kopfPlatz'],['nitro','head',false,'kopfPlatz'],
 ['k31','head',false,'kopfSchwer'],['pistol','head',false,'helmKontakt'],
 ['pistol','chest',true,'sprengTreffer']
]){
 const q=structuredClone(s),ziel=q.enemies[0],events=[]
 q.t=10;q.stage=1
 Object.assign(q.p,{x:17,y:0,z:63})
 Object.assign(ziel,{x:17,y:0,z:58,yaw:Math.PI,hp:85,drillAbsent:false})
 injure(q,ziel,GUNS[id].damage,koerper(ziel,q.t)[zone],id,v=>events.push(v),
   {owner:'player',direct:true,serial:42,load:explosive?'explosive':'normal',contact:{zone,grade:1},explosive})
 const kontakte=events.filter(x=>x.name==='flesh'||x.name==='gearHit')
 assert.equal(kontakte.length,1,id)
 assert.equal(trefferArt(kontakte[0].detail),klang,id)
 if(ziel.hp===0)assert(!kontakte[0].detail.schmerz)
}

// Eine abgeschirmte Wache weicht den drei besser hörbaren Orten.
// Alle sichtbaren Quellen teilen sich denselben Vorrat beim Wechsel.
const aktiv=new Map(),starts=[]
const ton=brandMischer((key,vol,pan,slew,lp,rate,id)=>{
 assert.equal(key,'stoffFeuer');assert(vol>0&&Number.isFinite(rate))
 aktiv.set(id,pan);assert(aktiv.size<=3)
},id=>aktiv.delete(id),p=>({volume:p.x<0?.01:1,pan:p.x/10,lp:4000}),name=>starts.push(name))
Object.assign(s.p,{x:0,y:0,z:0,hp:100})
s.enemies=Array.from({length:6},(_,id)=>({...e,id,x:id===0?-1:id,y:0,z:2,hp:60,drillAbsent:false,
 burn:{anchor:'chest',since:0,until:2,stark:true},impact:{posture:'stand',missing:{},damage:{}}}))
const frame=t=>{s.t=t;ton.update(s,t,false)}
s.mode='play'
frame(0)
assert.deepEqual([...aktiv.keys()],['stoff/1/0','stoff/2/0','stoff/3/0'])
frame(.14);frame(.2)
assert.equal(starts.filter(x=>x==='stoffSchlag').length,3)
const ziel=s.enemies[1]
ziel.impact.posture='roll';ziel.impact.rollUntil=1.16
frame(.31)
assert.equal(starts.filter(x=>x==='stoffSchlag').length,4)
ziel.impact.posture='ground';ziel.burn=null
frame(.45)
assert.equal(starts.at(-1),'ausglut')
assert(!aktiv.has('stoff/1/0'))
assert(aktiv.has('stoff/4/0'))
for(const [id,q] of s.enemies.entries()){
 q.burn=null
 if(id!==2)q.escaped=true
 else {q.hp=0;q.glow={anchor:'chest',bisFlamme:2.2,until:3,stark:true}}
}
frame(.65)
assert.deepEqual([...aktiv.keys()],['stoff/2/0'])
frame(2.3);frame(2.6)
assert.equal(starts.filter(x=>x==='ausglut').length,2)
frame(3);assert.equal(aktiv.size,0)
s.enemies[2].generation=1;s.enemies[2].glow.until=5
frame(3.1)
assert.deepEqual([...aktiv.keys()],['stoff/2/1'])
s.mode='table';frame(3.2);assert.equal(aktiv.size,0)
s.mode='play';frame(3.3);assert.equal(aktiv.size,1)
ton.aus();assert.equal(aktiv.size,0)
console.log('5.0 · Zehn Kontakt- und Brandklänge, Schrot, Abschirmung, Rollen, Ausklang und drei bewegte Quellen geprüft.')
