import {ENDE,FREI,KONTAKT,FALLHOEHE,fracht} from './kran.js'
import {fly,injure,notice,order} from './combat.js'
import {sound,clear,dist,clamp,angle,face} from './space.js'
import {startDuty} from './dienst-trupp.js'
import {resetTrigger} from './weapons.js'

// Die gleiche Anweisung läuft vor dem Schnitt und im Bild weiter. Die Ziele
// liegen am anderen Rand der Fahrbahn, nicht an den Paletten.
export function sperrweg(s,e,dt,emit){
 if(!e.kaiZiel||!e.hp||e.resigned||e.escaped||e.stun>s.t||e.assisting!=null||e.rescuedBy!=null)return false
 if(dist(e,e.kaiZiel)<.33||e.stall>1.2){delete e.kaiZiel;e.walk=0;return false}
 order(s,e,e.kaiZiel,s.mode==='crane'&&s.kranZeit>=FREI?1.28:2.06,dt,emit)
 return true
}
export function ausklinken(s,emit){
 startDuty(s)
 s.mode='crane';s.kranZeit=0;s.kranTreffer=0;s.hoist=0
 s.pose={id:'crane',start:s.t,duration:FREI}
 resetTrigger(s.w)
 sound(emit,'click')
 // Vor dem Schnitt angelaufene Salven dürfen nicht auf das erste freie Bild fallen.
 for(const e of s.enemies){
  if(!e.hp)continue
  e.wind=0;e.burstLeft=0;e.aim=null
 }
}
// Durchgang der Unterseite zwischen Kopf und Boden. Im Kontaktintervall
// ist der kleinste Abstand zur rechteckigen Grundfläche an einem Ende,
// an einer Kante oder beim Lot auf eine der vier Ecken zu finden.
export function beruehrt(s,e,vor,alt,neu){
 const fuss=vor.y??e.y,hoehe=1.76-(e.duck||0),relativ=alt.y-neu.y+e.y-fuss
 if(alt.y<=fuss||neu.y>e.y+hoehe||fuss>=FALLHOEHE||alt.y<=neu.y||relativ<=0)return false
 const von=clamp((alt.y-fuss-hoehe)/relativ),bis=clamp((alt.y-fuss)/relativ)
 const vx=e.x-vor.x,vz=e.z-vor.z,weg2=vx*vx+vz*vz
 function unterseite(u){
  const x=vor.x+vx*u,z=vor.z+vz*u
  const dx=Math.max(0,Math.abs(x-neu.x)-neu.w/2),dz=Math.max(0,Math.abs(z-neu.z)-neu.d/2)
  if(dx*dx+dz*dz>.30**2+1e-10)return false
  const kopf=fuss+(e.y-fuss)*u+hoehe
  // Die eigene Fracht bei der Prüfung auf eine trennende Decke ausblenden.
  return clear({...s,kranZeit:0,hoist:0},{x,y:kopf-.001,z},{x,y:FALLHOEHE,z},.002)
 }
 if(unterseite(von))return true
 if(weg2<1e-12)return false
 if(unterseite(bis))return true
 for(const i of [-1,1])for(const j of [-1,1]){
  const x=neu.x+i*neu.w/2-vor.x,z=neu.z+j*neu.d/2-vor.z
  const u=(x*vx+z*vz)/weg2
  if(u>von&&u<bis&&unterseite(u))return true
  if(vx&&x/vx>von&&x/vx<bis&&unterseite(x/vx))return true
  if(vz&&z/vz>von&&z/vz<bis&&unterseite(z/vz))return true
 }
 return false
}
function schritt(s,dt,emit){
 const a=s.kranZeit,b=Math.min(ENDE,a+dt),alt=[fracht(s,0),fracht(s,1)]
 const neu=alt.map((_,i)=>fracht({kranZeit:b,rules:s.rules},i))
 s.t+=dt
 s.stats.seconds[s.stage-1]+=dt
 if(a<FREI&&b>=FREI){
  s.pose=null
  sound(emit,'kranKlinke',[neu[0].x,10,73.7])
  if(s.enemies.some(e=>e.hp&&!e.escaped&&!e.resigned&&dist(e,neu[0])<9))emit({type:'say',key:'portFall',interrupt:true})
 }
 if(s.projectiles.length)fly(s,dt,emit)
 for(const e of s.enemies){
  if(!e.hp||e.drillAbsent||e.escaped)continue
  const vor={x:e.x,y:e.y,z:e.z}
  if(!sperrweg(s,e,dt,emit)&&e.walk&&e.route.length&&dist(e,neu[0])<12)
   order(s,e,{...e.route[0]},Math.min(e.walk,3.4),dt,emit)
  if(b>=FREI&&b<KONTAKT&&dist(e,neu[0])<9&&!e.resigned&&e.stun<=s.t){
   e.yaw+=clamp(angle(face(e,neu[0])-e.yaw),-dt*3,dt*3)
  }
  if(s.rules?.includes('friedlich'))continue
  for(let n=0;n<2;n++){
   if(!beruehrt(s,e,vor,alt[n],neu[n]))continue
   const at={x:e.x,y:e.y+.93-(e.duck||0),z:e.z}
   injure(s,e,999,at,'bundle',emit,{environment:true,owner:'player',source:alt[n],velocity:{x:0,y:-1,z:0}})
   if(!e.hp){
    e.verschüttet=true;e.quetschZeit=b;e.push=0;e.walk=0
    s.kranTreffer++
   }
   break
  }
 }
 s.kranZeit=b
 s.hoist=clamp(1-neu[0].y/FALLHOEHE)
 if(a<KONTAKT&&b>=KONTAKT){
  sound(emit,'kranSchlag',[neu[0].x,.3,73.7])
  notice(s,{x:neu[0].x,y:.2,z:73.7},32)
  emit({type:'einschlag',treffer:s.kranTreffer})
 }
}
export function fall(s,i,dt,emit,abschluss){
 // Überspringen arbeitet genau dieselben 120-Hz-Schritte ab, auch für
 // Geschosse, Wegzeit, Belohnungen und den einzigen Speicherpunkt.
 const skip=i.cancel||i.skip||s.kranWeiter
 delete s.kranWeiter
 let rest=skip?ENDE-s.kranZeit:Math.min(dt,ENDE-s.kranZeit)
 while(rest>1e-9){
  const d=rest>1/120-1e-9?1/120:rest
  s.uiTime=Math.max(s.t,s.uiTime??0)+d
  schritt(s,d,emit);rest-=d
 }
 if(s.kranZeit<ENDE-1e-8)return
 s.mode='play';s.flags.crane=s.flags.radio=true
 s.hoist=1;s.hoistAt=s.t
 ;(s.actionAt??={}).crane=s.t;s.actionAt.radio=s.t-(ENDE-FREI)
 s.lineAt=s.t
 delete s.kranZeit
 for(const e of s.enemies){
  delete e.kaiZiel
  if(e.hp){e.route=[];e.think=0;e.shot=Math.max(e.shot,s.t+.42)}
 }
 resetTrigger(s.w)
 abschluss(s,4,emit)
 emit({type:'say',key:'portFest'})
}
