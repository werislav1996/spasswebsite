// Geometrie in Metern, ohne THREE. +Z zeigt im Modell nach vorne.
// Der Fuss dreht um den Knöchel. Der Messpunkt liegt mittig unter der Sohle.
const oben=.39,unten=.35
export const reichweite=oben+unten-.004
const grenze=(x,a,b)=>Math.max(a,Math.min(b,x))
export const koerperbreite=e=>e.sw?1+((e.id*3+e.group)%5-2)*.018:1
export function tragend(e){
 return e.hp>0&&!e.ko&&!e.escaped&&!e.drillAbsent&&!e.board&&!e.schlaf&&!e.wecken&&
  !e.bodyFall&&!e.verschüttet&&!e.vy&&!e.push&&e.rescuedBy==null&&
  (!e.impact||e.impact.posture==='stand')&&!e.impact?.missing?.legL&&!e.impact?.missing?.legR
}
export function gangPose(e){
 const g=e.gang
 if(g&&tragend(e)&&Math.abs(e.x-g.x)+Math.abs(e.z-g.z)+Math.abs(e.y-g.y)<.002&&
    g.generation===(e.generation||0)&&e.examining==null&&e.fetch?.grab==null&&e.assisting==null&&e.tactic?.kind!=='breach')return g
}
// Vor der Beckenhöhe erst den Spielraum beider Beine berechnen.
// Dieselbe Abbildung berücksichtigt die individuelle Breite der Uniform.
export function gelenk(e,g,f,o){
 const c=Math.cos(e.yaw),d=Math.sin(e.yaw),b=koerperbreite(e)
 const yaw=e.yaw-f.yaw,cs=Math.cos(f.roll),sn=Math.sin(f.roll)
 const r=.054*cs-.093*sn
 const dx=f.x-e.x,dz=f.z-e.z
 o.ax=-(dx*c+dz*d)/b-r*Math.sin(yaw)
 o.ay=f.y-e.y-.012+.093*cs+.054*sn
 o.az=dx*d-dz*c-r*Math.cos(yaw)
 const a=e.yaw-g.becken
 o.hx=g.seit+.137*f.side*Math.cos(a)
 o.hz=g.vor-.137*f.side*Math.sin(a)
 const x=o.ax-o.hx,z=o.az-o.hz
 return o.ay+Math.sqrt(Math.max(0,reichweite**2-x*x-z*z))
}
// Die Knie zeigen entlang der Winkelhalbierenden von Schuh und Hüfte leicht
// nach aussen. Weder Länge noch Skalierung der beiden Knochen ändern sich.
export function bein(e,g,f,o){
 gelenk(e,g,f,o)
 const x=o.ax-o.hx,y=o.ay-g.h,z=o.az-o.hz
 const d=Math.sqrt(x*x+y*y+z*z)||.00001,l=grenze(d,.199,oben+unten-.0004)
 const nx=x/d,ny=y/d,nz=z/d
 const a=e.yaw-g.becken,rest=g.becken-f.yaw
 const pol=a+grenze(Math.atan2(Math.sin(rest),Math.cos(rest)),-.8,.8)*.48+f.side*.135
 const px=Math.sin(pol),pz=Math.cos(pol)
 const rx=-pz*ny,ry=pz*nx-px*nz,rz=px*ny,k=1/Math.max(.00001,Math.sqrt(rx*rx+ry*ry+rz*rz))
 o.rx=rx*k;o.ry=ry*k;o.rz=rz*k
 const an=(oben*oben+l*l-unten*unten)/(2*l)
 const ab=Math.sqrt(Math.max(0,oben*oben-an*an))
 o.kx=o.hx+nx*an+(ny*o.rz-nz*o.ry)*ab
 o.ky=g.h+ny*an+(nz*o.rx-nx*o.rz)*ab
 o.kz=o.hz+nz*an+(nx*o.ry-ny*o.rx)*ab
 o.winkel=Math.acos(grenze((l*l-oben*oben-unten*unten)/(2*oben*unten),-1,1))
 if(d!==l){o.ax=o.hx+nx*l;o.ay=g.h+ny*l;o.az=o.hz+nz*l}
 return o
}
const tmp={}
export function gangTreffer(p,e,g){
 const c=Math.cos(e.yaw),d=Math.sin(e.yaw),b=koerperbreite(e)
 function ziel(a,x,y,z){
  a.x=e.x-c*x*b+d*z;a.y=e.y+.012+y;a.z=e.z-d*x*b-c*z
 }
 // Nur die beweglichen Treffervolumen folgen dem Oberkörper. Sehpunkt
 // und Schussursprung bleiben unabhängig davon unter Kontrolle der KI.
 const griff=g.griff||0,duck=e.duck||0
 const neigung=(.077+.117*g.lauf)*g.tempo
 const nick=neigung*g.vorwaerts+.063*(g.antritt-g.bremsen)+.651*griff+.134*duck/.23
 const rolle=.026*23*g.seit-neigung*g.seite*.73
 const vor=g.vor+.124*griff-.093*duck/.23
 const hoch=g.h-.787+duck
 const x=-Math.sin(rolle),y=Math.cos(nick)*Math.cos(rolle)-1,z=Math.sin(nick)*Math.cos(rolle)
 function rumpf(a,h){
  const quer=(g.seit+h*x)*b,lang=vor+h*z
  a.x+=-quer*c+lang*d;a.y+=hoch+h*y;a.z+=-quer*d-lang*c
 }
 rumpf(p.hip,0);rumpf(p.abdomen,.11);rumpf(p.chest,.37);rumpf(p.head,.77)
 rumpf(p.shoulderL,.535);rumpf(p.shoulderR,.535)
 for(const f of g.fuesse){
  const q=bein(e,g,f,tmp),k=f.side<0?'R':'L'
  ziel(p['thigh'+k],q.hx,g.h,q.hz)
  ziel(p['leg'+k],q.kx,q.ky,q.kz)
  ziel(p['foot'+k],q.ax,q.ay,q.az)
 }
}

// Kontrollpunkte vor Einführung der Fusskontakte erhalten beim ersten
// Welttakt einen Stand. In einem neuen darf kein halber Schritt fehlen.
export function gangGueltig(e){
 const g=e.gang
 if(g===undefined)return true
 const zahlen=(a,felder)=>felder.split(' ').every(k=>Number.isFinite(a[k]))
 if(!g||!Array.isArray(g.fuesse)||g.fuesse.length!==2||
    !zahlen(g,'x y z blick becken schulter dreh t generation h seit vor landung tempo vorwaerts seite antritt lauf bremsen warten phase rhythmus')||
    g.griff!==undefined&&!(Number.isFinite(g.griff)&&g.griff>=0&&g.griff<=1)||
    g.auflage!==null&&!Number.isFinite(g.auflage)||![0,1].includes(g.naechster)||
    g.h<.3||g.h>1.5||Math.abs(g.seit)>.2||Math.abs(g.vor)>.3||
    g.geht!=null&&(typeof g.geht!=='boolean'||!zahlen(g,'dx dz stiege')))return false
 const nah=(x,y,z)=>Math.abs(x-g.x)<3&&Math.abs(y-g.y)<2&&Math.abs(z-g.z)<3
 return g.fuesse.every((f,i)=>{
  if(!f||f.side!==2*i-1||!zahlen(f,'x y z yaw roll nummer stand sohle')||!nah(f.x,f.y,f.z)||
     typeof f.boden!=='boolean'||typeof f.flach!=='boolean'||typeof f.stufe!=='boolean'||Math.abs(f.roll)>2)return false
  const q=f.schwung
  if(f.boden)return q===null
  if(q?.sprint!==undefined&&(!q.sprint||!zahlen(q.sprint,'x z')||Math.hypot(q.sprint.x,q.sprint.z)>1.5))return false
  return !f.flach&&!!q&&zahlen(q,'vonX vonY vonZ vonWinkel vonRoll x y z yaw hub lauf dauer zeit probe')&&
   nah(q.x,q.y,q.z)&&nah(q.vonX,q.vonY,q.vonZ)&&q.dauer>0&&q.dauer<1&&q.zeit>=0&&q.zeit<=q.dauer&&
   Number.isInteger(q.probe)&&q.probe>=0&&q.probe<=3&&typeof q.eigen==='boolean'&&typeof q.stufe==='boolean'
 })
}
