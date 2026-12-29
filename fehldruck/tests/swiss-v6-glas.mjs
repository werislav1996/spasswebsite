// Sichtproben verändern nichts. Kontakt, Flug, Bruch und Wiederaufnahme
// verwenden dieselben realen Kampagnenkörper einschliesslich der Rahmen.
import assert from 'node:assert/strict'
import {fresh} from '../progress.js'
import {karte} from '../swiss-karte.js'
import {folge,kennung} from '../swiss-reihenfolge.js'
import {lesen} from '../swiss-lauf.js'
import {wall,eyes,clear,stand,add} from '../space.js'
import {shot,schussbahn,fireBack,fly} from '../combat.js'
import {launchSalvo} from '../flugbahn.js'
import {glasbruch} from '../swiss-glas.js'
const leer=()=>{},start=n=>fresh(kennung(n),false,[])
// 33 Feldmitten lagen schon vor dem Ortsumbau hinter Rahmen oder Wänden.
// Ein freigelegtes Feld darf kein verdecktes in einer anderen Karte ausgleichen.
const deckung={1:9,2:10,4:7,8:1,11:2,12:4}
let segment=0,verst=0,felder=0,erreicht=0
for(const n of folge){
 const s=start(n),m=karte(s.op),glas=m.solids.filter(b=>b.kind==='sglass')
 const zuvor=erreicht
 assert.equal(new Set(m.scheiben.map(q=>q.damageId)).size,m.scheiben.length)
 assert(glas.every(q=>!!q.fenster!==!!q.verstaerkt))
 segment+=glas.length;verst+=glas.filter(q=>q.verstaerkt).length
 let erster
 for(const b of m.scheiben){
  felder++
  const v=b.form?{x:Math.cos(b.winkel),z:-Math.sin(b.winkel),y:0}:{x:+(b.w<b.d),y:0,z:+(b.w>=b.d)}
  let frei=false
  for(const r of [-1,1]){
   const p=add(b,v,-.42*r),dir={x:v.x*r,y:0,z:v.z*r}
   const hit=wall(s,p,dir,.84)
   if(hit.body!==b)continue
   frei=true;erster??=hit
   assert(hit.d>.37&&hit.d<.43)
  }
  if(frei)erreicht++
 }
 assert(m.scheiben.length-(erreicht-zuvor)<=(deckung[n]||0),s.op+' · zusätzliche verdeckte Feldmitten')
 assert(erster)
 assert(glasbruch(s,erster,leer))
 assert(!glasbruch(s,erster,leer))
 const kopie=lesen(JSON.stringify(s))
 assert(kopie,s.op)
 assert.equal(kopie.sw.glasplan,1)
 assert.deepEqual(kopie.damage,s.damage)
 const falsch=structuredClone(kopie)
 falsch.damage['glas-999999']={at:0,from:1,level:1}
 assert(!lesen(JSON.stringify(falsch)))
}
assert.equal(segment,1113)
assert.equal(verst,179)
assert.equal(felder,2875)
assert(erreicht>=felder-33)
console.log({segment,verst,felder,erreicht})
function lage(um=false){
 const s=start(8),e=s.enemies[0],x=-1.27,y=1.45,z=um?8.4:10.6,v={x:0,y:0,z:um?1:-1},a={x,y,z}
 Object.assign(e,{x,y:0,z:um?9.96:9.04,state:'combat',yaw:um?0:Math.PI})
 Object.assign(s.p,{x,y:0,z,yaw:um?Math.PI:0,eye:y,pitch:0})
 const events=[],emit=q=>events.push(q)
 const schuss={id:'pistol',type:'shot',yaw:s.p.yaw,pitch:0,damage:47,origin:add(a,v,.16),pellets:1,hand:'R',load:'normal',range:22,seed:1}
 return {s,e,v,a,events,emit,schuss}
}
for(const um of [false,true])for(const art of ['sofort','einzeln','lang','schrot']){
 const {s,e,v,a,events,emit,schuss}=lage(um),hp=e.hp
 const p={...a,z:um?10:9}
 assert(clear(s,a,p,.02,true)&&!clear(s,a,p))
 assert(!clear(s,{...a,x:-.69},{...p,x:-.69},.02,true))
 if(art==='sofort')shot(s,schuss,emit)
 else{
  const n=art==='schrot'?7:1
  launchSalvo(s,n===1?schuss:{...schuss,id:'pump',damage:8},Array(n).fill(v))
  const dt=art==='einzeln'?1/240:.16
  for(let i=0;i<120&&s.projectiles.length;i++){s.t+=dt;fly(s,dt,emit)}
 }
 assert.equal(events.filter(q=>q.name==='glass').length,1)
 assert.equal(events.filter(q=>q.type==='damage'&&q.kind==='pane').length,1)
 assert.equal(Object.keys(s.damage).length,1)
 assert.equal(hp-e.hp,art==='schrot'?55:41,art)
 // Der Direktstrahl und beide Fokus-Schrittweiten müssen die gleiche
 // Restenergie an die Körperreaktion weitergeben.
 if(art!=='schrot')assert(Math.abs(e.impact.last.stress-55*41/47)<1e-7,art)
 assert(clear(s,a,p))
 assert(!stand(s,-1.27,0,9.5))
 assert(!clear(s,{...a,x:.1},{...p,x:.1}))
}
for(const zeitlupe of [false,true]){
 const {s,e,a,emit}=lage()
 Object.assign(s.p,{z:8.3})
 Object.assign(e,{z:10.6,yaw:0})
 const wert=s.p.hp+s.p.armor
 if(zeitlupe){
  launchSalvo(s,{origin:a,id:'pistol',damage:22,range:30},[{x:0,y:0,z:-1}],e)
  s.t+=.05;fly(s,.05,emit)
 }else fireBack(s,e,a,eyes(s.p),false,emit,{id:'pistol',damage:22,range:30})
 assert.equal(Object.keys(s.damage).length,1)
 assert.equal(wert-s.p.hp-s.p.armor,19)
}
{
 // An derselben Stelle lief der alte Steg diagonal vor dem Südfenster.
 // Dessen beide früheren Schäden dürfen die neue Fassade nicht öffnen.
 const alt=start(2),bruch={level:1,from:1,at:0}
 delete alt.sw.glasplan
 alt.damage={'glas-5-6-1':bruch,'steg-15-0-1':bruch}
 const s=lesen(JSON.stringify(alt)),p={x:-130.64895833333335,y:7.69,z:-43.46},v={x:0,y:0,z:1},q={}
 assert.deepEqual(s?.damage,{})
 schussbahn(s,p,v,4.5,leer,q)
 assert.deepEqual(Object.keys(s.damage),['glas-6-1-1'])
 assert.equal(q.glasFaktor,.88)
}
{
 // Die heutige Doppelscheibe liegt vor dem querenden Personalflur.
 const s=start(2),p={x:-138.76,y:7.69,z:-43.46},v={x:0,y:0,z:1},q={}
 assert(stand(s,p.x,6,p.z))
 const hit=schussbahn(s,p,v,4.5,leer,q)
 assert.deepEqual(Object.keys(s.damage),['glas-5-2-1','glas-431-14-1'])
 assert.equal(q.glasFaktor,.88**2)
 assert.deepEqual(lesen(JSON.stringify(s))?.damage,s.damage)
 assert(hit.d>4&&hit.d<=4.5)
 const b=karte(s.op).solids.find(b=>b.verstaerkt)
 assert(!glasbruch(s,{body:b,at:b},leer))
}
console.log('Beide Seiten, Pfosten, Nachbarfeld, Wand, Schrot, Gegenschuss, zwei Scheiben, Speicherstand geprüft.')
