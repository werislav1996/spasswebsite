// Im Archiv speichert die Kopie auch die gewählten Zähne, Klingen und
// Griffstücke. Der Startpunkt liegt fest, ein Rücksprung braucht kein dt.
import {laufspitze} from './muendungsbild.js'
import {hakenweg} from './arms-flug136.js'

export function werkstattFlug(szene){
 const T=globalThis.THREE
 const von=new T.Vector3(),bis=new T.Vector3(),richtung=new T.Vector3()
 const rotation=new T.Quaternion(),gruppe=new T.Group()
 const leine=new T.Line(new T.BufferGeometry().setFromPoints([von,bis]),new T.LineBasicMaterial({color:0x956637}))
 leine.frustumCulled=false
 gruppe.visible=leine.visible=false
 szene.add(gruppe,leine)
 let hand,ab,beil,krallen
 function leeren(){
  gruppe.clear()
  gruppe.visible=leine.visible=false
  hand=null
 }
 function vorbereiten(a,marken){
  beil=a.id==='tomahawk'
  if(!beil&&a.id!=='gaemse')return
  const m=marken.find(k=>k.art===(beil?'wurf':'shot'))
  if(!m)return
  ab=m.zeit
  hand=a
  const quelle=beil?a.neu.beil:a.neu.haken
  const kopie=quelle.clone()
  kopie.visible=true
  kopie.position.set(0,beil?-98:0,beil?23:0)
  kopie.rotation.set(0,0,0)
  gruppe.add(kopie)
  krallen=kopie.children.filter(k=>k.name==='Greifer')
  a.body.getWorldQuaternion(rotation)
  richtung.set(0,0,-1).applyQuaternion(rotation)
  if(beil)a.body.localToWorld(von.set(-129,41,-243))
  else a.body.localToWorld(von.copy(laufspitze(a)))
 }
 function bild(t){
  if(!hand)return false
  const u=t-ab
  gruppe.visible=beil?u>=.06&&u<.31:u>=.02&&u<.39
  leine.visible=gruppe.visible&&!beil
  if(!gruppe.visible)return false
  gruppe.quaternion.copy(rotation)
  if(beil){
   // Derselbe Drall und dieselbe Schwerkraft wie beim freien Wurf.
   const dt=u-.06
   gruppe.position.copy(von).addScaledVector(richtung,24000*dt)
   gruppe.position.y+=660*dt-6000*dt*dt
   gruppe.rotateX(-19*u)
  }else{
   const d=hakenweg(u,false,true)
   bis.copy(von).addScaledVector(richtung,490+11510*d)
   gruppe.position.copy(bis)
   const winkel=.42*(1-d)-.32*Math.max(0,(d-.71)/.29)
   krallen.forEach((arm,j)=>{arm.rotation.y=j?-winkel:winkel})
   const p=hand.body.localToWorld(laufspitze(hand))
   const pos=leine.geometry.attributes.position
   pos.setXYZ(0,p.x,p.y,p.z)
   pos.setXYZ(1,bis.x,bis.y,bis.z)
   pos.needsUpdate=true
  }
  return true
 }
 return {bild,leeren,vorbereiten}
}
