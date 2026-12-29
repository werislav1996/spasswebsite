// Über das erste Glas hinaus bis zum Ziel prüfen. Die
// Tragebügel zusätzlich am Rand des Absehens kontrollieren.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {modelle} from '../werkstatt-suche.js'
import {config,groups,setConfig,validConfig,waehleTeil} from '../ausruestung.js'
import {schiessstand} from '../progress.js'
import {current} from '../weapons.js'
import {getrennt} from './werkstatt-kontakt.mjs'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms,benchModel}=await import('../arms.js')
const rig=createArms({vorladen:false}),ray=new THREE.Raycaster()
const renderer={domElement:{width:854,height:480},compile(){}}
const ids=process.argv.length>2?process.argv.slice(2):modelle
const werte=(g,k)=>groups(g).find(r=>r.key===k)?.options.filter(o=>!o.disabled).map(o=>o.value)??[]
let glas=0,achsen=0,traeger=0
const fehler=[]
for(const id of ids){
 if(id==='shield')continue
 const s=schiessstand(id),g=current(s.w),basis={id,...config({id})}
 for(const form of werte(basis,'gehaeuse')){
  const b={id,...waehleTeil(basis,'gehaeuse',form)}
  const stuetzen=new Set([b.support,...werte(b,'support')])
  for(const optic of werte(b,'optic').filter(k=>['dot','reflex','holo','panorama'].includes(k))){
   const c=waehleTeil(b,'optic',optic)
   for(const support of stuetzen){
    const wahl={...c,support}
    if(!validConfig(basis,null,wahl))continue
    setConfig(g,wahl)
    s.w.aim=1
    const a=rig.probe(renderer,s,{low:true})[0],teile=[],linsen=[]
    a.body.traverseVisible(o=>{
     if(o.name==='Visierglas')linsen.push(o)
     if(o.geometry?.attributes.paint&&!o.material.defines?.INK)teile.push(o)
    })
    if(!linsen.length)continue
    const key=[id,form,optic,support].join('/')
    rig.camera.updateMatrixWorld()
    const mitte=[[0,0]]
    if(id==='mg42'&&support==='carrier'){
     const bild=benchModel(id,{config:wahl})
     assert.equal(getrennt(bild).length,1,key)
     assert(a.points.support.position.x>0,key)
     mitte.push([0,.008],[0,-.008],[.0045,0],[-.0045,0])
     traeger++
    }
    for(const [x,y] of mitte){
     ray.setFromCamera({x,y},rig.camera)
     const hit=ray.intersectObjects(teile,false)[0]
     if(hit||!ray.intersectObjects(linsen,false).length){
      fehler.push([key,x,y,hit?.object.parent.name??'kein Glas'])
     }
     achsen++
    }
    glas++
   }
  }
 }
}
console.log({glas,achsen,traeger,fehler:fehler.slice(0,15),anzahl:fehler.length})
if(ids.includes('mg42'))assert(traeger>=10)
assert.equal(fehler.length,0)
