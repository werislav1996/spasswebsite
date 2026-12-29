// Die zwei Blitzanker folgen auch bei gedrehter Kamera dem feuernden
// Lauf. Mit SD bleibt nur der Blitz einer Brandladung sichtbar.
import assert from 'node:assert/strict'
import {probe,rig,nah,V} from './animationsprobe.mjs'
import {setRounds} from '../munition.js'
const gl={domElement:{width:1280,height:720},compile(){},clearDepth(){},render(){}}
const welt=new THREE.PerspectiveCamera(70,16/9,.01,300)
welt.position.set(0,1.65,0)
welt.rotation.set(.1,-.4,0,'YXZ')
welt.updateMatrixWorld()
let anker=0
for(const barrel of ['standard','sd'])for(const ladungen of [
 ['normal','normal'],['dragon','normal'],['normal','dragon'],['dragon','dragon'],['slug','explosive']
]){
 const p=probe('double',120,{barrel,fireMode:'both'})
 p.s.p.yaw=.4;p.s.p.pitch=.1
 setRounds(p.g,ladungen)
 p.step({pressed:true,fire:true})
 rig.outlet(gl,p.s,p.dt,{},welt,true)
 const blitze=p.b.children.filter(q=>q.name==='Mündungslicht')
 assert.equal(blitze.length,2)
 for(const [lauf,teil] of blitze.entries()){
  assert.equal(teil.position.x,(lauf?-1:1)*(barrel==='sd'?17:16))
  assert.equal(teil.visible,barrel==='standard'||ladungen[lauf]==='dragon')
  const pos=teil.position.clone()
  pos.z+=4
  const lippe=p.b.localToWorld(pos).project(rig.camera)
  const q=p.shots()[lauf]??p.shots()[0]
  const ort=rig.austritt({...q,item:q.id},!!lauf&&!!q.zweiterUrsprung).project(welt)
  nah(ort.x,lippe.x,1e-6);nah(ort.y,lippe.y,1e-6)
  nah(ort.z,new V().copy(lauf&&q.zweiterUrsprung||q.origin).project(welt).z,1e-7)
  anker++
 }
}
console.log({anker})
