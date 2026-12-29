// Alle Gehäuse mit sämtlichen Laufvarianten durchgehen. Der Sichtstrahl
// beginnt an der LED oder Linse, das eigene Leuchtengehäuse zählt nicht.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {modelle,treffer} from '../werkstatt-suche.js'
import {config,groups,setConfig,validConfig,waehleTeil} from '../ausruestung.js'
import {laufDelta,aufsatzLaenge} from '../arms-punkte.js'
import {schiessstand} from '../progress.js'
import {current} from '../weapons.js'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms}=await import('../arms.js')
const rig=createArms({vorladen:false}),ray=new THREE.Raycaster(),V=THREE.Vector3
const renderer={domElement:{width:854,height:480},compile(){}}
const auswahl=process.argv.length>2?process.argv.slice(2):modelle
const werte=(g,k)=>groups(g).find(o=>o.key===k)?.options.filter(o=>!o.disabled).map(o=>o.value)??[]
const sichtbar=(root,skip,teile)=>{
 if(!root.visible||root===skip)return
 if(root.geometry?.attributes.paint&&!root.material.defines?.INK)teile.push(root)
 for(const o of root.children)sichtbar(o,skip,teile)
}
assert.deepEqual(treffer('7.2'),modelle)
assert.deepEqual(new Set(treffer('6.8')),new Set(['carbine','g36c','rotation','bow','pistol','lmg']))
const fehler=[]
let licht=0,gehaeuse=0,laeufe=0,glas=0
for(const id of auswahl){
 const s=schiessstand(id),g=current(s.w),basis={id,...config({id})}
 const zeichne=(c,aim)=>{
  assert(validConfig(basis,null,c),id)
  setConfig(g,c)
  s.w.aim=aim
  return rig.probe(renderer,s,{low:true})[0]
 }
 for(const form of werte(basis,'gehaeuse')){
  const b={id,...waehleTeil(basis,'gehaeuse',form)}
  gehaeuse++
  const module=werte(b,'laser')
  const laser=['combo','on','light'].find(k=>module.includes(k))
  const grund=laser?waehleTeil(b,'laser',laser):config(b)
  for(const lauf of new Set([grund.barrel,...werte({id,...grund},'barrel')])){
   const c=waehleTeil({id,...grund},'barrel',lauf),a=zeichne(c,0)
   const z=-a.front-laufDelta(g)-aufsatzLaenge(g)
   const key=[id,form,lauf].join('/')
   if(!Number.isFinite(z)||Math.abs(a.points.muzzle.position.z-z)>.001||Math.abs(a.flash.position.z+4-z)>.001)fehler.push([key,'Mündung'])
   laeufe++
   if(!a.laser?.visible)continue
   const teile=[]
   sichtbar(a.body,a.laser,teile)
   for(const [q,d] of [[a.leuchte,21],[a.led,4]]){
    if(!q.visible)continue
    const start=q.localToWorld(new V(0,0,-d))
    ray.set(start,q.localToWorld(new V(0,0,-d-1)).sub(start).normalize())
    const hit=ray.intersectObjects(teile,false)[0]
    if(hit)fehler.push([key,q.name,hit.object.parent.name])
    licht++
   }
  }
  if(id==='shield')continue
  for(const optic of werte(b,'optic')){
   if(!['dot','reflex','holo','panorama'].includes(optic))continue
   const c=waehleTeil({id,...grund},'optic',optic)
   if(!validConfig(basis,null,c))continue
   const a=zeichne(c,1),teile=[],linsen=[]
   a.body.traverseVisible(o=>{
    if(o.name==='Visierglas')linsen.push(o)
    if(o.geometry?.attributes.paint&&!o.material.defines?.INK)teile.push(o)
   })
   if(!linsen.length)continue
   rig.camera.updateMatrixWorld()
   ray.setFromCamera({x:0,y:0},rig.camera)
   const hit=ray.intersectObjects([...linsen,...teile],false)[0]
   if(!linsen.includes(hit?.object))fehler.push([id,form,optic,'Sicht',hit?.object.parent.name])
   glas++
  }
 }
}
console.log({modelle:auswahl.length,gehaeuse,laeufe,licht,glas,fehler:fehler.length})
if(auswahl===modelle)assert(gehaeuse>=1097&&licht>=7532&&glas>=1200)
assert.deepEqual(fehler.slice(0,25),[])
