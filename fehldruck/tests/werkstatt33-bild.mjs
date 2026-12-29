// Die gleichen Einzelteile an der Werkbank und in der echten Handkamera.
import assert from 'node:assert/strict'
import {probe,rig} from './animationsprobe.mjs'
import {getrennt} from './werkstatt-kontakt.mjs'
import {neu142} from '../arsenal142.js'
import {neu138} from '../arsenal138.js'
import {neu136} from '../arsenal136.js'
import {neu128} from '../arsenal128.js'
import {neu120} from '../arsenal120.js'
import {alle112} from './arsenal112-liste.mjs'
import {zufuhr,zusammen} from './werkstatt33-faelle.mjs'
import {config,canLaser,groups,validConfig} from '../ausruestung.js'
import {faecher33,teile33} from '../werkstatt-zubehoer.js'
import {sdModelle} from '../werkstatt-sd.js'
import {daempferStufe} from '../werkstatt-33.js'
const {benchModel}=await import('../arms.js')
const fehler=[]
let kombis=0,phasen=0,achsen=0,magazine=0,lichtwege=0
const sichtbar=(b,test)=>{
 const teile=[]
 b.traverseVisible(p=>{if(test(p))teile.push(p)})
 return teile
}
function pose(p,soll=2){
 p.b.updateWorldMatrix(true,true)
 const teile=sichtbar(p.b,o=>o.name.startsWith('Zubehör · '))
 assert.equal(teile.length,soll,p.id)
 for(const o of teile)assert(o.matrixWorld.elements.every(Number.isFinite),p.id+' '+o.name)
 phasen++
}
function licht(p){
 if(p.g.laser!=='combo'||p.id==='shield')return
 const [lampe]=sichtbar(p.b,o=>o.name==='Taschenlampe')
 const [laser]=sichtbar(p.b,o=>o.name==='Laserdiode')
 assert(lampe&&laser,p.id)
 const modul=new Set()
 lampe.parent.traverse(o=>modul.add(o))
 const teile=sichtbar(p.b,m=>m.geometry?.attributes.paint&&!modul.has(m))
 for(const [quelle,d] of [[lampe,21],[laser,4]]){
  const start=quelle.localToWorld(new THREE.Vector3(0,0,-d))
  const v=quelle.localToWorld(new THREE.Vector3(0,0,-d-5)).sub(start).normalize()
  const hit=new THREE.Raycaster(start,v).intersectObjects(teile,false)[0]
  if(hit)fehler.push([p.id,p.g.barrel,quelle.name,hit.object.parent.name])
  lichtwege++
 }
}
function sicht(p){
 const glas=sichtbar(p.b,m=>m.name==='Visierglas')[0]
 if(!glas)return
 const teile=sichtbar(p.b,m=>m.isMesh&&m.geometry.attributes.paint&&!m.material.defines?.INK)
 const strahl=new THREE.Raycaster()
 strahl.setFromCamera({x:0,y:0},rig.camera)
 const hit=strahl.intersectObjects([glas,...teile],false)[0]?.object
 if(hit!==glas)fehler.push([p.id,p.g.barrel,p.g.optic,'Sicht',hit?.parent.name])
 achsen++
}
for(const id of [...alle112,...neu120,...neu128,...neu136,...neu138,...neu142]){
 const basis=zusammen(id)
 for(const gehaeuse of ['none','kittaktik']){
  const c={...basis,gehaeuse}
  if(gehaeuse==='kittaktik'){
   if(Object.hasOwn(daempferStufe,id))c.muzzle='suppressor'
   else if(sdModelle[id])c.barrel=sdModelle[id].at(-1)
  }
  for(const ohne of [...faecher33,null]){
   const q=ohne?{...c,[ohne]:'none'}:c
   assert(validConfig({id},null,q),id)
   const bild=benchModel(id,{config:q})
   for(const key of faecher33){
    const name='Zubehör · '+teile33[id][key].label
    assert.equal(!!bild.getObjectByName(name),key!==ohne,id+' '+name)
   }
   // Die Schutzplatte wird unabhängig von der Begleitpistole getragen.
   const inseln=getrennt(bild),n=id==='shield'?getrennt(benchModel(id,{config:{...config({id}),gehaeuse}})).length:1
   if(inseln.length!==n)fehler.push([id,gehaeuse,ohne,'Montage',...inseln.map(o=>o.name)])
   if(!ohne&&zufuhr[id]){
    const name=['shockwave','w1897'].includes(id)?'Rohrverlängerung':'Magazin · '+c.magazine
    if(!bild.getObjectByName(name))fehler.push([id,name,'fehlt'])
    magazine++
   }
   kombis++
  }
 }
 for(const barrel of ['standard',...sdModelle[id]??[]]){
  const gehaeuse='kittaktik',c={...basis,gehaeuse,barrel}
  if(canLaser(id,gehaeuse))c.laser='combo'
  const optik=groups({id,...c}).find(r=>r.key==='optic')?.options.find(o=>['dot','reflex','holo','panorama'].includes(o.value))
  if(optik)c.optic=optik.value
  const p=probe(id,60,c)
  p.w.aim=1;p.draw();pose(p);sicht(p);licht(p)
  p.w.aim=0;p.step({inspect:true})
  const blick=p.w.inspect
  assert(blick,id+' Inspektion')
  for(const u of [.21,.54,.77,1.08]){p.phase(blick,u);pose(p)}
  if(id!=='bar'){
   p.fill(0);p.step({reload:true})
   const r=p.w.reload
   assert(r,id+' Nachladen')
   for(const u of [.08,.21,.38,.5,.66,.79,.94,1.1]){
    p.phase(r,u)
    // Beide Anbauten kommen mit der neuen Bodendrohne ins Bild.
    pose(p,id==='murmeltier'&&u===.08?0:2)
   }
  }
 }
 const serie=benchModel(id)
 assert(!sichtbar(serie,m=>m.name.startsWith('Zubehör · ')).length,id+' Rückbau')
}
console.log({kombis,phasen,achsen,lichtwege,magazine,fehler:fehler.length})
assert.equal(kombis,852)
assert.equal(magazine,64)
assert.deepEqual(fehler,[])
