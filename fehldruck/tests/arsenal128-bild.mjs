// node tests/arsenal128-bild.mjs
// Spieluhr, bewegliche Baugruppen und gerenderte Werkbankklone.
import assert from 'node:assert/strict'
import {probe,rig,lokal,nah} from './animationsprobe.mjs'
import {neu128} from '../arsenal128.js'
import {doppel128} from '../arms-128-daten.js'
import {entwurf} from '../werkstatt-vorschlag.js'
import {getrennt} from './werkstatt-kontakt.mjs'
const {benchModel}=await import('../arms.js')
const sichtbar=(b,name)=>{
 const gefunden=[]
 b.traverseVisible(o=>{if(o.name===name)gefunden.push(o)})
 return gefunden
}
const teil=(p,name)=>p.b.getObjectByName(name)
let bilder=0
function pruefen(p){
 const vorher=structuredClone(p.g)
 p.draw()
 assert.deepEqual(p.g,vorher,p.id+' Darstellung verändert Waffenzustand')
 p.b.updateWorldMatrix(true,true)
 p.b.traverseVisible(o=>assert(o.matrixWorld.elements.every(Number.isFinite),p.id+' '+o.name))
 bilder++
}
for(const id of neu128){
 for(const key of [null,true,false,'frei','kitmodern','kittaktik']){
  const plan=key===null?{}:entwurf(id,null,key)
  const modell=benchModel(id,plan)
  for(const b of modell.children)assert.equal(getrennt(b).length,1,id+' '+key+' lose Teile')
 }
 const test=probe(id)
 test.w.aim=1;pruefen(test)
 const teile=[]
 test.b.traverseVisible(o=>{if(o.isMesh&&o.geometry.attributes.paint&&o.material.visible)teile.push(o)})
 const strahl=new THREE.Raycaster()
 strahl.setFromCamera({x:0,y:0},rig.camera)
 assert.equal(strahl.intersectObjects(teile).length,0,id+' freie Sicht')
 for(const hz of [30,120]){
  const beide=id==='nitro'||id==='snake'
  const p=probe(id,hz,beide?{fireMode:'both'}:id==='luchs'?{fireMode:'pump'}:{})
  pruefen(p)
  p.step({pressed:true,fire:true})
  assert.equal(p.shots().length,doppel128[id]?2:1,id)
  assert.equal(teil(p,'Mündungslicht').visible,id!=='luchs')
  if(doppel128[id]){
   const x=teil(p,'Mündungslicht'),y=teil(p,'Zweites Mündungslicht')
   assert(y.visible)
   nah(Math.abs(lokal(x,p.b).x-lokal(y,p.b).x),2*doppel128[id])
  }
  p.step({},.019)
  if(id==='snake')for(const s of ['links','rechts'])assert(teil(p,'Verschluss '+s).position.z>10)
  if(id==='alien'||id==='af2011')assert(teil(p,'slide').position.z>10)
  p.step({},p.w.pulses[0].rate*.46)
  if(id==='luchs'){
   assert(teil(p,'Spannhebel').rotation.x>.6)
   assert(teil(p,'Spannschlitten').position.z<-200)
  }
  if(id==='axe')assert(teil(p,'Unterhebel').rotation.x>.7)
  p.step({},1.44)
  p.step({reload:true})
  const r=p.w.reload
  assert(r,id+' Nachladen')
  for(const f of [.15,.25,.31,.45,.63,.77,.93,1.05]){
   p.phase(r,f)
   pruefen(p)
   if(id==='nitro'&&f===.31)assert(teil(p,'Kipplauf').rotation.x<-.6)
   if((id==='rsh12'||id==='judge')&&f===.31)assert(teil(p,'Trommelkran').rotation.z>1)
   if(id==='snake'&&f===.25){
    const rechts=sichtbar(p.b,'Zuführung rechts')
    assert.equal(rechts.length,1)
    nah(lokal(rechts[0],p.b).y,-42)
   }
  }
  assert.equal(p.w.reload,null)
 }
}
console.log({modelle:neu128.length,bilder})
