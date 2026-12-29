// Gleiche Anbauteile pro Waffe. Auch nach dem Wechsel zum Kit und zurück
// darf nur die gewählte Schale mit ihrem beweglichen Einsatz übrig bleiben.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {neu136} from '../arsenal136.js'
import {config,waehleTeil} from '../ausruestung.js'
import {getrennt} from './werkstatt-kontakt.mjs'
globalThis.document={createElement:()=>({getContext:()=>({fillText(){},drawImage(){}})})}
const {benchModel}=await import('../arms.js')
const lager={
 chronos:['Schlittenauflage','slide'],gaemse:['Windennabe','Seilwinde'],
 javelin:['Rohrmanschette','Laufgruppe'],intervention:['Rändelkranz','Nullpunkt'],
 tomahawk:['Schlittenwangen','slide'],billard:['Kippauflage','Granatkammer'],
 hornisse:['Monitorfassung','Flugmonitor'],m2:['Deckelsteg','Gehäusedeckel']
}
function geometrie(o){
 const m=o.children.filter(k=>k.geometry?.attributes.paint&&!k.material.defines?.INK)
 assert.equal(m.length,1,o.name)
 return m[0].geometry
}
// Rastere die tatsächliche Seitenkontur im lokalen Millimeterraster.
// Eine neue Lackierung oder anders sortierte Dreiecke ändern sie nicht.
function kontur(geo){
 const bild=new Set(),p=geo.attributes.position
 for(let i=0;i<geo.index.count;i+=3){
  const [a,b,c]=[i,i+1,i+2].map(j=>geo.index.getX(j))
  const za=p.getZ(a),zb=p.getZ(b),zc=p.getZ(c),ya=p.getY(a),yb=p.getY(b),yc=p.getY(c)
  const dz=zb-za,dy=yb-ya,vz=zc-za,vy=yc-ya,det=dz*vy-dy*vz
  if(Math.abs(det)<.001)continue
  const z0=Math.ceil(Math.min(za,zb,zc)),z1=Math.max(za,zb,zc)
  const y0=Math.ceil(Math.min(ya,yb,yc)),y1=Math.max(ya,yb,yc)
  for(let z=z0;z<=z1;z++)for(let y=y0;y<=y1;y++){
   const u=((z-za)*vy-(y-ya)*vz)/det,v=((y-ya)*dz-(z-za)*dy)/det
   if(u>=0&&v>=0&&u+v<=1)bild.add(z*1024+y)
  }
 }
 return bild
}
let bilder=0,rahmen=0,dreiecke=0
const profile=['klassik112','modern112','frei112']
for(const id of neu136){
 const basis={id,...config({id})},ansichten=[],einsatz=[]
 const [name,gelenk]=lager[id]
 for(const key of ['none',...profile,'kitmodern','kittaktik','none']){
  const c=waehleTeil(basis,'gehaeuse',key),text=id+' '+key
  assert.equal(c.gehaeuse,key,text)
  const b=benchModel(id,{config:c}),wechsel=profile.includes(key)
  assert.equal(getrennt(b).length,1,text)
  const rahmenTeile=b.children[0].children.filter(o=>o.name==='Seriengehäuse'||o.name.startsWith('Gehäuse · '))
  assert.equal(rahmenTeile.length,1,text)
  const aktiv=b.getObjectByName(gelenk).children.filter(o=>o.name===name)
  assert.equal(aktiv.length,wechsel?1:0,text)
  bilder++
  if(!wechsel&&ansichten.length)continue
  const fest=geometrie(rahmenTeile[0]),form=kontur(fest)
  for(const vorlage of ansichten){
   let gleich=0
   for(const pixel of form)if(vorlage.has(pixel))gleich++
   const unterschied=1-gleich/(form.size+vorlage.size-gleich)
   assert(unterschied>.05,text+' zu ähnliche Seitenansicht '+unterschied)
  }
  ansichten.push(form)
  if(!wechsel)continue
  const teil=geometrie(aktiv[0]),pos=teil.attributes.position.array
  const daten=Buffer.from(pos.buffer,pos.byteOffset,pos.byteLength)
  assert(!einsatz.some(d=>d.equals(daten)),text+' '+name)
  einsatz.push(daten)
  dreiecke=Math.max(dreiecke,(fest.index.count+teil.index.count)/3)
  rahmen++
 }
}
assert.equal(rahmen,24)
console.log({waffen:neu136.length,bilder,rahmen,maxDreiecke:dreiecke})
