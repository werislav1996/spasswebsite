import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {current,makeGun,updateWeapons,select} from '../weapons.js'
import {restore} from '../save.js'
import {lesen} from '../swiss-lauf.js'
import {bestaetigen,uebergang,vorschlag} from '../startauswahl.js'
import {slotNumber,targetSlot} from '../ausruestung.js'
import {weaponChoices} from '../controls.js'
import {befehl53,auswahl53} from '../einsatz53.js'
import {radAktionen} from '../aktionen.js'
import {deckungsfeuer136} from '../mechanik136.js'
import {koerper} from '../impact-pose.js'
import {shot,fly} from '../combat.js'
import {vec,eyes,face,dist} from '../space.js'
import {guardPlane} from '../dienst-technik.js'
const dt=1/120,feuer={pressed:true,fire:true},leer=()=>{}
let n=0
const laden=s=>{
 const v=JSON.stringify(s),r=s.sw?lesen(v):restore(v,s.op)
 assert(r,s.op+' · '+current(s.w).id+' bei '+s.t);n++
 return r
}
for(let j=1;j<=13;j++){
 const op='swiss'+String(j).padStart(2,'0'),s=newGame(false,op)
 s.difficulty='normal'
 const k=['hornisse','murmeltier','alpenblick'][j%3]
 laden(s)
 assert(!bestaetigen(s,['pistol',k,'mortar',k],[],true))
 assert(!bestaetigen(s,['pistol','carbine','mortar','lmg'],[],true))
 assert(bestaetigen(s,['pistol','carbine','mortar',k],[],true))
 assert.equal(weaponChoices(s).at(-1).id,k)
 assert.equal(targetSlot(s.w,k),3)
 assert.equal(slotNumber(3),4)
 assert.equal(current(laden(s).w).id,current(s.w).id)
 if(j!==1&&j!==3){
  step(s,{slot:3},dt,leer)
  assert.equal(current(s.w).id,k)
  assert.equal(current(laden(s).w).id,k)
 }
 const t=uebergang(newGame(false,'swiss03'),s)
 assert.equal(vorschlag(t,true)[3],k)
 const f=structuredClone(s);delete f.startGeraet53
 assert(!lesen(JSON.stringify(f)))
}
function probe(id,slot=1){
 const s=newGame(false,'tower'),{w,p}=s,events=[]
 s.t=5;w.slot=slot;s.startSide=slot?'eagle':id;s.startGuns=[slot?id:'mp','lever']
 w.slots=[s.startSide,...s.startGuns].map(makeGun)
 const g=current(w),emit=e=>{events.push(e);if(e.type==='shot'&&id!=='chronos')shot(s,e,leer)}
 const cmd=key=>assert(befehl53(s,key,emit),key)
 const tick=(i={},anzahl=1)=>{
  for(let j=0;j<anzahl;j++){s.t+=dt;updateWeapons(s,j?{fire:i.fire}:i,dt,emit);fly(s,dt,emit)}
 }
 assert(radAktionen(s).some(q=>q.key==='einsatz53'))
 return {s,p,w,g,events,tick,cmd}
}
{
 const {s,p,w,g,tick,cmd}=probe('shield'),side=w.slots[0],mag=side.mag
 cmd('platteAn');tick({},100);assert.equal(current(w),side);laden(s)
 const a=eyes(p),b={...a,z:a.z-4},treffer=()=>guardPlane(s,b,vec(Math.PI),6,a)
 assert(treffer()>0)
 tick(feuer);assert.equal(side.mag,mag-1);assert.equal(g.mag,10);assert.equal(treffer(),undefined)
 tick({},110);assert(treffer()>0)
 tick({reload:true},330);assert.equal(side.mag,mag)
 cmd('platteAus');tick({},90);assert.equal(current(w),g);assert(!w.schild53);laden(s)
}
{
 const {s,p,w,g,tick,cmd}=probe('taser',0)
 const [e,f]=s.enemies
 for(const [j,k] of [e,f].entries())Object.assign(k,{x:p.x+j*1.45,z:p.z-4,y:0,vest:0})
 p.pitch=-.115
 tick(feuer,90);assert.equal(g.mag,1);assert.equal(s.draht53[0].fach,1);laden(s)
 p.yaw=face(p,f);tick(feuer,40);assert.equal(g.mag,0)
 assert.deepEqual(s.draht53.map(k=>k.fach),[1,2]);laden(s)
 cmd('puls1');tick();assert(e.ko);assert(!f.ko)
 tick({alt:true});assert(f.ko);assert.equal(s.draht53.length,0);laden(s)
}
{
 const {s,p,g,tick,cmd}=probe('sticky')
 p.pitch=-.2
 cmd('zeit')
 for(let i=1;i<=3;i++){cmd('gruppe');tick(feuer,107)}
 assert.deepEqual(s.haft120.map(k=>k.gruppe53),[1,2,3]);laden(s)
 cmd('gruppe2');tick({},21);assert.equal(s.haft120.length,3);laden(s)
 tick({},61);assert.deepEqual(s.haft120.map(k=>k.gruppe53),[1,3])
 tick({alt:true},72);assert.deepEqual(s.haft120.map(k=>k.gruppe53),[1])
}
{
 const {s,p,w,g,tick,cmd,events}=probe('chronos',0)
 s.energy=200;cmd('folge');cmd('intervall');tick({alt:true})
 for(const [j,e] of s.enemies.slice(0,3).entries()){
  Object.assign(e,{x:28+j,y:0,z:41})
  const a=eyes(p),b=koerper(e,s.t).chest
  p.yaw=face(a,b);p.pitch=Math.atan2(b.y-a.y,dist(a,b))
  tick({fire:true},9)
 }
 assert.equal(w.marken136.length,3)
 tick({},72)
 const folge=events.filter(a=>a.type==='shot')
 assert.deepEqual(folge.map(a=>a.ziel136.id),[2,1,0]);assert(folge[2].time-folge[0].time>=.36);laden(s)
}
for(const abbruch of [false,true]){
 const s=newGame('schwer'),w=s.w,g=w.slots[w.slot]=makeGun('mortar'),zeit=[],anzahl=g.reserve+g.mag
 assert(befehl53(s,'paar'));s.p.pitch=-.121
 for(let i=0;i<660;i++){
  step(s,i===92?feuer:{},dt,e=>{if(e.type==='boom'&&e.id==='mortar')zeit.push(s.t)})
  if(abbruch&&i===140)s.p.x+=1
 }
 assert.equal(zeit.length,abbruch?1:2);assert.equal(g.mag+g.reserve,anzahl-zeit.length)
 if(!abbruch)assert(zeit[1]-zeit[0]<.04)
}
{
 const s=newGame('schwer'),w=s.w,g=w.slots[w.slot]=makeGun('javelin')
 for(const tank of s.schwer142.wagen.slice(0,2))for(let j=0;j<330;j++){
  const a=eyes(s.p),b=tank.box
  s.p.yaw=face(a,b);s.p.pitch=Math.atan2(b.y-a.y,dist(a,b))
  step(s,{aim:true},dt,leer)
 }
 assert.equal(s.wagen53.length,2)
 const v=s.wagen53[0]
 assert(befehl53(s,'wagen'+v.wagen));assert.equal(s.peil142.wagen,v.wagen)
 step(s,feuer,dt,leer);assert.equal(s.projectiles.find(q=>q.item==='javelin').ziel136.wagen,v.wagen)
}
{
 const werte=[]
 for(const id of ['mp5','sg550','m60','mg42','gatling','m2']){
  const {s,p,w}=probe(id),e=s.enemies[0]
  e.state='combat';Object.assign(e,{x:p.x+.22,z:p.z-3,y:0})
  const feuer=d=>deckungsfeuer136(s,eyes(p),vec(0),{d},()=>({x:p.x+1,y:0,z:p.z-4}),id,1)
  feuer(2);assert(!e.druck53)
  feuer(4);const wert=e.druck53.wert
  feuer(4);assert.equal(e.druck53.wert,wert);werte.push(wert)
 }
 assert(werte.every((a,i)=>!i||a>werte[i-1]))
}
console.log('Feldbefehle · '+n+' Spielstände, 13 Kapitel, Schild, TASER, Gecko, Chronos, Mörser, Javelin und Unterdrückung')
