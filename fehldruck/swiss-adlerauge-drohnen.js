// Zwei Kameras im selben Tal. Martins Körper bleibt für Dienst und Treffer am Pult.
import {angle,clamp,clear,dist,eyes,face,len,sound,vec,add} from './space.js'
import {aktiv} from './schwer.js'
import {aimHit} from './combat.js'
import {discardInput} from './fokus.js'
import {resetTrigger} from './weapons.js'
import {adlerBediener,adlerPult} from './swiss-adlerauge-karte.js'
import {talAbfangen,talKoerper} from './swiss-adlerauge-fahrzeuge.js'
import {eingabeart} from './eingabeart.js'

const namen=new Map([
 ['swiss13/apcWest','Panzerfahrzeug West'],['swiss13/apcOst','Panzerfahrzeug Ost'],
 ['swiss13/R2','Transportheli'],['swiss13/heliAngriff','Angriffsheli']
])
const bahnen=[
 {id:'droneWest',name:'Passstrasse',x:-24,y:66,z:-44,r:10,ziel:{x:-17,y:11.4,z:-89}},
 {id:'droneOst',name:'Ostportal',x:66,y:74,z:-56,r:12,ziel:{x:42,y:11.4,z:-87}}
]
export function drohnenOrt(wahl,t){
 const b=bahnen[wahl],a=t*(wahl?-.024:.021)+wahl
 return {x:b.x+b.r*Math.cos(a),y:b.y,z:b.z+b.r*Math.sin(a),yaw:a+(wahl?0:Math.PI),id:b.id,name:b.name}
}
export const neueDrohnen=()=>({ladungen:[2,2],wahl:0,aktiv:null,angriff:null})
export const amPult=s=>!!s.sw?.adlerauge?.drohnen?.aktiv
export const pultGriff=(s,opt)=>{
 const a=s.sw?.adlerauge?.drohnen?.aktiv
 return a?.hand&&!opt.motion&&s.t-a.ab<.14
}
export function drohnenBlick(s){
 if(!amPult(s))return null
 const {wahl,aktiv:a,angriff:q}=s.sw.adlerauge.drohnen
 const optik={fov:a.zoom?16:48,far:480}
 if(q)return {...q.ort,yaw:q.yaw,pitch:q.pitch,id:'sinkflug',...optik}
 return {...drohnenOrt(wahl,s.t),yaw:a.yaw,pitch:a.pitch,...optik}
}
export function pultAktion(s){
 const p=s.p
 if(amPult(s))return {key:'drohne',pos:adlerPult,text:'Zurück zum Gewehr'}
 if(s.sw?.n!==13||s.stage<3||s.stage>=6||!p.ground||s.transit||p.motion||s.held||
    len(p,adlerBediener)>1.1||p.z<1.67||Math.abs(angle(face(p,adlerPult)-p.yaw))>1.06||
    Math.abs(Math.atan2(adlerPult.y-eyes(p).y,dist(p,adlerPult))-p.pitch)>.92||
    !clear(s,eyes(p),adlerPult,.36))return null
 return {key:'drohne',pos:adlerPult,text:'Drohne übernehmen'}
}

// Der Eingabepuffer und die im Fokus vorgemerkten Impulse gehören zur alten Ansicht.
function wechseln(s,emit){
 resetTrigger(s.w);discardInput(s)
 emit({type:'sitzwechsel'})
 sound(emit,'camera',adlerPult)
}
function einschalten(s,emit){
 const d=s.sw.adlerauge.drohnen,b=drohnenOrt(d.wahl,s.t),ziel=bahnen[d.wahl].ziel
 d.aktiv={yaw:face(b,ziel),pitch:Math.atan2(ziel.y-b.y,dist(b,ziel)),zoom:false,
  ab:s.t,geraet:eingabeart,ziel:null,frei:0,grund:'Kein Fahrzeug im Ziel',gehalten:true}
 wechseln(s,emit)
}
export function uebernehmen(s,emit=()=>{}){
 if(amPult(s))return drohneZurueck(s,emit)
 if(!pultAktion(s))return false
 if(s.enemies.some(e=>aktiv(s,e)&&len(e,adlerBediener)<2.3&&clear(s,eyes(e),eyes(s.p)))){
  emit({type:'hint',text:'Angreifer am Pult · Nische sichern'});return true
 }
 const w=s.w
 if(s.pose||w.reload||w.install||w.switchUnder||w.outgoing||w.swing||w.contact||w.mode){
  emit({type:'hint',text:'Waffe zuerst bereit machen'});return true
 }
 if(s.sw.adlerauge.drohnen.angriff){emit({type:'hint',text:'Angriff läuft'});return true}
 s.p.speed=0;s.p.sprinting=false
 einschalten(s,emit)
 s.sw.adlerauge.drohnen.aktiv.hand=true
 return true
}
export function drohneZurueck(s,emit=()=>{}){
 if(!amPult(s))return false
 // Auch Eingabetreiber ohne Browserpuffer müssen den Abzug erst loslassen.
 if(s.sw.adlerauge.drohnen.aktiv.feuer)s.w.triggerLock=true
 s.sw.adlerauge.drohnen.aktiv=null
 s.sw.adlerauge.drohnen.angriff=null
 wechseln(s,emit)
 return true
}
export function schwenken(s,i){
 const {aktiv:a,angriff:q}=s.sw.adlerauge.drohnen
 a.feuer=!!i.fire
 if(q&&q.ende!==null)return
 a.zoom=!!i.aim
 // Zwischen Welttakten dürfen sich Eingaben aufsummieren. Die Ansicht folgt
 // im Flug ausschliesslich der tatsächlich geflogenen Richtung.
 const faktor=i.aim?.29:.79
 a.yaw=angle(a.yaw+(i.dx||0)*faktor)
 a.pitch=clamp(a.pitch+(i.dy||0)*faktor,-1.56,q?-.07:.17)
 if(q)a.yaw=angle(q.kurs+clamp(angle(a.yaw-q.kurs),-1.12,1.12))
}
export function kamerarauch(s,o,t){
 const v={x:t.x-o.x,y:t.y-o.y,z:t.z-o.z}
 const ll=v.x*v.x+v.y*v.y+v.z*v.z||1
 return s.clouds.some(q=>{
  const n=clamp(((q.x-o.x)*v.x+(q.y+.6-o.y)*v.y+(q.z-o.z)*v.z)/ll)
  return len(add(o,v,n),{...q,y:q.y+.6})<2.7
 })
}
function zugGefahr(liste,p){
 return liste.some(q=>(q.id==='wagen1'||q.id==='wagen2')&&
  Math.hypot(Math.max(0,Math.abs(q.x-p.x)-q.w/2),Math.max(0,Math.abs(q.z-p.z)-q.d/2),
   Math.max(0,Math.abs(q.y-p.y)-q.h/2))<5)
}
// Genau die erste vom Fadenkreuz getroffene Hülle kann eine Freigabe bekommen.
// Die Personenprüfung verwendet dieselbe Treffergeometrie wie das Gewehr.
export function drohnenZiel(s){
 const d=s.sw.adlerauge.drohnen
 if(!d.ladungen[d.wahl])return {grund:d.ladungen[1-d.wahl]?'Leer · Wechseln':'Leer · Zurück zum Gewehr'}
 const b=drohnenBlick(s),u=vec(b.yaw,b.pitch),treffer=aimHit(s,b,u,240)
 const k=treffer.body,id=k?.fahrzeug
 if(treffer.victim)return {grund:'Person · Gesperrt'}
 if(k?.kind==='werksbahn')return {grund:'Zug im Gefahrenbereich'}
 if(!namen.has(id))return {grund:id?'Transporter · Gesperrt':k&&!k.floor?'Verdeckt':'Kein Fahrzeug im Ziel'}
 const liste=talKoerper(s),v=liste.find(q=>q.id===id)
 if(!v?.aktiv)return {grund:'Fahrzeug ausser Gefecht'}
 if(kamerarauch(s,b,treffer.at))return {grund:'Verdeckt'}
 if(zugGefahr(liste,treffer.at))return {grund:'Zug im Gefahrenbereich'}
 return {id,grund:namen.get(id),entfernung:treffer.d}
}
// Die Freigabe bestimmt nur die anfängliche Flugdauer und die einzige
// zulässige Hülle. Danach ändern ausschliesslich Eingaben den Kurs.
function anflug(s,d,dt,emit){
 const q=d.angriff,a=d.aktiv
 if(q.ende!==null){
  if(s.t-q.ende>=.62)drohneZurueck(s,emit)
  return
 }
 function ende(ergebnis){
  q.ende=s.t
  q.ergebnis=ergebnis
 }
 const liste=talKoerper(s)
 if(!liste.some(v=>v.id===q.ziel&&v.aktiv))return ende('Ziel ausgefallen')
 const folge=1-Math.exp(-18*dt),schritt=dt*1.32
 const drehen=winkel=>clamp(winkel*folge,-schritt,schritt)
 q.yaw=angle(q.yaw+drehen(angle(a.yaw-q.yaw)))
 q.pitch+=drehen(a.pitch-q.pitch)
 const von=q.ort,u=vec(q.yaw,q.pitch)
 const hit=aimHit(s,von,u,Math.min(dt*q.tempo,Math.max(0,q.bis-s.t+dt)*q.tempo))
 q.ort=hit.at
 if(hit.victim)return ende('Person · gesperrt')
 if(zugGefahr(liste,q.ort))return ende('Zug · gesperrt')
 if(kamerarauch(s,von,q.ort))return ende('Sicht verloren')
 if(hit.body){
  if(hit.body.fahrzeug!==q.ziel)return ende(hit.body.fahrzeug?'Anderes Fahrzeug · gesperrt':'Verfehlt')
  // Vor der Wirkung abschliessen. Auch nachlaufende Eingaben können den
  // ersten Kontakt nicht wiederholen oder auf eine andere Hülle umlenken.
  ende('Treffer')
  if(!talAbfangen(s,q.ziel,emit))q.ergebnis='Ziel ausgefallen'
 }else if(s.t>=q.bis)ende('Verfehlt')
}
export function drohnenSchritt(s,i,dt,emit){
 const d=s.sw.adlerauge.drohnen,a=d.aktiv
 if(!a)return
 if(i.use||i.cancel||eingabeart!==a.geraet||s.mode!=='play'||s.stage<3||s.stage>=6||s.p.hurt>=a.ab){
  drohneZurueck(s,emit);return
 }
 if(d.angriff)return anflug(s,d,dt,emit)
 if(i.alt){d.wahl=1-d.wahl;einschalten(s,emit);return}
 const {id,grund,entfernung}=drohnenZiel(s)
 a.grund=grund
 a.frei=id&&id===a.ziel?Math.min(1,a.frei+dt/.35):0
 a.ziel=id||null
 const impuls=i.pressed&&!a.gehalten
 a.gehalten=!!i.fire
 if(!impuls||a.frei<1||!id)return
 const {x,y,z,yaw,pitch}=drohnenBlick(s)
 d.ladungen[d.wahl]--
 d.angriff={ziel:id,ab:s.t,bis:s.t+5.4,ende:null,ort:{x,y,z},kurs:yaw,yaw,pitch,tempo:entfernung/3.5}
 sound(emit,'latch',adlerPult)
}
// Erst nach der Rückkehr speichern. Keine Kamera oder offene Wirkung wiederbeleben.
export function pruefeDrohnen(s){
 const d=s.sw?.adlerauge?.drohnen
 return !!d&&Array.isArray(d.ladungen)&&d.ladungen.length===2&&[0,1].every(i=>[0,1,2].includes(d.ladungen[i]))&&
  [0,1].includes(d.wahl)&&d.aktiv===null&&d.angriff===null
}
