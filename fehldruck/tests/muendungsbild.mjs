// Test mit der echten Hierarchie der Handmodelle und zwei verschiedenen Kameras.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {newGame} from '../mission.js'
import {launchBolt,launchSalvo,flightItem} from '../flugbahn.js'
import {GUNS,makeGun,createWeapons,muzzle} from '../weapons.js'
import {aufnahmen} from '../vorderschaft.js'
import {laeufe,muendungen} from '../werkstatt-teile.js'
import {canPair} from '../ausruestung.js'
import {flugbild} from '../muendungsbild.js'
globalThis.document={createElement:()=>({getContext:()=>({fillText(){},drawImage(){}})})}
const {createArms}=await import('../arms.js')
const rig=createArms(),gl={domElement:{},compile(){},clearDepth(){},render(){}}
const V=THREE.Vector3
let anzahl=0
function pruefe(id,aim,hand='R',barrel='standard',tube=0,modul=null,teile={}){
 const g=makeGun(id),w=createWeapons()
 if(id==='quad')g.tube=(tube+1)%4
 if(hand==='L')g.akimbo=true
 if(modul){g.support=modul;g.under={active:true,rounds:['normal'],selected:'normal',ready:0,spent:false,pump:null}}
 Object.assign(g,teile,{barrel})
 w.aim=aim;w.slots[0]=g
 const t=3,s={w,p:{x:21,y:4,z:55,ground:true,speed:0,yaw:.48,pitch:.14,eye:1.65,hp:100},t,practice:true}
 w.pulses.push({time:t-.013,serial:1,seed:175,hand,tube,under:modul,load:'normal'})
 const width=aim?540:1366,height=aim?960:768
 Object.assign(gl.domElement,{width,height})
 const c=new THREE.PerspectiveCamera(aim?49:83,width/height,.04,120)
 c.position.set(21,5.65,55)
 c.rotation.set(.14,-.48,0,'YXZ');c.updateMatrixWorld()
 const q={owner:'player',item:modul||id,carrier:modul?id:undefined,hand,origin:muzzle(s,hand),tube,vx:0,vy:0,vz:-69}
 const vor=JSON.stringify(q)
 rig.outlet(gl,s,1/60,{},c)
 const b=rig.scene.getObjectByName(id+'-'+hand)
 const ort=rig.austritt(q)
 const name=[id,hand,barrel,tube,modul,aim,g.muzzle,g.vorderschaft].join('/')
 if(!b.parent.visible){assert.equal(ort,null);rig.render(gl,s,1/60);return}
 assert(ort,name)
 const lippe=b.getObjectByName('Mündungslicht').position.clone()
 lippe.z+=4
 if(id==='nail'){
  const nase=b.getObjectByName('Sicherungsnase')
  lippe.copy(b.worldToLocal(nase.localToWorld(new V(0,10,-350))))
 }
 const ziel=b.localToWorld(lippe).project(rig.camera)
 const bild=flugbild(q,q.origin,ort)
 const start=new V().copy(bild()).project(c)
 assert(Math.hypot((start.x-ziel.x)*width,(start.y-ziel.y)*height)<.001,name)
 assert(Math.abs(new V().copy(q.origin).project(c).z-start.z)<1e-7,name)
 assert.equal(bild(.36),ort)
 assert.equal(rig.austritt({...q,owner:'guard'}),null)
 assert.equal(rig.austritt({...q,item:'fremd',carrier:null}),null)
 const ende={...q.origin,z:q.origin.z-3}
 assert.equal(flugbild(q,ende,ort)(),ende)
 assert.equal(JSON.stringify(q),vor)
 if(id==='nail'){
  const alt=new V().copy(q.origin).project(c)
  console.log(name,'Versatz vorher',Math.round(Math.hypot((alt.x-ziel.x)*width,(alt.y-ziel.y)*height)/2),'px, jetzt <0.001 px')
 }
 anzahl++
 rig.render(gl,s,1/60)
 assert.equal(rig.austritt(q),null)
}
for(const id of Object.keys(GUNS)){
 if(['dual','bar','flamer'].includes(id))continue
 for(const aim of [0,1])pruefe(id,aim)
 if(canPair(id))pruefe(id,0,'L')
 for(const muzzle of muendungen(id).filter(k=>k==='linear'||k==='flash')){
  const teile={muzzle,vorderschaft:aufnahmen[id]?.[5][0]??'standard'}
  const lauf=laeufe(id).at(-1)
  for(const aim of [0,1])pruefe(id,aim,'R',lauf,0,null,teile)
  if(canPair(id))pruefe(id,0,'L',lauf,0,null,teile)
 }
}
for(const i of [1,2,3])pruefe('quad',0,'R','standard',i)
pruefe('nail',0,'R','short')
pruefe('rivet',0,'R','long')
for(const modul of ['werfer','automatik','repetier'])pruefe('carbine',0,'R','standard',0,modul)
console.log(anzahl,'Projektionen geprüft')

// Zusätzlich das Ergebnis im Instanzpuffer testen. Die hintere Kante der
// ersten Flugspur muss an der Hand beginnen, auch nach einem Physiktakt.
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createFX}=await import('../fx.js')
const welt=new THREE.Scene(),fx=createFX(welt)
const s=newGame(true),cam=new THREE.PerspectiveCamera(79,16/9,.04,240)
Object.assign(gl.domElement,{width:1280,height:720})
s.mode='play';s.t=5
Object.assign(s.p,{yaw:0,pitch:0,eye:1.65})
cam.position.set(s.p.x,s.p.y+1.65,s.p.z);cam.updateMatrixWorld()
for(const id of ['nail','rivet','xm25','bow','harpoon','gl','flare','sechser','quad','rocket','pistol','g28','double']){
 const g=s.w.slots[0]=makeGun(id)
 s.projectiles=[]
 s.w.pulses=[{time:s.t-.009,serial:1,seed:175,hand:'R',tube:0,load:'normal'}]
 const origin=muzzle(s)
 if(flightItem(id)){
  launchBolt(s,g,origin,{...origin,z:origin.z-30})
  const q=s.projectiles[0]
  q.age=1/120
  for(const k of ['x','y','z'])q[k]+=q['v'+k]*q.age
 }else{
  const q=launchSalvo(s,{...g,origin},[{x:0,y:0,z:-1}])
  q.age=1/120;q.rays[0].z--
 }
 const vorher=structuredClone(s.projectiles)
 rig.outlet(gl,s,1/60,{},cam)
 const ort=rig.austritt(s.projectiles[0])
 fx.update(s,0,{},null,1,rig.austritt)
 let delta=Infinity
 welt.traverseVisible(m=>{
  if(!m.isInstancedMesh||m.geometry.type!=='CylinderGeometry')return
  for(let i=0;i<m.count;i++){
   const matrix=new THREE.Matrix4()
   m.getMatrixAt(i,matrix)
   for(const y of [-.5,.5])delta=Math.min(delta,new V(0,y,0).applyMatrix4(matrix).distanceTo(ort))
  }
 })
 assert(delta<.0001,id+' beginnt um '+delta+' m versetzt')
 assert.deepEqual(s.projectiles,vorher)
 rig.render(gl,s,1/60)
}
console.log('13 Flugspuren im Instanzpuffer verifiziert')
