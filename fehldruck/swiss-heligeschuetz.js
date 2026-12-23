// Die rechte Schiene trägt den Drehkranz. Sämtliche Punkte sind Weltmeter,
// einschliesslich des durch die Kurvenlage versetzten Höhenlagers.
import {angle,clamp,vec,add,wall,face,dist,len} from './space.js'
import {kabinenweg} from './swiss-pave-waffen.js'
const R=Math.PI/2,T=2*Math.PI
export const schwenk=[-1.35,1.30,-1.31,.49]
export function neueLafette(){
 return {seite:0,hoehe:0,spin:0,winkel:0,zoom:0,rotor:0,haupt:0,heck:0,nicken:0,ruhig:false}
}
export function lafetteGueltig(v){
 const a=v.lafette
 if(v.tief!==undefined&&v.tief!==true||v.tief&&!a)return false
 if(a===undefined)return true // Flugstand vor der Umrüstung
 const inGrenzen=(n,min,max)=>Number.isFinite(n)&&n>=min&&n<=max
 return !!a&&typeof a.ruhig==='boolean'&&inGrenzen(a.seite,-2.42,2.42)&&inGrenzen(a.hoehe,-1.9,1.9)&&
  inGrenzen(a.nicken,-.14,.14)&&[a.spin,a.zoom,a.rotor].every(n=>inGrenzen(n,0,1))&&
  [a.winkel,a.haupt,a.heck].every(n=>inGrenzen(n,0,T))&&(!['fahrt','halt'].includes(v.state)||
   inGrenzen(angle(v.turret-v.yaw-R),schwenk[0]-.0001,schwenk[1]+.0001)&&inGrenzen(v.pitch,schwenk[2],schwenk[3]))
}
export function rotorLauf(a,an,dt){
 const alt=a.rotor
 a.rotor=clamp(alt+(an?.46:-.285)*dt)
 const d=(alt+a.rotor)*.5*dt
 a.haupt=((a.haupt||0)+d*21.7)%T
 a.heck=((a.heck||0)+d*39.4)%T
}
export function heliMotor(v,dt){
 const a=v.lafette??=neueLafette()
 rotorLauf(a,v.hp>0&&(v.state==='ein'||v.state==='fahrt'),dt)
 if(v.state!=='fahrt'){
  a.nicken*=Math.exp(-4*dt)
  antrieb(a,false,dt)
 }
}
// Begrenzte Beschleunigung und geschwindigkeitsabhängiger Bremsweg.
// Der Drehkranz fährt relativ zum Rumpf, auch bei einem Nulldurchgang.
function motor(a,key,ist,soll,min,max,tempo,kraft,dt){
 const d=soll-ist
 const w=Math.sign(d)*Math.min(tempo,Math.sqrt(2*kraft*Math.abs(d)),Math.abs(d)*12)
 a[key]+=clamp(w-a[key],-kraft*dt,kraft*dt)
 const neu=clamp(ist+a[key]*dt,min,max)
 if(neu===max||neu===min)a[key]=0
 return neu
}
export function schwenken(v,p,dt,dreh,rest,steigen){
 const a=v.lafette
 const nullpunkt=v.yaw+R,rel=clamp(angle(p.yaw-nullpunkt),schwenk[0],schwenk[1])
 p.yaw=angle(nullpunkt+rel);p.pitch=clamp(p.pitch,schwenk[2],schwenk[3])
 const ist=clamp(angle(v.turret+dreh-nullpunkt),schwenk[0],schwenk[1])
 v.turret=angle(nullpunkt+motor(a,'seite',ist,rel,schwenk[0],schwenk[1],2.42,13.8,dt))
 v.pitch=motor(a,'hoehe',v.pitch,p.pitch,schwenk[2],schwenk[3],1.9,11.6,dt)
 const lage=clamp((rest<35?.116:-.039)+steigen*.19,-.12,.129)*clamp(v.speed/8)
 a.nicken+=(lage-a.nicken)*(1-Math.exp(-dt*2.4))
}
function antrieb(a,an,dt){
 const alt=a.spin
 a.spin=clamp(a.spin+dt*(an?3.6:-2.08))
 a.winkel=(a.winkel+dt*(a.spin+alt)*17.25)%T
}
export function heliSchuss(v,i,dt){
 const a=v.lafette
 a.ruhig=!!i.motion
 a.zoom=clamp(a.zoom+(v.zoom?1:-1)*dt*5.6)
 if(v.state!=='fahrt')return false
 antrieb(a,!!(i.fire||i.pressed)&&!v.hot&&!v.secondary&&!i.inputLocked&&!i.use,dt)
 return v.secondary||a.spin>=.86
}
// Bei einem frühen Ausfall sucht der Bugstrahler von R3 den Kamm ab.
// Weder eine verdeckte Maschine noch ein Licht im falschen Sektor meldet
// Kontakt. Die Suche vergrössert die Reichweite der Bordabwehr nicht.
export function suchkegel(s,q){
 if(!q?.suchflug||q.fahrt>1||!q.hp||s.sw.seat!=='heli'||!q.speed)return
 const v=s.sw.ride.flotte.find(v=>v.id==='heli')
 if(v?.state!=='fahrt')return
 const p={x:s.p.x,y:s.p.y+s.p.eye,z:s.p.z},licht={x:q.x,y:q.y+.85,z:q.z}
 const d=len(p,licht),yaw=face(p,licht),pitch=Math.atan2(licht.y-p.y,dist(p,licht))
 const rel=angle(yaw-v.yaw-R)
 if(d>1350||d<110||rel<schwenk[0]||rel>schwenk[1]||pitch<schwenk[2]||pitch>schwenk[3]||
   Math.abs(angle(face(licht,p)-q.yaw))>1.49)return
 if(wall(s,p,vec(yaw,pitch),d+5).body?.fahrzeug!==q.id)return
 return {p,d,yaw,pitch}
}
export function kabinenpunkt(v,x,y,z){
 const roll=v.bank||0,pitch=v.lafette?.nicken||0
 const cx=Math.cos(roll),sx=Math.sin(roll),cy=Math.cos(pitch),sy=Math.sin(pitch)
 const rechts=cx*x-sx*y,oben=sx*x+cx*y,hinten=sy*oben+cy*z
 const c=Math.cos(v.yaw),d=Math.sin(v.yaw)
 return {x:v.x+c*rechts-d*hinten,y:v.y+cy*oben-sy*z,z:v.z+d*rechts+c*hinten}
}
export function heliAchse(v){
 const a=v.lafette||{},yaw=v.turret,pitch=v.pitch
 const lager=kabinenpunkt(v,1.60,1.62,.24),richtung=vec(yaw,pitch),oben=vec(yaw,pitch+R)
 const rueck=(a.ruhig?.014:.041)*v.pull
 const basis=v.secondary?add(lager,oben,-.134):lager
 const start=add(basis,richtung,(v.secondary?.87:1.293)-rueck)
 // Die Schulter liegt hinter dem Lager. Beim Heranzoomen senkt sich das
 // Auge leicht. Keine Gruppe wird am Okular oder an der Kamera befestigt.
 const zoom=a.zoom??+v.zoom,versatz=.238-.066*zoom
 const blick=add(add(lager,richtung,-.808),oben,versatz)
 return {lager,basis,richtung,start,blick,rueck,versatz,zoom}
}
export function heliBlick(s,v){
 if(v.pave&&v.pave.station!=='tuer')return kabinenweg(v)
 const {basis,richtung,blick,versatz,zoom}=heliAchse(v)
 // Parallaxe am ersten realen Hindernis ausgleichen, auch in der Nahsicht.
 const d=wall(s,basis,richtung,160).d
 const a=v.lafette,ruhe=a?.ruhig
 const zittern=ruhe?0:(a?.spin||0)*.0023*Math.sin((a?.winkel||0)*3)
 return {...blick,yaw:v.turret,pitch:v.pitch-Math.atan2(versatz+(v.secondary?.134:0),d+.808),
  roll:v.bank*(ruhe?.11:.51)+zittern,fov:61-30*zoom,far:3100}
}
