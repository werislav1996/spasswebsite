// Einlagen und aufgesetzte Teile von der Werkbank bis zum letzten Schuss.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {getrennt} from './werkstatt-kontakt.mjs'
import {ids66,teile66} from '../werkstatt-66.js'
import {config,capacity,groups,waehleTeil,validConfig} from '../ausruestung.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {createWeapons,current,makeGun,planConfig} from '../weapons.js'
import {laufDelta} from '../arms-punkte.js'
import {laufspitze} from '../muendungsbild.js'
import {schiessstand} from '../progress.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {setRounds} from '../munition.js'
import {treffer} from '../werkstatt-suche.js'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {benchModel,createArms}=await import('../arms.js')
const {magazinpose}=await import('../magazin-abwurf.js')
const rig=createArms({vorladen:false})
const renderer={domElement:{width:854,height:480},compile(){},clearDepth(){},render(){}}
const draw=s=>rig.probe(renderer,s,{low:true,mobile:true})[0]
const optionen=(g,key)=>groups(g).find(r=>r.key===key)?.options.filter(o=>!o.disabled).map(o=>o.value)??[]
const winkel=(rad,soll)=>{
 nah(Math.cos(rad),Math.cos(soll))
 nah(Math.sin(rad),Math.sin(soll))
}
const nah=(x,y)=>assert(Math.abs(x-y)<1e-5,x+' ≠ '+y)
let bilder=0,stand=0,wechsel=0,wuerfe=0,profile=0
const bahnen=new Set()
function kontrolle(teil,rest,cap){
 const antrieb=teil.getObjectByName('Vorschubantrieb')
 assert(antrieb)
 const {art,h,l,n,klar}=antrieb.userData
 assert.equal(cap,n)
 if(art==='stifte'){
  const schuh=teil.getObjectByName('Vorschubschuh'),feder=teil.getObjectByName('Vorschubfeder')
  nah(schuh.position.y,-h*rest/cap)
  if(rest<cap)nah(feder.position.y+feder.scale.y*h,schuh.position.y-4)
  else assert(!feder?.visible)
 }else if(art==='schlitz')nah(teil.getObjectByName('Zugklaue').position.y,-h*rest/cap)
 else if(art==='schnecke'){
  winkel(antrieb.rotation.z,-rest*Math.PI/3)
  if(klar)nah(teil.getObjectByName('Schneckenläufer').position.z+antrieb.position.z,(l-42)*(.5-rest/(n-1)))
 }else{
  assert.equal(art,'rolle')
  winkel(antrieb.rotation.z,-rest*2*Math.PI/cap)
 }
 stand++
}
assert.deepEqual(new Set(treffer('6.6')),new Set(ids66))
for(const id of ids66){
 const w=createWeapons(),g=w.slots[w.slot]=makeGun(id)
 const grund=config(g)
 function wahl(c,key,teil){
  assert.equal(optionen({id,...c},key).filter(k=>k===teil).length,1,id+' '+key+' '+teil)
  const neu=waehleTeil({id,...c},key,teil)
  assert(validConfig(g,null,neu),id+' '+key)
  assert.equal(neu[key],teil)
  return neu
 }
 for(const geh of optionen(g,'gehaeuse')){
  let c=wahl(grund,'gehaeuse',geh)
  for(const [key,teil] of Object.entries(teile66[id]))c=wahl(c,key,teil)
  if(['nail','rivet','calico'].includes(id))c=wahl(c,'magazine','clear')
  const mods={[id]:{config:c}},plan=planConfig(w,c)
  assert(plan.ok,id+' '+geh+' '+plan.reason)
  assert.equal(plan.gun.mag+plan.gun.reserve,g.mag+g.reserve)
  assert.deepEqual(decodeProfiles({version:9,mods}),mods)
  profile++
  const s=schiessstand(id,mods),a=draw(s)
  if(c.barrel==='sleeve'){
   assert(a.laeufe.sleeve.visible)
   nah(laufspitze(a).z,-a.front-laufDelta(current(s.w)))
  }
  const cap=capacity({id,...c})
  for(const mag of [0,Math.ceil(cap/2),cap]){
   const b=benchModel(id,mods[id],false,false,{mag})
   const inseln=getrennt(b)
   assert.equal(inseln.length,1,[id,geh,mag,...inseln.map(q=>q.name)].join(' · '))
   if(c.schaft==='gabel')assert(b.getObjectByName('Schaft · gabel'))
   if(c.grip==='target')assert(b.getObjectByName('Griff · target'))
   if(c.magazine==='curve')assert(b.getObjectByName('Bogenmagazin'))
   if(c.magazine==='clear')kontrolle(b,mag,cap)
   bilder++
  }
 }
 if(id==='striker'){
  const p={config:grund},s=schiessstand(id,{[id]:p})
  for(const art of ['shot','reload','inspect']){
   const film=vorfuehrung(current(s.w),p,art),lagen=new Set()
   for(let i=0;i<=120;i++){
    const a=draw(film.zeige(film.dauer*i/120))
    const {walze,klinke66}=a.neu
    assert.equal(walze.getObjectByName('Striker · Rastkranz').parent,walze)
    assert.notEqual(klinke66.parent,walze)
    lagen.add(klinke66.rotation.z.toFixed(3))
   }
   assert(lagen.size>=3,art+' '+lagen.size)
   nah(draw(film.zeige(0)).neu.klinke66.rotation.z,0)
  }
  continue
 }
 for(const k of optionen(g,'magazine')){
  const p={config:wahl(grund,'magazine',k)}
  const s=schiessstand(id,{[id]:p}),gun=current(s.w),cap=capacity(gun)
  if(id==='nail'&&k!=='coil'&&k!=='clear')continue
  if(id!=='xm25')for(let rest=cap;rest>=0;rest--){
   setRounds(gun,Array(rest).fill(gun.selected??'normal'))
   const a=draw(s)
   const teil=id==='nail'?k==='clear'?a.schiene61:a.nagelrolle:a.feeder[k].mag
   kontrolle(teil,rest,cap)
  }
  setRounds(gun,Array(cap).fill(gun.selected??'normal'))
  if(k==='clear'&&id!=='xm25'){
   // Zwischen zwei Rastlagen muss die reale Schussprobe mindestens einen
   // Zwischenstand zeigen. Das Zurückspulen stellt die volle Reihe her.
   const film=vorfuehrung(gun,p,'shot'),werte=new Set()
   for(let j=0;j<=90;j++){
    const a=draw(film.zeige(film.dauer*j/90))
    const reihe=id==='nail'?a.nails:a.feeder[k].rounds
    werte.add((id==='calico'?reihe.position.z:reihe.position.y).toFixed(2))
   }
   assert(werte.size>=3,id+' '+[...werte])
   const a=draw(film.zeige(0))
   const reihe=id==='nail'?a.nails:a.feeder[k].rounds
   nah(reihe.position.length(),0)
  }
  for(const art of ['leer','taktisch','schnell']){
   const film=vorfuehrung(gun,p,'reload',art)
   let bahn
   for(const t of [.13,.28,.37,.49,.55,.62,.71,1,.55,0]){
    const bild=film.zeige(t*film.dauer),a=draw(bild)
    if(id==='nail'){
     const q=k==='clear'?a.nails:a.rollenNaegel
     const n=q.visible?q.children[0].geometry.drawRange.count/q.userData.indices:0
     kontrolle(k==='clear'?a.schiene61:a.nagelrolle,n,cap)
     continue
    }
    if(id==='xm25'){
     if(t===.55){
      assert(a.spare.visible,k+' nicht in der Hand')
      const signatur=a.spare.position.toArray().concat(a.spare.rotation.toArray().slice(0,3)).map(x=>x.toFixed(3)).join('/')
      if(bahn)assert.equal(bahn,signatur)
      bahn=signatur
      if(art==='leer')bahnen.add(bahn)
     }
     if(t===1){
      assert(a.mag.visible&&!a.spare.visible)
      assert.deepEqual(a.mag.position.toArray(),a.magHome)
      assert.equal(current(bild.w).mag,cap)
     }
    }else for(const fach of [a.feeder[k],a.spareFeeder[k]]){
     if(fach.mag.visible&&fach.mag.parent.visible)kontrolle(fach.mag,fach.mag.userData.rest,cap)
     assert.notEqual(a.feeder[k].antrieb,a.spareFeeder[k].antrieb)
    }
   }
   for(const {pose,e} of film.ablauf().magazine){
    const ab=magazinpose(draw(pose),e)
    assert(ab,id+' '+k)
    const fest=ab.modell.children.map(o=>o.matrix.clone())
    draw(film.zeige(film.dauer))
    assert(ab.modell.children.every((o,j)=>o.matrix.equals(fest[j])))
    ab.freigeben()
    wuerfe++
   }
   wechsel++
  }
 }
}
assert.equal(bahnen.size,6)
assert(wuerfe>10)
console.log({profile,bilder,stand,wechsel,wuerfe,xm25:bahnen.size})
