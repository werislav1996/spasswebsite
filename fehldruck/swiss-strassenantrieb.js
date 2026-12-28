// Das Fahrwerk rechnet in Metern und Sekunden. Nur eine freie, tatsächlich
// durchfahrene Bewegung treibt Rollen, Ketten und Federung an.
import {vec,angle,clamp,add,wall,stand,sound} from './space.js'
import {achse,fahrzeugMasse,fahrzeugSchaden} from './swiss-fuhrpark.js'
import {floorAt} from './layout.js'
import {durchbruch} from './swiss-thun-sperren.js'
import {dachWaffe,dachRichten} from './swiss-dachstation.js'

const grenzen={links:2e7,rechts:2e7,lastL:40,lastR:40,nicken:.105,rollen:.105,
 hub:.08,feder:1.8,kippen:1.8,neigen:1.8,schwenk:1.14,heben:.72,glas:1,last:1,
 wechsel:.2,stoss:1,bremslicht:1,gleis:1,hall:1}
export function antrieb(v){
 return v.antrieb??={links:v.km??v.strecke,rechts:v.km??v.strecke,lastL:0,lastR:0,
  nicken:0,rollen:0,hub:0,feder:0,kippen:0,neigen:0,schwenk:0,heben:0,
  glas:v.zoom?1:0,last:0,wechsel:0,stoss:0,bremslicht:0,gleis:0,hall:0}
}
export function pruefeAntrieb(v){
 if(v.antrieb===undefined)return true
 if(v.antrieb===null)return false
 const a=v.antrieb
 return a&&typeof a==='object'&&!Array.isArray(a)&&Object.entries(grenzen).every(([k,max])=>
  Number.isFinite(a[k])&&Math.abs(a[k])<=max)&&['glas','last','wechsel','stoss','bremslicht','gleis','hall'].every(k=>a[k]>=0)
}
export function kettenweg(v,weg,winkel,dt){
 if(!dt)return
 const a=antrieb(v),bogen=(fahrzeugMasse(v.kind).w/2-.35)*winkel
 a.links+=weg+bogen;a.rechts+=weg-bogen
 a.lastL=(weg+bogen)/dt;a.lastR=(weg-bogen)/dt
}
function durchfahrt(s,v,q,emit){
 const {w,h,d}=fahrzeugMasse(v.kind),r=w*.49,ende=d*.5-r
 let holz
 const pass=b=>{
  if(v.kind==='tank'&&b.werkTeil&&b.mat==='wood'){
   (holz??=new Set()).add(b)
   return true
  }
  return b.fahrzeug===v.id||v.kind==='tank'&&b.panzerwrack
 }
 const y=floorAt(q.x,q.z,v.y,s)
 if(!Number.isFinite(y)||y-v.y>.44||v.y-y>1.18)return false
 q.y=y
 // Der Aufbau muss unter einem Vordach oder einem tiefen Sturz hindurch.
 if(dachWaffe(v)&&!stand(s,q.x,y,q.z,.49,v.id==='car2'?3.08:2.94,pass))return false
 for(const z of [-ende,0,ende]){
  const sample=achse(q,0,z),niveau=floorAt(sample.x,sample.z,y,s)
  if(!Number.isFinite(niveau)||Math.abs(y-niveau)>1.45||!stand(s,sample.x,niveau,sample.z,r,h-.12,pass))return false
 }
 // Die abgerundete Mittellinie allein lässt vor allem beim Drehen am
 // Pfeiler die äusseren Kettenenden durch die Wand schneiden.
 for(const x of [-1,1])for(const z of [-1,1]){
  const e=achse(q,x*(w/2-.21),z*(d/2-.26))
  const boden=floorAt(e.x,e.z,y,s)
  if(!Number.isFinite(boden)||Math.abs(y-boden)>1.45||!stand(s,e.x,boden,e.z,.195,h-.18,pass))return false
 }
 // Erst eine erfolgreiche Bewegung räumt die Sperre ab.
 if(holz)for(const b of holz)durchbruch(s,b,emit)
 return true
}
function feder(a,ort,tempo,ziel,dt,k){
 const b=clamp((ziel-a[ort])*k*k-1.36*k*a[tempo],-26,26)
 a[tempo]=clamp(a[tempo]+b*dt,-1.75,1.75)
 a[ort]=clamp(a[ort]+a[tempo]*dt,-grenzen[ort],grenzen[ort])
}
function nachfuehren(a,k,d,tempo,alpha,dt){
 const soll=Math.sign(d)*Math.min(tempo,Math.sqrt(2*alpha*Math.abs(d)),Math.abs(d)*14)
 const alt=a[k]
 a[k]+=clamp(soll-alt,-alpha*dt,alpha*dt)
 const schritt=(alt+a[k])*.5*dt
 if(Math.sign(schritt)===Math.sign(d)&&Math.abs(schritt)>=Math.abs(d)){a[k]=0;return d}
 return schritt
}
function strassenprofil(map,v,a){
 const abschnitt=map.ways.find(e=>{
  if(e.kind!=='tunnel')return false
  const x=e.b.x-e.a.x,z=e.b.z-e.a.z,dx=v.x-e.a.x,dz=v.z-e.a.z
  const f=(dx*x+dz*z)/(x*x+z*z)
  return f>=0&&f<=1&&Math.hypot(dx-f*x,dz-f*z)<e.w/2
 })
 // Unter dem gemeinsamen Deckenstück am äusseren Knick liegen die
 // Lotfüsse kurz hinter dem ersten und vor dem zweiten Abschnitt.
 const decke=map.thunerDecke
 a.hall=abschnitt||decke&&Math.abs(v.x-decke.x)<=decke.w/2&&Math.abs(v.z-decke.z)<=decke.d/2?1:0
 const bahn=v.kind==='tank'&&v.z>-69&&v.z<-22
 a.gleis=bahn?Math.max(0,1-Math.abs(Math.abs(v.x-517)-.762)/.54):0
}
export function fahrwerk(s,map,v,i,dt,emit){
 if(!dt)return
 const panzer=v.kind==='tank',a=antrieb(v),p=s.p
 const gas=clamp(i.z||0,-1,1),lenkung=clamp(i.x||0,-1,1),alt=v.speed
 if(i.jump||i.crouch)v.bremse=true
 const bremse=v.bremse,contra=gas*alt<0,schaden=v.hp/v.maxHP
 const max=(panzer?13.4:35)*(schaden<.26?.62:schaden<.56?.86:1)*(v.motorBis>s.t?.66:v.ketteBis>s.t?.75:1)
 a.wechsel=Math.max(0,a.wechsel-dt)
 const soll=bremse||contra||a.wechsel?0:gas*(gas<0?(panzer?6:9):max)
 const kraft=dt*(bremse?(panzer?8.8:15.8):contra?(panzer?8.1:12.8):gas?
  (panzer?3.84:7.2)*(.52+.48*Math.abs(gas)):panzer?2.57:2.4)
 v.speed+=clamp(soll-alt,-kraft,kraft)
 if(Math.abs(v.speed)<.008){
  if(contra)a.wechsel=panzer?.17:.075
  v.speed=0;v.bremse=false
 }
 a.bremslicht=bremse||contra?1:Math.max(0,a.bremslicht-dt*4)
 a.last+=(Math.abs(gas)*(bremse||contra?.1:1)-a.last)*(1-Math.exp(-dt*6))
 const faktor=panzer?5.6:lenkung?8.9:12
 v.steer+=(lenkung-v.steer)*(1-Math.exp(-dt*faktor))
 if(!lenkung&&Math.abs(v.steer)<.001)v.steer=0
 const omega=panzer?1.08-.036*Math.abs(v.speed):Math.sign(v.speed)*Math.min(Math.abs(v.speed)*.21,1.56/(1+.029*Math.abs(v.speed)))
 let drehen=omega*v.steer*dt,delta=(v.speed+alt)*.5*dt
 const setze=(weg,winkel)=>{
  const q=add(v,vec(v.yaw+winkel*.5),weg)
  q.yaw=angle(v.yaw+winkel)
  if(!durchfahrt(s,v,q,emit))return false
  Object.assign(v,q);return true
 }
 if((delta||drehen)&&!setze(delta,drehen)){
  // Streifkontakt beim Einlenken. Die Wanne folgt noch der freien Geraden.
  if(delta&&drehen&&setze(delta,0)){drehen=0;v.speed*=Math.exp(-1.9*dt)}
  else{
   if(Math.abs(v.speed)>5&&s.t-v.hit>.48){
    fahrzeugSchaden(s,v,Math.abs(v.speed)*(panzer?.58:1.26),emit)
    emit({type:'impact',mat:'metal',pos:achse(v,0,-Math.sign(delta)*fahrzeugMasse(v.kind).d*.5,.77),force:8})
    sound(emit,'punch')
   }
   v.speed=delta=0
   if(!panzer||!drehen||!setze(0,drehen))drehen=0
   a.stoss=Math.min(1,Math.abs(alt)/9)
  }
 }
 v.km+=Math.abs(delta)
 kettenweg(v,delta,drehen,dt)
 const gleis=a.gleis
 strassenprofil(map,v,a)
 if(a.gleis>0&&!gleis&&Math.abs(v.speed)>.6)sound(emit,'railPoints',v)
 const lastwechsel=clamp((v.speed-alt)/dt,-14,9)
 const lauf=Math.abs(v.speed),welle=Math.sin(v.km*1.33)*.0026*Math.min(1,lauf*.18)
 feder(a,'nicken','kippen',lastwechsel*(panzer?.003:.0037)+a.gleis*.046-a.stoss*.04,dt,panzer?11:14.9)
 feder(a,'rollen','neigen',-drehen/dt*v.speed*(panzer?.0019:.0028),dt,12)
 feder(a,'hub','feder',welle+a.gleis*.069,dt,20)
 a.stoss=Math.max(0,a.stoss-5*dt)
 if(dachWaffe(v))dachRichten(s,v,i,dt,drehen)
 else if(!panzer){
  p.pitch=clamp(p.pitch,-.57,.54)
  p.yaw=angle(v.yaw+clamp(angle(p.yaw+drehen-v.yaw),-1.55,1.55))
  if(i.alt)v.look=!v.look
 }else{
  p.pitch=clamp(p.pitch,-.34,.48)
  if(v.turmBis>s.t)a.schwenk=a.heben=0
  else{
   v.turret=angle(v.turret+nachfuehren(a,'schwenk',angle(p.yaw-v.turret),1.12,4.7,dt))
   v.pitch+=nachfuehren(a,'heben',p.pitch-v.pitch,.71,3.8,dt)
  }
  if(dt&&!i.inputLocked){
   if(i.reload){v.waerme=!v.waerme;sound(emit,'latch')}
   v.stufe??=+v.zoom
   if(i.zoomStep)v.stufe=clamp(v.stufe+Math.sign(i.zoomStep),0,2)
   else if(i.zoomCycle||i.optik)v.stufe=(v.stufe+1)%3
   else if(!!i.aim!==!!v.zielen)v.stufe=i.aim?1:0
   v.zielen=!!i.aim;v.zoom=v.stufe>0
  }
  a.glas+=clamp((v.stufe===2?1:v.zoom?.7:0)-a.glas,-dt*3.9,dt*3.9)
 }
}
// Der Lagerpunkt liegt über dem Drehkranz. Das Okular sitzt höher als
// das Rohr. Die Sichtprobe reicht ab dem Lager bis zum Mündungsrand.
export function lager(v){
 return achse(v,0,-.23,v.id==='tank'?2.292+(v.antrieb?.hub||0):fahrzeugMasse(v.kind).h-.18)
}
export function panzerBlick(v,options={}){
 const a=antrieb(v),u=a.glas,f=u*u*(3-2*u),q=lager(v)
 return {...q,y:q.y+.28,yaw:v.turret,pitch:v.pitch,roll:options.motion?0:a.rollen*.14*(1-f),
  fov:panzerFov(v),far:1350}
}
export function panzerFov(v){
 const g=v.antrieb?.glas??0
 return g<=.7?72-45*g/.7:27-13*(g-.7)/.3
}
export function panzerSchuss(s,v,blick,richtung){
 let punkt=lager(v)
 if(v.secondary)punkt=achse({...punkt,yaw:v.turret},.353,0,.071)
 const d=v.secondary?2.65:4.38
 const start=add(punkt,richtung,d)
 const block=wall(s,punkt,richtung,d)
 return {start,block}
}
