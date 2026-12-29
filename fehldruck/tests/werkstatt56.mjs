// Wechsel aus der Serie und zurück, inklusive sichtbarer Magazine und
// Befestigungen. Die Vollmatrix über weitere Gehäuse liegt in Test 37.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {getrennt} from './werkstatt-kontakt.mjs'
import {ids56,schaefte56,magazine56,rahmen56,heck56,brauchtSchaft56} from '../werkstatt-56.js'
import {capacity,config,groups,validConfig,waehleTeil} from '../ausruestung.js'
import {makeGun,current,planConfig,createWeapons,hauptSpec} from '../weapons.js'
import {schiessstand} from '../progress.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {laufDelta} from '../arms-punkte.js'
import {laufspitze} from '../muendungsbild.js'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {benchModel,createArms}=await import('../arms.js')
const rig=createArms({vorladen:false})
const renderer={domElement:{width:1280,height:720},compile(){},clearDepth(){},render(){}}
const draw=s=>rig.probe(renderer,s,{})[0]
const auswahl=process.argv.length>2?process.argv.slice(2):ids56
const fehler=[]
let profile=0,bilder=0,schalen=0,wechsel=0
for(const id of auswahl){
 assert(ids56.includes(id),id)
 const basis=config({id})
 const w=createWeapons(),g=w.slots[w.slot]=makeGun(id)
 const optionen=(k,c=basis)=>groups({id,...c}).find(r=>r.key===k)?.options??[]
 function auswahlTeil(k,v,c=basis){
  const f=optionen(k,c).filter(o=>o.value===v)
  assert(f.length===1&&f[0].label&&!f[0].disabled,id+' '+k+' '+v)
  const neu=waehleTeil({id,...c},k,v)
  assert(validConfig({id},null,neu),id+' '+JSON.stringify(neu))
  assert.equal(neu[k],v)
  const mods={[id]:{config:neu}}
  assert.deepEqual(decodeProfiles({version:9,mods}),mods)
  const umbau=planConfig(w,neu)
  assert(umbau.ok,id+' '+umbau.reason)
  assert.equal(umbau.gun.mag+umbau.gun.reserve,g.mag+g.reserve)
  profile++
  return neu
 }
 function bild(c,mag=capacity({id,...c})){
  const b=benchModel(id,{config:c},false,false,{mag})
  const gruppen=getrennt(b)
  if(gruppen.length!==1)fehler.push([id,c.gehaeuse,c.schaft,c.magazine,c.barrel,gruppen.map(o=>o.name)])
  bilder++
  return b
 }
 for(const [k,ids] of Object.entries(schaefte56))if(ids.includes(id)){
  const c=auswahlTeil('schaft',k)
  const q=bild(c)
  assert(q.getObjectByName(k==='none'?'Abschlusskappe':'Schaft · '+k),id+' '+k)
  if(k==='draht'){
   const kurz=bild(auswahlTeil('geklappt',true,c))
   assert(kurz.getObjectByName('Drahtkappe').position.z<0,id)
  }
  if(k==='none')for(const key of ['zubehoer','beschlag'])for(const {value} of optionen(key)){
   if(!brauchtSchaft56(id,key,value))continue
   assert(optionen(key,c).find(o=>o.value===value).disabled)
   assert(!validConfig({id},null,{...c,[key]:value}))
   const alt=auswahlTeil(key,value)
   assert.equal(auswahlTeil('schaft','none',alt)[key],'none')
  }
 }
 for(const [k,werte] of Object.entries(magazine56))if(Object.hasOwn(werte,id)){
  const c=auswahlTeil('magazine',k),n=werte[id]??capacity(g)
  const montiert={id,...c}
  assert.equal(capacity(montiert),n)
  const mag=stand=>bild(c,stand).getObjectByName('Magazin · '+k)
  const voll=mag(n),teil=mag(1),leer=mag(0)
  const sicht=q=>q.getObjectByName('Sichtpatronen')?.children[0].geometry.drawRange.count??0
  assert(sicht(voll)>sicht(teil)&&sicht(teil)>0&&!sicht(leer),id+' '+k)
  if(k==='clear')assert(voll.getObjectByName('Klarsichthülle')?.material.transparent,id)
  else{
   const neu=hauptSpec(w,{...g,...c}),alt=hauptSpec(w,g)
   assert(neu.tactical>alt.tactical&&neu.ads>alt.ads,id)
   const namen=k==='twin'?['Doppeltrommel · links','Doppeltrommel · rechts']:['Trommel · '+id]
   for(const name of namen)assert.equal(voll.getObjectByName(name)?.rotation.y,0,id+' '+name)
  }
  // Die Werkstatt führt einen vollständigen Wechsel mit der gewählten
  // Kapazität durch. Beim Zurückspulen darf kein zweiter Kasten bleiben.
  const plan={config:heck56[id]?{...c,gehaeuse:'heck56'}:c}
  const s=schiessstand(id,{[id]:plan})
  const film=vorfuehrung(current(s.w),plan,'reload')
  for(const u of [.21,.51,.86,1,.51,0]){
   const probe=film.zeige(u*film.dauer)
   const a=draw(probe)
   assert(a.magHold.every(Number.isFinite),id+' '+k)
   assert.equal(a.magHold,a.holds[k])
   if(u===1){
    assert.equal(current(probe.w).mag,n,id+' '+k)
    assert(a.mag.visible&&!a.spare.visible)
   }
   if(u===0)assert.equal(current(probe.w).mag,0)
  }
  wechsel++
 }
 if(!rahmen56[id])continue
 const [key,titel]=rahmen56[id]
 const c=auswahlTeil('gehaeuse',key)
 const laeufe=optionen('barrel',c).filter(o=>['standard','short'].includes(o.value))
 for(const {value} of laeufe.length?laeufe:[{value:'standard'}]){
  const plan={config:{...c,barrel:value}}
  const b=bild(plan.config)
  assert(b.getObjectByName('Gehäuse · '+titel),id)
  if(id==='m14ebr')for(const laser of ['on','combo'])bild({...plan.config,laser,support:'bipod'})
  const s=schiessstand(id,{[id]:plan}),g=current(s.w),a=draw(s)
  assert.equal(g.gehaeuse,key)
  const p=laufspitze(a)
  assert(Math.abs(p.z+a.front+laufDelta(g))<.001,id)
  if(key==='ultrakurz')assert(laufDelta(g)<laufDelta({...g,gehaeuse:'none'}),id)
  if(key==='karabinerrahmen')assert(a.karabinergriff?.parent===a.rahmenAktiv,id)
  if(heck56[id]){
   assert.equal(a.magHome[2],heck56[id])
   assert.equal(a.mag.position.z,a.magHome[2])
   assert(a.heckschlitten.position.z>220&&a.fenster.position.z>100,id)
  }
  const teile=[]
  a.body.traverseVisible(o=>{if(o.geometry?.attributes.paint&&!o.material.defines?.INK)teile.push(o)})
  const start=a.body.localToWorld(p.clone().add(new THREE.Vector3(0,0,-60)))
  const v=a.body.localToWorld(p.clone()).sub(start).normalize()
  const hit=new THREE.Raycaster(start,v).intersectObjects(teile,false)[0]
  assert(hit&&a.body.worldToLocal(hit.point).distanceTo(p)<4,id+' '+key+' '+value+' '+hit?.object.parent.name)
  const rueckbau=draw(schiessstand(id,{}))
  assert.equal(rueckbau.rahmenAktiv,rueckbau.serienRahmen)
  if(heck56[id]){
   assert(rueckbau.magHome[2]<0&&rueckbau.fenster.position.z<0)
   assert.equal(rueckbau.heckschlitten.position.z,0)
  }
  schalen++
 }
}
console.log({modelle:auswahl.length,profile,bilder,schalen,wechsel})
assert.deepEqual(fehler,[])
