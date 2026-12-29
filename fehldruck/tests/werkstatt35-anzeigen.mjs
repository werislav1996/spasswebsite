// Echte Eingaben und die sichtbaren Bauteile der Hand- und Archivmodelle.
import assert from 'node:assert/strict'
import {probe,W,V,nah,nearMatrix} from './animationsprobe.mjs'
import {zusammen} from './werkstatt33-faelle.mjs'
import {getrennt} from './werkstatt-kontakt.mjs'
import {config,capacity,groups,validConfig} from '../ausruestung.js'
import {neuesModul} from '../unterlauf.js'
import {ids32d} from '../werkstatt-32d.js'
import {entwurf} from '../werkstatt-vorschlag.js'
const {benchModel}=await import('../arms.js')
const {modellnummer}=await import('../actors.js')
const optionen=(id,key)=>groups({id}).find(r=>r.key===key).options.map(o=>o.value)
let schaltungen=0,sichtlinien=0,modelle=0,fuellungen=0,wechsel=0
function sichtbar(b,name){
 let teil
 b.traverseVisible(o=>{if(o.name===name)teil=o})
 assert(teil,name+' fehlt')
 return teil
}
function frei(b,teil,y,ort){
 b.updateWorldMatrix(true,true)
 const teile=[]
 b.traverseVisible(o=>{if(o.isMesh&&o.geometry.attributes.paint&&!o.material.defines?.INK)teile.push(o)})
 const d=teil.getWorldDirection(new V())
 const start=teil.localToWorld(new V(0,y,160))
 const hit=new THREE.Raycaster(start,d.negate()).intersectObjects(teile,false)[0]
 assert(hit?.object.parent===teil,[ort,teil.name,hit?.object.parent.name].join(' · '))
 sichtlinien++
}
const stellung={spas:{pump:-21,single:21},an94:{single:1.11,burst:0,auto:-1.11}}
for(const [id,werte] of Object.entries(stellung)){
 const name=id==='spas'?'SPAS-12 · Riegel':'AN-94 · Impulswähler'
 const position=o=>id==='spas'?o.position.x:o.rotation.z
 const p=probe(id,120,zusammen(id))
 p.draw()
 const knopf=sichtbar(p.b,name)
 for(const ziel of [...Object.keys(werte).slice(1),Object.keys(werte)[0]]){
  const vor=werte[p.g.fireMode],nach=werte[ziel],nummer=modellnummer(p.w,p.g)
  nah(position(knopf),vor)
  p.step({alt:true})
  const r=p.w.mode
  assert(r)
  assert.equal(p.g.fireMode,ziel)
  assert.notEqual(modellnummer(p.w,p.g),nummer)
  p.phase(r,.5)
  nah(position(knopf),(vor+nach)/2)
  p.phase(r,1.02)
  nah(position(knopf),nach)
  frei(p.b,knopf,id==='spas'?0:10,id+' '+ziel)
  schaltungen++
 }
 for(const gehaeuse of optionen(id,'gehaeuse'))for(const [fireMode,winkel] of Object.entries(werte)){
  // Die Archivvorschau hat die Feuerart, aber kein laufendes Umschaltereignis.
  const c={...zusammen(id),gehaeuse,fireMode},ort=[id,gehaeuse,fireMode].join(' ')
  assert(validConfig({id},null,c),ort)
  const b=benchModel(id,{config:c}),teil=sichtbar(b,name)
  nah(position(teil),winkel)
  assert.equal(getrennt(b).length,1,ort)
  frei(b,teil,id==='spas'?0:10,ort)
  modelle++
 }
 assert(!benchModel(id).getObjectByName(name))
}
{
 const p=probe('an94',120,{...zusammen('an94'),fireMode:'burst'})
 p.draw()
 const bolzen=sichtbar(p.b,'AN-94 · Impulsbolzen'),ruhe=bolzen.position.z
 p.step({pressed:true})
 assert.equal(p.shots().length,1)
 assert(bolzen.position.z>ruhe)
 p.step({},.025)
 const vor=bolzen.position.z
 p.until(()=>p.shots().length===2)
 assert(bolzen.position.z>vor)
 p.step({},.4)
 nah(bolzen.position.z,ruhe)
 p.fill(1)
 p.step({pressed:true})
 assert(bolzen.position.z>ruhe)
 p.step({},.4)
 assert.equal(p.shots().length,3)
 nah(bolzen.position.z,ruhe)
}
{
 const p=probe('an94',120,{...zusammen('an94'),gehaeuse:'kittaktik',support:'repetier'})
 p.g.under={...neuesModul(),rounds:['normal']}
 p.draw()
 const bolzen=sichtbar(p.b,'AN-94 · Impulsbolzen'),ruhe=bolzen.position.z
 p.step({under:true})
 p.step({},.34)
 p.step({pressed:true})
 assert.equal(p.shots()[0]?.id,'repetier')
 nah(bolzen.position.z,ruhe)
}
const haupt='AA-12 · Magazinmarke',ersatz='AA-12 · Ersatzmarke',schacht='AA-12 · Schachtzeiger'
function stand(b,n,max,name=haupt){
 const marke=sichtbar(b,name),schieber=sichtbar(marke,'AA-12 · Schieber')
 nah((schieber.position.x+24)*max/48,n)
 assert.equal(!!marke.getObjectByName('AA-12 · Leer')?.visible,n===0)
 fuellungen++
 return schieber
}
const arten=optionen('aa12','magazine')
assert.deepEqual([...arten].sort(),['clear','curve','drum','long','standard','twin'])
for(const magazine of arten){
 const id='aa12',c={...zusammen(id),magazine}
 const p=probe(id,60,c),n=p.cap
 for(let i=0;i<=n;i++){
  p.fill(i)
  const vor=structuredClone(p.g)
  p.draw()
  assert.deepEqual(p.g,vor)
  const marke=stand(p.b,i,n)
  nah(sichtbar(p.b,schacht).rotation.z,2.2-4.4*i/n)
  if(i===0||i===n)frei(p.b,marke,0,magazine)
 }
 p.step({pressed:true})
 assert.equal(p.shots().length,1)
 stand(p.b,n-1,n)
 p.step({},.8)
 for(const gehaeuse of optionen(id,'gehaeuse'))for(const mag of [0,n]){
  const q={...c,gehaeuse},ort=[id,gehaeuse,magazine,mag].join(' ')
  assert(validConfig({id},null,q),ort)
  // Der Magazinschacht muss den leeren Kasten auch nach Abbau der
  // Anzeigen noch tragen. Die Zubringerpatrone fehlt in dieser Pose.
  assert.equal(getrennt(benchModel(id,{gehaeuse,magazine,mag})).length,1,ort+' ohne Anzeigen')
  const b=benchModel(id,{config:q},false,false,{mag})
  assert.equal(getrennt(b).length,1,ort)
  frei(b,stand(b,mag,n),0,ort)
  frei(b,sichtbar(b,schacht),10,ort)
  if(!mag)frei(b,sichtbar(b,'AA-12 · Leer'),0,ort)
  modelle++
 }
 // Vor und nach dem Einrasten wechseln Alt- und Ersatzmagazin ihre Rollen.
 for(const rest of [n-1,0]){
  p.fill(rest)
  p.g.reserve=n
  p.step({reload:true})
  const r=p.w.reload
  assert(r,magazine)
  for(const u of [.11,.27,.35,.47,.61,.68,.71,.76,1.01]){
   p.phase(r,u)
   p.b.updateWorldMatrix(true,true)
   for(const [i,name] of [haupt,ersatz].entries()){
    const teil=(i?p.b.getObjectByName('Ersatzmagazin'):p.b).getObjectByName('Magazin · '+magazine)
    const m=p.b.getObjectByName(name)
    assert.equal(m.visible,teil.parent.visible,magazine+' '+name+' '+u)
    if(!m.visible)continue
    nearMatrix(m.matrixWorld,teil.parent.matrixWorld)
    const alt=u<.69?haupt:ersatz
    stand(p.b,name===alt?rest:n,n,name)
   }
   if(u>=.27&&u<.69)nah(sichtbar(p.b,schacht).rotation.z,2.2)
  }
  assert.equal(p.g.mag,n)
  wechsel++
 }
 // Auch im Umbau steckt vor der Buchung eine andere Kapazität in der Hand.
 p.fill(4)
 const danach=magazine==='twin'?'standard':'twin'
 assert(W.commitConfig(p.w,{...config(p.g),magazine:danach},p.s.t),magazine)
 const r=p.w.install,ziel=capacity({id,magazine:danach})
 p.phase(r,.15)
 stand(p.b,4,n)
 p.phase(r,.53)
 stand(p.b,4,ziel,ersatz)
 p.phase(r,.72)
 stand(p.b,4,ziel)
 assert.equal(p.g.magazine,danach)
 wechsel++
}
assert(!benchModel('aa12').getObjectByName(haupt))
// Die Kit-II-Vorlagen setzen u.a. die langen Magazine von FAL und S18
// ein. Das Sortenzeichen muss dort auch mit beiden Anbauteilen fest sitzen.
for(const id of ids32d){
 const basis=entwurf(id,null,'kittaktik').config
 const {zubehoer,beschlag}=zusammen(id)
 for(const fireMode of id==='an94'?Object.keys(stellung.an94):[basis.fireMode]){
  const c={...basis,zubehoer,beschlag,fireMode},ort=id+' Kit II '+fireMode
  assert(validConfig({id},null,c),ort)
  const b=benchModel(id,{config:c})
  assert.equal(getrennt(b).length,1,ort)
  if(id==='an94')frei(b,sichtbar(b,'AN-94 · Impulswähler'),10,ort)
  modelle++
 }
}
console.log({schaltungen,sichtlinien,modelle,fuellungen,wechsel})
