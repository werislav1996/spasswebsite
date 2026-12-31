import {feuerrate,reichweite} from './werkhof-upgrades.js'
import {steuern88} from './werkhof-flug88.js'
import {angle,clamp,dist,face,sound,vec,wall} from './space.js'
import {randX,randZ,kanalZ} from './werkhof-plan.js'
import {flotte87,folge87,modus87} from './werkhof-flotte87.js'
import {transport87} from './werkhof-trupp87.js'

const punkt=({x,y,z})=>({x,y,z})
// Die drei Windenaufträge des UH-60 teilen einen Verschluss. Das M134
// besitzt sein eigenes Magazin, ebenso die neue Absetzbank des AH-6.
const faecher87=f=>f.modi.filter((m,j)=>!m.dienst||!j||!f.modi[0].dienst)
export function system87(art){
 const f=flotte87[art],jet=art==='a10'
 const optik={x:jet?-90:0,y:f.hoehe,z:jet?-6:art==='blackhawk'?-4:art==='littlebird'?3:18}
 return {art,kind:art,state:'fahrt',optik,x:0,y:0,z:-21,kurs:jet?1.39:0,wahl:0,waerme:art==='reaper',
  zoom:false,schuss:0,pull:0,stoerung:0,bank:0,tempo:0,fach:faecher87(f).map(m=>({mag:m.mag,bis:0}))}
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
export function ladeFlug87(h,daten,alt=false){
 if(daten===undefined)return true
 if(!daten||typeof daten!=='object'||Array.isArray(daten))return false
 const geladen={}
 for(const [art,v] of Object.entries(daten)){
  if(!Object.hasOwn(flotte87,art)||!v)return false
  const f=flotte87[art],a=system87(art)
  const min={blackhawk:37,apache:37,reaper:123,a10:21,littlebird:9}[art]
  const max=art==='littlebird'?58:f.hoehe+3
  if(!position(v)||!innerhalb(v.y,-4,48)||!position(v.optik)||!innerhalb(v.optik.y,min,max)||
   alt&&(v.optik.y!==f.hoehe||v.wahl>(art==='blackhawk'?2:1))||
   !innerhalb(v.kurs,-Math.PI,Math.PI)||!Number.isInteger(v.wahl)||!f.modi[v.wahl]||
   typeof v.waerme!=='boolean'||!Array.isArray(v.fach)||v.fach.length!==(alt?(art==='blackhawk'?1:2):a.fach.length))return false
  for(const [j,q] of v.fach.entries()){
   const m=faecher87(f)[j]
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

export const magazin87=a=>a.fach[a.art==='blackhawk'?(modus87(a).dienst?0:1):a.wahl]
export function blick87(a){
 const b=a.optik,d=dist(b,a),weit=flotte87[a.art].fov
 const yaw=d<.001?a.kurs:face(b,a)
 return {...b,yaw,pitch:Math.atan2(a.y-b.y,d),
  fov:a.zoom?(a.fernoptik?.winkel??weit/3):weit,far:540,roll:angle(yaw-(a.bildkurs??yaw))}
}
function markieren(a,p){
 // Am Kartenrand den Strahl kürzen. Einzelnes Abschneiden von X und Z
 // würde die Optik bei jedem Wechsel zwischen Dach und Boden verdrehen.
 const b=a.optik
 let anteil=1
 if(Math.abs(p.x)>randX)anteil=(Math.sign(p.x)*randX-b.x)/(p.x-b.x)
 if(p.z< -randZ||p.z>kanalZ+3)anteil=Math.min(anteil,((p.z<0?-randZ:kanalZ+3)-b.z)/(p.z-b.z))
 a.x=clamp(b.x+(p.x-b.x)*anteil,-randX,randX)
 a.z=clamp(b.z+(p.z-b.z)*anteil,-randZ,kanalZ+3)
 a.y=clamp(b.y+(p.y-b.y)*anteil,-4,Math.min(48,b.y-1))
}
// Direkt über einem Ziel kann seine Peilung in einem Takt um 180° kippen.
// Die Bildoberkante folgt begrenzt um die Schussachse. Der Strahl durch
// die Bildmitte bleibt exakt auf der Marke, auch während des Überflugs.
function fliegen(s,a,i,dt,f){
 const b=a.optik
 a.zoom=!!i.aim
 const vorher=a.bildkurs??blick87(a).yaw
 steuern88(s,a,i,dt,f)
 if(a.aussen88){delete a.bildkurs;return}
 if(i.dx||i.dy){
  // Maus, Stick und Wischen bewegen den Sensor in den beiden Bildachsen.
  const {yaw,pitch,roll,fov}=blick87(a),k=Math.tan(fov*Math.PI/360)*1.8
  const x=(i.dx||0)*k,y=(i.dy||0)*k
  const rechts=x*Math.cos(roll)-y*Math.sin(roll),oben=x*Math.sin(roll)+y*Math.cos(roll)
  const v=vec(yaw,pitch),r=vec(yaw+Math.PI/2),u=vec(yaw,pitch+Math.PI/2)
  for(const achse of ['x','y','z'])v[achse]+=r[achse]*rechts+u[achse]*oben
  const strahl=vec(Math.atan2(v.x,-v.z),Math.min(-.069,Math.atan2(v.y,Math.hypot(v.x,v.z))))
  if(s.luftraum)s.luftraum.markieren(a,strahl,540)
  else markieren(a,wall(s,b,strahl,(b.y+2)/-strahl.y).at)
 }
 const {yaw,pitch}=blick87(a)
 const schritt=dt*2.4*clamp(Math.cos(pitch)*4)
 a.bildkurs=angle(vorher+clamp(angle(yaw-vorher),-schritt,schritt))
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
 const m=modus87(a),q=magazin87(a),rate=feuerrate(h,a.art)
 a.schuss=q.bis
 if(!q.mag&&q.bis<=t+1e-8){q.mag=m.mag;sound(emit,'insert')}
 const druck=!i.alt&&(i.pressed||i.fire&&(m.auto||!a.abzug))
 const von=a.abzug&&m.auto?Math.max(q.bis,t-dt+.000001):t
 a.abzug=!!i.fire
 if(!druck||q.bis>t+1e-8||a.aussen88)return
 if(m.dienst){
  if(s.luftraum){
   if(!s.luftraum.winde(a,m))return
   a.last={...punkt(a),ab:t,art:m.dienst}
   q.mag=0;a.schuss=q.bis=t+m.laden/rate
   return
  }
  const b=blick87(a),p=wall(s,b,vec(b.yaw,b.pitch),b.far).at
  if(!position(p)||!transport87(s,m.dienst,p,emit,reichweite(h,a.art))){
   a.hinweis=m.dienst==='trupp'&&h.soldaten87.filter(e=>e.dienst==='luft').length>=6?'Lufttrupp vollständig':'Kein gültiges Ziel'
   a.bis=t+1.6;sound(emit,'click');return
  }
  a.last={...punkt(p),ab:t,art:m.dienst}
  a.hinweis={trupp:'Trupp abgesetzt',bergung:'Verwundete geborgen',fracht:'Nachschub ausgeliefert'}[m.dienst];a.bis=t+1.6
  sound(emit,'hofWinde87')
  q.mag=0;a.schuss=q.bis=t+m.laden/rate
  return
 }
 if(m.auto&&a.art==='blackhawk'&&!(a.tuerBis>t)){sound(emit,'hofTuere88');a.tuerBis=t+.47}
 if(m.auto&&a.art==='a10'&&!(a.gauBis>t)){sound(emit,'hofGAU87');a.gauBis=t+.42}
 // Taktrest auch bei niedrigen Bildraten mitnehmen, keine Salven aus
 // einer früheren Sitzung oder nach einem Wechsel nachholen.
 let ab=von
 do{
  abschuss(s,a,i,emit)
  a.pull=m.auto?.52:1
  q.mag--;ab+=m.takt/rate
  a.schuss=q.bis=q.mag?ab:t+m.laden/rate
 }while(m.auto&&q.mag&&q.bis<=t+1e-8)
}
