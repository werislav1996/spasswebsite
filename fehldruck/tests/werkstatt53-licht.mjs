// Die Kombileuchte muss auch beim Schwenken der Kantenstütze frei bleiben.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {modelle} from '../werkstatt-suche.js'
import {config,groups,validConfig,setConfig,waehleTeil} from '../ausruestung.js'
import {schiessstand} from '../progress.js'
import {current} from '../weapons.js'
import {befehle,befehl} from '../umbau53.js'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms}=await import('../arms.js')
const rig=createArms({vorladen:false}),V=THREE.Vector3
const renderer={domElement:{width:854,height:480},compile(){},clearDepth(){},render(){}}
const fehler=[]
let n=0
for(const id of modelle){
 const s=schiessstand(id),g=current(s.w)
 if(!befehle(s,g).length)continue
 s.t=7
 for(const form of ['none','kitmodern','kittaktik']){
  const grund=waehleTeil({id,...config({id})},'gehaeuse',form)
  const c=waehleTeil({id,...grund},'laser','combo')
  const lampen=groups({id,...grund}).find(o=>o.key==='laser')
  if(!lampen?.options.some(o=>o.value==='combo'&&!o.disabled)||!validConfig({id},null,c))continue
  setConfig(g,c)
  delete g.bau53
  for(const k of ['bauStativ','bauForm','bauMess','bauGurt'])befehl(s,g,k,()=>{})
  s.w.stand53={x:0,y:0,z:0,yaw:0}
  for(const u of [0,.1,.25,.5,.7,1]){
   s.w.brace=u
   const [a]=rig.probe(renderer,s,{})
   if(!a.laser?.visible)continue
   const teile=[]
   const felder=Object.values(a.satz53||{})
   if(g.bau53?.stativ&&a.supports?.bipod)felder.push(a.supports.bipod)
   for(const feld of felder)feld.traverseVisible(m=>{
    if(m.isMesh&&m.geometry.attributes.paint&&!m.material.defines?.INK)teile.push(m)
   })
   for(const [quelle,d] of [[a.leuchte,21],[a.led,4]]){
    if(!quelle.visible)continue
    const p=quelle.localToWorld(new V(0,0,-d))
    const v=quelle.localToWorld(new V(0,0,-d-1)).sub(p).normalize()
    const hit=new THREE.Raycaster(p,v).intersectObjects(teile,false)[0]
    if(hit)fehler.push([id,form,u,quelle.name,hit.object.parent.name])
    n++
   }
  }
 }
}
console.log(n,'Lichtachsen mit Feldteilen')
assert(n>=2000)
assert.deepEqual(fehler,[])
