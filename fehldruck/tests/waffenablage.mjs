// Reale Werkstattmodelle und Einlagen mit den sichtbaren Ladeständen.
// Für Beschriftungen reicht unter Node ein leerer Zeichenkontext.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {makeGun,capacity} from '../weapons.js'
import {addReserve} from '../munition.js'
import {ausgaben,ausgabeort,displayPoint,take} from '../beute.js'
import {config,setConfig} from '../ausruestung.js'
import {spots} from '../layout.js'
import {injure} from '../combat.js'
import {eyes} from '../space.js'
globalThis.window=globalThis
globalThis.document={createElement:()=>({getContext:()=>({drawImage(){},fillText(){}})})}
await import('../../assets/cast/three.min.js')
const {abgelegt,cast,modellnummer}=await import('../actors.js')
const {createPickups}=await import('../pickups.js')

const geschichte=new THREE.Group(),welt=new THREE.Scene()
const fund=createPickups(geschichte,welt)
function sichtbar(root,id){
 const liste=[]
 root.traverseVisible(o=>{if(o.name==='Exemplar · '+id)liste.push(o)})
 assert.equal(liste.length,1,id+' genau einmal sichtbar')
 return liste[0]
}
function grenzen(o){
 o.updateWorldMatrix(true,true)
 return new THREE.Box3().setFromObject(o)
}
const nahe=(a,b)=>assert(Math.abs(a-b)<1e-6,a+' statt '+b)
const still=()=>{}
for(const [op,karte] of Object.entries(ausgaben))for(const id of Object.keys(karte)){
 const s=newGame(false,op)
 const lage=()=>ausgabeort(s,id)
 const b=lage()
 Object.assign(s.p,{x:b.x,z:b.z+1.6})
 fund.update(s)
 const obj=sichtbar(welt,id)
 for(const progress of [0,.375,.8125,1]){
  s.cartProgress=progress
  fund.update(s)
  assert.equal(sichtbar(welt,id),obj)
  const p=lage(),box=grenzen(obj),mitte=box.getCenter(new THREE.Vector3())
  nahe(mitte.x,p.x);nahe(mitte.z,p.z);nahe(box.min.y,p.y-.106+.046)
  assert(box.max.x-box.min.x>.14&&box.max.x-box.min.x<1.49)
 }
 take(s,id,null,lage(),still)
 fund.update(s)
 const kopie=sichtbar(welt,s.items[id].id)
 assert.notEqual(kopie,obj)
 assert(!obj.parent)
 take(s,id,null,lage(),still)
 fund.update(s)
 assert.equal(s.items[id].id,id)
 sichtbar(welt,id)
 assert(!kopie.parent)
 if(op==='server'){
  const luft=sichtbar(welt,'flamer'),boden=grenzen(luft)
  nahe(boden.min.y,displayPoint(s).y-.06)
  assert(!grenzen(sichtbar(welt,'sg550')).intersectsBox(boden))
 }
}
// Die Darstellung muss auch bei fünf statt vier Patronen wechseln,
// selbst wenn beide Exemplare noch reichlich lose Reserve haben.
for(const id of ['double','lever']){
 const g=makeGun(id)
 setConfig(g,{...config(g),extra:'holder'})
 const h=modellnummer({},g),voll=abgelegt({},g)
 addReserve(g,'normal',-1)
 const leer=abgelegt({},g),letzte=id==='double'?'Reserve 2':'Vorrat 5'
 assert.notEqual(modellnummer({},g),h)
 assert(voll.getObjectByName(letzte))
 assert(!leer.getObjectByName(letzte))
}
// Beide Waffen liegen mit 24 mm Zwischenraum auf derselben Einlage.
// Zwei Patronenzähler dürfen sich beim Klonen kein Zeichenintervall teilen.
const machen=id=>{
 const g=makeGun(id)
 setConfig(g,{...config(g),laser:'on',optic:id==='mp5'?'holo':'dot',muzzle:['revolver','eagle'].includes(id)?'standard':'suppressor',akimbo:true})
 return Object.assign(g,{mag:Math.min(g.mag,11),left:4,leftLoaded:true})
}
for(const id of ['pistol','compact','revolver','mp','uzi','mp5','eagle']){
 const g=machen(id),obj=abgelegt({},g)
 obj.updateMatrixWorld(true)
 assert.equal(obj.children.length,2)
 const [r,l]=obj.children.map(grenzen)
 nahe(r.min.y,0);nahe(l.min.y,0);nahe(r.min.z-l.max.z,.024)
 for(const o of obj.children){
  assert(o.getObjectByName('Laserdiode'))
  assert.equal(!!o.getObjectByName('Schalldämpfer'),g.silencer)
 }
}
function pruefePaar(obj){
 const [r,l]=obj.children
 const patronen=o=>o.getObjectByName('Sichtpatronen').children[0].geometry.drawRange.count
 assert.equal(r.name,'mp5-R');assert.equal(l.name,'mp5-L')
 // Das Visier bleibt in der Konfiguration. Im Paarbetrieb ruht es auch am Boden.
 assert(!r.getObjectByName('Holo')&&!l.getObjectByName('Holo'))
 assert.equal(patronen(r)*4,patronen(l)*11)
 assert(patronen(l)>0)
}
{
 const s=newGame(),g=machen('mp5')
 const [x,,z]=spots.revolver
 Object.assign(s.p,{x,z:z+1.5})
 s.items.mp5=null // Für die Paarprobe nur das eigens abgelegte Exemplar zeigen.
 s.items.revolver=g
 fund.update(s)
 const obj=sichtbar(geschichte,g.id)
 pruefePaar(obj)
 const bilder=Object.fromEntries(['ted','diana','lara','martin'].map(k=>[k,{width:30,height:40}]))
 const truppe=cast(new THREE.Scene(),bilder,s),e=s.enemies[0],rig=truppe.rigs[e.id]
 e.drop={gun:structuredClone(g),exchanged:true,x,y:5.04,z}
 truppe.update(s,0)
 const boden=sichtbar(rig.loot,g.id)
 pruefePaar(boden)
 nahe(grenzen(boden).min.y,5)
 for(let n=0;n<35;n++){
  fund.update(s);truppe.update(s,0)
  assert.equal(sichtbar(geschichte,g.id),obj)
  assert.equal(sichtbar(rig.loot,g.id),boden)
 }
 setConfig(g,{...config(g),muzzle:'standard'});g.mag=0
 fund.update(s)
 const gewechselt=sichtbar(geschichte,g.id)
 assert(!gewechselt.getObjectByName('Schalldämpfer'))
 assert(!obj.parent)
 pruefePaar(boden)
 assert(boden.getObjectByName('Schalldämpfer'))
}
// Waffenumriss und Sichtpatronen werden für jede neu eingelegte Ausführung
// neu aufgebaut. Keine Material- oder Geometrieänderung an der Kopie am Boden.
function pruefeMagazin(o,art,n){
 const mag=o.getObjectByName('mag')
 assert.deepEqual(mag.children.map(k=>k.userData.magazine),[art])
 const sichtbar=mag.getObjectByName('Sichtpatronen')
 if(n===0)assert(!sichtbar)
 else assert.equal(sichtbar.children[0].geometry.drawRange.count/sichtbar.userData.indices,n)
}
for(const [op,id,arten] of [['vault','eagle',['standard','long']],['sturm','rotation',['standard','long','box']]]){
 const s=newGame(false,op),g=s.items[id],p=ausgabeort(s,id)
 Object.assign(s.p,{x:p.x,z:p.z+1.41})
 const bilder=Object.fromEntries(['ted','diana','lara','martin'].map(k=>[k,{width:30,height:40}]))
 const truppe=cast(new THREE.Scene(),bilder,s),e=s.enemies[0],rig=truppe.rigs[e.id]
 for(const magazine of arten){
  const paar=id==='eagle'
  Object.assign(g,{magazine,grip:'weight',akimbo:paar,leftLoaded:paar,left:paar?3:0})
  g.mag=capacity(g)
  e.drop={gun:structuredClone(g),exchanged:true,x:p.x,y:p.y,z:p.z}
  fund.update(s);truppe.update(s,0)
  const voll=sichtbar(welt,id),boden=sichtbar(rig.loot,id)
  for(const o of [voll,boden]){
   assert(o.getObjectByName('Ausgleichsgewicht'))
   assert(o.getObjectByName('Kimme')&&o.getObjectByName('Korn'))
   pruefeMagazin(o.children[0],magazine,g.mag)
   if(paar)pruefeMagazin(o.children[1],magazine,3)
  }
  g.mag=0;g.left=paar?1:0;g.grip='rush'
  fund.update(s);truppe.update(s,0)
  const leer=sichtbar(welt,id)
  assert(!voll.parent&&!leer.getObjectByName('Ausgleichsgewicht'))
  pruefeMagazin(leer.children[0],magazine,0)
  if(paar)pruefeMagazin(leer.children[1],magazine,1)
  assert.equal(sichtbar(rig.loot,id),boden)
  pruefeMagazin(boden.children[0],magazine,capacity(g))
 }
}
{
 const s=newGame(false,'port'),g=s.items.sechser,p=ausgabeort(s,'sechser')
 Object.assign(s.p,{x:p.x,z:p.z+1.6})
 Object.assign(g,{mag:3,spent:2,chambers:['live','spent','empty','spent','live','live']})
 let vorher
 for(const j of [0,4,5]){
  g.chamber=j
  fund.update(s)
  const o=sichtbar(welt,g.id)
  assert(!vorher?.parent)
  vorher=o
  assert(!o.getObjectByName('mag'))
  for(const [i,wert] of g.chambers.entries()){
   const b=o.getObjectByName('Kammer '+(i+1))
   assert.equal(!!b.getObjectByName('Hülsenboden'),wert!=='empty')
   for(const name of ['Geladen','Ladestreifen'])assert.equal(!!b.getObjectByName(name),wert==='live')
  }
 }
}
// Wird nur aus der Reserve übernommen, bleibt das geladene Magazin
// unverändert. Der Halter im Koffer muss trotzdem schrittweise leer werden.
for(const [id,n] of [['bow',3],['double',2],['taser',1],['flare',1]]){
 const s=newGame(),g=makeGun(id)
 s.items.mp5=null // Für die Paarprobe nur das eigens abgelegte Exemplar zeigen.
 s.items.revolver=g
 const [x,,z]=spots.revolver
 Object.assign(s.p,{x,z:z+1.5})
 g.extra=id==='bow'?'quiver':'holder'
 for(g.reserve=n;g.reserve>=0;g.reserve--){
  fund.update(s)
  const o=sichtbar(geschichte,id)
  assert(o.getObjectByName(id==='bow'?'Köcher':'Reservehalter'))
  for(let i=0;i<n;i++)assert.equal(!!o.getObjectByName('Reserve '+(i+1)),i<g.reserve,id+' Vorrat '+g.reserve)
 }
}
const n=Object.values(ausgaben).reduce((n,k)=>n+Object.keys(k).length,0)
{
 const s=newGame(false,'swiss01'),e=s.enemies[2]
 s.difficulty='normal';s.t=8
 s.w.mods={mp:{config:{...config({id:'mp'}),magazine:'long',optic:'holo'}}}
 injure(s,e,300,eyes(e),'pistol',still)
 const bilder=Object.fromEntries(['ted','diana','lara','martin'].map(k=>[k,{width:30,height:40}]))
 Object.assign(s.p,{x:e.x,y:e.y,z:e.z})
 const truppe=cast(new THREE.Scene(),bilder,s),rig=truppe.rigs[e.id]
 truppe.update(s,0)
 const original=sichtbar(rig.loot,'mp')
 pruefeMagazin(original.children[0],'long',40)
 assert(original.getObjectByName('Holo'))
 const ablage=e.drop,alt=s.w.slots[1]
 take(s,'loot',e.id,ablage,still);truppe.update(s,0)
 assert.equal(ablage.gun,alt);sichtbar(rig.loot,alt.id);assert(!original.parent)
 take(s,'loot',e.id,ablage,still);truppe.update(s,0)
 pruefeMagazin(sichtbar(rig.loot,'mp').children[0],'long',40)
}
console.log(n,'Spielmodelle, Rücktausch, Wagenfahrt, sieben Paare, Kammern und unabhängige Ladestände auf Tisch und Boden geprüft.')
