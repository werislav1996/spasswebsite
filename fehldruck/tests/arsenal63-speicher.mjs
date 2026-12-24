import assert from 'node:assert/strict'
import {neu16} from './arsenal63-liste.mjs'
import {shot,fly} from '../combat.js'
import {validProjectiles} from '../flugbahn.js'
import {newGame} from '../mission.js'
import {restore} from '../save.js'
import {makeGun,pickup,current,updateWeapons} from '../weapons.js'
import {fitsSlot} from '../ausruestung.js'
import {validAmmo} from '../munition.js'
import {pruefeWaffe,pruefeMontage} from '../waffen-bestand.js'
import {rohrStand} from '../arsenal63-mechanik.js'
function start(id){
 const s=newGame(false,'tower'),w=s.w
 w.slot=fitsSlot(id,1)?1:0
 s.startSide=w.slot?'pistol':id;s.startGuns=[w.slot?id:'mp','lever']
 w.slots=[s.startSide,...s.startGuns].map(makeGun)
 s.t=2
 return s
}
let punkte=0
function lesen(s){
 const {w}=s,g=current(w)
 assert(pruefeWaffe(g,s,w.slot),g.id+' Exemplar')
 assert(pruefeMontage(s),g.id+' Montage')
 const q=restore(JSON.stringify(s),s.op)
 assert(q,g.id+' bei '+s.t);punkte++
 assert.deepEqual(current(q.w),g);assert.deepEqual(q.w.reload,w.reload)
 return q
}
const tick=(s,i={},d=1/120)=>{s.t+=d;updateWeapons(s,i,d)}
for(const id of neu16){
 const s=start(id),w=s.w,g=current(w)
 lesen(s)
 for(const version of [5,6,7,8]){
  assert(!restore(JSON.stringify({...s,waffenstand:version}),s.op),id+' in Ausgabe '+version)
 }
 const alt=structuredClone(s)
 delete current(alt.w).baureihe
 assert(!restore(JSON.stringify(alt),alt.op))
 tick(s,{pressed:true});assert.equal(g.count,1)
 lesen(s)
 tick(s,{},1.5);tick(s,{reload:true})
 const r=w.reload
 assert(r)
 lesen(s)
 for(const [zeit] of r.marks){
  tick(s,{},Math.max(0,r.start+zeit+.000001-s.t))
  lesen(s)
 }
 assert(!w.reload)
 tick(s,{inspect:true});assert(w.inspect);lesen(s)
 tick(s,{},4)
 const vor=structuredClone(g),ersatz=makeGun(w.slot?'carbine':'compact')
 assert.equal(pickup(w,ersatz,s.t,w.slot),g)
 tick(s,{},1)
 assert.equal(pickup(w,g,s.t,w.slot),ersatz)
 tick(s,{},1)
 assert.deepEqual(current(w),vor)
 lesen(s)
}
{
 const s=start('ksg'),g=current(s.w)
 g.ksg.rohre=[['slug','normal','dragon'],['explosive','slug']]
 g.ksg.wahl=['slug','explosive'];rohrStand(g)
 tick(s,{alt:true})
 assert.equal(g.ksg.zu,0);lesen(s)
 tick(s,{pressed:true})
 tick(s,{alt:true})
 assert.equal(g.ksg.wechsel,0)
 const q=lesen(s)
 tick(q,{},.68);assert.equal(current(q.w).ksg.aktiv,0)
 assert.deepEqual(current(q.w).ksg.rohre,[['normal','dragon'],['explosive','slug']])
 for(const merkmal of [{wahl:['slug']},{rohre:[Array(8).fill('normal'),[]]},{aktiv:2},{wechsel:1},{zu:1},{rohre:[[],['air']]}]){
  const f=structuredClone(s)
  Object.assign(current(f.w).ksg,merkmal)
  assert(!validAmmo(current(f.w)))
  assert(!restore(JSON.stringify(f),f.op))
 }
}
{
 const s=start('xm25')
 tick(s,{alt:true});tick(s,{optik:true})
 assert(current(s.w).luft&&current(s.w).zoom)
 lesen(s)
}
{
 const s=newGame(),w=s.w
 Object.assign(s,{t:10,plus:true,startGuns:['xm25','pump'],startSide:'pistol'})
 Object.assign(s.p,{x:17,y:0,z:63,yaw:0,pitch:-.08})
 w.slots=[s.startSide,...s.startGuns].map(makeGun);w.slot=1;w.aim=1
 current(w).luft=true
 updateWeapons(s,{aim:true,pressed:true},1/120,e=>{if(e.type==='shot')shot(s,e,()=>{})})
 s.t+=1/120;fly(s,1/120,()=>{})
 assert(validProjectiles(s)&&s.projectiles[0].zuendweg>10)
 const q=lesen(s)
 assert.deepEqual(s.projectiles,q.projectiles)
 q.projectiles[0].zuendweg=1
 assert(!validProjectiles(q))
}
assert(restore(JSON.stringify(newGame(false,'tower')),'tower'))
console.log(punkte,'gesicherte Phasen, Markengrenzen, Ablegen, Wiederaufnahme und Schemawechsel geprüft.')
