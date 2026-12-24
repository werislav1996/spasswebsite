// Optionale Beobachtungen auf dem Weg zur Aufnahme. Der eigentliche
// Beleg, die Fahrtrouten und die Besetzung bleiben in den Kapiteln.
import {angle,clear,dist,eyes,face,len,sound} from './space.js'
import {einsatzbereit} from './impact-pose.js'
import {zuweisen} from './swiss-dienst.js'
import {lieferzettel} from './swiss-zuerich-r17.js'
import {sperrgut,bandfunk} from './swiss-kloten-verladung.js'
import {achse,vorOrt} from './swiss-fahrzeugrahmen.js'

const felder=[null,['zettel','ausfahrt'],['galerie','band'],['kennung','kolonne','abzweig','pforte','villa'],
 ['regie','gestoppt','amPult']]
export function spurGueltig({sw,t}){
 const q=sw.nachtspur
 if(q===undefined)return true
 if(!q||typeof q!=='object'||Array.isArray(q)||!felder[sw.n])return false
 for(const [k,v] of Object.entries(q)){
  if(!felder[sw.n].includes(k))return false
  if(k==='amPult'?(!Number.isFinite(v)||v<0||v>t):v!==true)return false
 }
 return !(q.gestoppt&&(!q.regie||q.amPult!=null||sw.belegort==='Regie')||q.amPult!=null&&!q.regie)
}
const hinweis=(emit,text)=>emit({type:'hint',duration:3.9,text})
function imBlick(s,b,max,fahrzeug=null){
 const a=eyes(s.p),d=dist(a,b)
 return d<max&&Math.abs(angle(face(a,b)-s.p.yaw))<.72&&
  Math.abs(Math.atan2(b.y-a.y,d)-s.p.pitch)<.49&&clear(s,a,b,.026,true,fahrzeug)
}
function dienst(e){
 return e.hp>0&&!e.escaped&&!e.resigned&&!e.board&&!e.onCall&&!e.disarmed&&einsatzbereit(e)
}
function zuerich(s,q,emit){
 if(!q.zettel&&!s.sw.evidence&&s.p.z<lieferzettel.z-.26&&imBlick(s,lieferzettel,8)){
  q.zettel=true
  hinweis(emit,'Lieferschein R17 · der Wagen steht hinten an der Rampe im Lieferhof.')
 }
 if(!q.ausfahrt&&s.stats.alarms){
  q.ausfahrt=true
  for(const e of s.enemies){
   if(e.sw.herkunft!=='Lieferhof'||e.sw.reserve||e.einsatz||!dienst(e))continue
   // Die beiden Posten kontrollieren die Toreinfahrt von den Seiten.
   // Die freie Mitte führt weiterhin zu beiden Flanken und zum Heck.
   zuweisen(s,e,['Lieferhof'])
   e.dispatch={x:e.sw.wache?304.7:297.6,y:4,z:289.4}
  }
 }
}
function kloten(s,q,emit){
 if(s.sw.evidence)return
 const p=s.p
 if(!q.galerie&&Math.abs(p.y-9.62)<.4&&p.z<-45&&p.z>-79){
  const b={...sperrgut,z:sperrgut.z+Math.sign(p.z-sperrgut.z)*.23}
  if(imBlick(s,b,29)){
   q.galerie=true
   hinweis(emit,'Sperrgut R17 · der Holzrahmen passt auf kein Kofferband.')
  }
 }
 if(!q.band&&len(p,bandfunk)<9&&clear(s,eyes(p),bandfunk,.08)){
  q.band=true
  sound(emit,'radio',bandfunk)
  hinweis(emit,'Sortierung · «R17 direkt zum Frachthangar. Die Stellwand kommt separat.»')
 }
}
function mittelland(s,m,q,emit){
 const {sw,p}=s
 if(!q.kennung&&sw.seat==='car1'&&dist(p,m.nodes['Ausfahrt P6'])<23){
  q.kennung=true
  hinweis(emit,'Kontrollstelle P6 · die Flughafenkennung ist aufgefallen. Am Rasthof den Wagen wechseln.')
 }
 if(!sw.passed.car1&&sw.seat==='car1'&&!q.abzweig){
  const v=sw.konvoi.find(v=>v.id==='swiss03/kolonne')
  if(!v||v.zustand==='bereit'||!vorOrt(v)||v.hp<=0||dist(p,v)>154)return
  const ab=v.x>=2712&&v.z< -4
  if((ab||!q.kolonne)&&imBlick(s,achse(v,0,0,1.36),154,v.id)){
   q.kolonne=true
   if(ab){
    q.abzweig=true
    hinweis(emit,'Der schwarze Wagen verlässt die Eskorte am Aussenring. Durch die Servicehalle zum Werkstattwagen.')
   }else hinweis(emit,'Der schwarze Wagen voraus · am Rasthof auf die Abzweigung achten.')
  }
 }
 if(sw.passed.car1&&!q.abzweig&&!q.pforte&&dist(p,m.nodes.Werkhof)<19){
  q.pforte=true
  hinweis(emit,'Pförtner · «Der Schwarze ist durchs Nordtor. Richtung Meggen, zum Waldweg.»')
 }
 if(!q.villa&&sw.seat==='car2'&&dist(p,m.nodes.Waldrand)<105){
  q.villa=true
  hinweis(emit,'Die beleuchtete Einfahrt am Waldrand · Villa 38.')
 }
}
// Die Westseite des Paravents hat nur einen schmalen Durchgang.
// Der Tonmitarbeiter muss das Pult tatsächlich erreichen und bedienen.
const tonplatz={x:6.61,y:12,z:7.51}
function meggen(s,q,emit){
 if(!s.stats.alarms||s.sw.evidence||q.gestoppt)return
 const e=s.enemies.find(e=>e.sw.herkunft==='Regie'&&e.sw.rolle==='watch')
 if(!e||!dienst(e)||e.stun>s.t||e.state!=='patrol'){
  delete q.amPult
  return
 }
 if(!q.regie&&!e.einsatz){
  q.regie=true
  zuweisen(s,e,['Regie'])
  e.dispatch={...tonplatz}
 }
 if(!q.regie||len(e,tonplatz)>.66){delete q.amPult;return}
 q.amPult??=s.t
 if(s.t-q.amPult<1.4)return
 q.gestoppt=true
 delete q.amPult
 if(len(s.p,e)<14)hinweis(emit,'Regie abgeschaltet · der Schnittplatz und das Set bleiben als Beleg.')
}
export function nachtspur(s,m,emit){
 const q=s.sw.nachtspur??={}
 if(m.n===1)zuerich(s,q,emit)
 if(m.n===2)kloten(s,q,emit)
 if(m.n===3)mittelland(s,m,q,emit)
 if(m.n===4)meggen(s,q,emit)
}
