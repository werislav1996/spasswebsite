// node tests/arsenal136-bild.mjs
// Reale Geometrie, bewegte Teile und Handkamera auf der Spieluhr prüfen.
import assert from 'node:assert/strict'
import {probe,rig,lokal,hand} from './animationsprobe.mjs'
import {neu136} from '../arsenal136.js'
import {entwurf} from '../werkstatt-vorschlag.js'
import {getrennt} from './werkstatt-kontakt.mjs'
const {benchModel}=await import('../arms.js')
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
function sicht(p){
 const teile=[]
 p.b.traverseVisible(o=>{if(o.isMesh&&o.geometry.attributes.paint&&o.material.visible)teile.push(o)})
 const strahl=new THREE.Raycaster()
 strahl.setFromCamera({x:0,y:0},rig.camera)
 const treff=strahl.intersectObjects(teile)[0]
 assert(!treff,p.id+' Sicht durch '+treff?.object.parent.name+' blockiert')
}
for(const id of neu136){
 for(const key of [null,true,false,'frei','kitmodern','kittaktik']){
  const plan=key===null?{}:entwurf(id,null,key)
  const modell=benchModel(id,plan)
  for(const b of modell.children)assert.equal(getrennt(b).length,1,id+' '+key+' lose Teile')
 }
 const basis=probe(id)
 basis.w.aim=1;pruefen(basis)
 if(basis.g.optic==='iron')sicht(basis)
 for(const hz of [30,120]){
  const p=probe(id,hz)
  pruefen(p)
  if(id==='gaemse'){
   p.w.seil136={art:'fund',tempo:12,start:p.s.t-.22}
   p.g.mag=0
   pruefen(p)
   assert(!teil(p,'Greifhaken').visible)
   assert(teil(p,'Seilwinde').rotation.x>1)
   delete p.w.seil136
  }else{
   p.step({pressed:true,fire:true})
   assert.equal(p.shots().length,1,id)
   p.step({},.019)
   if(id==='chronos'||id==='tomahawk')assert(teil(p,'slide').position.z>15)
   if(id==='intervention'){
    p.step({},.44)
    assert(teil(p,'slide').position.z>102)
    assert(teil(p,'Kammerstängel').rotation.z>.9)
    assert(lokal(hand('R'),teil(p,'Kugelgriff')).length()<38)
   }
   if(id==='m2'){
    p.w.m2Stand136={start:p.s.t-.5}
    pruefen(p)
    assert(teil(p,'Faltstütze').rotation.x<-.85)
    delete p.w.m2Stand136
   }
   if(id==='tomahawk'){
    p.w.parade136=p.s.t-.3
    pruefen(p)
    assert(teil(p,'Tomahawk links').rotation.z<-1)
    delete p.w.parade136
    p.g.beil136=false
    pruefen(p)
    assert(!teil(p,'Tomahawk links').visible)
    p.g.beil136=true
   }
   if(id==='hornisse')assert(teil(p,'Klapprotor').rotation.y!==0)
  }
  p.step({},1.44)
  if(!p.w.reload)p.step({reload:true})
  const r=p.w.reload
  assert(r,id+' Nachladen')
  for(const f of [.16,.28,.32,.45,.58,.79,.93,1.05]){
   p.phase(r,f)
   pruefen(p)
   if(f===.32){
    if(id==='billard')assert(teil(p,'Kippachse').rotation.x<-.67)
    if(id==='javelin')assert(teil(p,'Rohrschlitten').position.x<-135)
    if(id==='hornisse')assert(Math.abs(teil(p,'Klappausleger').rotation.y)>1)
    if(id==='m2')assert(teil(p,'Gehäusedeckel').rotation.x<-1)
   }
  }
  assert(!p.w.reload)
 }
}
console.log({modelle:neu136.length,bilder})
