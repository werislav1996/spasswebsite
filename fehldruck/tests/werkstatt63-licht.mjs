// Beide Lichtachsen an jedem veränderten Takt der echten Zielanimation.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {modelle} from '../werkstatt-suche.js'
import {config,groups,validConfig,waehleTeil} from '../ausruestung.js'
import {vorfuehrung,hz} from '../werkstatt-probe.js'
import {schiessstand} from '../progress.js'
import {current} from '../weapons.js'
import {befehl,traeger53} from '../umbau53.js'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms}=await import('../arms.js')
const rig=createArms({vorladen:false}),renderer={domElement:{width:854,height:480},compile(){}}
const {Vector3,Raycaster}=THREE
const strahl=new Raycaster(),wahl=process.argv.slice(2)
function hat(g,k,v){
 return groups(g).find(q=>q.key===k)?.options.some(o=>!o.disabled&&o.value===v)
}
const fehler=[]
let kombis=0,bilder=0,achsen=0
for(const id of wahl.length?wahl:modelle){
 if(!traeger53(id))continue
 const grund={id,...config({id})}
 for(const {value:form} of groups(grund).find(r=>r.key==='gehaeuse').options){
  const rahmen={id,...waehleTeil(grund,'gehaeuse',form)}
  if(!hat(rahmen,'support','bipod')||!hat(rahmen,'laser','combo'))continue
  const stutz={id,...waehleTeil(rahmen,'support','bipod')}
  const c={id,...waehleTeil(stutz,'laser','combo')}
  for(const lauf of new Set(hat(c,'barrel','short')?[c.barrel,'short']:[c.barrel])){
   const config=waehleTeil(c,'barrel',lauf)
   if(config.support!=='bipod'||config.laser!=='combo'||!validConfig(grund,null,config))continue
   const p={config},s=schiessstand(id,{[id]:p}),g=current(s.w)
   if(!befehl(s,g,'bauStativ',()=>{}))continue
   const film=vorfuehrung(g,p,'aim'),key=[id,form,lauf].join('/')
   let vorher=-1,offen=false
   kombis++
   for(let i=0;i<=Math.ceil(film.dauer*hz);i++){
    const b=film.zeige(Math.min(film.dauer,i/hz)),hub=b.w.brace
    if(hub===vorher)continue
    vorher=hub
    if(hub===1)offen=true
    const [a]=rig.probe(renderer,b,{low:true})
    assert(a.supports.bipod.visible&&a.laser.visible&&a.leuchte.visible&&a.led.visible,key)
    const teile=[]
    a.supports.bipod.traverseVisible(m=>{
     if(m.geometry?.attributes.paint&&!m.material.defines?.INK)teile.push(m)
    })
    for(const [quelle,d] of [[a.leuchte,21],[a.led,4]]){
     const start=quelle.localToWorld(new Vector3(0,0,-d))
     strahl.set(start,quelle.localToWorld(new Vector3(0,0,-d-1)).sub(start).normalize())
     const hit=strahl.intersectObjects(teile,false)[0]
     if(hit)fehler.push([key,i,quelle.name,hit.object.parent.name])
     achsen++
    }
    bilder++
   }
   assert(offen&&vorher===0,key)
  }
 }
}
console.log({kombis,bilder,achsen,fehler:fehler.length})
assert.deepEqual(fehler,[])
if(!wahl.length)assert(kombis>=285&&bilder>=11400)
