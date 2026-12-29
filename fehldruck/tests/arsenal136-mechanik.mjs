import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {restore} from '../save.js'
import {updateWeapons,weaponSpec,makeGun,current,m2Pause,heatAt,select} from '../weapons.js'
import {capacity,fitsSlot} from '../ausruestung.js'
import {gueltig136,deckungsfeuer136,bewegung136,pariere136,schutz136} from '../mechanik136.js'
import {loadTypes,initialAmmo,validAmmo} from '../munition.js'
import {pruefeWaffe,pruefeMontage} from '../waffen-bestand.js'
import {focusLeft} from '../fokus.js'
import {vec,eyes,face,dist} from '../space.js'
import {koerper} from '../impact-pose.js'
import {push,fly} from '../combat.js'
import {waffenAktion} from '../aktionen.js'
import {radSeiten} from '../controls.js'
import {neu136} from '../arsenal136.js'
const dt=1/120,feuer={fire:true,pressed:true}
let staende=0
function probe(id){
 const s=newGame(false,'tower'),{w,p}=s
 w.slot=fitsSlot(id,1)?1:0
 s.startSide=w.slot?'pistol':id;s.startGuns=[w.slot?id:'mp','lever']
 w.slots=[s.startSide,...s.startGuns].map(makeGun)
 const g=current(w),ereignisse=[],emit=e=>ereignisse.push(e)
 s.t=2
 const typ=k=>ereignisse.filter(e=>e.type===k)
 function schritt(i={},dauer=dt){
  s.t+=dauer
  i=bewegung136(s,i,dauer,emit)
  updateWeapons(s,i,dauer,emit)
  fly(s,dauer,emit)
 }
 function zeit(n){for(let i=0;i<n;i++)schritt()}
 function lesen(){
  const ort=id+' bei '+s.t+' / '+w.reload?.at
  assert(pruefeWaffe(g,s),ort+' Waffe')
  assert(pruefeMontage(s),ort+' Montage')
  assert(gueltig136(s),ort+' Spezial')
  const stand=restore(JSON.stringify(s),s.op)
  assert(stand,ort+' Speicherstand')
  assert.deepEqual(current(stand.w),current(w));assert.deepEqual(stand.w.reload,w.reload)
  staende++
 }
 function zielen(e,zone='chest'){
  const a=eyes(p),z=koerper(e,s.t)[zone]
  p.yaw=face(a,z);p.pitch=Math.atan2(z.y-a.y,dist(a,z))
 }
 return {s,p,w,g,typ,schritt,zeit,lesen,zielen,emit}
}
for(const id of neu136){
 const {s,g,w,schritt,zeit,lesen,typ}=probe(id)
 lesen()
 assert(waffenAktion(s))
 assert.equal(radSeiten.flatMap(([,ids])=>ids).filter(k=>k===id).length,1)
 for(const k of loadTypes(id)){
  const q=makeGun(id);initialAmmo(q,k)
  assert(validAmmo(q),id+' '+k)
  assert(pruefeWaffe(q,s),id+' '+k)
  assert(weaponSpec(w,q).pellets>=1)
 }
 if(id==='gaemse')continue
 const start=g.mag
 schritt(feuer);lesen()
 assert.equal(typ('shot').length,1,id)
 assert.equal(g.mag,start-1)
 zeit(180)
 schritt({reload:true})
 const r=w.reload
 assert(r,id+' Nachladen');lesen()
 for(const [ab] of r.marks){
  schritt({},Math.max(0,r.start+ab+.000001-s.t))
  lesen()
 }
 assert.equal(g.mag,capacity(g))
 if(id==='billard')assert.equal(typ('case').length,1)
}
{
 const {s,w,g,typ,schritt,zielen,lesen}=probe('chronos')
 schritt({alt:true,focusEnabled:false});assert.equal(s.energy,200)
 const gegner=s.enemies.slice(0,6)
 schritt({alt:true});assert.equal(s.energy,100)
 assert(focusLeft(s)>0)
 for(const [j,e] of gegner.entries()){
  Object.assign(e,{x:27.75+j*.5,y:0,z:41})
  zielen(e,j===0?'head':'chest')
  schritt({fire:true},.05)
 }
 assert.equal(typ('shot').length,0)
 assert.equal(w.marken136.length,5)
 assert.equal(w.marken136[0].zone,'head')
 lesen()
 const falscherStand=structuredClone(s)
 falscherStand.w.marken136[0].zone='fehler'
 assert(!gueltig136(falscherStand))
 // Das zweite Ziel hat inzwischen den Ort verlassen.
 gegner[1].generation=1
 for(let i=0;i<6;i++)schritt({},.19)
 const folge=typ('shot')
 assert.deepEqual(folge.map(a=>a.ziel136.id),[0,2,3,4])
 assert.equal(s.energy,80);assert.equal(g.mag,8)
 assert(folge.every((a,i)=>!i||a.serial===folge[i-1].serial+1&&a.time===folge[i-1].time))
 assert.equal(w.marken136,undefined)
}
{
 const {s,g,w,p,schritt,zeit,lesen,typ}=probe('gaemse')
 p.pitch=-.29
 schritt(feuer)
 assert.equal(w.seil136.art,'zug');zeit(14);assert.equal(current(w).id,'pistol')
 assert.equal(g.mag,0);lesen()
 zeit(38);schritt(feuer)
 assert(typ('shot').some(a=>a.id==='pistol'))
 assert(p.z<45)
 schritt({alt:true});assert(!w.seil136);assert.equal(g.mag,1)
 zeit(90);lesen()
 const vorher=p.z
 schritt(feuer);zeit(100)
 assert(!w.seil136&&p.z<vorher-3&&current(w).id==='gaemse')
}
{
 const {p,w,g,typ,schritt,zeit}=probe('gaemse')
 p.pitch=1.37;schritt(feuer)
 assert.equal(typ('shot')[0].id,'gaemse')
 assert.equal(w.seil136.art,'leer')
 zeit(66);assert(!w.seil136);assert.equal(g.mag,1)
}
for(const art of ['gegner','schild','fund']){
 const {s,w,p,g,schritt,zeit,zielen,typ,lesen}=probe('gaemse')
 const e=s.enemies[0]
 Object.assign(e,{x:29,z:40,y:0})
 if(art==='fund'){
  e.drop={x:29,y:0,z:40,gun:makeGun('mp')}
  e.x=24;p.pitch=Math.atan2(-1.52,5)
 }else{
  if(art==='schild')e.shield=[1,1]
  zielen(e)
 }
 schritt(feuer)
 assert.equal(w.seil136.art,art)
 if(art==='gegner'){
  zeit(20);assert.equal(e.z,40)
  for(let n=0;n<22;n++)schritt({fire:true})
  const pause=e.z;assert(pause>40)
  zeit(30);assert.equal(e.z,pause);lesen()
  for(let n=0;n<95&&w.seil136;n++)schritt({fire:true})
  assert.equal(w.nahzug.id,e.id)
  assert(gueltig136(s))
  push(s,()=>{})
  assert.equal(e.impact.posture,'roll')
  assert(!w.nahzug);lesen()
 }else zeit(100)
 assert.equal(g.mag,1)
 if(art==='schild')assert.equal(e.shield,null)
 else assert(dist(p,art==='fund'?e.drop:e)<2)
 assert.equal(typ('signalHit').length,art==='fund'?0:1)
}
{
 const {s,w,g,schritt,zeit,zielen,lesen,emit}=probe('tomahawk')
 const e=s.enemies[0]
 Object.assign(e,{x:29,z:43.4,y:0});zielen(e)
 schritt({alt:true,altHeld:true})
 assert(pariere136(s,e,emit));assert(g.beil136);assert(e.stun>s.t)
 assert.equal(w.konter136.id,e.id)
 lesen()
 zeit(30)
 schritt({melee:true});zeit(20)
 assert(!w.konter136)
 assert(e.hp<85);assert(g.beil136)
}
{
 const {s,p,g,schritt,zeit,lesen}=probe('tomahawk')
 schritt({alt:true});assert(!g.beil136);lesen()
 zeit(100);assert(s.beil136?.ruht);lesen()
 p.x=s.beil136.x;p.z=s.beil136.z+.25
 schritt()
 assert(!s.beil136&&g.beil136)
}
{
 const {s,w,g,p,schritt,zeit,lesen}=probe('m2')
 const frei=weaponSpec(w)
 schritt({alt:true});assert(w.m2Stand136);lesen()
 const fest=weaponSpec(w);assert(fest.spread<frei.spread*.4&&fest.kick<frei.kick*.5)
 const still=bewegung136(s,{x:1,z:1},dt,()=>{})
 assert(!still.x&&!still.z)
 g.beschlag='schild'
 assert(schutz136(s,{x:29,z:40,kind:'round'},10)<10)
 assert.equal(schutz136(s,{x:29,z:50,kind:'round'},10),10)
 zeit(70);schritt({alt:true});assert(!w.m2Stand136)
 const e=s.enemies[0],r={x:29,y:1.55,z:40,direction:vec(0)}
 Object.assign(e,{x:29.65,y:0,z:39.5,state:'combat',wind:0})
 s.projectiles=[{item:'m2',owner:'player',flight:2,age:0,range:120,rays:[r]}]
 deckungsfeuer136(s,r,r.direction,{d:1},()=>({x:31,y:0,z:40}))
 assert(e.withdrawUntil>s.t&&e.cover&&e.duck>0)
}
{
 const {s,w,schritt,zeit,zielen,emit}=probe('tomahawk')
 const e=s.enemies[0]
 Object.assign(e,{x:29,z:43.4,y:0});zielen(e)
 schritt({alt:true,altHeld:true})
 assert(pariere136(s,e,emit))
 zeit(97)
 assert(!w.konter136)
}
for(const stand of [false,true]){
 const {s,g,w,typ,schritt,zeit,lesen}=probe('m2')
 if(stand){schritt({alt:true});zeit(70)}
 for(let i=0;i<1200&&!m2Pause(g,s.t);i++)schritt({fire:true})
 assert.equal(heatAt(g,g.heatedAt),1)
 assert(Math.abs(m2Pause(g,g.heatedAt)-2.8)<1e-6)
 const anzahl=typ('shot').length
 assert.equal(anzahl,stand?61:43)
 assert.equal(g.mag,100-anzahl)
 lesen()
 const erneut=restore(JSON.stringify(s),s.op)
 assert.equal(m2Pause(current(erneut.w),erneut.t),m2Pause(g,s.t))
 if(!stand){
  select(w,0,s.t);zeit(60);select(w,1,s.t);zeit(60)
  assert(m2Pause(g,s.t)>1)
 }
 while(m2Pause(g,s.t)>dt)schritt({fire:true})
 assert.equal(typ('shot').length,anzahl)
 assert.equal(typ('hint').filter(e=>e.text.includes('überhitzt')).length,1)
 schritt()
 assert(heatAt(g,s.t)<=.65)
 assert.equal(typ('mechanic').filter(e=>e.action==='boltBack').length,1)
 assert.equal(typ('mechanic').filter(e=>e.action==='boltForward').length,1)
 schritt(feuer)
 assert.equal(typ('shot').length,anzahl+1)
 lesen()
}
console.log('Arsenal 136 · '+staende+' Speicherstände, Fokusfolge, Seilzug, Beil und M2 geprüft')
