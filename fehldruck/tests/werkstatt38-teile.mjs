// node tests/werkstatt38-teile.mjs
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {getrennt} from './werkstatt-kontakt.mjs'
import {config,groups,validConfig,capacity,doppeltrommel,waehleTeil} from '../ausruestung.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {entwurf} from '../werkstatt-vorschlag.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {schiessstand} from '../progress.js'
import {current} from '../weapons.js'
import {laufDelta} from '../arms-punkte.js'
import {masse128} from '../arms-128-daten.js'
globalThis.document={createElement:()=>({getContext:()=>({fillText(){},drawImage(){}})})}
const {benchModel}=await import('../arms.js')
let bilder=0
const optionen=(g,key)=>groups(g).find(r=>r.key===key).options.filter(o=>!o.disabled).map(o=>o.value)
function modell(id,teile,rest={}){
 const c={...config({id}),...teile},mods={[id]:{config:c}}
 assert(validConfig({id},null,c),id+JSON.stringify(teile))
 assert.deepEqual(decodeProfiles({version:9,mods}),mods)
 const b=benchModel(id,mods[id],false,false,{mag:capacity({id,...c}),...rest})
 for(const body of b.children)assert.equal(getrennt(body).length,1,id+JSON.stringify(teile))
 bilder++
 return b
}
const ort=p=>p.getWorldPosition(new THREE.Vector3())
const breite=p=>new THREE.Box3().setFromObject(p,true).getSize(new THREE.Vector3()).x
const schaefte={
 luchs:['skeleton','gabel','none'],rsh12:['draht','gabel'],axe:['skeleton','stumpf','draht'],
 alien:['draht','gabel'],af2011:['draht','gabel'],snake:['gabel','none']
}
for(const [id,wahl] of Object.entries(schaefte)){
 const basis={id,...config({id})}
 for(const gehaeuse of optionen(basis,'gehaeuse')){
  const g={id,...waehleTeil(basis,'gehaeuse',gehaeuse)}
  for(const schaft of wahl){
   assert(optionen(g,'schaft').includes(schaft),id+' '+gehaeuse+' '+schaft)
   const c=waehleTeil(g,'schaft',schaft)
   const b=modell(id,c)
   if(schaft==='none'){
    assert(b.getObjectByName('Abschlusskappe'))
    continue
   }
   const q=b.getObjectByName('Schaft · '+schaft)
   assert(q)
   if(id==='snake')assert.equal(q.position.z,gehaeuse==='frei112'?213:43)
   if(schaft!=='draht')continue
   const kurz=waehleTeil({id,...c},'geklappt',true)
   const kappe=modell(id,kurz).getObjectByName('Drahtkappe')
   assert(ort(kappe).z<ort(q.getObjectByName('Drahtkappe')).z-100)
   const doppelt=waehleTeil({id,...kurz},'akimbo',true)
   assert(doppelt.akimbo&&!doppelt.geklappt&&doppelt.schaft==='none')
   assert(!validConfig({id},null,{...doppelt,schaft}))
   const einzeln=waehleTeil({id,...doppelt},'schaft',schaft)
   assert(!einzeln.akimbo&&einzeln.schaft===schaft)
   assert(validConfig({id},null,einzeln))
  }
 }
}
for(const id of ['af2011','alien']){
 const vorlage=entwurf(id,null,'frei').config
 assert(!vorlage.akimbo&&vorlage.schaft!=='none')
 for(const [barrel,name] of [['long','Verlängerter Lauf'],['heavy','Schwerer Lauf'],['precision','Präzisionslauf']]){
  const c={...vorlage,barrel}
  assert(optionen({id,...c},'barrel').includes(barrel))
  const q=modell(id,c).getObjectByName(name)
  assert.equal(q.position.z,-masse128[id][0])
  const delta=laufDelta({id,...c})
  assert(delta>0)
  const front=new THREE.Box3().setFromObject(q,true).min.z
  assert(Math.abs(front-q.position.z+delta)<3,id+' '+barrel)
 }
 // Vor 3.8 war die freie Variante ein Paar ohne Schaft.
 const paar=modell(id,{gehaeuse:'frei112',akimbo:true,magazine:id==='alien'?'drum':'long'})
 assert.equal(paar.children.length,2)
}
for(const [id,magazine,n] of [['snake','drum',120],['snake','compactDrum',80],['af2011','twin',48]]){
 const c={...entwurf(id,null,'frei').config,magazine}
 if(id==='snake')Object.assign(c,{zubehoer:'fenster',beschlag:'buegel'})
 assert.equal(capacity({id,...c}),n)
 assert(doppeltrommel(id,magazine))
 const b=modell(id,c),mag=b.getObjectByName('Magazin · '+magazine)
 const l=mag.getObjectByName('Doppeltrommel · links'),r=mag.getObjectByName('Doppeltrommel · rechts')
 assert(ort(l).x<0&&ort(l).x===-ort(r).x)
 if(id==='snake'){
  assert.equal(l.parent.name,'Zuführung links')
  assert.equal(r.parent.name,'Zuführung rechts')
  assert.equal(ort(l).z,156)
  assert.equal(ort(b.getObjectByName('Sichtpatrone')).z,156)
  assert.equal(Math.round(breite(l)),magazine==='compactDrum'?76:100)
  for(const gehaeuse of ['modern112','frei112']){
   const kompakt=modell(id,{...c,gehaeuse,schaft:'fold',geklappt:true})
   const box=name=>new THREE.Box3().setFromObject(kompakt.getObjectByName(name),true)
   const scharnier=box('Scharnier')
   assert(scharnier.min.x>box('Zubehör · Magazinfenster').max.x)
   assert(scharnier.min.y>box('Doppeltrommel · rechts').max.y)
  }
  const halb=modell(id,c,{mag:n/2,links128:0})
  assert(!halb.getObjectByName('Zuführung links').getObjectByName('Vorrat'))
  assert(halb.getObjectByName('Zuführung rechts').getObjectByName('Vorrat'))
 }else assert.equal(l.parent,r.parent)
}
for(const [id,wechsel] of [['af2011','vierfach'],['axe','wirbel']]){
 const profil=entwurf(id,null,'kitmodern')
 Object.assign(profil.config,{schaft:'draht',geklappt:true})
 const g=current(schiessstand(id,{[id]:profil}).w),alt=structuredClone(g)
 const film=vorfuehrung(g,profil,'shot',wechsel),events=[]
 const paar=current(film.zeige(film.dauer,e=>events.push(e)).w)
 assert.equal(events.filter(e=>e.type==='shot').length,id==='af2011'?4:2)
 assert(paar.akimbo&&!paar.geklappt&&paar.schaft==='none')
 assert.deepEqual(g,alt)
}
const klar={magazine:'clear',gehaeuse:'modern112',zubehoer:'trichter'}
const fenster=n=>modell('af2011',klar,{mag:n}).getObjectByName('Sichtpatronen')
const voll=fenster(16),halb=fenster(8)
assert(breite(voll)>44)
assert.equal(voll.children[0].geometry.drawRange.count,halb.children[0].geometry.drawRange.count*2)
assert(!fenster(0))
console.log({bilder,schaefte:Object.keys(schaefte).length,doppeltrommeln:3,wechselrohre:6})
