// Die neuen Schalen sitzen auch auf den älteren Rahmen. Die festen
// Kästen füllen sich über die Lademarken, die abnehmbaren über den Wechsel.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {config,groups,waehleTeil,capacity,validConfig} from '../ausruestung.js'
import {ids85,rahmen85,vorne85,vorderteile85,magazine85} from '../werkstatt-85.js'
import {laserOffset} from '../arms-punkte.js'
import {modell100} from '../arms-100-daten.js'
import {getrennt} from './werkstatt-kontakt.mjs'
import {decodeProfiles} from '../werkstatt-profil.js'
import {current,commitConfig,updateWeapons} from '../weapons.js'
import {setRounds} from '../munition.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {schiessstand} from '../progress.js'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {benchModel,createArms}=await import('../arms.js')
const rig=createArms({vorladen:false}),renderer={domElement:{width:854,height:480},compile(){}}
const probe=s=>rig.probe(renderer,s,{low:true})[0]
const auswahl=process.argv.length>2?process.argv.slice(2):ids85
const frei=(g,k)=>groups(g).find(r=>r.key===k)?.options.filter(o=>!o.disabled).map(o=>o.value)??[]
const fehler=[],ray=new THREE.Raycaster()
const {Vector3:V}=THREE
let aufbauten=0,achsen=0,staende=0,waffen=0,montagen=0,schritte=0,wechsel=0
assert.equal(ids85.length,12)
assert.equal(Object.values(vorne85).flat().length,14)
for(const id of auswahl){
 const basis={id,...config({id})},[rahmen,titel]=rahmen85[id]??[],[mag,n,art]=magazine85[id]??[]
 for(const gehaeuse of frei(basis,'gehaeuse')){
  const b=waehleTeil(basis,'gehaeuse',gehaeuse)
  const laser=frei({id,...b},'laser').includes('combo')?'combo':'none'
  for(const vorderschaft of vorne85[id]??['standard']){
   const c={...b,vorderschaft,laser,magazine:mag??b.magazine}
   const name=[id,gehaeuse,vorderschaft,mag].join('/')
   assert(validConfig(basis,null,c),name)
   const p={config:c},mods={[id]:p}
   assert.deepEqual(decodeProfiles({version:9,mods}),mods)
   const s=schiessstand(id,mods),g=current(s.w)
   assert.deepEqual(config(g),c,name)
   const leer=benchModel(id,p,false,false,{...g,mag:0,rounds:[]})
   if(rahmen===gehaeuse)assert(leer.getObjectByName('Gehäuse · '+titel),name)
   if(vorne85[id]){
    // Die Kombileuchte belegt an der HS-10 die gesamte linke Seitenwand.
    // Gegenüber muss das neue Profil auch über den alten Kit-Wangen liegen.
    const seite=laser==='combo'&&laserOffset(g).right<0?1:-1
    const griff=leer.getObjectByName('Vorderschaft · '+vorderteile85[vorderschaft][0])
    const z=-modell100[id].hand,teile=[]
    leer.updateMatrixWorld(true)
    leer.traverseVisible(q=>{if(q.isMesh&&q.geometry.attributes.paint)teile.push(q)})
    const offen=[z,z-22,z+22].some(t=>[-12,-21,1].some(y=>{
     ray.set(new V(200*seite,y,t),new V(-seite,0,0))
     return ray.intersectObjects(teile,false)[0]?.object.parent===griff
    }))
    if(!offen)fehler.push([name,'Griff verdeckt'])
   }
   if(mag)assert(leer.getObjectByName(art)??leer.getObjectByName('Magazin · '+mag),name)
   const inseln=getrennt(leer)
   if(inseln.length!==1)fehler.push([name,'Sitz',inseln.map(t=>t.name)])
   aufbauten++
   const a=probe(s),block=[]
   if(!a.laser?.visible)continue
   function sammeln(o){
    if(!o.visible||o===a.laser)return
    if(o.geometry?.attributes.paint&&!o.material.defines?.INK)block.push(o)
    for(const t of o.children)sammeln(t)
   }
   sammeln(a.body)
   for(const [q,d] of [[a.led,4],[a.leuchte,21]]){
    if(!q.visible)continue
    const start=q.localToWorld(new V(0,0,-d))
    ray.set(start,q.localToWorld(new V(0,0,-d-1)).sub(start).normalize())
    const hit=ray.intersectObjects(block,false)[0]
    if(hit)fehler.push([name,q.name,hit.object.parent.name])
    achsen++
   }
  }
 }
 const c={...config(basis),gehaeuse:rahmen??'none',magazine:mag??'standard',vorderschaft:vorne85[id]?.[0]??'standard'}
 const p={config:c},s=schiessstand(id,{[id]:p}),g=current(s.w)
 if(id==='an94'){
  const film=vorfuehrung(g,p,'shot'),schuss=film.ablauf().marken.find(m=>m.art==='shot')
  const a=probe(film.zeige(schuss.zeit+.039))
  assert(a.neu.rolle.position.z>15)
  assert.equal(a.neu.rolle.position.z,a.rahmenAktiv.schieber85.position.z)
 }
 if(mag){
  assert.equal(capacity(g),n)
  const fest=['sks','c96','k31'].includes(id)
  let vorher
  for(let i=0;i<=n;i++){
   setRounds(g,Array(i).fill(g.selected??'normal'))
   const a=probe(s)
   const zustand=fest?a.neu.stand85:a.feeder[mag]
   const q=fest?zustand.patronen:zustand.rounds
   assert.equal(q.visible,i>0,id)
   assert.equal(q.children[0].geometry.drawRange.count,i*q.userData.indices,id)
   const position=fest?zustand.platte.position.y:id==='rpd'?zustand.mitnehmer.rotation.z:zustand.mitnehmer.rotation.x
   assert(Number.isFinite(position)&&position!==vorher,id)
   vorher=position
   staende++
  }
  for(const modus of fest?['leer']:['leer','schnell','taktisch']){
   const f=vorfuehrung(g,p,'reload',modus)
   const marken=f.ablauf().marken
   if(fest){
    assert.equal(marken.filter(m=>m.art==='insert').length,2,id)
    for(const m of marken.filter(o=>o.art==='shell')){
     const x=f.zeige(m.zeit),a=probe(x)
     assert(a.neu.kasten85.visible&&!a.neu.kasten.visible)
     const q=a.neu.stand85.patronen
     assert.equal(q.children[0].geometry.drawRange.count,current(x.w).mag*q.userData.indices)
     schritte++
    }
   }else{
    const a=probe(f.zeige(f.dauer*.49))
    assert(a.spare.visible,id)
    assert.equal(a.spareFeeder[mag].mag.userData.rest,n,id)
   }
   assert.equal(current(f.zeige(f.dauer).w).mag,n,id)
   wechsel++
  }
 }
 const live=schiessstand(id)
 live.t=4
 for(const ziel of [c,config(basis)]){
  const summe=current(live.w).mag+current(live.w).reserve
  assert(commitConfig(live.w,ziel,live.t),id)
  for(const anteil of [.25,.2,.18,.22,.17]){
   const dt=anteil*live.w.install.duration
   live.t+=dt
   updateWeapons(live,{},dt)
   probe(live)
  }
  const u=current(live.w)
  assert.equal(u.mag+u.reserve,summe,id)
  assert.deepEqual(config(u),ziel,id)
  montagen++
 }
 waffen++
}
console.log({waffen,aufbauten,achsen,staende,schritte,wechsel,montagen,fehler:fehler.slice(0,20)})
if(auswahl===ids85)assert.equal(schritte,39)
assert.deepEqual(fehler,[])
