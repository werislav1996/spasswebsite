// Profil, offene Wanne und gemeinsame Übergabe von Hand- und Werkbankmodell.
import assert from 'node:assert/strict'
import {probe,lokal,nah,V} from './animationsprobe.mjs'
import {getrennt} from './werkstatt-kontakt.mjs'
import {config,groups,validConfig} from '../ausruestung.js'
const {benchModel}=await import('../arms.js')
const id='piat',basis={id,...config({id})}
const optionen=key=>groups(basis).find(g=>g.key===key).options.map(o=>o.value)
const rahmen=(b,name)=>new THREE.Box3().setFromObject(b.getObjectByName('PIAT · '+name),true)
function blick(b,ursprung,richtung){
 const teile=[]
 b.traverseVisible(o=>{if(o.geometry?.attributes.paint&&!o.material.defines?.INK)teile.push(o)})
 return new THREE.Raycaster(ursprung,richtung).intersectObjects(teile,false)[0]
}
let anzahl=0
function modell(wahl,mag=1){
 const c={...config(basis),...wahl}
 assert(validConfig(basis,null,c),JSON.stringify(wahl))
 const b=benchModel(id,{config:c},false,false,{mag})
 assert.equal(getrennt(b).length,1,JSON.stringify(wahl))
 assert.equal(!!b.getObjectByName('PIAT · Einzelstütze'),c.support!=='bipod')
 assert.equal(!!b.getObjectByName('PIAT · Schulterauflage'),!['heavy','pad'].includes(c.schaft))
 anzahl++
 return b
}
for(const gehaeuse of optionen('gehaeuse')){
 for(const schaft of optionen('schaft'))for(const support of optionen('support'))modell({gehaeuse,schaft,support})
}
for(const barrel of optionen('barrel')){
 const voll=modell({barrel}),leer=modell({barrel},0)
 const schulter=rahmen(voll,'Schulterauflage').getSize(new V()),fuss=rahmen(voll,'Bodenplatte')
 assert(schulter.x>110&&schulter.y>175)
 assert(fuss.max.y< -140&&fuss.getSize(new V()).x>110)
 const kurz=barrel==='short'
 const wanne=rahmen(leer,'Offenes Vorderbett')
 nah(wanne.min.z,kurz?-657:-714)
 nah(wanne.max.z,-417)
 for(const z of [-540,-560,-580,-609]){
  const oben=new V(.17,190,z),unten=new V(0,-1,0)
  const boden=blick(leer,oben,unten)
  assert.equal(boden.object.parent.name,'PIAT · Offenes Vorderbett')
  assert(boden.point.y< -27,'Wanne oben verschlossen')
  assert.equal(blick(voll,oben,unten).object.parent.name,'Wurfkörper')
 }
 // Die Feder bleibt auch im Profil auf den kurzen Kontrollschlitz beschränkt.
 for(const s of [-1,1]){
  let sichtbar=0
  for(let z=-332;z< -134;z+=2){
   const a=blick(voll,new V(155*s,12,z),new V(-s,0,0))
   if(a?.object.parent.name!=='Rückholfeder')continue
   assert(z>=-215&&z<=-168)
   sichtbar++
  }
  assert(sichtbar>0&&sichtbar<24)
 }
 const p=probe(id,120,{barrel})
 const teil=name=>p.b.getObjectByName(name)
 p.draw()
 const licht=lokal(teil('Mündungslicht'),p.b)
 p.step({fire:true,pressed:true})
 p.step({},.042)
 assert(!teil('Wurfkörper').visible&&teil('Rückholfeder').scale.z>1.2)
 p.step({},1.64)
 p.step({reload:true})
 const r=p.w.reload
 p.phase(r,.28)
 assert(teil('Rückholfeder').scale.z<.5)
 const t=r.marks.find(([,aktion])=>aktion==='shell')[0]
 p.phase(r,(t-.003)/r.duration)
 assert(teil('Ladepatrone').visible)
 const ziel=lokal(teil('Ladepatrone'),p.b)
 p.phase(r,(t+.003)/r.duration)
 assert(teil('Wurfkörper').visible&&!teil('Ladepatrone').visible)
 nah(ziel.distanceTo(lokal(teil('Wurfkörper'),p.b)),0,.01)
 p.phase(r,1.01)
 nah(teil('Rückholfeder').scale.z,1)
 nah(licht.distanceTo(lokal(teil('Mündungslicht'),p.b)),0)
}
console.log('PIAT · '+anzahl+' Montagen, offenes Bett, Federschlitz und Ladeübergabe bei allen Lauflängen OK')
