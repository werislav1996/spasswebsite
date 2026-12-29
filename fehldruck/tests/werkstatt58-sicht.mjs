// Vom tatsächlichen Kameramittelpunkt aus prüfen. Eine freie Linie
// am hinteren Rahmen allein erkennt weder Laufbremse noch Tellermagazin.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {modelle} from '../werkstatt-suche.js'
import {config,groups,validConfig,waehleTeil,setConfig} from '../ausruestung.js'
import {schiessstand} from '../progress.js'
import {current} from '../weapons.js'
import {befehl,traeger53} from '../umbau53.js'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms}=await import('../arms.js')
const rig=createArms({vorladen:false}),ray=new THREE.Raycaster(),V=THREE.Vector3
const renderer={domElement:{width:854,height:480},compile(){},clearDepth(){},render(){}}
const auswahl=process.argv.length>2?process.argv.slice(2):modelle
const fehler=[],formen=new Set(),kritisch=['lewis','dp27','m2','s18']
let n=0,strahlen=0
const frei=(g,k)=>groups(g).find(q=>q.key===k)?.options.filter(o=>!o.disabled).map(o=>o.value)??[]
for(const id of auswahl){
 if(!traeger53(id))continue
 const s=schiessstand(id),g=current(s.w)
 const wahl=(c,k,v)=>waehleTeil({id,...c},k,v)
 for(const form of frei(g,'gehaeuse')){
  const grund=wahl(config({id}),'gehaeuse',form)
  const optiken=frei({id,...grund},'optic').filter(k=>['scope','variable','prism','thermal','hybrid'].includes(k))
  for(const optik of optiken){
   const c=wahl(grund,'optic',optik)
   const muster=[c]
   if(kritisch.includes(id)&&optik===optiken[0]){
    for(const k of ['magazine','barrel','muzzle'])for(const v of frei({id,...c},k)){
     if(v!==c[k])muster.push(wahl(c,k,v))
    }
   }
   for(const kombi of muster){
    if(!validConfig(g,null,kombi))continue
    setConfig(g,kombi)
    delete g.bau53
    assert(befehl(s,g,'bauSeite',()=>{}),id)
    s.t+=.5
    s.w.aim=1
    const [a]=rig.probe(renderer,s,{low:true,mobile:true})
    a.body.updateWorldMatrix(true,true)
    rig.camera.updateMatrixWorld()
    const teile=[],key=[id,form,optik,g.magazine,g.barrel,g.muzzle].join('/')
    a.body.traverseVisible(m=>{
     if(m.isMesh&&m.geometry.attributes.paint&&!m.material.defines?.INK)teile.push(m)
    })
    const punkt=a.satz53.seite.getObjectByName('Schrägmontage').getWorldPosition(new V()).project(rig.camera)
    if(Math.hypot(punkt.x,punkt.y)>.001||Math.abs(punkt.z)>1)fehler.push([key,'Lage',punkt.toArray()])
    const paket=kritisch.includes(id)?[[0,0],[0,.008],[0,-.008],[.0045,0],[-.0045,0]]:[[0,0]]
    for(const [x,y] of paket){
     ray.setFromCamera({x,y},rig.camera)
     const hit=ray.intersectObjects(teile,false)[0]
     if(hit)fehler.push([key,x,y,hit.object.parent.name,a.body.worldToLocal(hit.point).toArray().map(Math.round)])
     strahlen++
    }
    formen.add(id+'/'+form)
    n++
   }
  }
 }
}
console.log(formen.size,'Gehäuse mit 45°-Visier,',n,'Aufbauten,',strahlen,'Sichtstrahlen,',fehler.length,'Fehler')
if(auswahl===modelle)assert(formen.size>=381)
assert.deepEqual(fehler.slice(0,20),[])
