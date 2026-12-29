// Jedes Gehäuse mit wechselnden Anbauteilen und drei Füllständen.
// Beim Zurückschalten alle sichtbaren Weltmatrizen mit 8.7 vergleichen.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {modelle} from '../werkstatt-suche.js'
import {config,groups,validConfig,waehleTeil,setConfig,capacity} from '../ausruestung.js'
import {schiessstand} from '../progress.js'
import {current} from '../weapons.js'
import {setRounds} from '../munition.js'
import {getrennt} from './werkstatt-kontakt.mjs'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms}=await import('../arms.js')
const rig=createArms({vorladen:false}),renderer={domElement:{width:360,height:740},compile(){}}
const proto=THREE.Object3D.prototype,original=proto.updateMatrixWorld
const ids=process.argv.length>2?process.argv.slice(2):modelle
let zaehler=0,stand87=0,aktiv=0,bilder=0,aufbauten=0
const fehler=[]
function pruefen(a,name){
 zaehler=0
 a.body.updateMatrixWorld(true)
 aktiv+=zaehler
 const lage=[],lager=Object.values(a.lager33??{})
 a.body.traverseVisible(o=>lage.push([o,o.matrixWorld.clone()]))
 const alt=lager.map(o=>o.updateMatrixWorld)
 try{
  for(const o of lager)delete o.updateMatrixWorld
  zaehler=0
  a.body.updateMatrixWorld(true)
  stand87+=zaehler
  for(const [o,pose] of lage)assert(o.matrixWorld.equals(pose),name+' '+o.name)
 }finally{
  lager.forEach((o,i)=>o.updateMatrixWorld=alt[i])
 }
 const inseln=getrennt(a.body)
 if(inseln.length!==(['shield','tomahawk'].includes(a.id)?2:1)){
  fehler.push([name,...inseln.map(o=>o.name)])
 }
 bilder++
}
const frei=(id,c,k)=>groups({id,...c}).find(q=>q.key===k)?.options.filter(o=>!o.disabled).map(o=>o.value)??[]
try{
 proto.updateMatrixWorld=function(force){zaehler++;original.call(this,force)}
 for(const id of ids){
  const s=schiessstand(id),g=current(s.w),b=config({id})
  s.t=3
  const keys=frei(id,b,'gehaeuse')
  for(const [i,key] of keys.entries()){
   let c=waehleTeil({id,...b},'gehaeuse',key)
   for(const k of ['schaft','barrel','magazine','optic','laser','support','muzzle','vorderschaft','beschlag','zubehoer','grip','detail']){
    const auswahl=frei(id,c,k)
    if(!auswahl.length)continue
    const wert=auswahl[(i+1)%auswahl.length]
    const n=waehleTeil({id,...c},k,wert)
    if(n[k]===wert&&n.gehaeuse===key&&validConfig({id},null,n))c=n
   }
   assert(c.gehaeuse===key&&validConfig({id},null,c),id+'/'+key)
   setConfig(g,c)
   const max=capacity(g)
   for(const n of new Set([0,Math.floor(max/2),max])){
    setRounds(g,Array(n).fill(g.selected||'normal'))
    if(g.tubes)g.tubes.fill(n>0)
    const [a]=rig.probe(renderer,s,{low:true,mobile:true})
    pruefen(a,[id,key,c.magazine,n].join('/'))
   }
   aufbauten++
  }
 }
}finally{proto.updateMatrixWorld=original}
console.log({modelle:ids.length,aufbauten,bilder,stand87,aktiv,fehler:fehler.length})
assert.deepEqual(fehler.slice(0,20),[])
if(process.argv.length===2)assert(ids.length===142&&aufbauten>=1127&&stand87>aktiv)
