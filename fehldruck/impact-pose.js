// Körperkoordinaten in Metern. +1 ist die eigene rechte Hand, im Rig die -X-Seite.
import {gangPose,gangTreffer} from './gang-gelenke.js'
import {duty} from './dienst.js'
import {wachbetrieb} from './trainingsart.js'
import {brandPanik} from './brand.js'

export const glieder=['armL','armR','legL','legR']
export const zonen=['head','chest','abdomen',...glieder]
export const seite=z=>z?.endsWith('L')?-1:z?.endsWith('R')?1:0
export const langwaffe=id=>['mp','pump','double','carbine','lmg','lever','rifle'].includes(id)
export const regulaer=(s,e)=>s.armory===5&&wachbetrieb(s)&&!s.duel&&!s.rules?.includes('friedlich')&&
 e.kind!=='boss'&&!e.verschüttet&&!e.board&&!e.drillAbsent&&!!duty(e,s)
export const hatReserve=(e,s)=>e.impact?.sidearm??(regulaer(s,e)&&langwaffe(duty(e,s)?.id)&&!e.disarmed)
export const intakt=(e,z)=>(e.impact?.damage[z]||0)<100
export const haende=e=>Number(intakt(e,'armL'))+Number(intakt(e,'armR'))
export const gehfaehig=e=>intakt(e,'legR')&&intakt(e,'legL')
export const einsatzbereit=e=>gehfaehig(e)&&haende(e)>0
export const unten=e=>!!e.impact&&e.impact.posture!=='stand'
export const angeschlagen=(e,k)=>Math.max(e.impact?.damage[k+'L']||0,e.impact?.damage[k+'R']||0)>=40
const sat=n=>Math.min(1,Math.max(0,n))
const mix=(a,b,q)=>a+(b-a)*q
export const zwischen=(a,b,q)=>({x:mix(a.x,b.x,q),y:mix(a.y,b.y,q),z:mix(a.z,b.z,q)})
// Die Abwehr hebt den Ellbogen mit der Hand. Der bisherige Ellbogen
// legt die Beugeseite fest, damit die Hand beim Griff zum Kragen nicht
// vom Ärmel abhebt und der Arm bei wechselndem Ziel nicht umklappt.
function abwehren(s,b,ziel){
 const dx=ziel.x-s.x,dy=ziel.y-s.y,dz=ziel.z-s.z,n=Math.hypot(dx,dy,dz)
 if(n<.001)return [b,ziel]
 const x=dx/n,y=dy/n,z=dz/n,d=Math.min(n,.632)
 const a=(d*d+.322*.322-.315*.315)/(2*d)
 const abb=(b.x-s.x)*x+(b.y-s.y)*y+(b.z-s.z)*z
 const px=b.x-s.x-x*abb,py=b.y-s.y-y*abb,pz=b.z-s.z-z*abb
 const f=Math.sqrt(Math.max(0,.322*.322-a*a))/Math.max(.001,Math.hypot(px,py,pz))
 return [{x:s.x+x*a+px*f,y:s.y+y*a+py*f,z:s.z+z*a+pz*f},{x:s.x+x*d,y:s.y+y*d,z:s.z+z*d}]
}
export function koerper(e,t=e.impact?.clock??0){
 const w=e.impact,hand=w?.hand||1,side=Math.cos(e.yaw),front=Math.sin(e.yaw)
 // Beim Verbinden und Ziehen sinkt die gleiche Körpermitte wie im Modell.
 const duck=(e.duck||0)+(e.rescuedBy!=null?.335*.88:e.behandlung!=null?.335*.58:0)
 const rollen=w?.posture==='roll'&&gehfaehig(e),end=w?.rollUntil-t
 const fall=rollen?sat(Math.min(.85-end,end)/.245):w?.posture==='fall'?sat((t-w.fallAt)/.51):unten(e)?1:0
 const low=fall*fall*(3-2*fall),sink=Math.sin(fall*Math.PI)*.14,roll=w?.posture==='roll'?Math.sin(Math.PI*sat((w.rollUntil-t)/.85)):0
 // Armabwehr und Blick arbeiten in der gleichen Simulation wie die
 // Kapseln. Nach dem Aufflammen bleibt der Lauf bei leichten Bränden frei.
 const panik=brandPanik(e,t)&&w?.posture!=='crawl'&&w?.posture!=='roll'
 const alterBrand=panik?Math.max(0,t-(e.burn.since??t)):0
 const abwehr=panik?sat(alterBrand/.11)*(e.burn.stark===false?sat((.42-alterBrand)/.14):1):0
 const schlag=abwehr*(.5+.5*Math.sin(alterBrand*17))
 const run=Math.min(1,(e.walk||0)*.43),stride=Math.sin(e.phase||0)*run*(angeschlagen(e,'leg')?.53:1)
 const crawl=w?.posture==='crawl'?Math.sin(t*8)*.086:0
 // Schneller Impuls, langsames Abfangen. Die sichtbare Pose und die
 // Trefferkapseln benutzen exakt dieselbe Kurve.
 const alter=w?.flinchUntil>t?.35-(w.flinchUntil-t):.35
 const spitze=w?.last?.zone?.startsWith('leg')?.105:.059
 const stoss=sat(alter<spitze?alter/spitze:(.35-alter)/(.35-spitze))
 const flinch=stoss*stoss*(3-2*stoss)*(e.impactWeight||0)
 const recoil=flinch*.125,dx=recoil*Math.sin((e.impactYaw||0)-e.yaw),dz=recoil*Math.cos((e.impactYaw||0)-e.yaw)
 const knick=w?.last?.zone?.startsWith('leg')?flinch*.36:0
 const down=w?.last?.zone==='abdomen'?flinch*.21:0,reach=w?.space??1
 function at(x,y,z,b,h,f){
  const u=mix(x,b,low),v=mix(z,f*reach,low)
  return {x:e.x+u*side+v*front,y:e.y+mix(y-Math.min(1,y)*knick,h,low)-sink,z:e.z+u*front-v*side}
 }
 const hip=at(0,.91-duck,0,0,.18,-.05)
 const chest=at(dx,1.265-duck-down,.018+dz,.09*roll,.316,.29)
 const head=at(dx+.041*abwehr*Math.sin(11*alterBrand),1.7-duck-down-.049*abwehr,.021+dz+.059*schlag,.13*roll,.419,.60+crawl)
 const eye=at(dx,1.56-duck-down,.035+dz,.13*roll,.421,.72+crawl)
 const holster=at(.23,.87-duck,.02,.23,.20,-.08)
 const p={hip,chest,head,eye,holster,abdomen:zwischen(hip,chest,.30),low}
 const draw=sat(((w?.drawUntil||0)-t)/.56),reload=w?.reloadUntil>t?Math.sin(Math.PI*sat((w.reloadUntil-t)/1.73)):0
 const raise=e.wind>0||e.aim||w?.pistol?1:sat(e.raise||0)
 const grip=zwischen(at(.143*hand,1.12+.19*raise-duck-down-.26*reload,.34+dz,.238*hand,.312-.09*reload,.76),holster,draw)
 for(const i of [-1,1]){
  const k=i<0?'L':'R',support=i!==hand,disabled=!intakt(e,'arm'+k),limp=!intakt(e,'leg'+k)
  const getroffen=w?.last?.zone==='arm'+k
  const reaktion=getroffen?flinch:0
  const last=(w?.damage['arm'+k]||0)>=40
  const fassen=last&&!disabled?Math.max(reaktion,.09+.063*Math.sin(11*t)):0
  const shoulder=at(.222*i+dx,1.373-duck-down-.1*reaktion,.022+dz-.09*reaktion,.229*i,.325+i*.125*roll,.345)
  let elbow=disabled?at(.246*i,1.047-duck,.038,.253*i,.139,.134):
   at((.322+.12*reaktion)*i+dx,1.094-duck-down-.14*fassen,.146+dz-.17*fassen,.365*i,.142,.45+i*crawl)
  let palm=support?at(.052*i,1.15+.136*raise-duck-down,.51,.133*i,.283,.747):grip
  if(fassen)palm=zwischen(palm,at(.21*i,1.015-duck,.23,.286*i,.14,.45),Math.min(1,fassen*1.7))
  if(support&&reload)palm=zwischen(palm,{...grip,y:grip.y-.108},reload)
  if(disabled||w?.posture==='roll'||w?.posture==='crawl'||e.rescuedBy!=null||support&&(w?.pistol&&!reload||w?.drawUntil>t))
   palm=at(.272*i,.835-duck,.083,.262*i,.108,disabled?-.087:.5-i*crawl)
  if(abwehr&&!disabled){
   const ziel=e.burn.anchor||'chest',heiss=ziel==='head',tief=ziel.startsWith('leg')||ziel==='abdomen'
   // Der freie Arm schlägt zur brennenden Stelle. Die Waffenhand
   // weicht seitlich aus, damit der Lauf die Bewegung nicht kreuzt.
   const aus=at(i*.374,1.08-duck+.073*Math.sin(13*alterBrand),.281,.318*i,.21,.46)
   const klopfen=at(.13*seite(ziel)+i*.143*schlag,
    (heiss?1.51:tief?.937:1.21)+.20*schlag-duck,.272+.17*schlag,.205*i,.26,.48)
   const [bogen,zielhand]=abwehren(shoulder,elbow,zwischen(palm,support||haende(e)===1?klopfen:aus,abwehr))
   palm=zielhand
   elbow=zwischen(elbow,bogen,abwehr)
  }
  p['shoulder'+k]=shoulder;p['hand'+k]=palm;p['arm'+k]=elbow
  p['thigh'+k]=at(.131*i,.868-duck,0,.137*i,.174,-.08)
  p['leg'+k]=at(.142*i,.49-.43*duck,.042+.134*i*stride+duck,.203*i,limp?.12:.19,-.445+i*crawl)
  p['foot'+k]=at(.148*i,.106+Math.max(0,.082*i*stride),.259*i*stride,.235*i,.1,-.827+i*crawl)
 }
 const gang=gangPose(e)
 if(gang)gangTreffer(p,e,gang)
 const palm=p[hand===1?'handR':'handL'],offset=w?.pistol?.238:.46
 const pitch=w?.pitch||0
 p.muzzle={x:palm.x+offset*front*Math.cos(pitch),y:palm.y+.042+offset*Math.sin(pitch),z:palm.z-offset*side*Math.cos(pitch)}
 return p
}
export function sicht(e){
 return koerper(e).eye
}
export function grob(zone,at,e){
 if(zone==='head')return 'head'
 if(zone?.startsWith('arm'))return !unten(e)&&at.y-e.y+(e.duck||0)>=1.28?'shoulder':'arm'
 return zone?.startsWith('leg')?'leg':'torso'
}
export function ort(e,at){
 if(unten(e)){
  const p=koerper(e),d=k=>Math.hypot(at.x-p[k].x,at.y-p[k].y,at.z-p[k].z)
  return zonen.filter(k=>!e.impact.missing[k]).sort((a,b)=>d(a)-d(b))[0]
 }
 const h=at.y-e.y+(e.duck||0),x=(at.x-e.x)*Math.cos(e.yaw)+(at.z-e.z)*Math.sin(e.yaw),k=x<0?'L':'R'
 return h>1.48?'head':h<.77?'leg'+k:Math.abs(x)>(h>=1.28?.191:.235)?'arm'+k:h<1.12?'abdomen':'chest'
}

// Eintritt in eine Kapsel, auch wenn der relative Strahl durch die Bewegung
// des Ziels keine Einheitslänge mehr hat. Endkappen einzeln testen.
function kapsel(a,b,r,start,v,limit){
 const x=b.x-a.x,y=b.y-a.y,z=b.z-a.z,k=x*x+y*y+z*z
 const X=start.x-a.x,Y=start.y-a.y,Z=start.z-a.z
 const vv=v.x*v.x+v.y*v.y+v.z*v.z,uv=x*v.x+y*v.y+z*v.z,ux=x*X+y*Y+z*Z
 const vx=v.x*X+v.y*Y+v.z*Z,xx=X*X+Y*Y+Z*Z-r*r
 let d=limit,grade=0
 function root(A,B,C,cap){
  if(A<1e-12)return
  const det=B*B-A*C
  if(det<0||B>0&&C>0)return
  const t=Math.max(0,(-B-Math.sqrt(det))/A)
  if(t>=d||!cap&&(ux+t*uv<0||ux+t*uv>k))return
  d=t;grade=Math.min(1,Math.sqrt(det/A)/r)
 }
 if(k>1e-8)root(vv-uv*uv/k,vx-uv*ux/k,xx-ux*ux/k,false)
 root(vv,vx,xx,true)
 root(vv,vx-uv,xx+k-2*ux,true)
 return d<limit?{d,grade}:null
}
export function schnitt(e,t,start,v,limit,alt){
 const a=alt||e,x=a.x-start.x,y=a.y+.88-start.y,z=a.z-start.z
 const u=Math.max(0,Math.min(limit,(x*v.x+y*v.y+z*v.z)/(v.x*v.x+v.y*v.y+v.z*v.z||1)))
 if((x-u*v.x)**2+(y-u*v.y)**2+(z-u*v.z)**2>2.7)return null
 const p=koerper(alt?{...e,...alt}:e,alt?.t??t)
 let result=null
 function test(zone,one,two,r){
  if(e.impact?.missing[zone])return
  const hit=kapsel(one,two,r,start,v,limit)
  if(!hit)return
  limit=hit.d;result={...hit,zone,posture:e.impact?.posture||((e.duck||0)>.1?'kneel':e.walk?'run':'stand')}
 }
 volumen(p,test)
 return result
}

// Umgekehrter Strahl durch genau dieselbe Zone in der Pose bei Eintritt.
// Ein Durchschuss von Glas oder Holz vor dem Treffer zählt hier nicht.
export function austritt(p,zone,at,v){
 const start={x:at.x+v.x,y:at.y+v.y,z:at.z+v.z},rück={x:-v.x,y:-v.y,z:-v.z}
 let d=.945
 volumen(p,(k,a,b,r)=>{
  if(k!==zone)return
  const hit=kapsel(a,b,r,start,rück,d)
  if(hit)d=hit.d
 })
 if(d<.945&&d>0)return {x:start.x-v.x*d,y:start.y-v.y*d,z:start.z-v.z*d}
}
function volumen(p,test){
 const h=p.head
 test('head',{...h,y:h.y-.012},{...h,y:h.y+.016},.205)
 test('chest',p.chest,zwischen(p.chest,p.head,.08),.192)
 test('abdomen',p.hip,zwischen(p.hip,p.chest,.55),.185)
 for(const k of ['L','R']){
  const arm='arm'+k,leg='leg'+k
  test(arm,p['shoulder'+k],p[arm],.101)
  test(arm,p[arm],p['hand'+k],.083)
  test(leg,p['thigh'+k],p[leg],.123)
  test(leg,p[leg],p['foot'+k],.11)
 }
}
