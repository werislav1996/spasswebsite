// Die zehn Ausrüstungen und Angriffsfenster über die echten Eintritts- und
// Animationspfade prüfen. Bewegliche Ziele bleiben auf derselben Spieluhr.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {werkhofStart,starten,hofAuftrag,hofSchritt} from '../werkhof.js'
import {plan,platz,typen,richtungen,verzeichnis} from '../werkhof-wellen.js'
import {werkhof} from '../werkhof-plan.js'
import {stand} from '../space.js'
import {fahrzeug} from '../werkhof-fahrzeuge.js'
import {deckungNeu} from '../werkhof-basis82.js'
import {sturmbild} from '../werkhof-sturmbild83.js'
import {sichtweite83} from '../werkhof-spezial83.js'
import {bezirke84} from '../werkhof-felder85.js'
import './anwesenheit.mjs'
const {cast}=await import('../actors.js')

const wellen=[26,27,28,29,30,35,40,45,50,75,100]
const neuheiten=typen.filter(id=>verzeichnis[id][0]>=26)
assert.equal(neuheiten.length,10)
for(const seed of [31,77,481,2711]){
 const plaene=wellen.map(n=>plan(seed,n))
 assert.equal(new Set(plaene.map(p=>p.spezial)).size,11)
 for(const p of plaene){
  assert.deepEqual(p,plan(seed,p.n))
  const t=Array.from({length:p.menge},(_,i)=>platz(p,i))
  assert.deepEqual([...new Set(t.map(a=>a.front))],p.fronten)
  for(const front of p.fronten)assert.equal(new Set(t.filter(a=>a.front===front).map(a=>a.weg)).size,4)
  assert(t.every(a=>a.id!=='abseiler'))
  assert.equal(t.filter(a=>a.id==='boss').length,+(p.n%5===0))
  if(p.n===26)assert.equal(t.filter(a=>a.id==='operator').length,3)
  if(p.n===27)for(const f of ['Ost','Süd'])assert(t.some(a=>a.front===f&&a.weg===2&&a.sabotage))
  if(p.n===29)assert.deepEqual(new Set(t.slice(0,4).map(a=>a.front)),new Set(richtungen))
  if(p.n===30)assert.deepEqual(t.slice(0,4).map(a=>a.front),['Nord','Nord','Süd','Süd'])
  if(p.n===35)assert(p.nacht85)
  if(p.n===40)assert(t.filter(a=>a.id==='schwimmer'&&a.front==='Süd').length>=4)
  if(p.n===45)assert(p.totalausfall85)
  if(p.n>=50)assert(p.zweite&&p.etappen===3&&t[Math.floor(p.menge*2/3)].id==='boss')
  if(p.n===75)assert(neuheiten.every(id=>t.some(a=>a.id===id)))
 }
}
const ereignisse=[],emit=q=>ereignisse.push(q),dt=1/30
const neu=(n=75)=>{
 const s=werkhofStart(newGame(),31),h=s.hof
 h.welle=n;h.plan=plan(h.seed,n)
 assert(starten(s));h.lauf=h.plan.menge
 return s
}
function eintritt(s,id,front='Nord'){
 const h=s.hof
 h.naechste=0;h.nach.push({id,front,weg:0,platz:0,sabotage:false,ab:h.zeit})
 hofSchritt(s,dt,emit)
 const e=s.enemies.at(-1)
 assert.equal(e.typ,id)
 if(!e.hang83){
  Object.assign(e,{x:0,y:0,z:-15,yaw:0})
  Object.assign(s.p,{x:0,y:0,z:-21})
 }
 return e
}
function aktion(s,e,dauer=0){
 s.t+=dauer;s.hof.zeit=s.t
 hofAuftrag(s,e,dt,emit)
}
const root=new THREE.Group(),anzeigen=sturmbild(root)
const bilder=Object.fromEntries(['ted','diana','lara','martin'].map(k=>[k,{width:30,height:40}]))
function bild(s){
 const scene=new THREE.Scene(),crew=cast(scene,bilder,s)
 for(const motion of [false,true]){
  crew.update(s,dt,{motion})
  scene.updateMatrixWorld()
  for(const r of crew.rigs)r?.root.traverse(obj=>assert(obj.matrixWorld.elements.every(Number.isFinite)))
  anzeigen(s,null,{motion})
  assert(root.children.some(m=>m.count>=3))
  for(const m of root.children){
   assert(m.count<=m.instanceMatrix.count)
   assert(m.instanceMatrix.array.subarray(0,16*m.count).every(Number.isFinite))
  }
 }
}
for(const zerstoert of [false,true]){
 const s=neu(28)
 if(zerstoert)for(const b of werkhof.bruch)if(b.art==='kiste'||b.leitung84)s.damage[b.damageId]={level:1,geborgen:true}
 eintritt(s,'sprenger')
 for(let i=0;i<4;i++)hofSchritt(s,dt,emit)
 assert.equal(s.hof.wracks.filter(q=>q.art==='lager').length,4)
}
for(const id of ['luftjaeger','schwimmer']){
 const s=neu(),e=eintritt(s,id,id==='schwimmer'?'Süd':'Nord')
 assert(e.hang83)
 assert.equal(!!e.hang83.schwimmen85,id==='schwimmer')
 for(let i=0;i<6/dt&&e.hang83;i++){
  s.t+=dt;s.hof.zeit=s.t;hofSchritt(s,dt,emit)
  if(i===32||i===114)bild(s)
 }
 assert(!e.hang83&&e.y===0&&stand(s,e.x,e.y,e.z))
}
for(const hz of [20,60,120]){
 const s=neu(),e=eintritt(s,'operator'),ab=ereignisse.length
 aktion(s,e)
 assert.equal(e.aktion85.drohnen.length,3)
 e.aktion85.drohnen[1].hp=0
 bild(s)
 for(let i=0;i<2.4*hz;i++)aktion(s,e,1/hz)
 const schuesse=ereignisse.slice(ab).filter(q=>q.type==='hostile')
 assert.equal(schuesse.length,2)
 assert(schuesse[0].time>=1.75&&schuesse[0].time<1.75+1.1/hz)
}
{
 const s=neu(),e=eintritt(s,'bastionsschild')
 s.p.z=-17;aktion(s,e)
 assert(e.aktion85&&e.shield);bild(s)
 aktion(s,e,.8);assert(s.p.armor<30)
}
{
 const s=neu(),e=eintritt(s,'sprenger')
 const b={art:'beton',x:0,y:0,z:-17,rest:310}
 s.hof.versorgung.bauten.push(b);deckungNeu(s.hof)
 aktion(s,e);assert(e.aktion85);bild(s)
 e.stun=1;aktion(s,e,.8);assert(!e.aktion85)
 assert.equal(b.rest,310)
 aktion(s,e,.4);aktion(s,e,1.5);assert.equal(b.rest,35)
}
{
 const s=neu(),e=eintritt(s,'elektroniker')
 const anlagen=['minigun','radar','praezision','abfang','bunker'].map((art,j)=>({art,x:j,y:0,z:-17,rest:1}))
 anlagen[0].revier85=2
 s.hof.versorgung.bauten.push(...anlagen)
 aktion(s,e);assert(e.aktion85);bild(s)
 aktion(s,e,1.7)
 assert.equal(anlagen.filter(b=>b.ausBis83>s.t).length,3)
 assert(!anlagen[0].ausBis83)
}
{
 const s=neu(),e=eintritt(s,'mechaniker'),v=fahrzeug('tank',19)
 Object.assign(v,{x:0,y:0,z:-20,hp:110,antriebsausfall:true,waffenausfall:true})
 s.hof.wagen.push(v)
 aktion(s,e);assert(e.aktion85);bild(s)
 aktion(s,e,2.1)
 assert.equal(v.hp,278);assert(!v.antriebsausfall&&!v.waffenausfall)
 aktion(s,e,12);assert(!e.aktion85)
}
for(const id of ['kommandeur','beobachter']){
 const s=neu(),e=eintritt(s,id),q=eintritt(s,'sniper')
 q.x=2;q.shot=10
 aktion(s,e);assert(e.aktion85);bild(s)
 aktion(s,e,1.4)
 if(id==='kommandeur')assert(q.befehl85>s.t)
 else assert(q.shot<3&&sichtweite83(s.hof,q,35,s.t)===45)
}
// Ohne Teleport: vier Trupps erreichen vier Relais von den Toren aus.
// Nach 30 s am Relais müssen sie wieder in Richtung HQ aufbrechen.
{
 const s=neu(29),h=s.hof
 h.reviere84=15
 for(let i=0;i<4;i++)eintrittAmTor(platz(h.plan,i))
 function eintrittAmTor(a){
  h.naechste=0;h.nach.push({...a,ab:h.zeit})
  hofSchritt(s,dt,emit)
 }
 assert.equal(s.enemies.length,4)
 const besetzt=new Set()
 for(let i=0;i<65/dt&&h.reviere84;i++){
  s.t+=dt;h.zeit=s.t
  hofSchritt(s,dt,emit)
  for(const e of s.enemies){
   hofAuftrag(s,e,dt,emit)
   if(e.aktion85&&!besetzt.has(e.front)){
    assert.equal(e.aktion85.ziel,bezirke84.find(r=>r.k===e.front[0]))
    besetzt.add(e.front);bild(s)
   }
  }
 }
 assert.deepEqual(besetzt,new Set(richtungen))
 assert.equal(h.reviere84,0)
 assert(s.enemies.every(e=>!e.aktion85))
}
for(const name of ['Operator','Bollwerk','Ladung','Landung','Taucher','Stoerung','Befehl','Mechaniker','Peilung','Rueckeroberung']){
 assert(ereignisse.some(q=>q.type==='sound'&&q.name==='hof'+name+'85'),name)
}
console.log('8.5f · 11 Sonderwellen, 10 Rollen mit Posen und Signalen, vier Relais, Lagerbrand und Abfangfenster bestanden')
