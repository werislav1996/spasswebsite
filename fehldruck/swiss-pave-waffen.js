import {angle,clamp,vec,add,wall,face,dist,len,sound} from './space.js'
import {kabinenpunkt,heliAchse,heliSchuss,schwenken} from './swiss-heligeschuetz.js'
import {fluglage,landung,station,wechselanteil,spielraum} from './swiss-pave-route.js'

import {erfassen,ton} from './swiss-pave-rakete.js'

const R=Math.PI/2
const weich=t=>clamp(t)**2*(3-2*clamp(t))
const mix=(a,b,u)=>a+(b-a)*u
export const bugWinkel=[-.92,.92,-.88,.24]
export const alteBugDaten={bugmg:['lmg',.057,868,78,0],rakete:['rocket',.70,212,370,6.2]}
export const bugDaten={bugmg:['lmg',.05,868,33,0],rakete:['rocket',.15,212,315,5.5]}
export const kammern=[[-.18,-.18],[-.18,.18],[.18,-.18],[.18,.18]]
export const ladezeit=3.2
const salven=new WeakMap()
const geladen=new WeakSet()
const ende=t=>t<1e-8?0:t
function umrüstung(a,altBis){
 const b=a.bug
 Object.assign(a,{waffenVersion:4,altBis,reserve:24,starts:[4-a.raketen[0],4-a.raketen[1]],
  nachschub:[0,0],letzte:8-a.raketen[0]-a.raketen[1]?-a.naechste:0,
  laden:null,zuendung:null,modus:'frei',lock:null,feuer:false,
  miniguns:[-1,1].map(()=>({spin:0,winkel:0,heat:b.heat,hot:b.hot,reload:b.reload,blitz:0}))})
 b.reload=0
}
// Erst nach der vollständigen V3-Prüfung. Die alten, geraden Geschosse
// behalten ihre Daten und ihre Wirkung bis zum Einschlag.
export function ladePave(s){
 const f=s.sw.ride,v=f.flotte.find(v=>v.pave),a=v.pave
 if(!a.waffenVersion)umrüstung(a,f.schuss)
 if(a.lock)erfassen(s,v,0)
 if(a.station==='bug'&&(a.feuer||a.abzug))geladen.add(a)
}
export function paveAbbruch(v){
 const a=v?.pave
 if(!a)return
 salven.delete(a)
 a.sperre.fire=a.sperre.alt=true
}
export const imWechsel=v=>v.pave?.station==='vor'||v.pave?.station==='zurueck'
export function einbau(v){
 v.pave={version:3,route:'see',station:'tuer',zeit:0,wechsel:0,quer:0,drift:0,schiene:0,
  bug:{yaw:.55,pitch:-.178,zoom:0,heat:0,hot:false,pull:0,reload:0,seite:-1},
  rohrYaw:.30,rohrPitch:-.178,raketen:[4,4],naechste:-1,raketenTakt:0,
  sperre:{fire:false,aim:false,alt:false,x:false},abzug:false}
 umrüstung(v.pave,0)
 Object.assign(v,fluglage(0));delete v.phase
 v.turret=angle(v.yaw+R);v.pitch=-.23
}
const vorblick=v=>kabinenpunkt(v,.64,1.99,-2.29)
const halterung=(v,n,rak)=>rak?kabinenpunkt(v,n*2.29,1.10,-.99):kabinenpunkt(v,n*1.26,1.17,-3.27)
// Dieselbe minimale Drehung von -Z auf die Rohrachse wie am Modell.
// Der Kammerabstand liegt senkrecht zur neuen Achse, auch in der Kurve.
export function bugUrsprung(v,n,rak,d,kammer){
 let basis=halterung(v,n,rak)
 if(rak){
  const [x,y]=kammern[kammer],front=kabinenpunkt(v,0,0,-1),ort=kabinenpunkt(v,x,y,0)
  const f={x:front.x-v.x,y:front.y-v.y,z:front.z-v.z},u={x:ort.x-v.x,y:ort.y-v.y,z:ort.z-v.z}
  const k=(u.x*d.x+u.y*d.y+u.z*d.z)/(1+f.x*d.x+f.y*d.y+f.z*d.z)
  basis=add(add(basis,u,1),add(f,d,1),-k)
 }
 return {basis,start:add(basis,d,rak?1.31:.96)}
}
// Die Sicht auf das Ziel beginnt am Auge. Jede Mündung prüft von ihrer
// eigenen Aufhängung aus erneut bis zum ersten Hindernis.
export function bugAchse(s,v,seite,rakete=false,kammer){
 const a=v.pave,b=a.bug,auge=vorblick(v)
 const yaw=v.yaw+(rakete?a.rohrYaw:b.yaw),pitch=rakete?a.rohrPitch:b.pitch
 const sicht=vec(yaw,pitch),d=wall(s,auge,sicht,1350).d
 const mitte=halterung(v,seite,rakete),punkt=add(auge,sicht,Math.max(9,d))
 const h=face(mitte,punkt),k=Math.atan2(punkt.y-mitte.y,dist(mitte,punkt))
 const richtung=vec(h,k)
 kammer=rakete?kammer??Math.max(0,a.raketen[seite<0?0:1]-1):null
 const {basis,start}=bugUrsprung(v,seite,rakete,richtung,kammer)
 const block=wall(s,basis,richtung,len(basis,start)+(rakete?1.45:0))
 return {seite,kammer,basis,richtung,start,ziel:add(basis,richtung,len(mitte,punkt)),yaw:h,pitch:k,block}
}
export function raketenAchse(s,v){
 const a=v.pave
 for(const n of [a.naechste,-a.naechste]){
  if(!a.raketen[n<0?0:1])continue
  const q=bugAchse(s,v,n,true)
  if(!q.block.body)return q
 }
 return null
}
export function kabinenweg(v){
 const a=v.pave,b=a.bug
 const u=a.station==='tuer'?0:a.station==='bug'?1:a.station==='vor'?a.wechsel:1-a.wechsel
 const t=weich(u),seite=heliAchse(v).blick,bug=vorblick(v)
 // Vom Schlitten erst nach innen, dann zwischen den Lehnen aufstehen
 // und nach vorn zur rechten Scheibe. Der Rückweg ist dieselbe Kurve.
 const innen=kabinenpunkt(v,.12,2.16,-.16),vorne=kabinenpunkt(v,.15,2.16,-1.84)
 const q={}
 for(const k of ['x','y','z']){
  const l=mix(seite[k],innen[k],t),m=mix(innen[k],vorne[k],t),r=mix(vorne[k],bug[k],t)
  q[k]=mix(mix(l,m,t),mix(m,r,t),t)
 }
 const rel=angle(v.turret-v.yaw)
 // Von der rechten Lafette immer über die freie Kabine nach vorn.
 // Der Übergang bleibt auch am hintersten Anschlag monoton.
 const d=weich((u-.035)/.93)
 return {...q,yaw:angle(v.yaw+mix(rel,b.yaw,d)),pitch:mix(v.pitch,b.pitch,d),
  roll:v.bank*mix(v.lafette.ruhig?.11:.51,.14,t),far:3100,
  fov:mix(61-30*v.lafette.zoom,64-29*b.zoom,t)}
}
export function paveSitz(v){
 const q=kabinenweg(v)
 return {x:q.x,y:q.y-1.56,z:q.z}
}
function drehen(m,an,dt){
 const alt=m.spin
 m.spin=clamp(m.spin+dt*(an?1/.175:-1/.48))
 if(m.spin>1-1e-8)m.spin=1
 m.winkel=(m.winkel+(alt+m.spin)*.5*dt*(Math.PI/3)/bugDaten.bugmg[1])%(Math.PI*2)
}
function anzeige(a){
 const [links,rechts]=a.miniguns
 a.bug.heat=Math.max(links.heat,rechts.heat)
 a.bug.hot=links.hot&&rechts.hot
}
function nachladen(a,emit){
 const menge=Math.min(8-a.raketen[0]-a.raketen[1],a.reserve)
 if(!menge||a.laden)return
 a.laden={rest:ladezeit,dauer:ladezeit,menge}
 salven.delete(a)
 ton(emit,'laden')
}
const fertig=new WeakSet()
export function paveUhren(v,dt,emit=()=>{}){
 const a=v.pave,b=a.bug
 a.raketenTakt=ende(a.raketenTakt-dt)
 b.pull=Math.max(0,b.pull-dt*3.6)
 for(const m of a.miniguns){
  m.reload=ende(m.reload-dt);m.blitz=ende(m.blitz-dt)
  m.heat=Math.max(0,m.heat-dt*(m.hot?.32:.119))
  if(m.heat<=.23)m.hot=false
  if(a.station!=='bug')drehen(m,false,dt)
 }
 anzeige(a)
 if(a.zuendung&&(a.zuendung.rest-=dt)<1e-8)a.zuendung=null
 fertig.delete(a)
 if(a.laden&&(a.laden.rest-=dt)<1e-8){
  for(let j=0;j<a.laden.menge&&a.reserve;j++){
   const n=a.raketen[0]<=a.raketen[1]?0:1
   if(a.raketen[n]>=4)break
   a.raketen[n]++;a.nachschub[n]++;a.reserve--
  }
  a.laden=null;fertig.add(a)
  ton(emit,'bereit')
 }
}
function steuerung(a,i,sperren,welttakt){
 const werte={fire:!!(i.fire||i.pressed),aim:!!i.aim,alt:!!(i.alt||i.altHeld),x:Math.abs(i.x||0)>.08}
 if(geladen.delete(a)){
  if(a.feuer)a.sperre.fire=true
  if(a.abzug)a.sperre.alt=true
 }
 if(sperren||i.inputLocked||!werte.alt)salven.delete(a)
 for(const k of Object.keys(werte)){
  if(sperren||i.inputLocked)a.sperre[k]=true
  else if(!werte[k])a.sperre[k]=false
 }
 const frisch=!!i.alt&&!a.abzug&&!a.sperre.alt
 // Im Fokus puffert worldInput die Flanke bis zum nächsten Welttakt.
 // Der dazwischen bereits anliegende Haltewert darf sie nicht verbrauchen.
 if(welttakt||!werte.alt)a.abzug=werte.alt
 a.feuer=werte.fire
 return {...i,fire:werte.fire&&!a.sperre.fire,pressed:!!i.pressed&&!a.sperre.fire,
  aim:werte.aim&&!a.sperre.aim,alt:frisch,altHeld:werte.alt&&!a.sperre.alt,
  paveModus:!sperren&&!i.inputLocked&&!!i.paveModus,paveLaden:!sperren&&!i.inputLocked&&!!i.paveLaden,
  x:a.sperre.x?0:clamp(i.x||0,-1,1)}
}
export function paveFlug(v,p,i,dt,emit){
 const a=v.pave,b=a.bug,alt=a.station,t=a.zeit
 a.zeit=t+dt>landung-1e-8?landung:t+dt
 a.station=station(a.zeit);a.wechsel=wechselanteil(a.zeit)
 const um=imWechsel(v),wechsel=alt!==a.station
 const druck=steuerung(a,i,um||wechsel,dt>0)
 if(wechsel){
  a.lock=null
  emit({type:'sitzwechsel',station:a.station})
  v.secondary=v.zoom=false
  v.lafette.seite=v.lafette.hoehe=0
  sound(emit,'latch')
  if(!um)emit({type:'hint',text:a.station==='bug'?'Doppel-Minigun · Seitlich versetzen · Raketen':'Rechte Tür · Minigun bereit',duration:2.8})
 }
 if(t<76.6&&a.zeit>=76.6)emit({type:'hint',text:'Am Kap nach vorn · Seitlich versetzen und feuern',duration:3.2})
 if(t<180.1&&a.zeit>=180.1)emit({type:'hint',text:'Gleich zurück · Rechte Tür',duration:3.1})
 const front=a.station==='bug',drehAlt=v.yaw,querAlt=a.quer
 if(front){
  const soll=5.7*druck.x
  a.drift+=clamp(soll-a.drift,-dt*10.8,dt*10.8)
  a.schiene=clamp(a.schiene+a.drift*dt,-12,12)
  if(Math.abs(a.schiene)>=12&&a.drift*a.schiene>0)a.drift=0
 }else a.drift=a.schiene=0
 a.quer=a.schiene*spielraum(a.zeit)/12
 const q=fluglage(a.zeit,a.quer)
 const dreh=angle(q.yaw-drehAlt),bewegung=(a.quer-querAlt)/Math.max(.001,dt)
 v.yaw=q.yaw;v.x=q.x;v.y=q.y;v.z=q.z;v.meter=q.meter;v.speed=q.speed
 v.bank+=(clamp(-dreh/Math.max(dt,.001)*.17-bewegung*.013,-.20,.20)-v.bank)*(1-Math.exp(-3.2*dt))
 v.lafette.ruhig=!!i.motion
 if(a.station==='tuer'&&!wechsel){
  p.yaw=angle(p.yaw+dreh)
  const rest=landung-a.zeit
  schwenken(v,p,dt,dreh,rest*10,(fluglage(a.zeit+.6).y-v.y)/10)
 }else{
  v.turret=angle(v.turret+dreh)
  v.lafette.nicken+=(-.029-v.lafette.nicken)*(1-Math.exp(-2.4*dt))
  if(front&&!wechsel){
   b.yaw=clamp(angle(p.yaw-drehAlt),bugWinkel[0],bugWinkel[1])
   b.pitch=clamp(p.pitch,bugWinkel[2],bugWinkel[3])
  }
  const lage=kabinenweg(v)
  p.yaw=lage.yaw;p.pitch=lage.pitch
 }
 if(a.station!=='tuer'){
  v.zoom=false;heliSchuss(v,{motion:i.motion},dt)
 }
 const schwenk=(ist,soll,tempo)=>ist+clamp((soll-ist)*(1-Math.exp(-dt*7.5)),-tempo*dt,tempo*dt)
 a.rohrYaw=schwenk(a.rohrYaw,clamp(b.yaw,-.40,.40),1.04)
 a.rohrPitch=schwenk(a.rohrPitch,clamp(b.pitch,-.56,.16),.85)
 b.zoom=clamp(b.zoom+(front&&druck.aim?1:-1)*dt*4.7)
 return {druck,phase:q.phase}
}
// Beim Wiederanlaufen nur den noch fehlenden Versatz zur Gegenseite
// abwarten. Nach der Kühlung können die drei Takte schon vergangen sein.
// Die beiden laufenden Feuerzyklen bleiben voneinander unabhängig.
function miniguns(s,v,i,dt,feuern){
 const a=v.pave,b=a.bug
 for(let j=0;j<2;j++){
  const m=a.miniguns[j],an=i.fire&&!m.hot,vorher=m.spin
  drehen(m,an,dt)
  if(!an||m.spin<1)continue
  const andere=a.miniguns[1-j],takt=bugDaten.bugmg[1]
  if(!m.reload&&andere.spin===1&&andere.reload&&(vorher<1||andere.reload===takt)){
   const versatz=andere.reload-takt/2
   m.reload=ende(versatz< -1e-8?versatz+takt:versatz)
  }
  if(m.reload)continue
  const n=j?1:-1
  feuern('bugmg',n,bugAchse(s,v,n))
  m.blitz=.036;m.reload=bugDaten.bugmg[1]
  m.heat=Math.min(1,m.heat+.0153)
  if(m.heat>=1)m.hot=true
  b.seite=-n;b.pull=.22
 }
 anzeige(a)
}
export function bugFeuer(s,v,i,feuern,dt=1/120,emit=()=>{}){
 const a=v.pave
 if(i.inputLocked||v.state!=='fahrt'||a.station!=='bug'){
  salven.delete(a)
  for(const m of a.miniguns)drehen(m,false,dt)
  return
 }
 miniguns(s,v,i,dt,feuern)
 if(i.paveModus){
  a.modus=a.modus==='frei'?'lock':'frei'
  a.lock=null;salven.delete(a)
  ton(emit,'modus')
 }
 erfassen(s,v,dt,emit)
 const leer=!a.raketen[0]&&!a.raketen[1]
 if(i.paveLaden||leer)nachladen(a,emit)
 if(a.laden||fertig.has(a)||i.paveModus)return
 const lock=a.modus==='lock',id=lock&&a.lock?.fortschritt===1&&!a.lock.verlust?a.lock.id:null
 let folge=salven.get(a)
 if(!i.altHeld||folge?.id!==id){salven.delete(a);folge=null}
 if(i.alt){
  if(a.raketenTakt)return
  if(leer){ton(emit,'leer');return}
  if(lock&&!id){ton(emit,'keinLock');return}
  folge={id,zahl:0,rest:0}
 }else if(!folge||(folge.rest-=dt)>1e-8||a.raketenTakt)return
 const achse=raketenAchse(s,v)
 if(!achse){salven.delete(a);return}
 const n=achse.seite,index=n<0?0:1
 feuern('rakete',n,achse,id)
 a.raketen[index]--;a.starts[index]++;a.letzte=n;a.naechste=-n
 a.zuendung={seite:n,kammer:achse.kammer,rest:.125}
 folge.zahl++
 const voll=folge.zahl===(lock?2:4)
 a.raketenTakt=voll?.45:lock?.30:bugDaten.rakete[1]
 if(voll||!i.altHeld)salven.delete(a)
 else{folge.rest=lock?.30:folge.zahl===1?.20:.15;salven.set(a,folge)}
 if(!a.raketen[0]&&!a.raketen[1])nachladen(a,emit)
}
