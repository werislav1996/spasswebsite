import {angle,clamp,dist,face,sound,vec,wall} from './space.js'
import {randX,randZ,kanalZ} from './werkhof-plan.js'
import {flotte87,folge87,modus87} from './werkhof-flotte87.js'
import {transport87} from './werkhof-trupp87.js'

const punkt=({x,y,z})=>({x,y,z})
export function system87(art){
 const f=flotte87[art],jet=art==='a10'
 const optik={x:jet?-90:0,y:f.hoehe,z:jet?-6:art==='blackhawk'?-4:art==='littlebird'?3:18}
 return {art,kind:art,state:'fahrt',optik,x:0,y:0,z:-21,kurs:jet?1.39:0,wahl:0,waerme:art==='reaper',
  zoom:false,schuss:0,pull:0,stoerung:0,bank:0,tempo:0,fach:f.modi.filter((m,j)=>!m.dienst||!j).map(m=>({mag:m.mag,bis:0}))}
}
export function flugstand87(systeme){
 const out={}
 for(const id of Object.keys(flotte87)){
  const a=systeme[id]
  if(!a)continue
  out[id]={...punkt(a),kurs:a.kurs,optik:punkt(a.optik),wahl:a.wahl,waerme:a.waerme,fach:a.fach.map(({mag,bis})=>({mag,bis}))}
 }
 return out
}
const innerhalb=(n,l,r)=>Number.isFinite(n)&&l<=n&&n<=r
const position=p=>p&&innerhalb(p.x,-randX,randX)&&innerhalb(p.z,-randZ,kanalZ+3)
export function ladeFlug87(h,daten){
 if(daten===undefined)return true
 if(!daten||typeof daten!=='object'||Array.isArray(daten))return false
 const geladen={}
 for(const [art,v] of Object.entries(daten)){
  if(!Object.hasOwn(flotte87,art)||!v)return false
  const f=flotte87[art],a=system87(art)
  if(!position(v)||!innerhalb(v.y,-4,48)||!position(v.optik)||v.optik.y!==f.hoehe||
   !innerhalb(v.kurs,-Math.PI,Math.PI)||!Number.isInteger(v.wahl)||!f.modi[v.wahl]||
   typeof v.waerme!=='boolean'||!Array.isArray(v.fach)||v.fach.length!==a.fach.length)return false
  for(const [j,q] of v.fach.entries()){
   const m=f.modi[j]
   if(!q||!Number.isInteger(q.mag)||!innerhalb(q.mag,0,m.mag)||!innerhalb(q.bis,0,h.zeit+m.laden+.001))return false
   a.fach[j]={mag:q.mag,bis:q.bis}
  }
  Object.assign(a,punkt(v),{optik:punkt(v.optik),wahl:v.wahl,kurs:v.kurs,waerme:v.waerme})
  a.schuss=magazin87(a).bis
  geladen[art]=a
 }
 Object.assign(h.systeme,geladen)
 return true
}

export const magazin87=a=>a.fach[modus87(a).dienst?0:a.wahl]
export function blick87(a){
 const b=a.optik,d=dist(b,a)
 return {...b,yaw:d<.001?a.kurs:face(b,a),pitch:Math.atan2(a.y-b.y,d),
  fov:flotte87[a.art].fov/(a.zoom?3:1),far:540,roll:0}
}
function markieren(a,p){
 a.x=clamp(p.x,-randX,randX);a.z=clamp(p.z,-randZ,kanalZ+3);a.y=clamp(p.y,-4,Math.min(48,a.optik.y-1))
}
function fliegen(s,a,i,dt,f){
 const b=a.optik,x=clamp(i.x||0,-1,1),z=clamp(i.z||0,-1,1),jet=a.art==='a10'
 a.zoom=!!i.aim
 a.bank+=(x-a.bank)*(1-Math.exp(-dt*4))
 if(jet){
  // Durchflug mit unabhängig stabilisiertem Zielbehälter. Am Rand
  // dreht die Maschine ein, ohne die Zielachse umzuschalten.
  const d=Math.max(Math.abs(b.x)/randX,Math.abs(b.z)/randZ)
  if(d>.84)a.wenden=true
  else if(d<.7)a.wenden=false
  const innen=angle(face(b,{x:0,z:0})-a.kurs)
  a.kurs=angle(a.kurs+dt*(a.wenden?clamp(innen*3,-2.7,2.7):x*1.45))
  a.tempo=f.tempo+z*19
  const v=vec(a.kurs)
  b.x=clamp(b.x+v.x*dt*a.tempo,-randX,randX)
  b.z=clamp(b.z+v.z*dt*a.tempo,-randZ,randZ)
 }else{
  // Schwebeflug und Querfahrt folgen der Blickrichtung. Ohne Eingabe
  // bleibt der Sensor exakt über seiner letzten Position stehen.
  const v=vec(blick87(a).yaw),n=Math.hypot(x,z),k=f.tempo*dt/Math.max(1,n)
  const dx=clamp(b.x+(v.x*z-v.z*x)*k,-randX,randX)-b.x
  const dz=clamp(b.z+(v.z*z+v.x*x)*k,-randZ,randZ)-b.z
  a.tempo=f.tempo*Math.min(1,n)
  b.x+=dx;b.z+=dz
  if(dx||dz)markieren(a,{x:a.x+dx,y:a.y,z:a.z+dz})
 }
 if(i.dx||i.dy){
  const {yaw,pitch,fov}=blick87(a),k=Math.tan(fov*Math.PI/360)*1.8
  const v=vec(yaw+(i.dx||0)*k,clamp(pitch+(i.dy||0)*k,-1.566,-.069))
  markieren(a,wall(s,b,v,(b.y+2)/-v.y).at)
 }
}
export function flugSchritt87(s,a,i,dt,emit,abschuss){
 const h=s.hof,t=h.zeit,f=flotte87[a.art]
 if(i.inputLocked)i={}
 fliegen(s,a,i,dt,f)
 if(!(a.tonBis>t)){
  sound(emit,f.ton)
  a.tonBis=t+(a.art==='reaper'?5.5:a.art==='a10'?1.65:1.1)
 }
 a.pull=Math.max(0,a.pull-4.5*dt)
 if(i.alt){a.wahl=folge87(a);a.abzug=false;sound(emit,'latch')}
 const m=modus87(a),q=magazin87(a)
 a.schuss=q.bis
 if(!q.mag&&q.bis<=t+1e-8){q.mag=m.mag;sound(emit,'insert')}
 const druck=!i.alt&&(i.pressed||i.fire&&(m.auto||!a.abzug))
 const von=a.abzug&&m.auto?Math.max(q.bis,t-dt+.000001):t
 a.abzug=!!i.fire
 if(!druck||q.bis>t+1e-8)return
 if(m.dienst){
  const b=blick87(a),p=wall(s,b,vec(b.yaw,b.pitch),b.far).at
  if(!position(p)||!transport87(s,m.dienst,p,emit)){
   a.hinweis=m.dienst==='trupp'&&h.soldaten87.filter(e=>e.dienst==='luft').length>=6?'Lufttrupp vollständig':'Kein gültiges Ziel'
   a.bis=t+1.6;sound(emit,'click');return
  }
  a.last={...punkt(p),ab:t,art:m.dienst}
  a.hinweis={trupp:'Trupp abgesetzt',bergung:'Verwundete geborgen',fracht:'Nachschub ausgeliefert'}[m.dienst];a.bis=t+1.6
  sound(emit,'hofWinde87')
  q.mag=0;a.schuss=q.bis=t+m.laden
  return
 }
 if(m.auto&&a.art==='a10'&&!(a.gauBis>t)){sound(emit,'hofGAU87');a.gauBis=t+.42}
 // Taktrest auch bei niedrigen Bildraten mitnehmen, keine Salven aus
 // einer früheren Sitzung oder nach einem Wechsel nachholen.
 let ab=von
 do{
  abschuss(s,a,i,emit)
  a.pull=m.auto?.52:1
  q.mag--;ab+=m.takt
  a.schuss=q.bis=q.mag?ab:t+m.laden
 }while(m.auto&&q.mag&&q.bis<=t+1e-8)
}
