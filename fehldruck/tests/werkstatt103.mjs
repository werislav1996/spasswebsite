// Auch die gespiegelte Zweitwaffe und die Ränder der Lichtflächen prüfen.
import './swiss-three.mjs'
import {config,groups,validConfig,waehleTeil} from '../ausruestung.js'
import {schiessstand} from '../progress.js'
import {current} from '../weapons.js'
import assert from 'node:assert/strict'
import {getrennt,griffabstand} from './werkstatt-kontakt.mjs'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms}=await import('../arms.js')
const rig=createArms({vorladen:false}),ray=new THREE.Raycaster(),V=THREE.Vector3
const griffe=['Hand-R','Hand-L'].map(name=>{
 const h=rig.scene.getObjectByName(name)
 return [h,...['Daumenkuppe','Abzugsfinger','Kleiner Finger'].map(k=>h.getObjectByName(k))]
})
const renderer={domElement:{width:854,height:480},compile(){},clearDepth(){},render(){}}
const frei=(id,c,k)=>groups({id,...c}).find(q=>q.key===k)?.options.filter(o=>!o.disabled).map(o=>o.value)??[]
const p=new V(),weg=new V(),ids=['b93','c96','w1887']
let count=0,achsen=0
const fehler=[]
for(const id of ids){
 const basis={id,...config({id})}
 const [k,val]=({b93:['support','fold'],c96:['zubehoer','etui'],w1887:['vorderschaft','tulpe85']})[id]
 for (const h of frei(id,basis,'gehaeuse'))for(const akimbo of [false,true])for(const laser of ['combo','on','light']){
  let c=waehleTeil(basis,'gehaeuse',h)
  if(akimbo)c=waehleTeil({id,...c},'akimbo',true)
  c=waehleTeil({id,...c},k,val)
  c=waehleTeil({id,...c},'laser',laser)
  if(c[k]!==val||c.gehaeuse!==h||!!c.akimbo!==akimbo||c.laser!==laser||!validConfig(basis,null,c))continue
  const s=schiessstand(id,{[id]:{config:c}}),g=current(s.w)
  assert.deepEqual(config(g),c,id)
  s.t=5
  const os=rig.probe(renderer,s,{low:true})
  count++
  for(const a of os.slice(0,akimbo?2:1)){
   const name=[id,h,akimbo?'Paar':'Einzel',a.side,laser].join('/')
   assert(a.laser?.visible,name)
   const hand=griffe[a.side<0?1:0]
   assert(hand[0].visible&&griffabstand(a.body,hand)<=18,name)
   if(getrennt(a.body).length!==1)fehler.push(name+' Anschluss')
   const teile=[]
   function sammeln(o){
    if(!o.visible||o===a.laser)return
    if(o.geometry?.attributes.paint&&!o.material.defines?.INK)teile.push(o)
    for(const t of o.children)sammeln(t)
   }
   sammeln(a.body)
   for(const [q,d,r] of [[a.leuchte,21,12],[a.led,4,5]]){
    if(!q.visible)continue
    achsen++
    weg.set(0,0,-1).transformDirection(q.matrixWorld)
    let n=0
    for(let j=-6;j<=6;j++)for(let i=-6;i<=6;i++){
     if(i*i+j*j>36)continue
     ray.set(p.set(i*r/6,j*r/6,-d).applyMatrix4(q.matrixWorld),weg)
     const hit=ray.intersectObjects(teile,false)[0]
     if(hit)n++
    }
    if(n)fehler.push(name+' '+q.name+' '+n+'/113')
   }
  }
 }
}
console.log({count,achsen,strahlen:achsen*113})
assert.deepEqual(fehler,[])
assert(count>=144&&achsen>=284)
