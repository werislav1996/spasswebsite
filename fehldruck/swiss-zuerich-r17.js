// Drei tatsächlich angeschriebene Flächen am selben Fahrzeug. Beim Eintreten
// von der Personaltür blickt man meist auf die linke Seite, vom Tor aufs Heck.
import {angle,clear,dist,eyes,face} from './space.js'

export function anschriften(b){
 // Wie in mobiliar(): Breite und Länge stehen in der achsenparallelen
 // Karte. Beim Fortsetzen kann das Modell vor der Kollision entstehen.
 // Der Transporter steht mit dem Heck auf der lokalen +Z-Seite.
 const a=(b.angle??-Math.PI)+Math.PI,c=Math.cos(a),s=Math.sin(a),quer=Math.abs(c)<.5
 const w=quer?b.d:b.w,d=quer?b.w:b.d
 const feld=(u,v,r,breite)=>({x:b.x+u*c+v*s,y:b.y-b.h/2+1.73,z:b.z+v*c-u*s,a:a+r,w:breite})
 return [feld(0,-d/2-.09,Math.PI,1.94),...[-1,1].map(i=>feld(i*(w/2+.06),-.67,i*Math.PI/2,3.12))]
}
export const r17Text='R17 · Zürich Flughafen',lesedauer=1.5
// Klemmbrett an der Nordwange des Versandbands. Der Zettel verrät nur
// die Rampe, die drei lesbaren Flächen am Wagen bleiben der Nachweis.
export const lieferzettel={x:188.64,y:4.69,z:202.59}
// Nur ein aktiver Bildtakt meldet sich an. Die reine Simulation hat
// keinen Bildschirm und wartet deshalb auch auf keine Bildbestätigung.
const sichtbar=new WeakMap()
export function r17Bildbeginn(s,sekunden){
 const q=s.sw
 if(sichtbar.get(s)&&q.evidence)q.r17Sicht=Math.min(lesedauer,(q.r17Sicht||0)+sekunden)
 sichtbar.set(s,false)
}
export function r17Gezeichnet(s,angezeigt){
 if(sichtbar.has(s))sichtbar.set(s,angezeigt)
}
export function r17Lesen(s){
 return s.sw?.n===1&&s.sw.evidence&&sichtbar.has(s)&&(s.sw.r17Sicht||0)<lesedauer-1e-8
}
export function lieferzeichen(s,m,emit){
 if(dist(s.p,m.exit)>33)return
 const auge=eyes(s.p),wagen=m.props.find(b=>b.type==='ausgabe')
 for(const q of anschriften(wagen)){
  const d=dist(auge,q)
  if(d>27||Math.abs(angle(face(auge,q)-s.p.yaw))>.66||
    Math.abs(Math.atan2(q.y-auge.y,d)-(s.p.pitch||0))>.46)continue
  if((auge.x-q.x)*Math.sin(q.a)+(auge.z-q.z)*Math.cos(q.a)<.15*d)continue
  if(!clear(s,auge,q,.015,true))continue
  s.sw.evidence=true
  emit({type:'hint',text:r17Text,duration:4})
  return
 }
}
