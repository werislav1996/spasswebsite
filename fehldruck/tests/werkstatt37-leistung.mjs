// Unabhängig von der Rechenleistung des Testrechners nur die tatsächlich
// kopierten Objekte und die am Spielgraphen verbliebenen Modelle zählen.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {makeGun,createWeapons} from '../weapons.js'
import {entwurf} from '../werkstatt-vorschlag.js'
globalThis.document={createElement:()=>({getContext:()=>({fillText(){},drawImage(){}})})}
const {benchModel,createArms}=await import('../arms.js')
const ids=['pistol','mp5','akm','scar','sg550','m82','mp7','stg44','double','mg34','fern','f2000']
for(const id of ids)for(const k of ['serie',true,'frei','kitmodern','kittaktik'])benchModel(id,entwurf(id,null,k))
let kopien=0,objekte=0
const proto=THREE.Object3D.prototype,copy=proto.copy
try{
 proto.copy=function(...args){kopien++;return copy.apply(this,args)}
 for(const id of ids)benchModel(id).traverse(o=>{assert(o.visible);objekte++})
}finally{proto.copy=copy}
assert.equal(kopien,objekte-ids.length)
const rig=createArms({vorladen:false}),w=createWeapons()
const s={practice:true,t:6,p:{x:0,y:0,z:0,ground:true,speed:0,eye:1.65,pitch:0,yaw:0,hp:100},w}
const renderer={domElement:{width:1280,height:720},compile(){},clearDepth(){},render(scene){scene.updateMatrixWorld()}}
const ziehen=(id,paar=false)=>{
 const g=w.slots[w.slot]=makeGun(id)
 g.akimbo=paar
 rig.render(renderer,s,0)
 for(const k of ids)for(const hand of ['L','R']){
  const body=rig.scene.getObjectByName(k+'-'+hand)
  assert.equal(!!body,k===id&&(paar||hand==='R'),id+' '+k+' '+hand)
  if(body)assert(body.visible)
 }
 return rig.scene.getObjectByName(id+'-R')
}
const p=ziehen('pistol')
for(const id of ids.slice(1))ziehen(id)
assert.equal(ziehen('pistol',true),p)
assert.equal(ziehen('pistol'),p)
assert.equal(benchModel('dual').children.length,2)
assert.equal(benchModel('pistol').children.length,1)
console.log({modelle:ids.length,kopien,objekte})
