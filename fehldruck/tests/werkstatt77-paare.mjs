// Alle erlaubten Magazinformen am Paar. Die freigewordene Hand muss
// jeweils auf der nahen Seite des Kastens greifen. Auch ein weit vor
// der Mündung vorbeischwenkender Partner darf die Schussachse nicht kreuzen.
import assert from 'node:assert/strict'
import './swiss-three.mjs'
import {teilboxen} from './werkstatt-kontakt.mjs'
import {config,groups,validConfig,canPair,waehleTeil} from '../ausruestung.js'
import {modelle} from '../werkstatt-suche.js'
import {vorfuehrung} from '../werkstatt-probe.js'
import {schiessstand} from '../progress.js'
import {current} from '../weapons.js'
import {laufspitze} from '../muendungsbild.js'
globalThis.document={createElement:()=>({getContext:()=>new Proxy({},{get:()=>()=>{}})})}
const {createArms}=await import('../arms.js')
const rig=createArms({vorladen:false}),renderer={domElement:{width:854,height:480},compile(){}}
const {Vector3,Raycaster}=THREE
const strahl=new Raycaster(),richtung=new Vector3(),fehler=new Set()
const haende=['L','R'].map(h=>rig.scene.getObjectByName('Hand-'+h))
const ids=process.argv.length>2?process.argv.slice(2):modelle.filter(canPair)
let eng=0,aufbauten=0,achsen=0,kontakte=0,bilder=0,seiten=0
function fest(a){
 const teile=[]
 a.body.traverseVisible(o=>{
  if(o.geometry?.attributes.paint&&!o.material.defines?.INK)teile.push(o)
 })
 return teile
}
function pruefen(a,b,name){
 const ziel=fest(b),p=a.body.localToWorld(laufspitze(a,0))
 strahl.set(p,a.body.getWorldDirection(richtung).negate())
 if(strahl.intersectObjects(ziel,false).length)fehler.add(name+' Schussachse')
 achsen++
 return ziel.map(o=>{
  if(!o.geometry.boundingBox)o.geometry.computeBoundingBox()
  return {obj:o,box:o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld)}
 })
}
// Die Mündungen können im Bild aneinander vorbeischwingen. Getrennt
// nach Bauteil auch den Höhen- und Tiefenversatz beider Seiten prüfen.
function kreuzung(links,rechts,name){
 const rand=Math.max(...links.map(a=>a.box.max.x))
 for(const r of rechts){
  if(r.box.min.x>=rand)continue
  for(const l of links){
   if(!l.box.intersectsBox(r.box))continue
   eng++
   const stuecke=t=>t.teile??=teilboxen(t.obj).map(b=>b.clone().applyMatrix4(t.obj.matrixWorld))
   for(const lp of stuecke(l)){
    if(!lp.intersectsBox(r.box))continue
    if(!stuecke(r).some(rp=>lp.intersectsBox(rp)))continue
    fehler.add(name+' Kollision '+l.obj.parent.name+' '+r.obj.parent.name)
    return
   }
  }
 }
}
for(const id of ids){
 const basis={id,...config({id})}
 const paar={id,...waehleTeil(basis,'akimbo',true)}
 const werte=groups(paar).find(o=>o.key==='magazine')?.options??[{value:paar.magazine}]
 for(const {value,disabled} of werte){
  if(disabled)continue
  const c=value===paar.magazine?config(paar):waehleTeil(paar,'magazine',value)
  if(!validConfig(basis,null,c)||!c.akimbo||c.magazine!==value)continue
  const profil={config:c},g=current(schiessstand(id,{[id]:profil}).w)
  assert(g.akimbo&&g.magazine===value,id)
  aufbauten++
  for(const art of ['shot','reload','inspect','aim']){
   const f=vorfuehrung(g,profil,art,art==='reload'?'leer':undefined)
   const aufbau=[id,value,art].join('/')
   const marken=f.ablauf().marken
   const phasen=art==='inspect'?[.15,.23,.32,.35,.38,.4,.425,.45,.475,.5,.53,.57,.65,.69,.76,1]:[.45,1]
   for(const m of [...marken.filter(o=>['insert','shot'].includes(o.art)),...phasen.map(u=>({zeit:f.dauer*u}))]){
    const s=f.zeige(m.zeit)
    for(const hoch of [false,true]){
     const name=aufbau+(hoch?' hoch':' quer')
     Object.assign(renderer.domElement,hoch?{width:360,height:740}:{width:854,height:480})
     const [r,l]=rig.probe(renderer,s,{low:true})
     bilder++
     if(m.art==='insert'){
      const i=+(m.hand==='L'),a=i?l:r
      if(!a.mag)continue
      const teil=a.spare.visible?a.spare:a.mag
      const p=teil.worldToLocal(haende[i].getWorldPosition(new Vector3()))
      const [x,y,z]=a.magHold
      if(!teil.visible||p.x*a.side>=0||p.distanceTo(new Vector3(-a.side*Math.abs(x),y,z))>=20)
       fehler.add(name+' '+m.hand+' Handposition')
      kontakte++
     }
     if(!r.body.visible||!l.body.visible)continue
     kreuzung(pruefen(r,l,name),pruefen(l,r,name),name+' '+(m.zeit/f.dauer).toFixed(2))
     seiten++
    }
   }
  }
 }
}
console.log({paare:ids.length,aufbauten,bilder,kontakte,achsen,seiten,eng,fehler:[...fehler].slice(0,50),betroffen:[...new Set([...fehler].map(s=>s.split("/")[0]))],anzahl:fehler.size})
if(ids.length===43)assert(aufbauten>=174&&kontakte>=620&&achsen>12000)
assert.equal(fehler.size,0)
