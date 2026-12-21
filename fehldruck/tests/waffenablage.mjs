// Reale Werkstattmodelle und Einlagen mit den sichtbaren Ladeständen.
// Für Beschriftungen reicht unter Node ein leerer Zeichenkontext.
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {makeGun} from '../weapons.js'
import {ausgaben,ausgabeort,displayPoint,take} from '../beute.js'
import {config,setConfig} from '../ausruestung.js'
import {spots} from '../layout.js'
globalThis.window=globalThis
globalThis.document={createElement:()=>({getContext:()=>({drawImage(){},fillText(){}})})}
await import('../../assets/cast/three.min.js')
const {abgelegt,cast}=await import('../actors.js')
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
  const luft=sichtbar(welt,'air'),boden=grenzen(luft)
  nahe(boden.min.y,displayPoint(s).y-.06)
  assert(!grenzen(sichtbar(welt,'sg550')).intersectsBox(boden))
 }
}
// Beide Waffen liegen mit 24 mm Zwischenraum auf derselben Einlage.
// Zwei Patronenzähler dürfen sich beim Klonen kein Zeichenintervall teilen.
const machen=id=>{
 const g=makeGun(id)
 setConfig(g,{...config(g),laser:'on',optic:id==='mp5'?'holo':'dot',silencer:id!=='revolver',akimbo:true})
 return Object.assign(g,{mag:Math.min(g.mag,11),left:4,leftLoaded:true})
}
for(const id of ['pistol','compact','revolver','mp','uzi','mp5']){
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
 assert(r.getObjectByName('Holo')&&l.getObjectByName('Holo'))
 assert.equal(patronen(r)*4,patronen(l)*11)
 assert(patronen(l)>0)
}
{
 const s=newGame(),g=machen('mp5')
 const [x,,z]=spots.revolver
 Object.assign(s.p,{x,z:z+1.5})
 s.items.revolver=g
 fund.update(s)
 const obj=sichtbar(geschichte,g.id)
 pruefePaar(obj)
 const bilder=Object.fromEntries(['ted','diana','lara','martin'].map(k=>[k,{width:30,height:40}]))
 const truppe=cast(welt,bilder,s),e=s.enemies[0],rig=truppe.rigs[e.id]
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
 g.silencer=false;g.mag=0
 fund.update(s)
 const gewechselt=sichtbar(geschichte,g.id)
 assert(!gewechselt.getObjectByName('Schalldämpfer'))
 assert(!obj.parent)
 pruefePaar(boden)
 assert(boden.getObjectByName('Schalldämpfer'))
}
console.log('Acht Spielmodelle, Rücktausch, Wagenfahrt, sechs Paare und unabhängige Ladestände auf Tisch und Boden geprüft.')
