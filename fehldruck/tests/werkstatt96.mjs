// Die sechs neuen Gehäuse durch alle Schaft-, Griff- und Laufvarianten
// führen. Neue Anbauteile müssen auch an älteren Aufnahmen sitzen.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {ids96,rahmen96,schaefte96,griff96} from '../werkstatt-96.js'
import {config,groups,waehleTeil,validConfig} from '../ausruestung.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {current,commitConfig,updateWeapons} from '../weapons.js'
import {schiessstand} from '../progress.js'
import {getrennt} from './werkstatt-kontakt.mjs'
import {paarpruefung} from './werkstatt-paargeometrie.mjs'

globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms,benchModel}=await import('../arms.js')
const rig=createArms({vorladen:false}),renderer={domElement:{width:854,height:480},compile(){}}
const probe=s=>rig.probe(renderer,s,{low:true})[0]
const hand=rig.scene.getObjectByName('Hand-L')
const ids=process.argv.length>2?process.argv.slice(2):ids96
const fehler=new Set(),pruefung=paarpruefung(fehler)
let aufbauten=0,montagen=0,wechsel=0,bewegungen=0,griffe=0,auflagen=0
assert.equal(ids96.length,6)
for(const id of ids){
 const basis={id,...config({id})},[form,titel]=rahmen96[id]
 const teile=(b,k)=>groups({id,...b}).find(t=>t.key===k)?.options.filter(o=>!o.disabled).map(o=>o.value)??[b[k]]
 const stuetze=Object.keys(schaefte96).find(k=>schaefte96[k].includes(id))
 const neu=teile(basis,'grip').filter(k=>Object.hasOwn(griff96,k))
 assert.equal(neu.length,id==='shield'?2:id==='flamer'?1:0,id)
 const rahmen=teile(basis,'gehaeuse')
 assert(rahmen.includes(form),id)
 for(const key of rahmen){
  const b=waehleTeil(basis,'gehaeuse',key)
  const schaefte=key===form||!stuetze?teile(b,'schaft'):[stuetze]
  const schalen=key===form?teile(b,'grip'):neu.length?neu:[b.grip]
  const laeufe=key===form?teile(b,'barrel'):[b.barrel]
  for(const schaft of schaefte)for(const grip of schalen)for(const barrel of laeufe){
   const c={...b,schaft,grip,barrel}
   const name=[id,key,schaft,grip,barrel].join('/')
   const profil={config:c},mods={[id]:profil}
   assert(validConfig(basis,null,c),name)
   assert.deepEqual(decodeProfiles({version:9,mods}),mods,name)
   const s=schiessstand(id,mods),g=current(s.w)
   assert.deepEqual(config(g),c,name)
   const modell=benchModel(id,profil,false,false,{...g,mag:0,rounds:[]}).children[0]
   if(key===form)assert(modell.getObjectByName('Gehäuse · '+titel),name)
   if(schaft===stuetze)assert(modell.getObjectByName('Schaft · '+schaft),name)
   if(neu.includes(grip))assert(modell.getObjectByName('Griff · '+grip),name)
   const inseln=getrennt(modell)
   if(inseln.length!==(id==='shield'?2:1))fehler.add(name+' '+inseln.map(x=>x.name).join('/'))
   s.t=4
   const a=probe(s)
   assert.equal(!!a.rahmen[form]?.gelenkTeil.visible,key===form,name)
   if(key===form&&grip===b.grip&&barrel===b.barrel&&['javelin','quad'].includes(id)&&schaft!=='body'){
    pruefung.kontakt(id==='quad'?a.block.g:a.lauf,a.schulter[schaft],name)
    auflagen++
   }
   if(key===form&&id==='judge'){
    const q=a.rahmenAktiv.griff80
    const lokal=q.worldToLocal(hand.getWorldPosition(new THREE.Vector3()))
    if(lokal.distanceTo(new THREE.Vector3(0,-30,0))>12)fehler.add(name+' Stützhand '+lokal.toArray().map(Math.round))
    griffe++
   }
   aufbauten++
  }
 }
 // Gegen die beweglichen Teile im Schuss, beim Nachladen und beim
 // Inspizieren mit echten Dreiecken prüfen, auch zwischen den Anschlägen.
 const c={...config(basis),gehaeuse:form,grip:neu[0]??basis.grip,schaft:stuetze??basis.schaft}
 for(const slide of teile(c,'slide')){
  const profil={config:{...c,slide}},s=schiessstand(id,{[id]:profil}),g=current(s.w)
  for(const art of ['shot','reload','inspect']){
   const f=vorfuehrung(g,profil,art),start=f.ablauf().marken.find(q=>q.art==='shot')?.zeit??0
   const zeiten=art==='shot'?[0,.02,.05,.08]:art==='inspect'?[.2,.5,.8]:[.13,.21,.28,.34,.43,.51,.58,.66,.78,.86]
   for(const u of zeiten){
    const a=probe(f.zeige(start+u*(art==='shot'?1:f.dauer)))
    const name=[id,slide,art,u].join('/')
    const beweglich={judge:[a.neu?.zylinder,a.neu?.hammer],shield:[a.slide,a.mag],quad:[a.block?.g,a.nextBlock?.g],javelin:[a.lauf],m2:[a.slide],flamer:[a.mag]}[id]
    for(const m of beweglich){
     assert(m,name)
     if(!m.visible)continue
     pruefung.kontakt(m,a.rahmenAktiv,name)
     if(stuetze)pruefung.kontakt(m,a.schulter[stuetze],name)
     bewegungen++
    }
   }
  }
 }
 const live=schiessstand(id)
 live.t=4
 for(const ziel of [c,config(basis)]){
  assert(commitConfig(live.w,ziel,live.t),id)
  for(const anteil of [.24,.32,.22,.23]){
   const dt=anteil*live.w.install.duration
   live.t+=dt
   updateWeapons(live,{},dt)
   probe(live)
  }
  assert.deepEqual(config(current(live.w)),ziel,id)
  const a=probe(live)
  assert.equal(a.rahmen[form].gelenkTeil.visible,ziel===c,id)
  if(stuetze)assert.equal(a.schulter[stuetze].visible,ziel===c,id)
  if(neu.length)assert.equal(a.schalen[neu[0]].visible,ziel===c,id)
  wechsel++
 }
 montagen+=rahmen.length
}
console.log({aufbauten,montagen,wechsel,bewegungen,griffe,auflagen,fehler:[...fehler].slice(0,10)})
assert.deepEqual([...fehler],[])
if(ids===ids96)assert(aufbauten>=200&&griffe===54&&bewegungen>100&&wechsel===12&&auflagen===5)
