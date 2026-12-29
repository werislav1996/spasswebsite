// Die langen Kästen sind Teil des festen Systems. Trommel und Sichel
// verwenden wie die übrigen Wechselmagazine getrennte Zeichenbereiche.
import {PI,coal,iron,steel,brass,nickel,wood,box,bevel,barrel,rod,ring,screw} from './arms-mesh.js'
import {teil} from './arms-serie.js'
import {magazine85,radius85,winkel85} from './werkstatt-85.js'

const seiten=[-1,1],graphit=0x384655
function reihe(p,n,bauen){
 const q=teil(p,'Sichtpatronen')
 for(let i=0;i<n;i++){
  bauen(q,i)
  if(!i)q.userData.indices=q.userData.build.i.length
 }
 return q
}

export function kasten85(a,z){
 const {id,neu:f}=a,[key,n,titel]=magazine85[id]
 const kurz=id==='c96',keil=id==='sks',x=kurz?19:23,d=kurz?29:39
 // Das Fenster beginnt unter dem fest modellierten Serienkasten.
 const start=kurz?46:keil?48:32,schritt=kurz?4.2:5.1,hub=schritt*n
 const tief=start+hub+8,versatz=keil?-21:kurz?-5:0
 const p=f.kasten85=teil(a.body,titel,0,-26,z)
 p.visible=false
 bevel(p,graphit,0,-start*.5,0,2*x+6,start+3,2*d+6,5)
 bevel(p,coal,0,-start+3,0,2*x+9,9,2*d+9,3)
 bevel(p,iron,0,-tief,versatz,2*x+8,11,2*d+8,3)
 for(const s of seiten){
  const band=teil(p,'Führung',0,-(start+tief)*.5,s*d+versatz*.5)
  band.rotation.x=-Math.atan2(versatz,tief-start)
  const l=Math.hypot(tief-start,versatz)+4
  bevel(band,coal,0,0,0,x*2+4,l,7,3)
  for(const i of seiten){
   bevel(band,iron,x*i,0,-5*s,7,l,14,3)
   screw(band,(x+4)*i,l*.37,-4*s,2.5)
   screw(band,(x+4)*i,-l*.38,-4*s,2.5)
  }
  // Die SKS-Schale läuft als schräger Keil aus. Der K31 besitzt
  // drei kurze Querrippen, die Mauser zwei hohe Brücken.
  const anzahl=kurz?2:keil?1:3
  for(let j=0;j<anzahl;j++){
   const u=(j+1)/(anzahl+1)
   bevel(p,kurz?graphit:keil?iron:steel,s*(x+1),-start-u*hub,versatz*u,6,kurz?8:5,d*2,2)
  }
  if(keil)rod(p,graphit,[s*x,-start,d-5],[s*x,-tief,versatz-d+4],4)
 }
 const patronen=reihe(p,n,(q,i)=>{
  const u=(i+.5)/n,y=-start-u*hub,ort=u*versatz,X=(i%2?1:-1)*(x-9)
  barrel(q,brass,y,ort,schritt*.87,2*d-13,X)
  barrel(q,nickel,y,ort+d-8,schritt*.91,3,X)
 })
 const platte=teil(p,'Zubringer')
 bevel(platte,steel,0,0,0,2*x,4,2*d-10,1.6)
 for(const s of seiten)box(platte,nickel,s*x,0,0,3,5,d*.8)
 f.stand85={key,n,start,schritt,versatz,patronen,platte}
}

export function kastenstand85(a,g){
 const {kasten85:p,stand85:{key,n,start,schritt,versatz,patronen,platte}}=a.neu
 p.visible=g.magazine===key
 if(!p.visible)return
 const rest=Math.min(n,g.mag)
 patronen.visible=rest>0
 patronen.children[0].geometry.setDrawRange(0,patronen.userData.indices*rest)
 platte.position.set(0,-start-schritt*rest-3,versatz*rest/n)
 a.points.magazine.position.set(-23,p.position.y-start-schritt*n*.58,p.position.z+versatz*.58)
}

function spirale(f,top,n){
 f.position.y=-96
 bevel(f,iron,0,84,0,43,53,53,6)
 barrel(f,coal,0,0,19,61)
 for(const s of seiten){
  const z=32*s
  for(const r of [22,52,79])ring(f,graphit,0,0,z,r,r===79?5:3)
  for(let j=0;j<5;j++){
   const u=j*PI*.4+.22,x=Math.sin(u),y=Math.cos(u)
   rod(f,iron,[x*18,y*18,z],[x*79,y*79,z],4)
   barrel(f,steel,71*y,z+s*4,3,4,71*x)
   box(f,graphit,79*x,79*y,0,17,9,62,0,0,-u)
  }
 }
 top.position.y=110
 barrel(top,brass,0,0,5,46)
 // Die Bogenlänge pro Glied ist über die drei Windungen annähernd
 // konstant. Innen kommen daher weniger Glieder auf eine Umdrehung.
 reihe(f,n,(q,i)=>{
  const r=radius85((i+.5)/n)
  const winkel=winkel85(r),x=r*Math.sin(winkel),y=r*Math.cos(winkel)
  barrel(q,brass,y,0,4.2,53,x)
  barrel(q,nickel,y,25,4.3,3,x)
  box(q,iron,x,y,0,12.4,9,14,0,0,-winkel)
 })
 const rad=teil(f,'Mitnehmer')
 rad.userData={art:'spirale85',n}
 barrel(rad,iron,0,0,12,73)
 for(const s of seiten){
  bevel(rad,steel,0,0,s*38,9,37,6,3)
  barrel(rad,nickel,0,42*s,6,3)
 }
 return [-82,-111,13]
}
function sichel(f,top,n){
 const r=108,winkel=1.77
 const punkt=(u,radius,x=0)=>[x,-radius*Math.sin(u),radius*Math.cos(u)-r]
 bevel(f,iron,0,-2,0,44,24,80,6)
 for(let j=0;j<n;j++){
  const u=winkel*(j+.5)/n
  for(const rad of [72,144]){
   box(f,graphit,...punkt(u,rad),41,rad*winkel/n+2,6,u)
   for(const s of seiten)box(f,coal,...punkt(u,rad,18*s),6,rad*winkel/n+2,12,u)
  }
 }
 for(const s of seiten){
  for(const u of [.09,.55,1.18,1.71]){
   box(f,iron,...punkt(u,r,20*s),6,9,80,u)
   screw(f,24*s,...punkt(u,141).slice(1),2.7)
  }
  for(let j=0;j<6;j++)rod(f,steel,punkt(.55+.1*j,76+11*j,22*s),punkt(.65+.1*j,87+11*j,22*s),3)
 }
 box(f,wood,...punkt(winkel,r),46,12,84,winkel)
 barrel(top,brass,0,0,5,62)
 reihe(f,n,(q,i)=>{
  const u=winkel*(i+.5)/n
  rod(q,brass,punkt(u,78),punkt(u,138),4.25)
  rod(q,nickel,punkt(u,133),punkt(u,137),4.5)
 })
 const arm=teil(f,'Mitnehmer',0,0,-r)
 arm.userData={n,art:'halbmond',winkel}
 box(arm,steel,0,0,r,38,4,59)
 for(const s of seiten)box(arm,nickel,18*s,0,r,5,8,25)
 return [-22,-95,-55]
}

export function magazin85(p,id,n){
 const f=teil(p,'Magazinkörper'),top=teil(f,'Zubringerpatrone')
 return id==='rpd'?spirale(f,top,n):sichel(f,top,n)
}
