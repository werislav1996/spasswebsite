// Die Vorschläge und die einzeln auswählbaren Teile durch dieselbe Kamera
// laufen lassen. Insbesondere die Auslässe mit den Simulationsdaten abgleichen.
import assert from 'node:assert/strict'
import {probe,rig,lokal,nah,V} from './animationsprobe.mjs'
import {config,groups,waehleTeil,setConfig,validConfig,capacity} from '../ausruestung.js'
import {aufsatzLaenge,laufDelta,laserOffset} from '../arms-punkte.js'
import {modell100} from '../arms-100-daten.js'
import {neu112} from '../arsenal112-profile.js'
import {loadTypes} from '../munition.js'
import {decodeProfiles} from '../werkstatt-profil.js'
import {entwurf,vorlage} from '../werkstatt-vorschlag.js'

let teile=0,entwuerfe=0,achsen=0,strahlen=0,magazine=0
function sichtbar(obj,name){
 const aktiv=[]
 obj.traverseVisible(o=>{if(o.name===name)aktiv.push(o)})
 assert.equal(aktiv.length,1,obj.name+' '+name)
 return aktiv[0]
}
function freieBahn(p,laser,flaechen){
 const dir=new V(0,0,-1).transformDirection(laser.matrixWorld)
 for(const [y,z] of p.g.laser==='combo'?[[0,-4],[-27,-20]]:[[0,p.g.laser==='light'?-20:-4]]){
  const ray=new THREE.Raycaster(laser.localToWorld(new V(0,y,z)),dir)
  const hit=ray.intersectObjects(flaechen)[0]
  assert(!hit,p.id+' '+p.g.gehaeuse+' verdeckt durch '+hit?.object.parent.name)
  strahlen++
 }
}
function magazinPruefen(p,flaechen){
 if(!p.b.getObjectByName('Magazin · standard'))return
 const m=sichtbar(p.b,'Magazin · '+p.g.magazine)
 const mitte=new THREE.Box3().setFromObject(m).getCenter(new V())
 // Auch an der Seite und auf dem Gehäuse montierte Magazine müssen
 // von mindestens einer Seite des Modells aus zu sehen sein.
 const aussen=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0]].some(v=>{
  const dir=new V(...v).transformDirection(p.b.matrixWorld)
  const ray=new THREE.Raycaster(mitte.clone().addScaledVector(dir,-2),dir)
  const hit=ray.intersectObjects(flaechen)[0]
  return hit&&m.getObjectById(hit.object.id)
 })
 assert(aussen,p.id+' '+p.g.gehaeuse+' '+p.g.magazine)
 magazine++
}
function pruefe(id,c,vorlage=false){
 const p=probe(id,60,c)
 p.w.aim=1
 p.draw()
 const {b}=p
 b.updateWorldMatrix(true,true)
 const vorne=modell100[id].front+laufDelta(p.g)+aufsatzLaenge(p.g)
 const ziel=lokal(b.getObjectByName('Anker · Mündungsaufsatz'),b)
 nah(ziel.z,-vorne)
 nah(ziel.y,modell100[id].y)
 if(c.laser!=='none'){
  const laser=sichtbar(b,c.laser==='light'?'Lichtmodul':'Laser')
  const v=laserOffset(p.g),ort=lokal(laser,b)
  nah(ort.x,v.right*1000)
  nah(ort.y,modell100[id].y+v.up*1000)
  nah(ort.z,v.back*1000-vorne)
  if(c.laser==='combo')sichtbar(laser,'Kombimodul')
 }
 const flaechen=[]
 b.traverseVisible(o=>{
  assert(o.matrixWorld.elements.every(Number.isFinite),id+' '+o.name)
  if(o.isMesh&&o.geometry.attributes.paint&&o.material.visible)flaechen.push(o)
 })
 assert(flaechen.length,id)
 if(vorlage)magazinPruefen(p,flaechen)
 if(c.laser!=='none')freieBahn(p,sichtbar(b,c.laser==='light'?'Lichtmodul':'Laser'),flaechen)
 if(c.optic==='iron'){
  const r=new THREE.Raycaster()
  r.setFromCamera({x:0,y:0},rig.camera)
  const hit=r.intersectObjects(flaechen)[0]
  assert.equal(hit?.object.parent.name,undefined,id+' '+[c.gehaeuse,c.barrel,c.laser].join(' '))
  achsen++
 }
 return p
}
for(const id of neu112){
 const basis=config({id}),felder=groups({id,...basis})
 const werte=k=>felder.find(f=>f.key===k).options.map(o=>o.value)
 assert.deepEqual(werte('gehaeuse'),['none','klassik112','modern112','frei112','kitmodern','kittaktik'])
 assert.deepEqual(werte('laser'),['none','on','light','combo'])
 assert(werte('barrel').length>=3)
 assert(werte('grip').includes('struktur'))
 for(const feld of felder){
  assert.equal(new Set(werte(feld.key)).size,feld.options.length)
  for(const {value,label,disabled} of feld.options){
   assert(label&&!label.includes('undefined'),id+' '+feld.key)
   const c=waehleTeil({id,...basis},feld.key,value)
   assert.equal(validConfig({id},null,c),!disabled,id+' '+feld.key+' '+value)
   assert(capacity({id,...c})>0)
   teile++
  }
 }
 for(const art of [false,true,'frei','kitmodern','kittaktik']){
  const v=vorlage(id,art),mods=entwurf(id,null,art)
  if(art){
   assert(v.load&&loadTypes(id).includes(v.load),id+' '+v.load)
   assert.equal(v.load,mods.load)
  }
  const profil={[id]:mods}
  assert.deepEqual(decodeProfiles({version:9,mods:structuredClone(profil)}),profil)
  const p=pruefe(id,mods.config,true)
  const kit=art==='kitmodern'||art==='kittaktik'
  if(kit)assert.equal(sichtbar(p.b,'Kit-Riegel').parent.name,'Kit-Schieberführung')
  else sichtbar(p.b,'Gehäuse · '+v.name)
  setConfig(p.g,basis)
  p.draw()
  sichtbar(p.b,'Seriengehäuse')
  p.b.traverseVisible(o=>assert(!o.name.startsWith('Gehäuse · ')&&!['Vierlauf · Kippwangen','Doppelröhre · Verbindungsstege'].includes(o.name)))
  entwuerfe++
 }
 for(const gehaeuse of werte('gehaeuse')){
  for(const barrel of werte('barrel')){
   const start={id,...basis,gehaeuse,laser:'combo'}
   const mund=groups(start).find(f=>f.key==='muzzle')?.options.filter(o=>!o.disabled).at(-1)
   const c=waehleTeil({...start,muzzle:mund?.value??'standard'},'barrel',barrel)
   const p=pruefe(id,c)
   if(id==='cop357'){
    const block=sichtbar(p.b,'Vierlaufblock')
    sichtbar(block,'Laser')
    if(barrel==='long')sichtbar(block,'Verlängerter Lauf')
   }
   if(id==='neostead')sichtbar(sichtbar(p.b,'Kipplager'),'Laser')
  }
 }
}
console.log({entwuerfe,teile,achsen,strahlen,magazine})
