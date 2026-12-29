import {vorderteile110} from './werkstatt-110.js'
import {vorn110} from './arms-rahmen110.js'
import {vorderteile106} from './werkstatt-106.js'
import {vorn106} from './arms-teile106.js'
import {vorderteile101} from './werkstatt-101.js'
import {vorn101} from './arms-teile101.js'
// Beide Seiten und die untere Auflage bilden ein gemeinsames 3D-Teil.
// Der Handanschlag bleibt frei für Unterlauf, Zweibein oder Vordergriff.
import {K,PI,wood,leather,steel,iron,coal,box,cyl,rod,bevel,screw,group,bake,facette} from './arms-mesh.js'
import {aufnahmen,vorderteile} from './vorderschaft.js'
import {griff85} from './arms-umbau85.js'
import {vorderteile85} from './werkstatt-85.js'
import {griff79} from './arms-umbau79.js'
import {vorderteile79} from './werkstatt-79.js'
import {griff74,ruecklauf74} from './arms-umbau74.js'
import {vorderteile74,wechsel74} from './werkstatt-74.js'
import {griff70} from './arms-umbau70.js'
import {kontakt} from './arms-front.js'
const seiten=[-1,1],blau=0x3e515a,anthrazit=0x30393f
function holzform(p,w,h,l){
 // Die Wölbung läuft an den beiden Stahlkappen schmal aus.
 const schnitt=(j,s)=>{
  const f=Math.sin(PI*j/10),x=w+7*f,z=l*(j/10-.5)
  return [[0,-h-1-f*9,z],[s*(x-12),-h-1-f*9,z],[s*x,-h+8,z],
   [s*x,3,z],[s*(x-6),11,z],[s*(x-7),h-3,z],[0,h-3,z]]
 }
 for(const i of seiten){
  for(let j=0;j<10;j++){
   const a=schnitt(j,i),b=schnitt(j+1,i)
   for(let k=0;k<6;k++){
    const c=k===3?leather:k===1?0x82412a:wood
    if(i>0)facette(p,c,a[k],a[k+1],b[k+1],b[k])
    else facette(p,c,a[k],b[k],b[k+1],a[k+1])
   }
   if(j>0&&j<9)rod(p,leather,a[4],b[4],1.6)
  }
  for(let j=1;j<10;j++){
   const x=i*(w+7*Math.sin(PI*j/10))
   box(p,leather,x,-7,l*(j/10-.5),2,9,3,.43)
  }
 }
}
function bauen(g,k,m,id){
 const [von,bis,w,unten,oben]=m,l=bis-von,h=(oben-unten)/2
 const p=group(g)
 p.name='Vorderschaft · '+vorderteile[k][0]
 for(const i of seiten){
  const z=i*(l/2-7)
  bevel(p,coal,0,0,z,2*w+4,2*h+2,14,7)
  for(const s of seiten)screw(p,s*(w+2),0,z,4)
 }
 if(vorderteile110[k])vorn110(p,k,w,h,l,id)
 else if(vorderteile106[k])vorn106(p,k,w,h,l)
 else if(vorderteile101[k])vorn101(p,k,w,h,l)
 else if(vorderteile85[k])griff85(p,k,w,h,l,id)
 else if(vorderteile79[k])griff79(p,k,w,h,l,id)
 else if(vorderteile74[k])griff74(p,k,w,h,l,id)
 else if(k==='bogen70'||k==='leiter70')griff70(p,k,w,h,l)
 else if(k==='holz')holzform(p,w,h,l-15)
 else if(k==='steg'){
  // Offene Dreiecke, die die Kontur des gewählten Gehäuses zeigen.
  const n=Math.max(3,Math.round(l/37)),d=(l-18)/n
  bevel(p,anthrazit,0,-h-4,0,w*2-4,14,l-7,4)
  for(const i of seiten){
   const x=i*(w+1)
   for(const s of seiten)bevel(p,blau,x,s*(h-4),0,11,12,l-9,3)
   for(let j=0;j<n;j++){
    const z=l*.5-9-j*d,y=(j%2?1:-1)*(h-5)
    rod(p,iron,[x,y,z],[x,-y,z-d],5)
    if(j&&y<0)screw(p,x+i*5,y,z,2.4)
   }
  }
 }else if(k==='sport'){
  bevel(p,anthrazit,0,-5,0,2*w+8,2*h+5,l-18,9)
  bevel(p,iron,0,-h-10,0,2*w-8,12,l-32,4)
  for(const i of seiten)for(const s of seiten){
   const y=-5+s*h*.39
   rod(p,K,[i*(w+3),y,l*.34],[i*(w+3),y,-l*.34],6)
   rod(p,steel,[i*(w+7),y-2,l*.31],[i*(w+7),y-2,-l*.31],1.4)
  }
  for(let j=-2;j<=2;j++)box(p,coal,0,-h-16,j*l*.127,w*1.5,3,6)
 }else if(k==='rippen'){
  bevel(p,coal,0,-2,0,2*w,2*h,l-9,9)
  const n=Math.max(4,Math.round((l-24)/16))
  for(let j=0;j<n;j++){
   const z=(l-24)*((j+.5)/n-.5)
   bevel(p,blau,0,-4,z,2*w+10,2*h+7,8,11)
  }
  bevel(p,iron,0,-h+1,-l*.5+17,w*2+9,32,15,7)
 }else if(k==='loch'){
  bevel(p,iron,0,0,0,w*2+6,h*2,l-17,10)
  const n=Math.floor((l-22)/24),r=Math.min(8,h*.29)
  for(const i of seiten)for(const s of seiten)for(let j=0;j<n;j++){
   const z=((j+.5+s*.18)/n-.5)*(l-26)
   cyl(p,coal,i*(w+3),h*s*.4,z,r+1.7,3,0,0,PI/2)
   cyl(p,K,i*(w+5),h*s*.4,z,r,1.5,0,0,PI/2)
  }
  bevel(p,coal,0,-h-2,0,w*1.6,13,l-7,4)
 }
 return bake(p)
}

// Die Pumpgriffe ersetzen die Schale auf dem beweglichen Schlitten.
// An den übrigen Waffen sitzt das Profil auf dem festen Gehäuse.
export function vorderbau(a,g,wechsel,ramp,anim){
 if(wechsel74(g.barrel))ruecklauf74(a,g,anim,ramp)
 const m=aufnahmen[a.id]
 if(!m)return
 const [von,bis,w,unten,oben]=m,schlitten=a.pump||a.neu?.pumpe
 // Das Holz der Baikal wird zusammen mit der Kipplaufgruppe verkürzt.
 const baikal=a.id==='double',express=a.id==='nitro'
 const kipp=a.id==='gl'?a.hinge:a.id==='billard'?a.neu.kippblock:null
 const z1=baikal?-von:kontakt(a,-von),z2=baikal?-bis-.48*a.frontDelta:kontakt(a,-bis)
 let k=g.vorderschaft??'standard',weg=0
 if(wechsel?.griffPhase!=null){
  const t=wechsel.griffPhase
  k=t<.47?wechsel.before.vorderschaft:wechsel.after.vorderschaft
  weg=t<.47?ramp(t,.11,.47):1-ramp(t,.47,.73)
 }
 const serie=k==='standard'
 if(express){
  const teil=a.rahmenAktiv?.gelenkTeil??a.neu.serienVorderschaft
  teil.visible=serie
 }
 if(a.rahmenAktiv?.kitWangen)a.rahmenAktiv.kitWangen.visible=serie
 if(schlitten){
  for(const o of schlitten.children)if(o.isMesh)o.visible=serie
  if(a.gummipumpe&&!serie)a.gummipumpe.visible=false
 }
 const z=(z1+z2)/2,y=(unten+oben)/2
 if(a.vorn)a.vorn.visible=false
 a.vorn=null
 if(!serie){
  a.profile??={}
  const basis=a.id==='cop357'?a.neu.block:baikal?a.break:express?a.neu.rohre:kipp||schlitten||a.body
  const p=a.vorn=a.profile[k]??=bauen(basis,k,m,a.id)
  p.visible=weg<.994
  p.position.set(-76*weg,y-124*weg,z+18*weg)
  if(baikal)p.position.sub(a.break.position)
  if(kipp===a.hinge&&kipp)p.position.sub(kipp.position)
  p.rotation.z=-weg*.47
  p.scale.z=(z1-z2)/(bis-von)
 }
 const ziel=a.points.vorderschaft
 ziel.position.set(-w-69*weg,y-124*weg,z+18*weg)
 if(a.id==='cop357'||baikal||express){
  const achse=baikal?a.break:express?a.neu.gelenk:a.neu.scharnier
  ziel.position.sub(achse.position).applyQuaternion(achse.quaternion).add(achse.position)
 }
 if(kipp){
  // Beide Kippachsen des GL06 einschliesslich des linearen Vorschubs.
  if(kipp===a.hinge)ziel.position.sub(kipp.position)
  kipp.localToWorld(ziel.position)
  a.body.worldToLocal(ziel.position)
 }
 if(schlitten){
  if(a.neu?.neu112&&a.supports[g.support]?.parent===schlitten){
   a.points.support.position.add(schlitten.position)
  }
  // Der Kurz- und Langrahmen skalieren den gesamten Pumpenschlitten.
  // So greift die Hand auch während eines Schalenwechsels am Anker an.
  if(a.neu?.hundert)ziel.position.multiply(schlitten.scale)
  ziel.position.add(schlitten.position)
 }
}
