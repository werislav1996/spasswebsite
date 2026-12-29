// Jedes erreichbare Gehäuse mit wechselnden Anbauteilen und bei Bedarf
// einer zweiten Waffe. Randstrahlen erkennen auch teilweise verdeckte Linsen.
import './swiss-three.mjs'
import {paarpruefung} from './werkstatt-paargeometrie.mjs'
import {laufDelta,aufsatzLaenge} from '../arms-punkte.js'
import {modelle} from '../werkstatt-suche.js'
import {setConfig,canPair,config,groups,validConfig,waehleTeil} from '../ausruestung.js'
import {schiessstand} from '../progress.js'
import {current,capacity} from '../weapons.js'
import {setRounds} from '../munition.js'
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
const paartreffer=new Set(),test=paarpruefung(paartreffer)
const alternativ=process.argv.includes('--alternativ')
const ids=process.argv.slice(2).filter(k=>k!=='--alternativ')
let paare=0
let count=0,licht=0,glas=0,fehler=0
const log=x=>console.log(JSON.stringify(x))
for(const [j,id] of modelle.entries()){
 if(ids.length&&!ids.includes(id))continue
 const basis={id,...config({id})},s=schiessstand(id),g=current(s.w)
 s.t=5
 for(const paar of canPair(id)?[false,true]:[false])for(const [i,h] of frei(id,basis,'gehaeuse').entries()){
  let c=waehleTeil(basis,'gehaeuse',h)
  if(paar)c=waehleTeil({id,...c},'akimbo',true)
  if(c.gehaeuse!==h||paar!==!!c.akimbo||!validConfig(basis,null,c))continue
  const farbe=(i+j)%2
  const wahl=(k,...prefs)=>{
   const opts=frei(id,c,k).filter(t=>t!==c[k])
   if(!opts.length)return
   if(!prefs.length)prefs=[opts[(alternativ?i*17+j*13+5*k.length+7:i*11+j*7+k.length)%opts.length],...opts]
   for(const v of prefs)if(opts.includes(v)){
    const q=waehleTeil({id,...c},k,v)
    if(q[k]===v&&q.gehaeuse===h&&!!q.akimbo===paar&&validConfig(basis,null,q)){c=q;return}
   }
  }
  for(const k of ['barrel','magazine','muzzle','schaft','support','vorderschaft','grip','slide','zubehoer','extra','beschlag','detail'])wahl(k)
  const visiere=alternativ?['reflex','holo','dot','panorama']:['panorama','dot','reflex','holo']
  if(!paar)wahl('optic',...visiere.slice(farbe),visiere[0])
  wahl('laser','combo','light','on')
  if(!alternativ||i%3===2)wahl('geklappt',true)
  if(!validConfig(basis,null,c))throw Error(id)
  setConfig(g,c)
  const ladung=alternativ?[]:Array(capacity(g)).fill('normal')
  setRounds(g,ladung)
  if(paar)setRounds(g,ladung.slice(),true)
  s.w.aim=paar?0:1
  const data=rig.probe(renderer,s,{low:true,mobile:true})
  count++
  if(paar){
   paare++
   test.inHand(data[0],data[1],id+'/'+h)
  }
  for(const a of data.slice(0,paar?2:1)){
   const meld=(typ,...res)=>{fehler++;log({id,h,typ,seite:a.side,res,c})}
   if(paar){
    const hand=griffe[a.side<0?1:0]
    if(!hand[0].visible||griffabstand(a.body,hand)>18)meld('Griff')
   }
   const inseln=getrennt(a.body)
   if(inseln.length!==(['shield','tomahawk'].includes(id)?2:1))meld('Kontakt',inseln.map(x=>x.name))
   const ende=-a.front-laufDelta(g)-aufsatzLaenge(g)
   if(!Number.isFinite(ende)||Math.abs(a.points.muzzle.position.z-ende)>.001||Math.abs(a.flash.position.z+4-ende)>.001)meld('Mündung',ende)
   const t=[],gl=[]
   a.body.traverseVisible(m=>{
    if(m.name==='Visierglas')gl.push(m)
    if(m.geometry?.attributes.paint&&!m.material.defines?.INK)t.push(m)
   })
   if(!paar&&gl.length&&id!=='shield'){
    rig.camera.updateMatrixWorld();ray.setFromCamera({x:0,y:0},rig.camera)
    const hit=ray.intersectObjects(t,false)[0]
    if(hit||!ray.intersectObjects(gl,false).length)meld('Sicht',c.optic,hit?.object.parent.name)
    glas++
   }
   if(!a.laser?.visible)continue
   const weg=new V(),p=new V()
   const eigen=new Set()
   a.laser.traverseVisible(o=>eigen.add(o))
   const teile=t.filter(o=>!eigen.has(o))
   for(const [q,d,r] of [[a.leuchte,21,12],[a.led,4,5]]){
    if(!q.visible)continue
    licht++
    weg.set(0,0,-1).transformDirection(q.matrixWorld)
    const hits={}
    for(let k=0;k<=12;k++){
     const x=k?Math.sin(k*Math.PI/6)*r:0,y=k?Math.cos(k*Math.PI/6)*r:0
     ray.set(p.set(x,y,-d).applyMatrix4(q.matrixWorld),weg)
     const hit=ray.intersectObjects(teile,false)[0]
     if(hit)(hits[hit.object.parent.name]??=[]).push(k)
    }
    if(Object.keys(hits).length)meld('Licht',q.name,hits)
   }
  }
 }
}
log({count,paare,licht,glas,fehler,paartreffer:[...paartreffer]})
assert.equal(fehler,0)
assert.deepEqual([...paartreffer],[])
if(!ids.length)assert.deepEqual([modelle.length,count,paare],[142,1500,353])
