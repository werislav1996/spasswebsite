// Übergang von der Handkamera ins metrische Weltmodell. Die Drehung
// beginnt am Schwerpunkt des Beils, der Haken zieht die Leine hinter sich.
import {group,bake,rod,barrel,steel,iron,coal,ring,brass} from './arms-mesh.js'
import {beil41,klaue41} from './arms-teile41.js'
import {clamp,eyes,vec,add} from './space.js'
import {current,muzzle} from './weapons.js'

export function hakenweg(zeit,ein,leer){
 if(ein)return 1-clamp(zeit/.14)
 if(leer&&zeit>.12)return 1-clamp((zeit-.12)/.27)
 return clamp((zeit-.02)/.065)
}
function greifer(g){
 const q=group()
 q.name='Gämse · Flugmodell'
 barrel(q,steel,0,9,11,114)
 for(const z of [27,46,58])ring(q,brass,0,0,z,12,2)
 for(const s of [-1,1]){
  const arm=group(q,0,0,-35)
  arm.name='Flugklaue'
  rod(arm,coal,[0,0,0],[s*47,0,18],9)
  rod(arm,steel,[s*47,0,18],[s*36,0,54],7)
  klaue41(arm,s,g.extra)
  if(g.beschlag==='haken'){
   rod(q,iron,[0,0,-35],[0,s*41,-19],7)
   rod(q,steel,[0,s*41,-19],[0,s*26,11],6)
  }
 }
 q.scale.setScalar(.001)
 return {q:bake(q),arme:q.children.filter(k=>k.name==='Flugklaue')}
}
function axt(g){
 const q=group()
 q.name='Tomahawk · Flugmodell'
 const b=group(q,0,-98,23)
 beil41(b,g)
 q.scale.setScalar(.001)
 return {q:bake(q)}
}

// Nur benutzte Varianten aufbauen. Inaktive Wurfmodelle bleiben ganz
// ausserhalb des Szenengraphen, auch nach dem Laden eines Checkpoints.
function lager(root,bau){
 const teile=new Map()
 let aktiv
 return (key,g)=>{
  if(!teile.has(key)&&g)teile.set(key,bau(g))
  const neu=teile.get(key)
  if(neu!==aktiv){
   aktiv?.q.removeFromParent()
   if(neu)root.add(neu.q)
   aktiv=neu
  }
  return aktiv
 }
}
export function flugmodelle136(root){
 const haken=lager(root,greifer),beil=lager(root,axt)
 const vorne=new THREE.Vector3(0,0,-1),richtung=new THREE.Vector3()
 const hinten=new THREE.Vector3(),mitte=new THREE.Vector3()
 function seil(s,r,ein,line,austritt){
  const zeit=s.t-r.start,leer=r.art==='leer'
  if(ein?zeit>=.14:zeit<.02||leer&&zeit>=.39){haken();return}
  const g=s.w.slots[r.slot]??s.w.slots.find(k=>k?.id==='gaemse')
  if(g?.id!=='gaemse'){haken();return}
  const {q,arme}=haken(g.extra+'|'+g.beschlag,g)
  const origin=current(s.w)===g?muzzle(s):add(eyes(s.p),vec(s.p.yaw-.63,-.65),.42)
  const von=austritt?.({item:'gaemse',origin})??origin
  richtung.subVectors(r.ziel,von)
  const d=richtung.length()
  if(d<.001){haken();return}
  richtung.multiplyScalar(1/d)
  // Je 49 cm vor dem Lauf übernimmt das Modell der anderen Kamera.
  const u=hakenweg(zeit,ein,leer)
  const weg=Math.min(d,.49)+(d-Math.min(d,.49))*u
  q.position.copy(von).addScaledVector(richtung,weg)
  q.quaternion.setFromUnitVectors(vorne,richtung)
  const winkel=.42*(1-u)-.32*clamp((u-.71)/.29)
  arme[0].rotation.y=winkel
  arme[1].rotation.y=-winkel
  hinten.copy(q.position).addScaledVector(richtung,-.061)
  mitte.lerpVectors(von,hinten,.5)
  mitte.y-=Math.min(.3,.012*weg)*(1-u*.81)
  line(von,mitte,.014,0x4b4334)
  line(mitte,hinten,.012,0xbfa478)
 }
 function update(s,line,austritt,leuchten){
  const r=s.w?.seil136,e=s.w?.einholen136,b=s.beil136
  if(r||e)seil(s,r||e,!r,line,austritt)
  else haken()
  if(!b||!b.ruht&&s.t-b.start<.06){beil();return}
  const {q}=beil(b.extra+'|'+b.support,b)
  q.position.copy(b)
  if(b.ruht){
   if(b.holz138){
    // Die Schneide zeigt entlang des Wurfes, der Stiel bleibt vor der Fläche.
    const v=b.holz138
    q.rotation.set(Math.asin(Math.max(-1,Math.min(1,v.y))),Math.atan2(-v.x,-v.z),0,'YXZ')
    q.position.addScaledVector(v,-.044)
   }else q.rotation.set(-.32,0,Math.PI/2,'YXZ')
   leuchten(b)
  }else q.rotation.set(-(s.t-b.start)*19,Math.atan2(-b.vx,-b.vz),0,'YXZ')
 }
 return {update,reset(){haken();beil()}}
}
