// Vom Profil über den Wechsel bis zum abgeworfenen Exemplar.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {magazine71,ids71} from '../werkstatt-71.js'
import {config,capacity,groups,waehleTeil,validConfig} from '../ausruestung.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {createWeapons,current,makeGun,planConfig} from '../weapons.js'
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
const nah=(a,b)=>assert(Math.abs(a-b)<1e-5,a+' ≠ '+b)
assert.deepEqual(new Set(treffer('7.1')),new Set(ids71))
// Der Rand des Kurzrahmens darf weder die Fenster verdecken noch
// die Langkassette von ihrem Sitz abheben. Beide Seiten getrennt prüfen.
function fenster(b,n,form){
 b.updateMatrixWorld(true)
 const reihe=b.getObjectByName('Sichtpatronen'),teile=[]
 const h=b.getObjectByName('Federführung').userData.h
 b.traverseVisible(o=>{
  if(o.geometry?.attributes.paint&&!o.material.defines?.INK)teile.push(o)
 })
 for(const seite of [-1,1]){
  const ray=new THREE.Raycaster(),sichtbar=[0,0]
  for(let i=0;i<n;i++){
   const start=reihe.localToWorld(new THREE.Vector3(300*seite,-5-(i+.5)*h/n,0))
   ray.set(start,new THREE.Vector3(-seite,0,0))
   if(ray.intersectObjects(teile,false)[0]?.object.parent===reihe)sichtbar[+(i>=n/2)]++
  }
  assert(sichtbar.every(zahl=>zahl>=n/3),form+' G11 Sichtfenster '+seite+' '+sichtbar)
 }
}
let profile=0,bilder=0,wechsel=0,abwurf=0,stand=0
for(const id of ids71){
 const [key,n,titel]=magazine71[id]
 assert(treffer(titel).includes(id),titel)
 const w=createWeapons(),alt=w.slots[w.slot]=makeGun(id)
 const basis={id,...config({id})}
 const p={config:waehleTeil(basis,'magazine',key)}
 const s=schiessstand(id,{[id]:p}),g=current(s.w)
 assert.equal(g.magazine,key)
 assert.equal(capacity(g),n)
 function pruefe(teil,rest){
  const {rounds,schacht,mitnehmer,antrieb}=teil
  assert.equal(teil.mag.userData.rest,rest)
  assert.equal(rounds.visible,rest>0)
  assert.equal(rounds.children[0].geometry.drawRange.count,rest*rounds.userData.indices)
  if(id==='g11')nah(schacht.children[0].position.y,-schacht.userData.h*rest/n)
  else if(id==='calico')nah(antrieb.rotation.z,-rest*Math.PI/3)
  else if(id==='bren')nah(mitnehmer.position.z,-74*(rest/n)**2)
  else nah(mitnehmer.rotation.y,2*Math.PI*rest/n)
 }
 for(const {value} of groups(basis).find(q=>q.key==='gehaeuse').options){
  const c=waehleTeil({id,...p.config},'gehaeuse',value)
  assert(validConfig(basis,null,c)&&c.magazine===key)
  const plan=planConfig(w,c)
  assert(plan.ok,id+' '+value)
  assert.equal(plan.gun.mag+plan.gun.reserve,alt.mag+alt.reserve)
  const mods={[id]:{config:c}}
  assert.deepEqual(decodeProfiles({version:9,mods:structuredClone(mods)}),mods)
  profile++
  for(const mag of [0,Math.ceil(n/2),n]){
   const b=benchModel(id,mods[id],false,false,{mag})
   assert.equal(getrennt(b).length,1,id+' '+value+' '+mag)
   assert(b.getObjectByName('Magazin · '+key))
   if(id==='g11'&&mag===n)fenster(b,n,value)
   bilder++
  }
 }
 for(let i=0;i<=n;i++){
  setRounds(g,Array(i).fill(g.selected??'normal'))
  pruefe(draw(s).feeder[key],i)
  stand++
 }
 for(const art of ['leer','taktisch','schnell']){
  const f=vorfuehrung(g,p,'reload',art)
  let uebergabe
  for(const t of [0,.18,.32,.52,.61,.72,1,.52]){
   const pose=f.zeige(f.dauer*t),a=draw(pose)
   for(const fach of [a.feeder[key],a.spareFeeder[key]]){
    if(fach.mag.visible&&fach.mag.parent.visible)pruefe(fach,fach.mag.userData.rest)
   }
   if(t===.52){
    assert(a.spare.visible,id+' '+art)
    const lage=a.spare.matrixWorld.toArray()
    if(uebergabe)assert.deepEqual(lage,uebergabe,id+" "+art)
    uebergabe=lage
   }
   if(t===1)assert.equal(current(pose.w).mag,n,id+' '+art)
  }
  for(const {pose,e} of f.ablauf().magazine){
   const ab=magazinpose(draw(pose),e)
   assert(ab)
   const alt=ab.modell.children.map(q=>[q.matrix.clone(),q.geometry.drawRange.count])
   draw(f.zeige(f.dauer))
   for(const [i,o] of ab.modell.children.entries()){
    assert(o.matrix.equals(alt[i][0]))
    assert.equal(o.geometry.drawRange.count,alt[i][1])
   }
   ab.freigeben()
   abwurf++
  }
  wechsel++
 }
}
assert(abwurf>=ids71.length)
console.log({profile,bilder,stand,wechsel,abwurf})
