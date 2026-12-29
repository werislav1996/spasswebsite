import './swiss-three.mjs'
import {modelle} from '../werkstatt-suche.js'
import {setConfig,config,groups,validConfig,waehleTeil} from '../ausruestung.js'
import {schiessstand} from '../progress.js'
import {current,capacity} from '../weapons.js'
import {setRounds} from '../munition.js'
import assert from 'node:assert/strict'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms}=await import('../arms.js')
const rig=createArms({vorladen:false})
const renderer={domElement:{width:854,height:480},compile(){},clearDepth(){},render(){}}
const frei=(id,c,k)=>groups({id,...c}).find(q=>q.key===k)?.options.filter(o=>!o.disabled).map(o=>o.value)??[]
let anzahl=0,paare=0
for(const id of modelle){
 const basis={id,...config({id})},s=schiessstand(id),g=current(s.w)
 s.t=5
 const done=new Set()
 for(const h of frei(id,basis,'gehaeuse')){
  const b=waehleTeil(basis,'gehaeuse',h)
  for (const v of frei(id,b,'magazine')){
   if(!['twin','drum','compactDrum','beltDrum'].includes(v)||done.has(v))continue
   const c=waehleTeil({id,...b},'magazine',v)
   if(c.magazine!==v||c.gehaeuse!==h||!validConfig(basis,null,c))continue
   setConfig(g,c)
   const cap=capacity(g)
   setRounds(g,Array(cap).fill('normal'))
   const [a]=rig.probe(renderer,s,{low:true})
   done.add(v)
   const f=a.feeder?.[v],r=f?.rounds,geo=r?.children[0]?.geometry
   if(!f?.links104)continue
   anzahl++
   if(f.rechts104)paare++
   assert.equal(geo.index.count,cap*r.userData.indices,id)
   assert.notEqual(geo,a.spareFeeder[v].rounds.children[0].geometry)
   for(const n of [cap,cap-1,Math.floor(cap/2),1,0,cap]){
    setRounds(g,Array(n).fill('normal'))
    rig.probe(renderer,s,{low:true})
    assert.equal(geo.drawRange.count,n*r.userData.indices,id+'/'+v)
    assert.equal(r.visible,n>0)
    assert.equal(f.round.visible,n>0)
    assert.equal(f.links104.rotation.z===0,n===cap||!!f.rechts104&&n===cap-1&&!(cap%2))
    const feder=f.links104.getObjectByName('Spiralfeder')
    assert(feder.scale.x>=.86&&feder.scale.x<=1.09&&feder.scale.z===1)
    if(!n)assert(feder.scale.x>1)
    if(f.rechts104)assert(f.rechts104.rotation.z<=0)
   }
  }
 }
}
console.log({anzahl,paare})
assert.deepEqual([anzahl,paare],[99,42])
