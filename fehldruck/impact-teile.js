import {stuecke53,teilstueck52,endstueck52} from './impact-zonen.js'
import {abgeben53} from './spritzer-bestand53.js'
import {koerper,glieder,regulaer,kapsel,intakt} from './impact-pose.js'
import {ort,mitte} from './impact-gelenke.js'
import {auflage,kontakt} from './impact-kontakt.js'
import {vec,len,dist,face,add,clamp,sound,wall,clear,ground} from './space.js'

// Relative Massen und Stossdämpfung sind Darstellungswerte. Ein Fundstück
// enthält weiterhin exakt das ausgegebene Waffenobjekt samt Restmunition.
const dropId=(owner,slot)=>owner.id+'/'+(owner.generation||0)+'/'+slot
const gewicht={armL:.84,armR:.84,legL:1.14,legR:1.14,helmet:.62}
// Schulter und Hüfte behalten ihre ursprünglichen Gelenke. Die Abmessungen
// der getrennten Enden bestimmen Schub, Auflage und Abstand zur Wand.
const abschnitte={
 forearm:{masse:.56,r:.081,lang:.19},hand:{masse:.36,r:.058,lang:.084},
 shin:{masse:.74,r:.095,lang:.24},foot:{masse:.49,r:.074,lang:.144}
}
// Ohne vorher verlorenes Endstück wiegt der nächste Abschnitt weniger.
// Ein Archivteil behält seine eigene Abmessung auch beim nächsten Schnitt.
const kurz53={
 arm:{masse:.45,r:.096,lang:.166},leg:{masse:.63,r:.115,lang:.198},
 forearm:{masse:.39,r:.078,lang:.151},shin:{masse:.51,r:.09,lang:.182}
}
function abmessung(e,k){
 if(k==='helmet')return
 const {zone,teil,oben,unten,spitze}=stuecke53(e,k)
 if(oben&&!unten)return kurz53[zone.slice(0,3)]
 if(teil&&!spitze)return kurz53[teil]
 return abschnitte[teil]
}
const masse=q=>q.gun?(['pistol','compact','revolver'].includes(q.gun.id)?.65:q.gun.id==='lmg'?1.24:.92):1
const drift=e=>{
 const v=vec(e.travelYaw??e.yaw),walk=clamp(e.walk||0,0,4)
 return {x:v.x*walk,y:e.vy||0,z:v.z*walk}
}
function schwung(s,v,force,mass,old={},side=1){
 const k=force/mass,q=old.vx!=null?old:{vx:old.x||0,vy:old.y||0,vz:old.z||0}
 return {vx:clamp(q.vx+v.x*k,-19,19),vy:clamp(q.vy+(v.y||0)*k*.64+Math.min(7,.48+.59*k),-17,11),
  vz:clamp(q.vz+v.z*k,-19,19),spin:side*clamp(3+k*1.26,2,17),time:s.t,bounced:false}
}
function frei(s,from,q,r){
 const d=len(from,q)
 if(d<.01)return q
 const v={x:(q.x-from.x)/d,y:(q.y-from.y)/d,z:(q.z-from.z)/d}
 if(s.huttwilTrace){
  const distanz=s.huttwilTrace(from,v,d+r)
  return distanz<d+r?add(from,v,Math.max(0,distanz-r)):q
 }
 const h=wall(s,from,v,d+r)
 return h.body?add(from,v,Math.max(0,h.d-r)):q
}
export function dropGun(s,e,owner,gun,slot='drop',pose=koerper(e,s.t),hand=e.impact?.hand??1){
 if(owner[slot])return owner[slot]
 const pos=frei(s,pose.chest,pose[hand<0?'handL':'handR'],.065)
 const a=e.impact?.last?.dir??vec(e.impactYaw??e.yaw),v=vec(e.yaw+hand*1.42)
 const start=drift(e)
 start.x+=v.x*.68;start.z+=v.z*.68
 const kick=clamp((e.hp?.27:.54)*(e.impactWeight||.5)+(e.impact?.last?.impulse||0)*.33,0,5.8)
 const q=owner[slot]={...ort(pos),gun,yaw:e.yaw,dropId:dropId(owner,slot)}
 abgeben53(e,gun)
 q.motion=schwung(s,a,kick,masse(q),start,hand)
 owner.disarmedAt=s.t
 return q
}
function beuge(a,b,c){
 const l=len(a,b)*len(b,c)||1
 return Math.acos(clamp(((b.x-a.x)*(c.x-b.x)+(b.y-a.y)*(c.y-b.y)+(b.z-a.z)*(c.z-b.z))/l,-1,1))
}
// Der Knick liegt in der Ebene des bisherigen Gelenks. Diese Drehung
// um die Längsachse bewahrt auch bei gedrehter Figur die Ellenbogenseite.
function lage(a,b,knick,arm){
 const yaw=face(a,b),pitch=Math.atan2(b.y-a.y,dist(a,b))
 const m=mitte(a,b),x=knick.x-m.x,y=knick.y-m.y,z=knick.z-m.z
 const dx=x*Math.cos(yaw)+z*Math.sin(yaw)
 const dz=y*Math.cos(pitch)+(z*Math.cos(yaw)-x*Math.sin(yaw))*Math.sin(pitch)
 const vorzeichen=arm?-1:1
 return {yaw,pitch,roll:Math.atan2(dx*vorzeichen,dz*vorzeichen),bend:clamp(beuge(a,knick,b),0,2.42)}
}
export function abtrennen(s,e,key,dir,power,pose=koerper(e,s.t)){
 if(!Object.hasOwn(gewicht,key)||e.parts?.[key]||e.ko||e.kind==='boss')return false
 const side=key.at(-1),helm=key==='helmet',arm=key.startsWith('arm')
 const abschnitt=abmessung(e,key),schnitt=e.impact?.schnitt52?.[key]
 const ende=schnitt==='hand'||schnitt==='foot'
 const a=helm?pose.head:schnitt?pose[key]:pose[(arm?'shoulder':'thigh')+side]
 const b=helm?add(a,{x:0,y:1,z:0},.21):abschnitt&&!schnitt?pose[key]:pose[(arm?'hand':'foot')+side]
 const q=frei(s,abschnitt?a:pose.chest,ende?b:mitte(a,b),abschnitt?.r??.11)
 const impulse=typeof dir==='number'?vec(dir):dir||vec(e.yaw)
 // Ein späterer Kontakt übernimmt nur die Bewegung des getroffenen
 // Gelenks. Das frühere Lauftempo der Wache ist dann nicht mehr relevant.
 const start=e.bodyFall?{vx:b.vx||0,vy:b.vy||0,vz:b.vz||0}:drift(e)
 const winkel=helm?{yaw:e.yaw,pitch:0,roll:0,bend:0}:
  abschnitt?{yaw:face(a,b),pitch:Math.atan2(b.y-a.y,dist(a,b)),roll:0,bend:0}:lage(a,b,pose[key],arm)
 const part={...ort(q),...winkel,
  motion:schwung(s,impulse,clamp(power||0,.5,10),abschnitt?.masse??gewicht[key],start,side==='L'?-1:1)}
 ;(e.parts??={})[key]=part
 return part
}

// Abgelöste Abschnitte können schon weit ausserhalb der Körperachse
// liegen. Ein Treffer überträgt nur Bewegung auf dieses eine Teil.
export function losesTeil52(s,e,start,v,limit){
 let nah
 for(const k in e.parts){
  if(k==='helmet')continue
  const q=e.parts[k]
  if(!q||q.nachAt52>s.t-.075)continue
  // Die Kugel um das längste Einzelteil verwirft ferne Strahlen,
  // bevor die beiden Kapselenden für jedes Schrotkorn berechnet werden.
  const x=q.x-start.x,y=q.y-start.y,z=q.z-start.z,t=clamp(x*v.x+y*v.y+z*v.z,0,limit)
  if((x-t*v.x)**2+(y-t*v.y)**2+(z-t*v.z)**2>.4**2)continue
  const abschnitt=abmessung(e,k),arm=k.startsWith('arm')
  const r=abschnitt?.r??(arm?.103:.127),achse=vec(q.yaw,q.pitch)
  const d=Math.max(.008,((abschnitt?.lang??(arm?.33:.39))-r)*Math.cos(q.bend*.5))
  const treffer=kapsel(add(q,achse,-d),add(q,achse,d),r,start,v,limit)
  if(!treffer)continue
  limit=treffer.d
  nah={key:k,zone:k.slice(0,4),q,d:limit}
 }
 return nah
}
export function anstossen52(s,e,teil,v,gewichtung){
 const {key,q}=teil
 const mass=abmessung(e,key)?.masse??gewicht[key]
 q.motion=schwung(s,v,gewichtung,mass,q.motion,key[3]==='L'?-1:1)
 q.nachAt52=s.t
}

// Loses Zubehör ist kein Inventarslot. Das Magazin zeigt eine leere Öffnung,
// die Fundwaffe bleibt die einzige Quelle ihrer tatsächlichen Restmunition.
const zubehoer={
 fetzen:{r:.018,masse:.35,glut:[1.35,2.4]},
 tasche:{r:.047,masse:.67,glut:[3.6,4.8]},magazin:{r:.025,masse:.54,glut:[1.2,1.7]},
 platte:{r:.024,masse:.92,glut:[1.8,2.5]},splitter:{r:.015,masse:.41}
}
// Der verbleibende glühende Rand wird auch im Film aus der Uhr
// abgeleitet. Metall verformt sich nicht, verkohltes Tuch schrumpft.
export function brandrand56(q,t){
 const dauer=zubehoer[q.art]?.glut?.[1]
 if(!dauer||!q.verkohlt52||q.art!=='fetzen'&&q.art!=='tasche')return 0
 return 1-clamp(((q.glutBis52??t)-t)/dauer,0,1)
}
// Eine Stofftasche glimmt länger als die Metallteile. Die Zeit ist eine
// absolute Weltzeit und läuft weder in der Pause noch beim Fotomodus ab.
export function entzuendeTeil52(s,q,stark=false){
 const glut=zubehoer[q?.art]?.glut
 if(!glut||q.gun||q.glutBis52>s.t)return false
 delete q.rauchBis53
 q.glutBis52=s.t+glut[stark?1:0]
 q.verkohlt52=true
 return true
}
export const teileLimit=48
function restPlaetze(s){
 let frei=teileLimit
 for(const ziel of s.enemies)frei-=ziel?.zeug51?.length||0
 return frei
}
export function verlust51(s,e,pose,info,pressure=0){
 if(!regulaer(s,e)||info.ko||e.ko||e.resigned||e.escaped||!pose)return
 // Die linke Hand erreicht erst nach einer Viertelsekunde die Tasche.
 // Eine tödliche Verbrennung oder Druckwelle reisst sie sofort ab.
 const heiss=(info.thermal||info.brand)&&(!e.hp||
  e.burn&&e.burn.stark!==false&&s.t-e.burn.since>=.25)
 const druck=info.explosive||pressure>=32
 const stoff=!info.abgefangen&&!info.ko&&!info.thermal&&(info.sever||info.lethal&&
  (info.load==='slug'||info.weight>.83)&&['chest','abdomen'].includes(info.bodyZone))
 if(!heiss&&!druck&&!info.visorBroken&&!info.lader53&&!stoff)return
 const teile=e.zeug51||[]
 if(teile.length>=5)return
 let freiPlaetze=restPlaetze(s)
 if(freiPlaetze<=0)return
 const richtung=info.velocity||e.impact?.last?.dir||vec(e.yaw)
 const schub=druck?clamp(1+pressure*.032+(info.weight||0)*.5,2,6):.48
 const start=drift(e)
 const hand=heiss&&e.hp>0?(intakt(e,'armL')?-1:intakt(e,'armR')?1:0):0
 function loesen(art,anker,seite,nummer=0){
  if(freiPlaetze<=0||teile.length>=5||teile.filter(q=>q.art===art).length>nummer)return
  const v=vec(e.yaw+seite*(1.23+nummer*.76))
  const pos=frei(s,pose.chest,add(anker,v,.15),zubehoer[art].r)
  const m=schwung(s,richtung,schub,zubehoer[art].masse,start,seite)
  const wirft=hand&&(art==='tasche'||art==='fetzen')
  const seitlich=art==='splitter'?2.6+nummer:art==='magazin'?1.9:wirft?2.18:1.28
  if(wirft){m.vy+=art==='tasche'?1.45:.93;m.spin=clamp(m.spin*1.24,-19,19)}
  m.vx=clamp(m.vx+seitlich*v.x,-19,19)
  m.vz=clamp(m.vz+seitlich*v.z,-19,19)
  m.vy+=nummer*.74
  const q={...ort(pos),art,yaw:e.yaw+seite*.39,pitch:1.42,roll:seite*.21,motion:m}
  if(heiss||e.burn?.until>s.t)entzuendeTeil52(s,q,e.burn?.stark||info.thermal||info.load==='dragon')
  teile.push(q)
  freiPlaetze--
 }
 if(heiss||druck)loesen('tasche',hand<0?pose.handL:hand>0?pose.handR:pose.hip,hand||-1)
 if(info.saum55)loesen('fetzen',pose[e.burn?.anchor]||pose.chest,e.direction||1)
 if(info.lader53)loesen('magazin',pose[info.lader53],info.lader53==='handL'?-1:1)
 else if(druck||heiss&&info.lethal)loesen('magazin',pose.hip,1)
 if(druck&&(e.vest||e.impact?.last?.material==='plate'||info.abgefangen))loesen('platte',pose.chest,-1)
 if(druck||info.visorBroken){
  const anker=info.visorBroken?pose.head:pose.chest
  loesen('splitter',anker,1)
  loesen('splitter',anker,-1,1)
 }
 if((stoff||druck)&&teile.length<5)loesen('fetzen',pose[info.bodyZone]||pose.chest,e.direction||1)
 if(teile.length)e.zeug51=teile
}

function gegenstand(s,q,key,dt,emit,e){
 const helm=key==='helmet',arm=key?.startsWith('arm')
 const teil=!key&&e&&zubehoer[q.art],abschnitt=key&&abmessung(e,key)
 const r=teil?teil.r:abschnitt?abschnitt.r:key?(helm?.153:arm?.103:.127):(q.gun.id==='lmg'?.082:.061)
 if(teil&&q.glutBis52<=s.t){q.rauchBis53=q.glutBis52+.86;delete q.glutBis52}
 if(teil&&q.rauchBis53<=s.t)delete q.rauchBis53
 // Auf der untersten Ebene kann keine zerstörbare Auflage fehlen.
 // Höhenkontakte prüfen weiterhin pro Schritt ihre eigene Unterlage.
 if(teil&&!q.motion&&Math.abs(q.y-r)<.001)return
 if(!q.motion&&!auflage(s,q,r))q.motion={vx:0,vy:0,vz:0,time:s.t,bounced:true,spin:0}
 const m=q.motion
 if(!m)return
 const alt=ort(q)
 if(q.art==='fetzen'){
  const widerstand=Math.exp(-2.9*dt)
  m.vx=m.vx*widerstand+.73*Math.sin(14*s.t)*dt
  m.vz=m.vz*widerstand+.69*Math.cos(11*s.t)*dt
  m.vy=Math.max(-2.7,m.vy-8.8*dt)
 }else m.vy=Math.max(-24,m.vy-17.6*dt)
 q.x+=dt*m.vx;q.y+=dt*m.vy;q.z+=dt*m.vz
 const land=kontakt(s,ort(alt),q,r)
 m.time=s.t
 q.yaw=(q.yaw||0)+dt*(m.spin??6.3)
 if(key||teil){
  q.roll+=dt*m.spin*.79
  q.pitch+=dt*m.spin*.43
 }
 if(Math.abs(q.x-alt.x)<Math.abs(dt*m.vx)*.7)m.vx*=-.27
 if(Math.abs(q.z-alt.z)<Math.abs(dt*m.vz)*.7)m.vz*=-.27
 if(!land)return
 if(!m.bounced&&m.vy<-1.9){
  const teilSpeed=-m.vy
  m.bounced=true;m.vy*=-.21;m.vx*=.48;m.vz*=.48;m.spin=(m.spin??6.3)*.37
  if(teil)sound(emit,'teilFall',ort(q),{art:q.art,surface:ground(q,s),teilSpeed,target:e.id})
  else if(helm||!key)sound(emit,'metal',ort(q))
  else if(emit)sound(emit,'stuetze52',ort(q),{art:'teil',segment:stuecke53(e,key).teil||(arm?'arm':'leg'),
   surface:ground(q,s),speed:teilSpeed,target:e.id})
  return
 }
 const fade=Math.exp(-15*dt)
 m.vx*=fade;m.vz*=fade;m.vy=0;m.spin=(m.spin??6.3)*fade
 if((key||teil)&&!helm){q.pitch*=fade;q.roll*=fade;if(key)q.bend*=fade}
 if(Math.hypot(m.vx,m.vz)>.13||(key||teil)&&!helm&&Math.abs(q.pitch)>.04)return
 delete q.motion
 if(teil){q.pitch=q.roll=0;return}
 if(key&&!helm)q.pitch=q.roll=q.bend=0
 // Schultern und Lauf parallel zur Wand ausrichten, auch nach einem
 // erneuten Anstoss. Der Helm hat keine bevorzugte lange Achse.
 if(!helm)for(let i=0;i<8;i++){
  const yaw=q.yaw+i*Math.PI/4,d=abschnitt?abschnitt.lang:key?(arm?.33:.39):.54
  if(!wall(s,q,vec(yaw),d).body&&!wall(s,q,vec(yaw+Math.PI),key?d:.29).body){q.yaw=yaw;break}
 }
}

export function weaponStep(s,e,dt,emit){
 if(dt<=0)return
 if(e.hp>0&&e.burn&&e.burn.stark!==false){
  const zeit=s.t-e.burn.since
  if(zeit>=.25&&zeit<.25+dt&&!e.zeug51?.some(q=>q.art==='tasche'))
   verlust51(s,e,koerper(e,s.t),{thermal:true})
  // Eine zweite, abgelöste Stoffkante trägt Glut, erzeugt aber keinen
  // zusätzlichen Schadenstakt. Im Wasser oder nach dem Löschen entfällt sie.
  if(zeit>=.65&&zeit<.65+dt&&e.burn.until>s.t&&!e.zeug51?.some(q=>q.art==='fetzen'))
   verlust51(s,e,koerper(e,s.t),{thermal:true,saum55:true})
 }
 if(e.zeug51)for(const q of e.zeug51)gegenstand(s,q,null,dt,emit,e)
 if(e.drop)gegenstand(s,e.drop,null,dt,emit)
 if(e.sideDrop)gegenstand(s,e.sideDrop,null,dt,emit)
 if(e.parts)for(const [k,q] of Object.entries(e.parts))gegenstand(s,q,k,dt,emit,e)
}
export function teileStoss(s,e,src,reach,power){
 function stosse(q,mass){
  const d=len(q,src)
  if(d>=reach||!clear(s,src,q,.001))return
  const n=d||1,v={x:(q.x-src.x)/n,y:(q.y-src.y)/n,z:(q.z-src.z)/n}
  q.motion=schwung(s,v,power*(1-d/reach),mass,q.motion)
 }
 for(const q of [e.drop,e.sideDrop])if(q)stosse(q,masse(q))
 if(e.zeug51)for(const q of e.zeug51)stosse(q,zubehoer[q.art].masse)
 if(e.parts)for(const [k,q] of Object.entries(e.parts))stosse(q,abmessung(e,k)?.masse??gewicht[k])
}

const wert=(n,limit)=>Number.isFinite(n)&&Math.abs(n)<limit
function gueltig(s,m,teil){
 return m==null||['vx','vy','vz'].every(k=>wert(m[k],32))&&wert(m.time,1e8)&&m.time>=0&&m.time<=s.t+.002&&
  typeof m.bounced==='boolean'&&(!teil&&m.spin==null||wert(m.spin,20))
}
export function pruefeTeile(s,e){
 for(const slot of ['drop','sideDrop']){
  const q=e[slot]
  if(q==null)continue
  if(q.glutBis52!=null||q.verkohlt52!=null||!['x','y','z'].every(a=>wert(q[a],s.sw?8010:256)))return false
  if((slot==='sideDrop'||q.dropId!=null)&&q.dropId!==dropId(e,slot)||
    q.yaw!=null&&!wert(q.yaw,1e8)||!gueltig(s,q.motion,false))return false
 }
 if(e.zeug51!=null){
  if(!Array.isArray(e.zeug51)||!e.zeug51.length||e.zeug51.length>5||e.kind==='boss'||restPlaetze(s)<0)return false
  const anzahl={}
  for(const q of e.zeug51){
   if(!q||typeof q.art!=='string'||!Object.hasOwn(zubehoer,q.art)||q.gun||q.dropId||
     !['x','y','z'].every(a=>wert(q[a],s.sw?8010:256))||
     !['yaw','roll','pitch'].every(a=>wert(q[a],1e5))||!gueltig(s,q.motion,true))return false
   const glut=zubehoer[q.art].glut
   if(q.rauchBis53!=null&&(!q.verkohlt52||q.glutBis52!=null||!Number.isFinite(q.rauchBis53)||
       q.rauchBis53<0||q.rauchBis53>s.t+.861))return false
   if(q.verkohlt52!=null&&(!glut||q.verkohlt52!==true)||
      q.glutBis52!=null&&(!glut||!q.verkohlt52||!Number.isFinite(q.glutBis52)||
       q.glutBis52<0||q.glutBis52>s.t+glut[1]+.002))return false
   anzahl[q.art]=(anzahl[q.art]||0)+1
   if(anzahl[q.art]>(q.art==='splitter'?2:1))return false
  }
 }
 if(e.parts==null)return true
 if(e.kind==='boss'||Array.isArray(e.parts)||typeof e.parts!=='object')return false
 for(const [k,q] of Object.entries(e.parts)){
  if(!q||q.glutBis52!=null||q.verkohlt52!=null||
     q.kohle54!==undefined&&(q.kohle54!==true||k==='helmet'))return false
  if(k==='helmet'){
   if(!e.helmetOff)return false
  }else{
   const zone=k.slice(0,4)
   if(!glieder.includes(zone)||!e.impact?.missing?.[zone])return false
   if(k!==zone){
    const alt=k.slice(5),jetzt=e.impact.schnitt52?.[zone]
    if(!e.parts[zone]||k[4]!==':'||!teilstueck52(zone,alt)||
       jetzt&&(!endstueck52(alt)||endstueck52(jetzt)))return false
   }
  }
  if(q.nachAt52!=null&&(!Number.isFinite(q.nachAt52)||q.nachAt52<e.dead||q.nachAt52>s.t+.002))return false
  if(!['x','y','z'].every(a=>wert(q[a],s.sw?8010:256))||!['yaw','roll','pitch'].every(a=>wert(q[a],1e5))||
    !wert(q.bend,2.43)||q.bend<0||!gueltig(s,q.motion,true))return false
 }
 return true
}
