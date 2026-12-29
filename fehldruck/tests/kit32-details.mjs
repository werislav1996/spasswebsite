// node tests/kit32-details.mjs
// Die Handkamera und die sichtbaren Werkstattklone verwenden dieselben
// Gelenke. Wechsel, Einbau und Rückbau dürfen keine alten Details zeigen.
import assert from 'node:assert/strict'
import {W,probe,nah,nearMatrix,lokal,hand,rig} from './animationsprobe.mjs'
import {entwurf} from '../werkstatt-vorschlag.js'
import {config,groups,canLaser,canLight} from '../ausruestung.js'
import {kitDetails as details32} from '../werkstatt-kits.js'
import {setRounds} from '../munition.js'
const {benchModel}=await import('../arms.js')
const {trenneSchild}=await import('../werkstatt-schild.js')

function muster(id,extra={}){
 const plan=entwurf(id,null,'kittaktik')
 assert.equal(plan.config.detail,'plus')
 const p=probe(id,120,{...plan.config,...extra})
 if(plan.load){p.g.selected=plan.load;p.fill(p.cap)}
 p.draw()
 return p
}
function sichtbar(b,anfang){
 const result=[]
 b.traverseVisible(o=>{if(o.name.startsWith(anfang))result.push(o)})
 return result
}
function eins(b,name){
 const teile=sichtbar(b,name).filter(p=>p.name===name)
 assert.equal(teile.length,1,b.name+' · '+name)
 return teile[0]
}
const details=b=>sichtbar(b,'Detail · ').map(o=>o.name)
function standbild(p){
 p.b.updateWorldMatrix(true,true)
 const teile=[]
 p.b.traverseVisible(o=>{
  assert(o.matrixWorld.elements.every(Number.isFinite),p.id+' · '+o.name)
  if(o.name.startsWith('Detail · '))teile.push([o,o.matrixWorld.clone()])
 })
 p.draw()
 p.b.updateWorldMatrix(true,true)
 for(const [o,m] of teile)nearMatrix(o.matrixWorld,m)
}
function umbau(p,detail){
 assert(W.commitConfig(p.w,{...config(p.g),detail},p.s.t),p.id)
 const m=p.w.install
 p.phase(m,.27)
 standbild(p)
 p.phase(m,.48)
 standbild(p)
 p.phase(m,1.05)
 assert.equal(p.g.detail,detail)
}
// Bei niedrigem Visier dürfen Bügel, Polster und Rahmen die Mitte der
// Zielscheibe nicht verdecken. Lichtmodule bleiben gleichzeitig montiert.
function sichtlinien(id){
 const gehaeuse='kittaktik'
 const laser=canLaser(id,gehaeuse)?'combo':canLight(id,gehaeuse)?'light':'none'
 const optionen=groups({id,gehaeuse}).find(g=>g.key==='optic')?.options??[]
 for(const {value:optic} of optionen){
  if(!['dot','holo','reflex','panorama','hybrid','twin','ring'].includes(optic))continue
  const p=probe(id,60,{gehaeuse,detail:'plus',optic,laser})
  p.w.aim=1
  p.draw()
  p.b.updateWorldMatrix(true,true)
  const glas=eins(p.b,'Visierglas'),teile=[glas]
  p.b.traverseVisible(o=>{if(o.geometry?.attributes.paint)teile.push(o)})
  const strahl=new THREE.Raycaster()
  strahl.setFromCamera({x:0,y:0},rig.camera)
  const hit=strahl.intersectObjects(teile)[0]?.object
  assert.equal(hit===glas,true,id+' · '+optic+' verdeckt durch '+hit?.parent.name)
 }
}

const ids=Object.keys(details32)
assert.equal(ids.length,120)
for(const id of ids){
 const p=muster(id,{detail:'standard'})
 assert.deepEqual(details(p.b),[])
 eins(p.b,'Anker · Detail')
 umbau(p,'plus')
 const bild=benchModel(id,{},false,false,p.g)
 assert(details(bild).length>0,id)
 const haende=p.g.akimbo?bild.children:[bild]
 assert.equal(haende.length,p.g.akimbo?2:1)
 for(const hand of haende){
  assert.deepEqual(details(p.b),details(hand),id)
  assert.equal(eins(hand,'Anker · Detail').userData.teil,'detail')
 }
 p.step({inspect:true})
 const i=p.w.inspect
 assert(i,id)
 for(const t of [.33,.73,1.04]){
  p.phase(i,t)
  standbild(p)
  if(t===.73&&['shield','gatling','taser'].includes(id)){
   const ort=eins(p.b,'Anker · Detail').getWorldPosition(new THREE.Vector3()).project(rig.camera)
   assert(Math.abs(ort.x)<.8&&Math.abs(ort.y)<.8&&Math.abs(ort.z)<1,id+' ausserhalb der Handkamera')
  }
 }
 umbau(p,'standard')
 assert.deepEqual(details(p.b),[])
 assert.deepEqual(details(benchModel(id,{},false,false,p.g)),[])
 assert(details(bild).length>0,id+' · beständiger Klon')
 const vorher=entwurf(id,null,'kitmodern').config
 const alt=probe(id,60,vorher)
 alt.draw()
 assert.deepEqual(details(alt.b),[])
 sichtlinien(id)
}

{
 const p=muster('carbine')
 const kurz=lokal(hand('L'),p.b)
 p.g.detail='standard';p.draw()
 assert(kurz.distanceTo(lokal(hand('L'),p.b))>10)
 eins(p.b,'M4A1 · Langer Mantel')
}
for(const optic of ['thermal','iron']){
 const p=muster('sg550',{optic})
 const b=eins(p.b,'SG 550 · Klappbügel')
 p.step({inspect:true});p.phase(p.w.inspect,.33)
 assert(b.rotation.x>.8)
}
for(const schaft of ['fold','precision','telescopic','brace','draht','stumpf','none']){
 const p=muster('scar',{schaft})
 const pad=eins(p.b,'Detail · Profilpolster')
 p.w.aim=1;p.draw()
 assert(pad.scale.y<1,schaft)
}
{
 const p=muster('g28')
 const rad=eins(p.b,'Detail · Höhenrad')
 const y=rad.parent.position.y
 p.step({inspect:true});p.phase(p.w.inspect,.33)
 assert(rad.rotation.x>1&&rad.parent.position.y>y+10)
}
{
 const p=muster('bow')
 setRounds(p.g,['normal','fire','marker'])
 p.draw()
 for(const name of ['normal','fire','marker'])eins(p.b,'Bogen · Marke '+name)
 eins(p.b,'Bogen · Freies Fach')
 const q=muster('bow',{magazine:'standard',extra:'quiver'})
 eins(q.b,'Detail · Köchermarken')
}
for(const [id,name,leer] of [['rocket','RPG · Geladen','RPG · Entladen'],['taser','X26 · Kontakte','X26 · Kein Kontakt']]){
 const p=muster(id)
 eins(p.b,name)
 p.fill(0);p.draw()
 assert.equal(sichtbar(p.b,name).length,0)
 eins(p.b,leer)
}
{
 const p=muster('gatling')
 p.g.spin=.75;p.g.temp=.25;p.draw()
 nah(eins(p.b,'Drehzahl · Zeiger').rotation.z,-1.075)
 nah(eins(p.b,'Temperatur · Zeiger').rotation.z,1.075)
}
{
 const p=muster('quad')
 p.g.tubes=[false,true,true,false];p.draw()
 assert.deepEqual(sichtbar(p.b,'Detail · Rohr ').map(o=>o.name),['Detail · Rohr 2','Detail · Rohr 3'])
 assert.equal(sichtbar(p.b,'Detail · Leeres Rohr ').length,2)
}
{
 const p=muster('xm25',{optic:'scope'})
 p.g.luft=true;p.draw()
 nah(eins(p.b,'XM25 · Betriebsart').rotation.z,.785)
}
for(const magazine of ['long','coil']){
 const p=muster('nail',{magazine})
 const marke=eins(p.b,'Nagler · Füllmarke')
 nah(marke.position.z,38)
 p.fill(0);p.draw()
 nah(marke.position.z,-38)
}
{
 const p=muster('rivet')
 const nadel=eins(p.b,'Druck · Zeiger')
 const ruhe=nadel.rotation.z
 p.step({fire:true,pressed:true});p.step({},.095)
 assert(nadel.rotation.z<-1.8)
 p.step({},.46)
 nah(nadel.rotation.z,ruhe)
}
{
 const p=muster('flamer')
 for(const n of [p.cap,1,0]){
  p.fill(n);p.draw()
  assert.equal(sichtbar(p.b,'Tank · Segment ').length,Math.ceil(8*n/p.cap))
 }
}
{
 const p=muster('bar')
 for(const detail of ['band','kappe','plus','standard']){
  umbau(p,detail)
  assert.equal(!!sichtbar(p.b,'Bauhof · Gummikappe').length,detail!=='band')
  assert.equal(!!sichtbar(p.b,'Bauhof · Handschlaufe').length,detail!=='kappe')
 }
}
{
 const p=muster('shield')
 for(const art of ['pistol','shield','all']){
  const b=benchModel('shield',{},false,false,p.g)
  trenneSchild(b,art,p.g)
  assert.equal(details(b).length,art==='pistol'?0:3)
  assert.equal(!!b.getObjectByName('Anker · Detail'),art!=='pistol')
 }
 p.g.laser='none';p.draw()
 assert.equal(sichtbar(p.b,'Detail · Leuchtenkorb').length,0)
}
{
 const p=muster('harpoon')
 const spule=eins(p.b,'Spule')
 p.step({fire:true,pressed:true});p.step({},.37)
 nah(spule.rotation.x,-Math.PI*2)
 p.step({},.38)
 nah(spule.rotation.x,-Math.PI*4)
 p.w.einholZeit=p.s.t
 p.step({},.175)
 nah(spule.rotation.x,-Math.PI*2)
 p.step({},.18)
 nah(spule.rotation.x,0)
 p.step({reload:true})
 const r=p.w.reload
 assert(r)
 p.phase(r,.5)
 nah(spule.rotation.x,Math.PI*2)
}
console.log(ids.length,'Kit-II-Details mit Einbau, Werkstatt, Prüfgesten, Anzeigen und Rückbau geprüft')
