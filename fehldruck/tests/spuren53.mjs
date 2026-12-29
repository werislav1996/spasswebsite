// node tests/spuren53.mjs
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {ablegen142} from '../ablage142.js'
import {standbild53} from '../trefferhof53.js'
import {eyes} from '../space.js'
import {investigateTrace} from '../dienst-taktik.js'
import {restore} from '../save.js'
import {lesen} from '../swiss-lauf.js'
import {bestaetigen} from '../startauswahl.js'
import {loeschen142} from '../feld142.js'
import {checkpoint,resumeMission} from '../progress.js'
import {abgeben53,stand53,kopie53} from '../spritzer-bestand53.js'
import {fleck52,schichten53,uebertrag52,waschen53} from '../spritzer52.js'
import {spritzBild52} from '../spritzer-modell52.js'
import {dauer51,spurProfil52,spurTakt,spurRest52,verbindung53,gueltigeSpuren} from '../faehrte51.js'
import {grundform53} from '../anzeige-spuren.js'
import {koerper} from '../impact-pose.js'
import {bodyStep,fallUebergabe} from '../dienst-sturz.js'
globalThis.window=globalThis
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
await import('../../assets/cast/three.min.js')
const {createFX}=await import('../fx.js')
const o={gore:'extreme',spurdauer:.5},ort={x:16,y:0,z:21}
const schuss={at:{...ort,y:1.18},velocity:{x:0,y:0,z:-1},target:0,id:'m82',weight:.96,bodyZone:'chest',load:'normal',type:'blood'}
const vorlage=newGame(false,'tower')
function welt(){
 const s=structuredClone(vorlage)
 s.t=s.uiTime=10
 Object.assign(s.p,ort,{z:22,yaw:0,pitch:0,ground:true})
 Object.assign(s.enemies[0],ort,{yaw:Math.PI,board:false})
 Object.assign(s.enemies[1],ort,{x:16.5,yaw:0,board:false})
 return s
}
const arm=s=>s.w.slots[s.w.slot]
assert.equal(dauer51({spurdauer:0}),5)
assert.equal(dauer51(o),30)
assert.equal(dauer51({spurdauer:2}),105)
assert.equal(dauer51({spurdauer:3}),155)
// Drei Wachen eine Etage darüber, drei hinter einer Wand. Der sichtbare
// Nachbar bleibt unabhängig von der Besetzungsreihenfolge erreichbar.
for(const modus of ['low','mobile','voll']){
 const s=welt()
 const figuren=[s.enemies[0],s.enemies[1]]
 s.enemies=[figuren[0],...Array.from({length:3},(_,i)=>({...figuren[1],y:5,x:16+i*.07})),
  ...Array.from({length:3},(_,i)=>({...figuren[1],x:13.6,z:21+.1*i})),figuren[1]]
 uebertrag52(s,schuss,{...o,[modus]:true})
 assert(fleck52(figuren[1],s.t,o))
 assert(!s.enemies.slice(1,-1).some(e=>fleck52(e,s.t,o)))
}
// Die ersten 65 Modellanker bleiben nach dem zweiten Einschlag exakt an
// ihren lokalen Positionen. Die Gegenseite erhält ausschliesslich den neuen Auftrag.
{
 const s=welt(),e=s.enemies[1]
 const scene=new THREE.Scene(),r={body:new THREE.Mesh(new THREE.BoxGeometry(1,2,1),new THREE.MeshBasicMaterial())}
 scene.add(r.body)
 const bild=spritzBild52(scene,440)
 function aufnehmen(){
  bild.start();bild.figur(r,e,s,o);bild.ende()
  const m=scene.getObjectByName('Spritzer · Uniform und Gerät')
  return Array.from({length:m.count},(_,i)=>Array.from(m.instanceMatrix.array.slice(16*i,16*i+16)))
 }
 uebertrag52(s,schuss,o)
 const alt=aufnehmen()
 assert.equal(alt.length,65)
 assert(alt.every(m=>Math.abs(m[12]+.5)<.0001))
 s.t+=.12
 uebertrag52(s,{...schuss,at:{...schuss.at,x:17}},o)
 const neu=aufnehmen()
 assert.equal(neu.length,130)
 assert.deepEqual(neu.slice(0,65),alt)
 assert(neu.slice(65).every(m=>Math.abs(m[12]-.5)<.0001))
 for(let i=0;i<8;i++)uebertrag52(s,schuss,o)
 assert.equal(schichten53(e,s.t,o).length,4)
 assert.equal(aufnehmen().length,260)
 e.generation=(e.generation||0)+1
 assert.equal(aufnehmen().length,0)
}
console.log('Mobile Reichweite, Stockwerke, Wände, Spritzrichtung, 65 feste Anker und vier Schichten geprüft.')
// Dieselbe Uniform kommt im Film je Takt als neues Datenobjekt an. Der
// gespeicherte Kontakt darf sich weder verdoppeln noch im Raum kleben.
{
 const s=welt()
 s.probe53={}
 const scene=new THREE.Scene(),fx=createFX(scene),bild=spritzBild52(scene,200)
 const r={body:new THREE.Mesh(new THREE.BoxGeometry(1,2,1),new THREE.MeshBasicMaterial())}
 scene.add(r.body)
 fx.event(s,schuss,{gore:'off'})
 assert(!JSON.parse(stand53(s)).spritzer53)
 fx.event(s,schuss,{gore:'full'})
 const frame={daten:stand53(s)}
 for(const winkel of [0,Math.PI/2,0]){
  const b=standbild53(frame),option={...o,film53:true}
  fx.event(b,schuss,option)
  const e=b.enemies[1]
  assert.equal(schichten53(e,b.t,option).length,1)
  r.body.rotation.y=winkel
  bild.start();bild.figur(r,e,b,option);bild.ende()
  const m=scene.getObjectByName('Spritzer · Uniform und Gerät')
  assert.equal(m.count,65)
  for(let i=0;i<m.count;i++)assert(Math.abs(m.instanceMatrix.array[16*i+(winkel?14:12)]-(winkel?.5:-.5))<.0001)
  bild.start();bild.figur(r,e,b,{...option,gore:'off'});bild.ende()
  assert.equal(m.count,0)
 }
}
console.log('Wiederholung, Stufenwechsel, Drehung und Zurückspulen ohne Doppelauftrag geprüft.')
// Nach Ablauf keine Reaktivierung durch den Regler, auch bei nassen Schuhen.
for(const kurz of [true,false]){
 const s=welt(),[e,w]=s.enemies
 Object.assign(s.p,ort,{vy:0})
 Object.assign(w,ort,{z:22,yaw:0})
 e.hp=0;e.impact={lache:{...ort,at:1,d:1,nass:1}}
 e.stain={...ort,at:2}
 s.faehrte51=[{...ort,at:3,nass:1,art:'tropfen',w:0,d:.28,id:1}]
 spurProfil52(s,{spurdauer:kurz?0:.5})
 spurTakt(s)
 assert.equal(!!s.p.sohle51,!kurz)
 spurProfil52(s,{spurdauer:0})
 s.t+=.2
 s.p.x+=.6
 spurProfil52(s,o)
 spurTakt(s)
 for(const q of [e.stain,e.impact.lache])assert(spurRest52(s,q,o)<=0)
 assert(!s.p.sohle51&&!s.faehrte51.length)
 const beweise=[]
 investigateTrace(s,w,eyes(w),()=>{},(s,w,b)=>beweise.push(b))
 assert.equal(beweise.length,0)
 assert(gueltigeSpuren(s))
 e.impact.lache.abgelaufen53='falsch'
 assert(!gueltigeSpuren(s))
}
{
 const s=welt(),a={...ort,at:6,d:1,nass:1},b={...a,x:16.85}
 assert(verbindung53(s,a,b,o))
 assert(!verbindung53(s,a,{...b,y:5},o))
 assert(!verbindung53(s,a,{...b,x:17.1},o))
 assert(!verbindung53(s,{...a,x:14.5},{...b,x:13.81},o))
 assert(!verbindung53(s,a,{...b,at:9.9},o))
 Object.assign(s.p,ort,{x:16.42})
 s.enemies[0].impact={lache:a};s.enemies[1].impact={lache:b}
 spurTakt(s)
 assert(s.p.sohle51)
 // Auch zwei zusammenlaufende Lachen mit gleichzeitigem altem
 // Körperfleck müssen in einem gemeinsamen Render-Schritt funktionieren.
 const scene=new THREE.Scene(),fx=createFX(scene)
 s.enemies[0].stain={...ort,at:7}
 fx.update(s,0,o)
 assert(scene.getObjectByName('Boden- und Wandspuren').count>=3)
 assert.equal(new Set(['wood','metal','concrete','glass','filz'].map(grundform53)).size,5)
}
{
 const s=welt(),e=s.enemies[0]
 e.hp=0;e.impact={lache:{...ort,at:9,d:1,nass:1}}
 const q={...ort,y:.206,vx:1.95,vz:0,vy:0}
 e.bodyFall={simple:[null,null,q]}
 spurTakt(s)
 assert.equal(s.faehrte51[0].art,'zug')
 const kopie=structuredClone(s)
 for(const state of [s,kopie]){
  state.t+=.08;state.enemies[0].bodyFall.simple[2].x+=.2;spurTakt(state)
 }
 assert.equal(s.faehrte51.length,2)
 assert.deepEqual(s.faehrte51,kopie.faehrte51)
 q.y=1;s.t+=.08;spurTakt(s)
 assert.equal(s.faehrte51.length,2)
}
console.log('5 bis 155 Sekunden, endgültiges Ablaufen, Sohlen, KI-Hinweise, Fliessen und Materialien geprüft.')
{
 const s=welt(),[e,w]=s.enemies
 uebertrag52(s,schuss,o)
 const aktiv=arm(s),ursprung=fleck52(aktiv,s.t,o)
 assert(ursprung)
 const raw=stand53(s)
 const kopie=kopie53(s),alt=restore(raw,s.op)
 assert(alt)
 const memory=new Map()
 globalThis.localStorage={getItem:k=>memory.get(k),setItem:(k,v)=>memory.set(k,v)}
 assert(checkpoint(s))
 const archiv=resumeMission(s.op,'normal')
 assert(archiv)
 for(const x of [kopie,alt,archiv]){
  for(const k of [x.p,arm(x),x.enemies[1]])assert(fleck52(k,x.t,o))
  assert(!x.spritzer53)
  assert.deepEqual(fleck52(arm(x),x.t,o),ursprung)
 }
 const abgelegt={id:'revolver'}
 abgeben53(w,abgelegt)
 assert(fleck52(abgelegt,s.t,o))
 s.abgelegt142=[{gun:abgelegt,...ort,x:16.4,y:.06,yaw:0}]
 uebertrag52(s,schuss,o)
 assert.equal(schichten53(abgelegt,s.t,o).length,2)
 waschen53(s,{...ort,y:1},2.5,1)
 for(const k of [s.p,aktiv,w,abgelegt])assert(!fleck52(k,s.t,o))
 assert(fleck52(arm(kopie),kopie.t,o))
 for(const defekt of [
  v=>v[0][0]='unbekannt',v=>v.push(v[0]),v=>v[0][1].push(...Array(5).fill(v[0][1][0])),
  v=>v[0][1][0][0]=s.t+1,v=>v[0][1][0][1]=3,v=>v[0][1][0][2]=-4,v=>v[0][1][0][5]='seed'
 ]){
  const daten=JSON.parse(raw);defekt(daten.spritzer53)
  assert.equal(restore(JSON.stringify(daten),s.op),null)
 }
}
{
 const s=welt(),g=arm(s)
 uebertrag52(s,schuss,o)
 assert(ablegen142(s,()=>{}))
 const geladen=restore(stand53(s),s.op)
 assert(geladen)
 assert.deepEqual(fleck52(geladen.abgelegt142[0].gun,s.t,o),fleck52(g,s.t,o))
 assert(!fleck52(arm(geladen),s.t,o))
}
{
 const s=newGame(false,'swiss01')
 s.difficulty='normal'
 const a=welt();uebertrag52(a,schuss,o)
 assert(bestaetigen(s,['pistol','carbine','mortar','hornisse'],[],true))
 abgeben53(a.p,s.w.slots[3])
 abgeben53(a.p,s.p)
 s.t=s.uiTime=10
 const q=lesen(stand53(s))
 assert(q&&fleck52(q.p,q.t,o))
 assert.equal(q.w.slots[3].id,'hornisse')
 assert.deepEqual(fleck52(q.w.slots[3],q.t,o),fleck52(a.p,a.t,o))
 assert(!fleck52(q.w.slots[2],q.t,o))
}
{
 // Dieselbe Schaumwolke muss den Brennstofffilm und den Auftrag auf der
 // Ausrüstung erreichen. Ein entfernter Film bleibt bestehen.
 const s=welt(),fern={...ort,x:29}
 s.film53=[{...ort},fern]
 uebertrag52(s,schuss,o)
 assert(fleck52(arm(s),s.t,o))
 for(let i=0;i<2;i++)loeschen142(s,{...ort,y:1},2.5,()=>{})
 assert.deepEqual(s.film53,[fern])
 assert(!fleck52(arm(s),s.t,o))
}

{
 const a=welt(),s=newGame()
 uebertrag52(a,schuss,o)
 s.uiTime=s.t=10
 Object.assign(s.p,{x:1.94,y:0,z:59.66})
 s.damage.wasserWest={level:1,from:1,at:s.t}
 abgeben53(a.p,s.p)
 abgeben53(a.p,arm(s))
 for(let i=0;i<5;i++){s.t+=.3;spurTakt(s)}
 assert(!fleck52(s.p,s.t,o)&&!fleck52(arm(s),s.t,o))
}
console.log('Kontrollpunkt, Archiv, Swiss, Wasser, Waffenablage und ungültige Aufträge geprüft.')
// Der Stützpunkt stammt aus dem echten Sturz und trifft eine echte Wand.
for(const [x,fall,art] of [[13.5,Math.PI/2,'wand'],[16,Math.PI,'hand']]){
 const s=welt(),e=s.enemies[0],scene=new THREE.Scene(),fx=createFX(scene)
 Object.assign(e,{x,fall,hp:0,dead:s.t,push:art==='wand'?4:2.7,state:'dead',fallStyle:'back',vest:0})
 fallUebergabe(s,e,koerper(e,s.t),{})
 e.impact={last:{material:'body'},missing:{},damage:{},posture:'stand'}
 const meldungen=[]
 for(let i=0;i<50;i++){
  s.uiTime=s.t+=1/120
  bodyStep(s,e,1/120,q=>{
   if(q.name==='stuetze52')meldungen.push(q.detail.art)
   fx.event(s,q,o)
  },true)
 }
 assert(meldungen.includes(art),art+' '+meldungen)
 fx.update(s,0,o)
 const h=scene.getObjectByName('Handabdrücke')
 assert(h.count>0,art)
 fx.update(s,0,{gore:'off'})
 assert.equal(h.count,0)
}
console.log('Handabdrücke bei Wand- und Bodenkontakt und verdeckte Darstellung geprüft.')
