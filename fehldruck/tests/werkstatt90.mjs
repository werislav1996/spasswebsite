// Alle neuen Teile auch auf den übrigen Gehäusen. Die hinteren Schächte,
// Röhren und Handanker zusätzlich im bewegten Spielmodell prüfen.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {ids90,rahmen90,schaefte90,magazine90,heck90,rohrsitz90} from '../werkstatt-90.js'
import {capacity,config,groups,waehleTeil,validConfig} from '../ausruestung.js'
import {aufsatzLaenge,laufDelta} from '../arms-punkte.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {current,commitConfig,updateWeapons} from '../weapons.js'
import {schiessstand} from '../progress.js'
import {setRounds} from '../munition.js'
import {getrennt} from './werkstatt-kontakt.mjs'
import {paarpruefung} from './werkstatt-paargeometrie.mjs'

globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms,benchModel}=await import('../arms.js')
const {bullpupEnde}=await import('../arms-rahmen.js')
const rig=createArms({vorladen:false}),renderer={domElement:{width:854,height:480},compile(){}}
const probe=s=>rig.probe(renderer,s,{low:true})[0]
const optionen=(g,k)=>groups(g).find(r=>r.key===k)?.options.filter(o=>!o.disabled).map(o=>o.value)??[]
const auswahl=process.argv.length>2?process.argv.slice(2):ids90
const {Vector3:V,Raycaster}=THREE,ray=new Raycaster()
const hand=rig.scene.getObjectByName('Hand-L')
const fehler=[],schnitte=new Set(),pruefung=paarpruefung(schnitte)
let aufbauten=0,achsen=0,griffe=0,fenster=0,bewegungen=0,staende=0,marken=0,montagen=0,schacht=0
assert.equal(new Set(ids90).size,14)
for(const id of auswahl){
 const basis={id,...config({id})}
 const [form,titel]=rahmen90[id]??[]
 const [mag,n,rohr]=magazine90[id]??[]
 const neu=Object.keys(schaefte90).find(k=>schaefte90[k].includes(id))
 for(const key of optionen(basis,'gehaeuse')){
  if(!neu&&!mag&&key!==form)continue
  const b=waehleTeil(basis,'gehaeuse',key)
  const laser=optionen({id,...b},'laser').includes('combo')?'combo':b.laser
  const schaefte=key===form?optionen({id,...b},'schaft'):[neu??b.schaft]
  const laeufe=key===form||key==='none'?optionen({id,...b},'barrel'):[b.barrel]
  for(const schaft of schaefte)for(const barrel of laeufe){
   const c={...b,laser,barrel,schaft,magazine:mag??b.magazine}
   const name=[id,key,schaft,barrel].join('/')
   const profil={config:c},mods={[id]:profil}
   assert(validConfig(basis,null,c),name)
   assert.deepEqual(decodeProfiles({version:9,mods}),mods)
   const s=schiessstand(id,mods),g=current(s.w)
   assert.deepEqual(config(g),c,name)
   const modell=benchModel(id,profil,false,false,{...g,mag:0,rounds:[]}).children[0]
   if(key===form)assert(modell.getObjectByName('Gehäuse · '+titel),name)
   if(schaft===neu)assert(modell.getObjectByName('Schaft · '+neu),name)
   if(mag)assert(modell.getObjectByName(rohr),name)
   const inseln=getrennt(modell)
   if(inseln.length!==1)fehler.push([name,'Kontakt',inseln.map(e=>e.name)])
   s.t=4
   const a=probe(s)
   const muendung=-a.front-laufDelta(g)-aufsatzLaenge(g)
   assert(Math.abs(a.points.muzzle.position.z-muendung)<.001,name)
   assert(Math.abs(a.flash.position.z+4-muendung)<.001,name)
   if(mag){
    const {p,patronen,teilung}=a.rohr90
    // Auch bei den langen Handauflagen müssen alle belegten Plätze
    // durch das seitliche Fenster des fertigen Modells sichtbar sein.
    const teile=[]
    a.body.traverseVisible(o=>{
     if(o.geometry?.attributes.paint&&!o.material.defines?.INK)teile.push(o)
    })
    for(let i=0;i<g.mag;i++){
     const z=rohrsitz90[id][2]/2-6-(i+.5)*teilung
     const start=p.localToWorld(new V(200,0,z))
     ray.set(start,p.localToWorld(new V(0,0,z)).sub(start).normalize())
     const hit=ray.intersectObjects(teile,false)[0]?.object.parent
     if(hit!==patronen)fehler.push([name,'Fenster',i,hit?.name])
     fenster++
    }
    assert(p.scale.z>0&&p.scale.z<=1,name)
    assert(p.position.z-p.scale.z*rohrsitz90[id][2]/2>muendung,name)
   }
   if(key===form&&['compact','p08','sw500'].includes(id)){
    const q=a.rahmenAktiv.griff80
    assert.equal(q.parent,a.rahmenAktiv,name)
    const pos=q.worldToLocal(hand.getWorldPosition(new V()))
    if(pos.distanceTo(new V(0,-30,0))>=12)fehler.push([name,'Hand',pos.toArray()])
    griffe++
   }
   aufbauten++
   if(!a.laser?.visible)continue
   const teile=[]
   function sammeln(o){
    if(!o.visible||o===a.laser)return
    if(o.geometry?.attributes.paint&&!o.material.defines?.INK)teile.push(o)
    for(const t of o.children)sammeln(t)
   }
   sammeln(a.body)
   for(const [q,d] of [[a.led,4],[a.leuchte,21]]){
    if(!q.visible)continue
    const p=q.localToWorld(new V(0,0,-d))
    ray.set(p,q.localToWorld(new V(0,0,-d-1)).sub(p).normalize())
    const hit=ray.intersectObjects(teile,false)[0]
    if(hit)fehler.push([name,q.name,hit.object.parent.name])
    achsen++
   }
  }
 }
 const c={...config(basis),gehaeuse:form??'none',schaft:neu??basis.schaft,magazine:mag??basis.magazine}
 const profil={config:c},s=schiessstand(id,{[id]:profil}),g=current(s.w)
 if(mag){
  assert.equal(capacity(g),n,id)
  const pruefeStand=x=>{
   const a=probe(x),q=a.rohr90.patronen,i=current(x.w).mag
   assert.equal(a.rohr90.zubringer.visible,i<n,id)
   assert.equal(a.rohr90.zubringer.position.z,rohrsitz90[id][2]/2-6-i*a.rohr90.teilung,id)
   assert.equal(q.visible,i>0,id)
   assert.equal(q.children[0].geometry.drawRange.count,i*q.userData.indices,id)
   if(a.tubeRounds)assert(!a.tubeRounds.parent.visible,id)
  }
  for(let i=0;i<=n;i++){
   setRounds(g,Array(i).fill(g.selected??'normal'))
   pruefeStand(s)
   staende++
  }
  const f=vorfuehrung(g,profil,'reload','leer')
  const ladefolge=f.ablauf().marken.filter(m=>m.art==='shell')
  assert.equal(ladefolge.length,n,id)
  for(const m of ladefolge){
   pruefeStand(f.zeige(m.zeit))
   marken++
  }
  assert.equal(current(f.zeige(f.dauer).w).mag,n,id)
 }
 // Bewegliche Kanten des Schlittens, des Kniegelenks und der
 // ausschwenkenden Trommel in mehreren Phasen gegen den Rahmen prüfen.
 if(['compact','p08','sw500'].includes(id)){
  const varianten=optionen({id,...c},'slide')
  for(const slide of varianten.length?varianten:[c.slide]){
   const p={config:{...c,slide}}
   const basis=current(schiessstand(id,{[id]:p}).w)
   for(const art of ['shot','reload']){
    const film=vorfuehrung(basis,p,art,art==='reload'?'leer':undefined)
    const start=film.ablauf().marken.find(m=>m.art==='shot')?.zeit??0
    for(const t of art==='shot'?[0,.023,.055,.08]:[.22,.32,.42,.52,.62,.72,.82]){
     const a=probe(film.zeige(start+t*(art==='shot'?1:film.dauer)))
     for(const q of [a.slide,a.sigHahn,a.neu?.knie,a.neu?.trommel,a.neu?.hahn])
      if(q)pruefung.kontakt(q,a.rahmenAktiv,[id,slide,art,t].join('/'))
     bewegungen++
    }
   }
  }
 }
 if(heck90[id])for(const magazine of optionen({id,...c},'magazine')){
  const p={config:{...c,magazine}},s=schiessstand(id,{[id]:p}),a=probe(s)
  const z=heck90[id]
  assert.equal(a.magHome[2],z,id)
  assert.equal(a.schacht26.position.z,z-a.magVorn[2],id)
  assert.equal(a.fenster.position.z,z-6,id)
  assert.equal(a.heck,bullpupEnde(id),id)
  const f=vorfuehrung(current(s.w),p,'reload','leer')
  for(const t of [0,.2,.4,.5,.6,.8,1]){
   const q=probe(f.zeige(t*f.dauer))
   for(const m of [q.mag,q.spare])if(m.visible)
    pruefung.kontakt(m,q.schulter[c.schaft],id+' '+magazine+' Schaft '+t)
  }
  schacht++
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
  const a=probe(live)
  if(heck90[id])assert.equal(a.magHome,ziel===c?a.magHinten:a.magVorn,id)
  if(mag)assert.equal(a.rohr90.p.visible,ziel===c,id)
  montagen++
 }
}
console.log({aufbauten,achsen,griffe,fenster,bewegungen,staende,marken,montagen,schacht,schnitte:[...schnitte].slice(0,8),fehler:fehler.slice(0,8)})
if(auswahl===ids90)assert(aufbauten>=160&&achsen>170&&griffe>=30&&bewegungen>=50&&staende===41&&marken===35&&montagen===28&&schacht>=9)
assert.deepEqual([...schnitte],[])
assert.deepEqual(fehler,[])
