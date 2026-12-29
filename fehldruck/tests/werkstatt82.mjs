// Je Gehäuse zwei gemischte Ausstattungen. Wechsel über den regulären
// Teilekatalog, anschliessend das leere 3D-Modell und die Handkamera prüfen.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {ids100} from '../werkstatt-100.js'
import {ids101} from '../werkstatt-101.js'
import {modelle,treffer} from '../werkstatt-suche.js'
import {config,groups,validConfig,waehleTeil,setConfig} from '../ausruestung.js'
import {laufDelta,aufsatzLaenge} from '../arms-punkte.js'
import {schiessstand} from '../progress.js'
import {makeGun,current} from '../weapons.js'
import {setRounds} from '../munition.js'
import {getrennt} from './werkstatt-kontakt.mjs'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms,benchModel}=await import('../arms.js')
const rig=createArms({vorladen:false}),renderer={domElement:{width:854,height:480},compile(){}}
const {Vector3:V,Raycaster}=THREE
const hand=rig.scene.getObjectByName('Hand-R'),ray=new Raycaster()
const neu=process.argv[2]==='--101'
const auswahl=neu?[...new Set([...ids100,...ids101])]:process.argv.length>2?process.argv.slice(2):modelle
const optionen=(g,k)=>groups(g).find(t=>t.key===k)?.options.filter(o=>!o.disabled).map(o=>o.value)??[]
const fehler=[]
let gehaeuse=0,aufbauten=0,licht=0,glas=0,haende=0,ohne=0,kurz=0
assert.deepEqual(treffer('8.2'),modelle)
function kombinieren(id,rahmen,lang){
 let c=rahmen
 function teil(k,...werte){
  const b={id,...c},liste=optionen(b,k)
  if(!liste.length)return
  for(const wert of werte.length?werte:lang?liste.slice(1):liste.reverse()){
   if(!liste.includes(wert))continue
   const p=waehleTeil(b,k,wert)
   if(p[k]===wert&&p.gehaeuse===rahmen.gehaeuse&&validConfig({id},null,p)){
    c=p
    return
   }
  }
 }
 if(lang){
  teil('barrel','long','bund79','kanal79','joch74','sleeve','sdLong')
  teil('schaft','falt79','gitter79','wange79','sporn79','bogen75','bruecke75','draht','wire','fold','telescopic')
  teil('geklappt',true)
  teil('magazine','curve','stick','clear','long','extra')
  teil('muzzle','suppressor','linear')
  teil('optic','holo','panorama','dot','reflex')
 }else{
  teil('barrel','flach79','compact61','short','sdShort','lamelle74')
  teil('schaft','none','stumpf','pad')
  teil('magazine','korb80','wabe80','speiche80','faecher80','twin','drum','compactDrum','clear')
  teil('muzzle','brake','flash')
  teil('optic','reflex','dot','holo','panorama')
 }
 teil('laser','combo','on','light')
 teil('support','bridge','bipod','angled','vertical','carrier')
 for(const k of ['vorderschaft','grip','detail','beschlag','zubehoer'])teil(k)
 if(neu){
  for(const k of ['barrel','schaft','magazine','vorderschaft']){
   const wahl=optionen({id,...c},k).filter(x=>x.endsWith('101'))
   if(wahl.length)teil(k,lang?wahl.at(-1):wahl[0])
  }
  teil('geklappt',lang)
 }
 return c
}
for(const id of auswahl){
 const s=schiessstand(id),g=current(s.w),basis={id,...config({id})}
 s.t=5
 for(const form of optionen(basis,'gehaeuse')){
  gehaeuse++
  const rahmen=waehleTeil(basis,'gehaeuse',form)
  for(const lang of [false,true]){
   const c=kombinieren(id,rahmen,lang)
   const key=id+'/'+form+'/'+(lang?'lang':'kurz')
   const melden=(...infos)=>{
    console.error(key,...infos)
    fehler.push([key,...infos])
   }
   assert(validConfig(basis,null,c)&&c.gehaeuse===form,key)
   if(c.schaft==='none')ohne++
   if(c.geklappt)kurz++
   const leer={...makeGun(id),...c}
   setRounds(leer,[])
   if(leer.tubes)leer.tubes.fill(false)
   const inseln=getrennt(benchModel(id,{config:c},false,false,leer).children[0])
   if(inseln.length!==(id==='shield'?2:1))melden('Sitz',inseln.map(t=>t.name))
   setConfig(g,c)
   s.w.aim=1
   const [a]=rig.probe(renderer,s,{low:true,mobile:true})
   aufbauten++
   const z=-a.front-laufDelta(g)-aufsatzLaenge(g)
   if(!Number.isFinite(z)||Math.abs(a.points.muzzle.position.z-z)>.001||Math.abs(a.flash.position.z+4-z)>.001)melden('Mündung')
   const p=a.body.worldToLocal(hand.getWorldPosition(new V()))
   if(!Number.isFinite(p.length())||p.length()>125)melden('Griff',Math.round(p.length()))
   haende++
   const teile=[],glasTeile=[]
   a.body.traverseVisible(o=>{
    if(o.name==='Visierglas')glasTeile.push(o)
    if(o.geometry?.attributes.paint&&!o.material.defines?.INK)teile.push(o)
   })
   if(glasTeile.length&&id!=='shield'){
    rig.camera.updateMatrixWorld()
    ray.setFromCamera({x:0,y:0},rig.camera)
    const hit=ray.intersectObjects(teile,false)[0]
    if(hit||!ray.intersectObjects(glasTeile,false).length)melden('Sicht',c.optic,hit?.object.parent.name)
    glas++
   }
   if(a.laser?.visible){
    const anbau=new Set()
    a.laser.traverseVisible(o=>anbau.add(o))
    const rest=teile.filter(o=>!anbau.has(o))
    for(const [q,d] of [[a.leuchte,21],[a.led,4]]){
     if(!q.visible)continue
     const start=q.localToWorld(new V(0,0,-d))
     ray.set(start,q.localToWorld(new V(0,0,-d-1)).sub(start).normalize())
     const hit=ray.intersectObjects(rest,false)[0]
     if(hit)melden(q.name,hit.object.parent.name)
     licht++
    }
   }
  }
 }
}
console.log({modelle:auswahl.length,gehaeuse,aufbauten,licht,glas,haende,ohne,kurz,fehler:fehler.length})
if(neu)assert(gehaeuse===110&&aufbauten===220)
if(auswahl===modelle)assert(gehaeuse>=1107&&aufbauten>=2214&&licht>2000&&glas>900)
assert.deepEqual(fehler.slice(0,12),[])
