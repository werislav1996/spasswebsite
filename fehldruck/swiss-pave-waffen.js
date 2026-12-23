import {angle,clamp,vec,add,wall,face,dist,len,sound} from './space.js'
import {kabinenpunkt,heliAchse,heliSchuss,schwenken} from './swiss-heligeschuetz.js'
import {fluglage,landung,station,wechselanteil,spielraum} from './swiss-pave-route.js'

const R=Math.PI/2
const weich=t=>clamp(t)**2*(3-2*clamp(t))
const mix=(a,b,u)=>a+(b-a)*u
export const bugWinkel=[-.92,.92,-.88,.24]
export const bugDaten={bugmg:['lmg',.057,868,78,0],rakete:['rocket',.70,212,370,6.2]}
export const imWechsel=v=>v.pave?.station==='vor'||v.pave?.station==='zurueck'
export function einbau(v){
 v.pave={version:3,route:'see',station:'tuer',zeit:0,wechsel:0,quer:0,drift:0,schiene:0,
  bug:{yaw:.55,pitch:-.178,zoom:0,heat:0,hot:false,pull:0,reload:0,seite:-1},
  rohrYaw:.30,rohrPitch:-.178,raketen:[4,4],naechste:-1,raketenTakt:0,
  sperre:{fire:false,aim:false,alt:false,x:false},abzug:false}
 Object.assign(v,fluglage(0));delete v.phase
 v.turret=angle(v.yaw+R);v.pitch=-.23
}
const vorblick=v=>kabinenpunkt(v,.64,1.99,-2.29)
// Die Sicht auf das Ziel beginnt am Auge. Jede Mündung prüft von ihrer
// eigenen Aufhängung aus erneut bis zum ersten Hindernis.
export function bugAchse(s,v,seite,rakete=false){
 const a=v.pave,b=a.bug,auge=vorblick(v)
 const yaw=v.yaw+(rakete?a.rohrYaw:b.yaw),pitch=rakete?a.rohrPitch:b.pitch
 const sicht=vec(yaw,pitch),d=wall(s,auge,sicht,1350).d
 const ziel=add(auge,sicht,Math.max(9,d))
 const basis=rakete?kabinenpunkt(v,seite*2.29,1.10,-.99):kabinenpunkt(v,seite*1.26,1.17,-3.27)
 const h=face(basis,ziel),k=Math.atan2(ziel.y-basis.y,dist(basis,ziel))
 const richtung=vec(h,k),start=add(basis,richtung,rakete?1.31:.96)
 const block=wall(s,basis,richtung,len(basis,start)+(rakete?1.45:0))
 return {basis,richtung,start,ziel,yaw:h,pitch:k,block}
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
export function paveUhren(v,dt){
 const a=v.pave,b=a.bug
 a.raketenTakt=Math.max(0,a.raketenTakt-dt)
 b.reload=Math.max(0,b.reload-dt)
 b.pull=Math.max(0,b.pull-dt*3.6)
 b.heat=Math.max(0,b.heat-dt*(b.hot?.32:.119))
 if(b.heat<=.23)b.hot=false
}
function steuerung(a,i,sperren){
 const werte={fire:!!(i.fire||i.pressed),aim:!!i.aim,alt:!!(i.alt||i.altHeld),x:Math.abs(i.x||0)>.08}
 for(const k of Object.keys(werte)){
  if(sperren||i.inputLocked)a.sperre[k]=true
  else if(!werte[k])a.sperre[k]=false
 }
 const frisch=!!i.alt&&!a.abzug&&!a.sperre.alt
 a.abzug=werte.alt
 return {...i,fire:werte.fire&&!a.sperre.fire,pressed:!!i.pressed&&!a.sperre.fire,
  aim:werte.aim&&!a.sperre.aim,alt:frisch,x:a.sperre.x?0:clamp(i.x||0,-1,1)}
}
export function paveFlug(v,p,i,dt,emit){
 const a=v.pave,b=a.bug,alt=a.station,t=a.zeit
 a.zeit=t+dt>landung-1e-8?landung:t+dt
 a.station=station(a.zeit);a.wechsel=wechselanteil(a.zeit)
 const um=imWechsel(v),wechsel=alt!==a.station
 const druck=steuerung(a,i,um||wechsel)
 if(wechsel){
  emit({type:'sitzwechsel',station:a.station})
  v.secondary=v.zoom=false
  v.lafette.seite=v.lafette.hoehe=0
  sound(emit,'latch')
  if(!um)emit({type:'hint',text:a.station==='bug'?'Bug-MGs · Seitlich versetzen · Raketen':'Rechte Tür · Minigun bereit',duration:2.8})
 }
 if(t<76.6&&a.zeit>=76.6)emit({type:'hint',text:'Gleich nach vorn · Bug-MGs und Raketen',duration:3.2})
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
// Primär- und Sekundärabzug sind unabhängig. Ein abgewiesener Start
// ändert weder Seite noch Bestand und wird nie nachträglich ausgelöst.
export function bugFeuer(s,v,i,feuern){
 const a=v.pave,b=a.bug
 if(i.inputLocked||v.state!=='fahrt')return
 if(i.fire&&!b.hot&&!b.reload){
  const n=b.seite
  feuern('bugmg',n,bugAchse(s,v,n))
  b.seite=-n;b.reload=bugDaten.bugmg[1];b.pull=.22
  b.heat=Math.min(1,b.heat+.018)
  if(b.heat>=1)b.hot=true
 }
 if(!i.alt||a.raketenTakt)return
 const n=a.naechste,index=n<0?0:1
 if(!a.raketen[index])return
 const achse=bugAchse(s,v,n,true)
 if(achse.block.body)return
 feuern('rakete',n,achse)
 a.raketen[index]--;a.naechste=-n;a.raketenTakt=bugDaten.rakete[1]
}
