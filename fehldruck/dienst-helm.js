import {clamp,vec,wall} from './space.js'
import {floorAt} from './layout.js'

const T=globalThis.THREE,schwerkraft=9.81
const flug=new WeakMap(),lage=new T.Quaternion(),drehung=new T.Euler()

// Der besondere Erstkontakt ergänzt die vorhandene Trefferpose. Der Hals
// reagiert vor dem Schultergurt. Nachbrand und Flächentreffer haben kein Zeitfenster.
export function kopfreaktion(r,e,t,quer,vor,seite){
 const {head,body,limbs}=r
 head.position.set(0,.77,0)
 for(const {arm} of limbs)arm.position.y=.535
 const alter=.32-(e.kopfBis-t)
 if(!(alter>=0&&alter<.32))return
 const brand=e.kopfArt==='brand',druck=e.kopfArt==='explosiv'
 const zucken=Math.sin(Math.PI*Math.pow(alter/.32,.58))
 const nachlauf=Math.sin(Math.PI*clamp((alter-.034)/.286))
 const seitlich=quer*.8+seite*.2
 const zug=brand?.024:druck?.046:.035
 head.position.set(zug*seitlich*zucken,.77-(brand?.031:.014)*zucken,zug*vor*zucken)
 head.rotation.x=clamp(head.rotation.x+(brand?.35:.29*vor)*zucken,-.86,.72)
 head.rotation.y+=(brand?.38*seite:.21*seitlich)*zucken
 head.rotation.z-=(druck?.35:brand?.19:.25)*seitlich*zucken
 body.rotation.z-=(druck?.14:.075)*seitlich*nachlauf
 body.rotation.x+=(brand?.105:.09*vor)*nachlauf
 for(const {arm,side} of limbs){
  arm.position.y+=nachlauf*(brand?.052:druck?.039:.023)*(1+.43*side*seitlich)
 }
}

// Startlage und freie Flugstrecke werden nur beim Abwurf erfasst. Dreht
// sich die Wache danach oder fällt sie, dreht sich der Helm nicht mit.
function abwurf(r,e,s,alter){
 const start=r.head.getWorldPosition(new T.Vector3()),ausrichtung=r.head.getWorldQuaternion(new T.Quaternion())
 if(alter>.09)start.set(e.x,e.y+1.65-(e.duck||0),e.z)
 const richtung=vec((e.impactYaw??e.yaw)+(e.direction||1)*.41)
 const tempo=e.kopfArt==='explosiv'?2.56:1.91
 let hoch=2.81,weg=tempo*1.16,boden=e.y
 if(s){
  const frei=wall(s,start,richtung,weg+.22)
  weg=Math.max(0,frei.d-.22)
  const decke=wall(s,start,{x:0,y:1,z:0},.72)
  hoch=Math.min(hoch,Math.sqrt(2*schwerkraft*Math.max(0,decke.d-.24)))
  const x=start.x+richtung.x*weg,z=start.z+richtung.z*weg
  boden=floorAt(x,z,e.y,s)
  // Ein Koffer oder eine niedrige Mauer kann den Helm vor dem Boden auffangen.
  const ab=wall(s,{x,y:start.y,z},{x:0,y:-1,z:0},Math.max(0,start.y-boden))
  if(ab.body)boden=Math.max(boden,ab.at.y)
 }
 const h=Math.max(0,start.y-boden-.22)
 const kontakt=(hoch+Math.sqrt(hoch*hoch+2*schwerkraft*h))/schwerkraft
 const sprung=Math.max(0,(schwerkraft*kontakt-hoch)*.21)
 return {at:e.helmAb,start,ausrichtung,richtung,tempo,hoch,weg,kontakt,sprung,boden}
}
export function helmflug(r,e,t,s,optionen){
 const {helm,head}=r,alter=t-e.helmAb
 if(!e.helmetOff||alter<0){
  helm.visible=true
  helm.position.set(0,0,0)
  helm.quaternion.identity()
  helm.scale.setScalar(1)
  return
 }
 helm.visible=alter<2.25
 if(!helm.visible)return
 let q=flug.get(e)
 if(!q||q.at!==e.helmAb){
  q=abwurf(r,e,s,alter)
  flug.set(e,q)
 }
 const {start,ausrichtung,richtung,tempo,hoch,weg,kontakt,sprung,boden}=q
 const nach=clamp(alter-kontakt,0,2*sprung/schwerkraft)
 const strecke=Math.min(weg,tempo*(Math.min(alter,kontakt)+nach*.34))
 helm.position.copy(start).addScaledVector(richtung,strecke)
 helm.position.y=alter<kontakt?start.y+hoch*alter-.5*schwerkraft*alter*alter:
  boden+.22+sprung*nach-.5*schwerkraft*nach*nach
 head.worldToLocal(helm.position)
 const spin=(Math.min(alter,kontakt)+nach*.53)*(optionen.motion?1.3:6.7)
 head.getWorldQuaternion(helm.quaternion).invert().multiply(ausrichtung)
 helm.quaternion.multiply(lage.setFromEuler(drehung.set(spin,.39*spin,-.61*spin)))
 helm.scale.setScalar(clamp((2.25-alter)/.22))
}
