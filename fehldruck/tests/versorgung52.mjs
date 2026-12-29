import assert from 'node:assert/strict'
import {alle142} from './arsenal142-liste.mjs'
import {newGame} from '../mission.js'
import {injure,fly,order} from '../combat.js'
import {impact} from '../environment.js'
import {breakables} from '../layout.js'
import {spielorte} from '../extras.js'
import {zustand} from '../impact.js'
import {koerper} from '../impact-pose.js'
import {verletzt} from '../impact-dienst.js'
import {loeschen142} from '../feld142.js'
import {entzuendeTeil52} from '../impact-teile.js'
import {beweglichkeit52} from '../dienst-wunden.js'
import {russVerlust52} from '../brand.js'
import {igniteTarget,wasserziel} from '../wirkung.js'
import {restore} from '../save.js'
import {face,clear,eyes,dist} from '../space.js'

const dt=1/120,still=()=>{},laden=s=>restore(JSON.stringify(s),s.op)
function szene(op){
 const s=newGame(false,op),e=s.enemies[0],log=[],emit=v=>log.push(v)
 s.t=s.uiTime=8
 if(!op){
  s.vanAt=0;s.flags.shot=s.flags.call=true;s.stage=e.group
  Object.assign(s.p,{x:17,z:63,yaw:0})
  Object.assign(e,{x:17,z:55,yaw:Math.PI,state:'combat',visible:true,goal:{x:17,y:0,z:63},lastSeen:8})
 }
 const takt=(n=1)=>{for(let j=0;j<n;j++){s.t+=dt;s.uiTime=s.t;fly(s,dt,emit)}}
 const brand=z=>igniteTarget(s,e,{id:'flamer',serial:7},eyes(s.p),emit,koerper(e,s.t)[z],z)
 const teile=op?spielorte[op].breakables:breakables
 const anzahl=a=>log.filter(v=>v.type==='sound'&&v.name==='hilfe51'&&v.detail.action===a).length
 return {s,e,log,brand,takt,emit,anzahl,teil:id=>teile.find(q=>q.damageId===id)}
}

// Verschiedene Zündorte derselben Wache behalten ihre Spuren, ohne
// mehrfache Schadensuhren. Beim Verlust eines Ärmels bleibt der Rest.
{
 const {s,e,takt,brand,log}=szene()
 brand('armL');brand('legR')
 assert.equal(log.filter(v=>v.text==='Feuer!').length,1)
 assert.deepEqual(e.russ.zonen52,{armL:1,legR:1})
 takt(113)
 assert.equal(e.hp,70)
 assert.equal(e.russ.stufe,2)
 assert(Object.keys(e.russ.zonen52).length>=3)
 const q=laden(s);assert(q)
 const r=q.enemies[0].russ
 assert.deepEqual(r,e.russ)
 russVerlust52(q.enemies[0],r.anchor)
 assert.equal(Object.keys(r.zonen52).length,2);assert(laden(q))
 for(const [zone,wert] of [['kopf',2],['armL',0],['armR',3],['legL',.5]]){
  const f=structuredClone(s)
  f.enemies[0].russ.zonen52[zone]=wert;assert(!laden(f),zone)
 }
 const alt=structuredClone(s)
 delete alt.enemies[0].russ.zonen52;assert(laden(alt))
}

// Brennende Kleidung zündet Ballen und Tank nur über einen freien Kontakt.
// Restliche Warnfrist und Folgeschaden verwenden das vorhandene Objekt.
for(const [id,kontakt] of [['annahmeBallen',true],['annahmePritsche',false],['annahmePritsche',true]]){
 const {s,e,brand,takt,anzahl,teil}=szene(),b=teil(id)
 Object.assign(e,{x:b.x+(b.w/2+.4)*(kontakt?1:-1),z:b.z+(b.brand==='tank'?1.32:0)})
 brand('abdomen');takt(23)
 assert(!s.damage[id])
 takt(20)
 if(!kontakt){assert(!s.damage[id]);continue}
 assert.equal(s.damage[id]?.level,1)
 const at=s.damage[id].at
 takt(34);assert.equal(s.damage[id].at,at)
 assert.equal(anzahl('spread'),1);assert(laden(s))
}

// Beim Tod folgt die Brandquelle der tatsächlichen Körperpose am Boden.
{
 const {s,e,emit,takt}=szene()
 Object.assign(e,{x:40.42,y:0,z:96.3})
 injure(s,e,110,koerper(e,s.t).chest,'flamer',emit,{direct:true,owner:'player',thermal:true})
 assert(e.glow?.bisFlamme>s.t&&!e.burn)
 takt(20)
 assert.equal(s.damage.annahmeBallen.level,1)
 assert(laden(s))
}

// Gletscher löscht die getroffene Wache und die nahe Tasche, lässt
// das entfernte Magazin aber unabhängig davon weiter glimmen.
{
 const {s,e,brand,emit,anzahl,takt}=szene()
 brand('armR');takt(17) // Der Strahl ist abgerissen, der Stoff brennt nach.
 const tasche={art:'tasche',x:e.x,y:.12,z:e.z+.34,yaw:0,pitch:0,roll:0}
 const magazin={...tasche,art:'magazin',z:e.z+3.2}
 e.zeug51=[tasche,magazin]
 for(const q of e.zeug51)entzuendeTeil52(s,q,true)
 loeschen142(s,{x:e.x,y:1,z:e.z},2.6,emit)
 assert(!e.burn&&e.glow.until>s.t&&tasche.verkohlt52&&!tasche.glutBis52)
 assert(magazin.glutBis52>s.t&&laden(s))
 assert.equal(anzahl('doused'),1)
}

// Das Kleidungsstück bewegt sich nach dem Abwerfen unabhängig von seinem
// Besitzer. Abgelaufene Glut und gelöschtes Material zünden nie nach.
for(const modus of ['glut','kalt','geloescht']){
 const {s,e,takt,teil,anzahl}=szene(),b=teil('annahmeBallen')
 const q={art:'tasche',x:b.x+b.w/2+.29,y:.05,z:b.z,yaw:0,pitch:0,roll:0}
 e.zeug51=[q]
 entzuendeTeil52(s,q,true)
 if(modus==='kalt')q.glutBis52=s.t+.02
 if(modus==='geloescht'){
  Object.assign(q,{x:1.94,z:59.66})
  s.damage.wasserWest={level:1,from:1,at:s.t}
  takt(12);assert(!q.glutBis52&&q.verkohlt52)
  assert.equal(anzahl('doused'),1)
  Object.assign(q,{x:b.x+b.w/2+.29,z:b.z})
 }
 takt(26);assert(laden(s))
 assert.equal(!!s.damage[b.damageId],modus==='glut')
 assert.equal(anzahl('spread'),modus==='glut'?1:0)
}

// Auf beiden Karten können Wachen die echte Brause oder Löschwolke nutzen.
// Nur die passende Etage und die aktive Auswurfzeit zählen.
for(const [op,id,y,dx,dz] of [[null,'stegLoescher',5,1.1,0],[null,'redaktionBrause',5,1.1,0],
 [null,'bandLoescher',0,-.42,1.02],['tower','pulver-20',10,1.1,0],['tower','brause-20',10,1.1,0]]){
 const {s,e,brand,takt,teil,emit,anzahl}=szene(op),b=teil(id)
 Object.assign(e,{x:b.x+dx,y,z:b.z+dz})
 assert(!wasserziel(s,e))
 impact(s,{body:b,at:{x:b.x,y:b.y,z:b.z}},{id:'pistol'},emit)
 assert.equal(wasserziel(s,e),e)
 assert(!wasserziel(s,{x:e.x,z:e.z,y:y+5}))
 brand('chest');takt(10)
 assert(e.burn,'Solange der Strahl trifft, bleibt die Flamme an')
 takt(16)
 assert(!e.burn&&e.russ&&e.glow&&e.hp===85)
 assert.equal(anzahl('doused'),1)
 assert(laden(s),id)
 s.t+=6.1;assert(!wasserziel(s,e))
}
{
 const {s}=szene('server')
 const p={x:31,y:0,z:56}
 s.flags.notnetz=true
 s.clouds.push({x:31,y:1.18,z:55,steam:true,until:14})
 assert(!wasserziel(s,p))
 s.clouds.at(-1).kuehlmittel=true
 assert.equal(wasserziel(s,p),p)
}

// Offene Wunden werden zunehmend belastend. Der Zeitpunkt des ersten
// Treffers bleibt auch bei Folgetreffern erhalten. Ein Verband stoppt sie.
for(const [zone,detail,text] of [['armL','upperarm','Mein Arm!'],['legR','thigh','Mein Bein!'],['abdomen','abdomen','Bin getroffen!']]){
 const {s,e,log,emit,anzahl}=szene()
 const schuss=()=>injure(s,e,27,koerper(e,s.t)[zone],'pistol',emit,
  {owner:'player',direct:true,distance:8,source:eyes(s.p),contact:{zone,detail}})
 schuss()
 assert.equal(e.haltenZone52,zone)
 assert.equal(log.filter(q=>q.text===text).length,1)
 const beginn=e.wundSeit52
 assert.equal(beweglichkeit52(e,s.t),1)
 s.t+=.36;s.uiTime=s.t;schuss();assert.equal(e.wundSeit52,beginn);assert.equal(anzahl('hold'),1)
 assert.equal(log.filter(q=>q.text===text).length,1)
 assert(laden(s),zone)
 const falsch=structuredClone(s);falsch.enemies[0].haltenBis52+=4;assert(!laden(falsch))
 assert(beweglichkeit52(e,s.t+6)<beweglichkeit52(e,s.t+2))
 if(zone==='abdomen'){
  const probe=behandelt=>{
   const w=structuredClone(s),q=w.enemies[0],start={x:q.x,z:q.z}
   w.t+=6
   if(behandelt)q.verbandAt=w.t
   order(w,q,{x:17,y:0,z:52},2.5,dt,still)
   return dist(start,q)
  }
  assert(probe(false)<probe(true))
 }
 e.verbandAt=s.t;assert.equal(beweglichkeit52(e,s.t+6),1)
}

// Unbewaffnet um einen Ballen kriechen. Am Ende sind sowohl die Brust
// als auch der Kopf verdeckt. Speichern in der Bewegung ändert das nicht.
{
 const {s,e,emit,log,anzahl}=szene()
 Object.assign(s.p,{x:37.5,z:97.1})
 Object.assign(e,{x:40.42,z:93.22,goal:{x:s.p.x,y:0,z:s.p.z}})
 e.yaw=face(e,s.p)
 const w=zustand(s,e)
 w.posture='ground';w.damage.legR=114
 const kriechen=(v,n)=>{
  for(let i=0;i<n;i++){v.t+=dt;v.uiTime=v.t;verletzt(v,v.enemies[0],dt,emit,still,still)}
 }
 assert(clear(s,eyes(s.p),eyes(e)))
 kriechen(s,54)
 assert.equal(w.posture,'crawl');assert.equal(anzahl('crawl'),1)
 assert.equal(log.filter(q=>q.text==='Ich muss hier weg!').length,1)
 const q=laden(s);assert(q)
 for(const v of [s,q]){
  kriechen(v,248)
  const a=v.enemies[0]
  assert.equal(a.impact.posture,'ground')
  assert(!clear(v,eyes(v.p),eyes(a)))
  assert(!clear(v,eyes(v.p),{x:a.x,y:.34,z:a.z}))
 }
 assert(dist(e,q.enemies[0])<.0001)
}
// Isolierter Test der gemeinsamen Übergabe nach der jeweiligen Ballistik.
// Gleicher Wundwert und Kontakt für alle Kennungen, unabhängig von der
// realen Mündungsleistung und der verfügbaren Munition.
{
 const {s:basis}=szene()
 assert.equal(new Set(alle142).size,142)
 for(const id of alle142){
  const s=structuredClone(basis),e=s.enemies[0]
  injure(s,e,27,koerper(e,s.t).armL,id,still,{direct:true,owner:'player',distance:8,
   contact:{zone:'armL',detail:'upperarm'}})
  assert.equal(e.wundSeit52,s.t,id)
  assert(laden(s),id)
 }
}
console.log('5.2 · 142 Trefferkennungen, Mehrzonenbrand, Tank- und Ballenkontakt, glühende Ausrüstung, Löschwolken, Erschöpfung, Deckung und Spielstände bestanden.')
