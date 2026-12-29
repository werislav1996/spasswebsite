// Einbau, Kammerbelegung, Magazinwechsel und Sitz der neuen Schäfte.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {magazine75,ids75,schaefte75} from '../werkstatt-75.js'
import {config,capacity,groups,waehleTeil,validConfig} from '../ausruestung.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {createWeapons,current,makeGun,planConfig,commitConfig,updateWeapons} from '../weapons.js'
import {schiessstand} from '../progress.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {setRounds} from '../munition.js'
import {treffer} from '../werkstatt-suche.js'
import {getrennt} from './werkstatt-kontakt.mjs'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {benchModel,createArms}=await import('../arms.js')
const {magazinpose}=await import('../magazin-abwurf.js')
const rig=createArms({vorladen:false})
const renderer={domElement:{width:854,height:480},compile(){}}
const draw=s=>rig.probe(renderer,s,{low:true,mobile:true})[0]
const auswahl=process.argv.length>2?process.argv.slice(2):ids75
const fehler=[]
let profile=0,schaefte=0,bilder=0,staende=0,wechsel=0,abwurf=0
for(const id of auswahl){
 const basis={id,...config({id})},magazin=magazine75[id]
 const schulter=Object.keys(schaefte75).filter(k=>schaefte75[k].includes(id))
 const w=createWeapons(),alt=w.slots[w.slot]=makeGun(id)
 const [key,n,titel]=magazin??[]
 const standard=magazin?waehleTeil(basis,'magazine',key):config(basis)
 if(magazin){
  assert.equal(standard.magazine,key)
  assert.equal(capacity({id,...standard}),n)
  assert(treffer(titel).includes(id),titel)
 }
 function kontakt(c,rest){
  const b=benchModel(id,{config:c},false,false,{mag:rest})
  const inseln=getrennt(b)
  if(inseln.length!==1)fehler.push([id,c.gehaeuse,c.schaft,rest,inseln.map(x=>x.name)])
  if(schulter.includes(c.schaft))assert(b.getObjectByName('Schaft · '+c.schaft),id)
  if(magazin)assert(b.getObjectByName(id==='striker'?'Fenstertrommel':'Magazin · '+key),id)
  bilder++
 }
 for(const {value} of groups(basis).find(q=>q.key==='gehaeuse').options){
  const c=waehleTeil({id,...standard},'gehaeuse',value)
  assert(validConfig(basis,null,c)&&c.gehaeuse===value)
  assert(!magazin||c.magazine===key,id)
  const plan=planConfig(w,c)
  assert(plan.ok,id+' '+value)
  assert.equal(plan.gun.mag+plan.gun.reserve,alt.mag+alt.reserve)
  const mods={[id]:{config:c}}
  assert.deepEqual(decodeProfiles({version:9,mods:structuredClone(mods)}),mods)
  profile++
  if(magazin)for(const rest of [0,Math.floor(n/2),n])kontakt(c,rest)
  for(const key of schulter){
   const d=waehleTeil({id,...c},'schaft',key)
   assert(validConfig(basis,null,d)&&d.schaft===key,id)
   kontakt(d,0)
   schaefte++
  }
 }
 if(!magazin)continue
 const p={config:standard},s=schiessstand(id,{[id]:p}),g=current(s.w)
 function kontrolle(a,rest,ersatz=false){
  if(id==='striker'){
   assert(!a.neu.aussen46.visible&&a.neu.offen75.visible)
   assert.equal(a.neu.huelsen75.filter(h=>h.visible).length,rest)
   return
  }
  const teil=(ersatz?a.spareFeeder:a.feeder)[key],q=teil.rounds
  assert.equal(teil.mag.userData.rest,rest)
  assert.equal(q.visible,rest>0)
  assert.equal(q.children[0].geometry.drawRange.count,rest*q.userData.indices)
  if(id==='chauchat')assert.equal(teil.mitnehmer.rotation.x,teil.mitnehmer.userData.winkel*(rest/n))
 }
 for(let i=0;i<=n;i++){
  setRounds(g,Array(i).fill(g.selected??'normal'))
  if(id==='six12'||id==='striker')g.spent=n-i
  const a=draw(s)
  kontrolle(a,i)
  if(id==='six12')assert(Math.abs(a.mag.rotation.z+a.feeder[key].rounds.rotation.z)<1e-7)
  staende++
 }
 for(const art of id==='striker'?['leer']:['leer','taktisch','schnell']){
  const f=vorfuehrung(g,p,'reload',art)
  let pose,ersatz=false
  for(const u of [0,.18,.32,.51,.61,.72,1,.51]){
   const szene=f.zeige(u*f.dauer),a=draw(szene)
   if(u===1){
    assert.equal(current(szene.w).mag,n,id+' '+art)
    kontrolle(a,n)
   }
   if(id==='striker')kontrolle(a,current(szene.w).mag)
   if(a.spare?.visible){
    ersatz=true
    kontrolle(a,n,true)
   }
   if(u===.51){
    const lage=(a.neu.walze??a.spare).matrixWorld.toArray()
    if(pose)assert.deepEqual(lage,pose,id+' '+art)
    pose=lage
   }
  }
  if(id!=='striker')assert(ersatz,id+' '+art)
  for(const {pose,e} of f.ablauf().magazine){
   const ab=magazinpose(draw(pose),e)
   assert(ab,id+' '+art)
   ab.freigeben()
   abwurf++
  }
  wechsel++
 }
 // Ein Wechsel zurück in den Serienzustand muss die Hülle wieder zeigen.
 if(id==='striker')for(const gehaeuse of ['none','freilauf46']){
  for(const magazine of [key,'standard']){
   const zustand=schiessstand(id,{[id]:{config:{...standard,gehaeuse,magazine}}})
   const a=draw(zustand)
   assert.equal(a.neu.offen75.visible,magazine===key)
   assert.equal(a.neu.aussen46.visible,magazine!==key&&gehaeuse==='none')
   if(gehaeuse==='freilauf46')assert.equal(a.rahmenAktiv.gelenkTeil.visible,magazine!==key)
  }
 }
 // Während einer echten Montage bleibt die Gesamtmenge konstant.
 const live=schiessstand(id),vor=current(live.w)
 const summe=vor.mag+vor.reserve
 live.t=4
 assert(commitConfig(live.w,standard,live.t),id)
 for(const zeit of [.27,.42,.35]){
  const dt=zeit*live.w.install.duration
  live.t+=dt
  updateWeapons(live,{},dt)
  draw(live)
 }
 const neu=current(live.w)
 assert.equal(neu.magazine,key)
 assert.equal(neu.reserve+neu.mag,summe,id)
}
console.log({profile,schaefte,bilder,staende,wechsel,abwurf,fehler:fehler.length})
assert.deepEqual(fehler,[])
