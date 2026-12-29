// Schussabgabe und Geräuschgrenzen mit den Originalkollisionen der Karten.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {werkhofStart,starten,hofSchritt} from '../werkhof.js'
import {sdModelle,sdProfile} from '../werkstatt-sd.js'
import {createWeapons,makeGun,muzzle,muzzleBlocked,updateWeapons} from '../weapons.js'
import {setRounds} from '../munition.js'
import {canPair,config,setConfig,capacity} from '../ausruestung.js'
import {shot,shotNoise} from '../combat.js'
import {knallFaktor} from '../schussknall.js'
import {schussweite} from '../swiss-schall.js'
import {laufDelta} from '../arms-punkte.js'
let matrix=0,haende=0,laerm=0,welle=0
const hof=werkhofStart(newGame(),31)
assert(starten(hof))
hofSchritt(hof,1/60,()=>{})
assert.equal(hof.enemies[0].state,'combat')
hof.t=8;hof.p.pitch=.65
const s=newGame()
const stellungen=[
 // Wand im Süden, Scheibe im Obergeschoss, Absperrung im Hof
 [2.84,0,95,1.6,-1,true],[3.95,0,95,1.6,-1,false],
 [114.4,5,14.9,1.65,1,true],[113.2,5,14.9,1.65,1,false],
 [32.1,0,80.5,.92,1,true],[32.1,0,80.5,1.54,1,false]
]
for(const [id,keys] of Object.entries(sdModelle))for(const barrel of keys){
 const c={...config({id}),barrel},p=sdProfile[barrel]
 for(const [x,y,z,eye,dir,gesperrt] of stellungen){
  const w=s.w=createWeapons(),g=w.slots[1]=makeGun(id)
  w.slot=1;s.t=5;w.aim=1;w.near=0
  Object.assign(s.p,{eye,yaw:dir*Math.PI/2,pitch:0,x,y,z})
  const vorher=muzzle(s),delta=laufDelta({id,barrel})/1000
  setConfig(g,c)
  assert(Math.abs((muzzle(s).x-vorher.x)*dir-delta)<1e-6,id+' '+barrel)
  assert.equal(muzzleBlocked(s,'R'),gesperrt,id+' '+barrel+' bei '+x)
  const schuesse=[]
  updateWeapons(s,{fire:true,pressed:true,aim:true},1/120,e=>{if(e.type==='shot')schuesse.push(e)})
  assert.equal(schuesse.length,gesperrt?0:1,id+' Schuss bei '+x+' '+barrel)
  matrix++
 }
 const g={...s.w.slots[1],silencer:true}
 const a=shotNoise({...g,load:'subsonic'})
 const b=shotNoise({...g,load:'normal'})
 assert(Math.abs(a.report-.74*b.report)<1e-6)
 assert.equal(a.flash,b.flash)
 assert.equal(a.mechanism,b.mechanism)
 assert.equal(knallFaktor(g),p.report)
 assert.equal(knallFaktor({id:'werfer',barrel}),1)
 // Der erste Angreifer ist bereits im Kampf. Ein Schuss in die Luft
 // bleibt gedämpft und versetzt ihn nicht in den Suchmodus.
 hof.w=createWeapons()
 hof.w.slot=0
 const imHof=hof.w.slots[0]=makeGun(id)
 setConfig(imHof,c)
 let aHof
 updateWeapons(hof,{pressed:true,fire:true},1/60,e=>{if(e.type==='shot')aHof=e})
 assert(aHof?.silencer&&aHof.barrel===barrel,id+' '+barrel+' Werkhof')
 shot(hof,aHof,()=>{})
 assert.equal(hof.muzzleFlash.radius,1.5)
 assert.equal(hof.enemies[0].state,'combat')
 welle++
 if(!canPair(id))continue
 for(const hand of ['L','R']){
  const links=hand==='L'
  const spiel=newGame(false,'tower'),w=spiel.w
  w.slot=0
  const q=w.slots[0]=makeGun(id)
  setConfig(q,{...c,akimbo:true})
  q.leftLoaded=true
  // Die andere Hand ist leer. Ein Tastendruck darf nur die volle Seite wählen.
  for(const l of [true,false])setRounds(q,Array(l===links?Math.ceil(capacity(q)/2):0).fill('normal'),l)
  const n=q.mag+q.left,schuesse=[]
  spiel.t=5
  updateWeapons(spiel,{pressed:true,fire:true},1/60,e=>{if(e.type==='shot')schuesse.push(e)})
  assert.equal(schuesse.length,1,id+' '+barrel+' '+hand)
  assert.equal(schuesse[0].hand,hand,id+" "+barrel)
  assert(schuesse[0].silencer)
  assert.equal(q.mag+q.left,n-1)
  haende++
 }
}
// Der ruhige Rollweg in SWISSMAN 10 erlaubt den Vergleich direkt an der
// Hörgrenze. Die Schussrichtung zeigt von den beiden Prüfpersonen weg.
for(const [barrel,muzzle] of [['standard','standard'],['standard','suppressor'],...sdModelle.mp5.map(k=>[k,'standard'])]){
 const s=newGame(false,'swiss10'),w=s.w
 const g=w.slots[0]=makeGun('mp5')
 w.slot=0;s.t=8
 Object.assign(s.p,{x:-67,y:0,z:-27,eye:1.6,pitch:0,yaw:0})
 setConfig(g,{...config(g),barrel,muzzle})
 let a
 updateWeapons(s,{pressed:true,fire:true},1/60,e=>{if(e.type==='shot')a=e})
 assert(a,barrel)
 const radius=schussweite(g.id,g.silencer)*(sdProfile[barrel]?.report??1)
 for(const [j,d] of [-.08,.08].entries())Object.assign(s.enemies[j],{x:a.origin.x,y:0,z:a.origin.z+radius+d})
 shot(s,a,()=>{})
 assert.equal(s.enemies[0].akustik?.art,'shot',barrel)
 assert(!s.enemies[1].akustik,barrel)
 assert.equal(s.muzzleFlash.radius,g.silencer?1.5:14)
 laerm++
}
assert.equal(matrix,166*6)
assert.equal(haende,118)
assert.equal(welle,166)
console.log({matrix,haende,laerm,welle})
