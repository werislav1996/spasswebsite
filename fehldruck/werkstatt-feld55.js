import {stellung142} from './anzeige142.js'
import {laufspitze} from './muendungsbild.js'

// Die Werkstatt verwendet Modellmillimeter und hat keine Weltkamera.
// Die beiden Strahlen folgen der animierten Düse bzw. dem Laserkopf.
// Alle Positionen sind aus der Clipzeit reproduzierbar, auch rückwärts.
export function feldbild55(szene){
 const T=globalThis.THREE
 let laser,strahl,punkt,schaum,stand,stellung
 const tropfen=new T.Object3D()
 function leeren(){
  if(laser)laser.visible=false
  if(schaum)schaum.visible=false
  if(stand)stand.visible=false
 }
 function bild(s,a,hand){
  leeren()
  if(hand&&s.turm142&&(!s.w.aufbau142||s.t-s.w.aufbau142.start>=.49)){
   // Die Handkamera zeigt das Funkgerät. Hinter der abgesenkten Waffe
   // steht das echte Feldmodell mit allen montierten Teilen und Gurt.
   if(!stand){
    stand=new T.Group()
    stand.name='Geschütz auf Stativ'
    stand.scale.setScalar(1000)
    stand.add(new T.AmbientLight(0xfff8eb,1.42))
    szene.add(stand)
    stellung=stellung142(stand)
   }
   stand.visible=true
   stand.position.set(-1000*s.p.x-470,420-1000*s.p.eye,-1000*s.p.z-1660)
   stellung(s)
   return true
  }
  if(a?.id==='alpenblick'&&s.w.laser142!=null&&s.w.punkt142){
   if(!laser){
    laser=new T.Group()
    laser.name='Zielstrahl Alpenblick'
    strahl=new T.Mesh(new T.CylinderGeometry(1,.57,1,8),new T.MeshBasicMaterial({color:0xff2936,transparent:true,depthWrite:false}))
    strahl.rotation.x=-Math.PI/2
    punkt=new T.Mesh(new T.SphereGeometry(3.1,8,6),new T.MeshBasicMaterial({color:0xff9486}))
    laser.add(strahl,punkt)
    szene.add(laser)
   }
   a.neu.laser142.getWorldPosition(laser.position)
   a.neu.laser142.getWorldQuaternion(laser.quaternion)
   const fest=s.w.punkt142.fest
   strahl.material.opacity=fest?.97:.59+.18*Math.sin(42*s.t)
   punkt.scale.setScalar(fest?1.2:.76)
   strahl.scale.y=hand?2400:1250
   strahl.position.z=-strahl.scale.y/2
   laser.visible=true
   return true
  }
  if(a?.id!=='gletscher')return false
  const alter=s.t-s.w.pulses.at(-1)?.time
  if(!(alter>=0&&alter<.155))return false
  if(!schaum){
   schaum=new T.InstancedMesh(new T.IcosahedronGeometry(1,1),new T.MeshBasicMaterial(),36)
   schaum.name='Schaumstrahl Gletscher'
   schaum.frustumCulled=false
   const farbe=new T.Color()
   for(let i=0;i<schaum.count;i++)schaum.setColorAt(i,farbe.setHex([0xfffbe0,0xf0ebbc,0xd5d7ac][i%3]))
   szene.add(schaum)
  }
  schaum.visible=true
  schaum.position.copy(a.body.localToWorld(laufspitze(a)))
  a.body.getWorldQuaternion(schaum.quaternion)
  const ab=Math.max(0,(alter-.08)/.075)
  for(let i=0;i<schaum.count;i++){
   const u=i?(i-1+s.t*56%1)/(schaum.count-1):0
   const weit=7+u*59,weg=ab+(1-ab)*u
   const r=(12+23*u)*(1+.16*Math.cos(i*5))*(1-ab)
   tropfen.position.set(u*weit*Math.sin(i*13),u*weit*Math.cos(i*17)-66*weg*weg,-18-weg*1140)
   tropfen.scale.set(r,.91*r,1.83*r)
   tropfen.updateMatrix()
   schaum.setMatrixAt(i,tropfen.matrix)
  }
  schaum.instanceMatrix.needsUpdate=true
  return true
 }
 return {bild,leeren}
}
