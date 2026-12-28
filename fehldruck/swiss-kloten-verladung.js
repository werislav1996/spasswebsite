import {dist,eyes,angle,face,wall,clear,sound} from './space.js'

// Der Browser ergänzt die Sichtprobe um sein aktuelles Sichtfeld samt
// Waffenzoom. Im Spielstand bleibt nur die bereits erfolgte Entdeckung.
const optik=new WeakMap()
export function klotenBlick(s,projektion,format,fov,bildtakt=true){
 const q=optik.get(s)
 if(!q||q.format!==format||q.fov!==fov)optik.set(s,{projektion,format,fov,bildtakt})
 else q.bildtakt=bildtakt
}

// Beide Seiten derselben Stellwand. Die Funkgeräte sind an den Stürzen
// der zwei Einfahrten montiert. Das dritte steht am Dispositionspult.
export const stellwand={x:201.6,z:233.5,y:2.09,w:.26,h:3.14,d:5.72}
export const sperrgut={x:-120.98,y:7.86,z:-55.92,w:3.08,h:1.6,d:.38}
export const bandfunk={x:15.3,y:1.98,z:-2.61}
export const funk=[{x:185.77,y:3.46,z:245.6},{x:207.5,y:3.46,z:239.77},{x:211,y:2.045,z:254.86}]

export function erkenntKulisse(s,m){
 const a=eyes(s.p),b=m.studiowand
 if(!b||dist(a,b)>38||Math.abs(a.y-b.y)>4)return false
 const seite=Math.sign(a.x-b.x),bild=optik.get(s)
 const sichtbar=bild?.projektion(s,bild.format,bild.fov)
 // Beide Druckseiten lesen von links nach rechts. Auf der 378 Einheiten
 // breiten Vorlage liegen R und 7 bei u=49 und u=179. Eine freie Sicht
 // nur auf das Kreuz am rechten Rand genügt am Westtor noch nicht.
 for(const u of [49,179]){
  const v={x:b.x+seite*b.w/2,y:b.y+.16,z:b.z+seite*(.5-u/378)*(b.d-.08)}
  const l=dist(a,v)
  if(sichtbar&&!sichtbar(v)||(a.x-v.x)*seite<l*.23||Math.abs(angle(face(a,v)-s.p.yaw))>.73||
     Math.abs(Math.atan2(v.y-a.y,l)-s.p.pitch)>.48)return false
  const d=Math.hypot(l,v.y-a.y)
  const hit=wall(s,a,{x:(v.x-a.x)/d,y:(v.y-a.y)/d,z:(v.z-a.z)/d},d+.04,undefined,true).body
  if(hit!==b&&hit?.id!==b.id)return false
 }
 return true
}
export const übernahmeFrei=sw=>sw.evidence&&sw.abfahrt!=null&&sw.fluchtweg>=.15

// Der HUD liest beim Fortsetzen das noch laufende Zeitfenster. Weder
// Pause noch ein erneuter Aufbau der Anzeige erzeugen ein neues Ereignis.
const sichtText='Die Kulisse aus der Sendung · der Produktionsleiter sitzt im schwarzen Wagen.'
const funkText='Verladefunk · «R17 am Tor. Produktionsleiter im schwarzen Wagen!»'
const fluchtText='Der schwarze Wagen fährt Richtung Luzern. Geländewagen übernehmen.'
const lesedauer=2.45
export function verladeHinweis(s){
 const {sw,t}=s
 if(sw?.n!==2||!sw.evidence)return
 if(sw.abfahrt!=null)return t-sw.abfahrt<3.5?fluchtText:undefined
 if(sw.kulisseAb!=null&&t-sw.kulisseAb<3.4)return sw.verladefunk?funkText:sichtText
}

export function klotenBeleg(s,m,emit){
 const {sw,p}=s,N=m.nodes
 if(!sw.fracht&&(dist(p,N.Frachtannahme)<66||dist(p,N.Motorenprüfung)<24))sw.fracht=true
 if(!sw.evidence){
  // Zwischen zwei Bildern können mehrere Blickwechsel stattfinden.
  // Nur die letzte Blickrichtung des Bildes erreicht den Bildschirm.
  if(optik.get(s)?.bildtakt===false)return
  const sicht=erkenntKulisse(s,m)
  const ort=!sicht&&funk.find(v=>dist(v,p)<8.4&&clear(s,eyes(p),v,.02))
  if(!sicht&&!ort)return
  sw.evidence=true
  sw.kulisseAb=s.t
  sw.verladefunk=!sicht
  emit({type:'hint',text:verladeHinweis(s),duration:3.4,kloten:'kulisse'})
  sound(emit,sicht?'camera':'radio',sicht?undefined:ort)
  if(sw.verkehr)sound(emit,'gateOpen',{x:215,y:1.4,z:230})
  return
 }
 if(sw.abfahrt!=null||s.t-(sw.kulisseAb??-3)<lesedauer||dist(p,N.Fahrzeughalle)>=17.75)return
 if(!clear(s,eyes(p),{x:206,y:1.57,z:260.18},.2,true))return
 sw.abfahrt=s.t
 sw.fluchtweg=0
 emit({type:'hint',text:fluchtText,duration:3.5,kloten:'abfahrt'})
 sound(emit,'gateOpen',{x:206,y:3.87,z:274})
}

export function klotenZiel(s,m,q){
 const {p,sw}=s,N=m.nodes
 let {next,name}=q
 if(p.x>=104&&p.x<203&&p.z>69&&p.z<94){
  next=p.x<132?N.Standplatz:p.x<178?N.Flieger:N.Vorfeld
  name=next.name
 }
 if(p.x>=247&&p.x<281&&p.z<=64.5){
  next=N.Serviceweg
  name=next.name
 }
 const text=sw.abfahrt!=null?'Den Geländewagen übernehmen':sw.evidence?'Zur Fahrzeughalle':'R17 zur Verladung folgen'
 const hinweis=name&&!text.endsWith(name)?text+' · '+name:text
 return [hinweis,[next.x,next.y+1.14,next.z],name]
}
