// B13 · Nur die vom Fahrwerk angenommene Bewegung. Der Aufbau ist ein
// gedrehter Quader, der Körper ein aufrechter Zylinder mit gerundeter Kante.
import {achse,lokal,fahrzeugMasse} from './swiss-fuhrpark.js'
import {active,injure} from './combat.js'
import {unten} from './impact-pose.js'
import {angle,clamp,clear} from './space.js'

const radius=.32
function abstand(q,e,m){
 const p=lokal(q,e)
 const x=Math.abs(p.x)-m.w/2,z=Math.abs(p.z)-m.d/2
 // Auch innen einen vorzeichenbehafteten Abstand liefern. Dadurch lässt
 // sich bei einer anfänglichen Überschneidung das Wegfahren erkennen.
 const rand=Math.hypot(Math.max(0,x),Math.max(0,z))+Math.min(0,Math.max(x,z))
 return Math.max(rand-radius,p.y-m.h,-p.y-(unten(e)?.62:1.76-(e.duck||0)))
}
// Ein Intervall kann höchstens um den Weg seiner äussersten Ecke näher
// kommen. So entfallen auch bei groben Schritten alle sicher freien Stücke.
function ersterKontakt(pose,e,m,weg){
 function suche(a,b){
  const t=(a+b)/2,q=pose(t),d=abstand(q,e,m),rest=weg*(b-a)/2
  if(d>rest)return null
  if(rest<.001)return d<=0?q:null
  return suche(a,t)||suche(t,b)
 }
 const q=pose(0)
 const start=abstand(q,e,m)
 if(start<=0)return abstand(pose(.001),e,m)>start+1e-10?null:q
 return suche(0,1)||(abstand(pose(1),e,m)<=0?pose(1):null)
}

export function gueltigeKontakte(s,v){
 const ids=v.kontakte
 return ids===undefined||Array.isArray(ids)&&ids.length<=s.enemies.length&&
  ids.every(id=>Number.isInteger(id)&&id>=0&&id<s.enemies.length)&&new Set(ids).size===ids.length
}

export function fahrzeugkontakt(s,v,vor,dt,emit){
 if(!dt||!v.hp||v.id!==s.sw.seat||v.state!=='fahrt')return
 const dx=v.x-vor.x,dy=v.y-vor.y,dz=v.z-vor.z,dreh=angle(v.yaw-vor.yaw)
 const weg=Math.hypot(dx,dz),m=fahrzeugMasse(v.kind),ecke=Math.hypot(m.w,m.d)/2
 const alt=v.kontakte,neu=[]
 if(!weg&&!alt)return
 const pose=t=>({x:vor.x+t*dx,y:vor.y+t*dy,z:vor.z+t*dz,yaw:vor.yaw+t*dreh})
 const grenze=weg+ecke+radius+.09
 for(const e of s.enemies){
  if(Math.abs(e.x-v.x)>grenze||Math.abs(e.z-v.z)>grenze||!active(s,e)||e.board||e.ko||
    e.verschüttet||e.schlaf||e.aufbruch>s.t||e.ally||e.civilian||['ally','civilian','boss'].includes(e.kind)||
    e.sw?.reserve&&s.sw.reserve.some(r=>r.id===e.sw.reserve&&r.status==='bereit'))continue
  const ende=abstand(v,e,m)
  // Acht Zentimeter Spiel verhindern Flattern genau auf der Kontaktkante.
  if(alt?.includes(e.id)&&abstand(vor,e,m)<=.08){
   if(ende<=.08)neu.push(e.id)
   continue
  }
  if(weg<1e-7)continue
  const q=ersterKontakt(pose,e,m,weg+Math.abs(dy)+ecke*Math.abs(dreh))
  if(!q)continue
  const at={x:e.x,y:e.y+(unten(e)?.34:.88),z:e.z}
  const quelle=achse(q,0,0,clamp(at.y-q.y,.24,m.h-.1))
  if(!clear(s,quelle,at,.001,false,v.id)||!clear(s,achse(vor,0,0,.88),quelle,.001,false,v.id))continue
  // Geschwindigkeit am Berührungspunkt einschliesslich des Kurvenanteils.
  const vx=dx-dreh*(e.z-q.z),vz=dz+dreh*(e.x-q.x)
  const strecke=Math.hypot(vx,vz),tempo=strecke/dt
  if(tempo<.08)continue
  const panzer=v.kind==='tank'
  // folge hält die Schussbilanz frei. Der reguläre Impuls läuft über
  // displacement und move mit der bestehenden Boden- und Wandprüfung.
  // Der Schub (8,7 × impuls in treffer) darf beim Rangieren nicht selbst
  // die Trennung und damit eine neue Serie von Kontakten auslösen.
  const impuls=Math.min(tempo/8.7,.16+tempo*.055,.92)
  const schaden=Math.min(202,panzer?24+tempo*44:4+tempo*9.7)
  injure(s,e,schaden,at,'fahrzeug',emit,{environment:true,owner:'player',folge:true,
   source:quelle,velocity:{x:vx/strecke,y:0,z:vz/strecke},contact:{zone:'abdomen'},
   druck:panzer||tempo>=4?36:12,impuls})
  if(e.hp&&ende<=.08)neu.push(e.id)
 }
 if(neu.length)v.kontakte=neu
 else if(alt)delete v.kontakte
}
