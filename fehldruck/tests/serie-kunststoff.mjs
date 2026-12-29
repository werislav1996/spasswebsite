import assert from 'node:assert/strict'
import {W,V,nah,probe,rig,lokal} from './animationsprobe.mjs'
import {seite} from './serienprofil.mjs'
import {config,groups,validConfig} from '../ausruestung.js'

const p90=seite('p90')
p90(-89,-46,false)
p90(64,-52,false)
p90(-87,-86)
p90(61,-98)
p90(-207,43,false)
const f2000=seite('f2000')
f2000(-90,-44,false)
f2000(46,-58,false)
f2000(-91,-76)
f2000(206,-72)
const aug=seite('aug')
aug(-58,-62,false)
aug(-61,-99)
aug(-206,-111)
aug(-50,47,false)
const mp=seite('mp7')
mp(-160,-55)
mp(-160,-86,false)

// Alle wählbaren Varianten einzeln im Archiv anzeigen. Das prüft sowohl
// die Lage der Unterteile als auch die Befestigung der Visierbrücken.
let n=0
for(const id of ['p90','aug','mp7','f2000']){
 const g=W.makeGun(id)
 for(const {key,options} of groups(g)){
  if(!['support','vorderschaft','barrel','gehaeuse','magazine','optic'].includes(key))continue
  for(const {value} of options){
   const c={...config(g),[key]:value}
   if(!validConfig(g,null,c))continue
   seite(id,c)
   n++
  }
 }
}

for(const id of ['mp7','aug']){
 const p=probe(id)
 p.draw()
 const k=p.b.getObjectByName(id==='aug'?'AUG A1 · Seriengriff':'MP7A1 · Seriengriff')
 const fremd=p.b.getObjectByName('Klappgriff')
 assert(k.visible&&!fremd.visible)
 for(const support of ['fold','none']){
  p.g.support=support
  p.draw()
  assert.equal(k.visible,support==='none')
  assert.equal(fremd.visible,support==='fold')
 }
 for(const vorderschaft of ['rippen','standard']){
  p.g.vorderschaft=vorderschaft
  p.draw()
  assert.equal(k.visible,vorderschaft==='standard')
 }
 for(const gehaeuse of ['kurzrahmen','none']){
  p.g.gehaeuse=gehaeuse
  p.draw()
  assert.equal(k.visible,gehaeuse==='none')
  if(id==='aug')assert.equal(p.b.getObjectByName('Wechselbügel').visible,gehaeuse!=='none')
 }
}
// Durchgehender Sehstrahl vom Auge zum Ziel. Der neue Mantel darf
// weder die optische Achse noch die Mitte des Absehens verdecken.
for(const [id,optic,hoehe] of [['aug','carry',120],['aug','carryDot',120],['p90','reflex',106]]){
 const p=probe(id,60,{optic})
 p.w.aim=1
 p.draw()
 p.b.updateWorldMatrix(true,true)
 let glas
 const teile=[]
 p.b.traverseVisible(q=>{
  if(q.name==='Visierglas')glas=q
  if(q.geometry?.attributes.paint&&!q.material.defines?.INK)teile.push(q)
 })
 const zentrum=lokal(glas,p.b)
 nah(zentrum.y,hoehe)
 const ziel=glas.getWorldPosition(new V()).project(rig.camera)
 assert(Math.hypot(ziel.x,ziel.y)<.0001,id+' '+optic)
 const weg=new V(0,0,-1).transformDirection(p.b.matrixWorld)
 const strahl=new THREE.Raycaster(p.b.localToWorld(new V(0,hoehe,409)),weg)
 assert.equal(strahl.intersectObjects(teile,false).length,0)
}
console.log(n+' Konfigurationen · Durchgriffe, Anbauteile, Visierachsen und Wechsel der Seriengriffe geprüft')
