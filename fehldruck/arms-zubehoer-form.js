// Die Werkbank und die Handkamera benutzen denselben, einmal gebauten
// Beschlag. Jede Pose folgt dem aktuellen Takt, auch beim Zurückspulen.
import {PI,K,iron,steel,coal,nickel,brass,leather,wood,box,bevel,barrel,rod,cyl,ring,screw} from './arms-mesh.js'
import {teil} from './arms-serie.js'
import {reserveOf} from './munition.js'

const seiten=[-1,1],minze=0x69d8bc,gelb=0xf2b431,rot=0xcb382d,blau=0x354657
function mikrovisier(p){
 // Seitlicher Schwenkfuss. Die Glasscheibe legt sich nach vorne in die
 // offene Schiene. Die Kante neben der Hauptoptik bleibt dabei frei.
 bevel(p,iron,8,0,0,35,9,57,4)
 for(const s of seiten)bevel(p,coal,8*s,5,-5,6,12,34,2)
 cyl(p,steel,0,8,8,5,21,0,0,PI/2)
 screw(p,-11,8,8,3)
 const arm=p.scharnier=teil(p,'FMG · Versenkbügel',0,8,8)
 bevel(arm,coal,0,5,0,13,12,10,2)
 for(const s of seiten)rod(arm,blau,[4*s,7,0],[10*s,20,0],3)
 ring(arm,iron,0,21,0,10,3)
 ring(arm,minze,0,21,2,8,.8)
 barrel(arm,rot,21,1,1.6,2)
 p.pose33=(g,v)=>{
  p.position.set(-29,22,-84)
  arm.rotation.x=-PI/2*(g.akimbo?1:v.faltvisier||0)
 }
}
function griff(p,id){
 if(id==='bar'){
  // Schraubenförmig gewickeltes Band entlang des Stiels.
  for(const z of [-1,1])barrel(p,iron,0,z*51,24,7)
  for(let i=-4;i<=4;i++)ring(p,i===-4?brass:leather,0,0,i*10,22,3.2,.19)
  p.pose33=()=>p.position.set(0,-62,-21)
 }else if(id==='m92'){
  const ruecken=teil(p,'92FS · Wechselrücken')
  ruecken.rotation.x=-.2
  bevel(ruecken,wood,0,0,0,35,78,13,6)
  for(let i=-4;i<=4;i++)box(ruecken,leather,0,i*8,7,32,3,3)
  for(const s of seiten)screw(ruecken,18*s,-29,1,3)
  p.pose33=()=>p.position.set(0,-65,32)
 }else{
  const werkzeug=id==='rivet'
  for(const s of seiten){
   const x=werkzeug?19:21
   const schale=teil(p,werkzeug?'Dämpfungsrippe':'93R · Griffflügel',x*s,0,0)
   schale.rotation.x=werkzeug?-.1:-.2
   bevel(schale,werkzeug?K:leather,0,0,0,10,66,40,4)
   for(let j=-3;j<=3;j++)box(schale,werkzeug?gelb:brass,s*5,j*8,0,2,2,31,j%2?.28:-.28)
   for(const j of seiten)screw(schale,6*s,27*j,10*j,2)
  }
  p.pose33=()=>p.position.set(0,-67,10)
 }
}
function kappe(a,p){
 const {id}=a
 if(id==='bar'){
  barrel(p,steel,0,3,22,19)
  barrel(p,coal,0,-5,24,11)
  barrel(p,nickel,0,-11,19,5)
  for(let i=-2;i<=2;i++)box(p,iron,0,i*6,-14,32-Math.abs(i)*4,2,2)
  p.pose33=()=>p.position.set(0,-13,-607)
 }else if(id==='fmg9'){
  for(const s of seiten){
   cyl(p,coal,27*s,0,0,14,11,0,0,PI/2)
   screw(p,33*s,0,0,6)
  }
  bevel(p,blau,0,0,0,55,17,18,4)
  p.pose33=()=>p.position.set(0,-39,50)
 }else if(id==='mp'||id==='b93'){
  const lang=id==='mp'
  const h=lang?86:49,b=lang?49:35
  bevel(p,coal,0,0,0,b,h,16,6)
  for(let i=-3;i<=3;i++)box(p,i===2&&!lang?brass:iron,0,i*h/8,8,b-6-Math.abs(i),h/16,5)
  for(const s of seiten)rod(p,iron,[s*10,0,-1],[s*10,7,-23],5)
  p.pose33=g=>{
   const arm=a.schulter[g.schaft]
   if(arm&&a.schaftlager?.visible){
    p.position.copy(a.points.schaft.position)
    p.quaternion.copy(arm.quaternion)
    p.translateZ(26)
   }else p.position.set(0,lang?-27:-47,Math.max(45,a.schaftEnde-11))
  }
 }else{
  // Eine offene Unterkante lässt den Schacht der Eagle zugänglich.
  const rund=id==='sw500'
  bevel(p,rund?leather:iron,0,0,21,47,17,16,6)
  if(rund){
   bevel(p,coal,0,-5,0,47,17,47,7)
   for(let i=-2;i<=2;i++)box(p,iron,0,-14,i*8,39,3,4)
  }else for(const s of seiten){
   bevel(p,coal,s*23,0,-1,9,14,47,4)
   screw(p,28*s,0,16,3)
  }
  p.pose33=()=>p.position.set(0,rund?-112:-103,rund?25:18)
 }
}
function auflage(p,id){
 if(id==='g18'){
  const scharnier=teil(p,'G18 · Handauflage')
  barrel(p,iron,0,0,6,49)
  for(const s of seiten)barrel(p,nickel,0,s*23,4,4)
  bevel(scharnier,blau,-19,0,0,39,10,40,4)
  for(let i=1;i<=4;i++)box(scharnier,i===4?minze:K,-8*i,5,0,4,2,36)
  p.pose33=(g,v,blick)=>{
   p.position.set(-22,-92,12)
   scharnier.rotation.z=-1.4*Math.max(v.loading,blick)
  }
 }else if(id==='p210'){
  // Verstellbare seitliche Handballenauflage mit gerändelten Muttern.
  bevel(p,wood,-7,0,0,40,14,60,5)
  for(const z of [-17,17]){
   cyl(p,steel,-18,7,z,3,20)
   cyl(p,brass,-18,-9,z,6,6)
  }
  for(let j=-3;j<=3;j++)box(p,leather,-7,7,j*7,34,2,3)
  p.pose33=()=>p.position.set(-20,-98,16)
 }else{
  bevel(p,coal,0,0,0,49,22,55,6)
  for(const s of seiten)bevel(p,gelb,s*20,7,0,12,20,42,5)
  for(let j=-2;j<=2;j++)box(p,K,0,-11,j*9,41,5,6)
  p.pose33=()=>p.position.set(0,-109,12)
 }
}
function schnelllader(a,p){
 const tief=a.id==='rhino',r=tief?15:18
 // Rechts vom Rahmen, gegenüber der ausschwenkenden Trommel.
 bevel(p,leather,0,0,0,29,42,54,6)
 const hof=teil(p,'Schnelllader · Aufnahme',15,0,0)
 hof.rotation.y=PI/2
 barrel(hof,iron,0,0,r+7,10)
 barrel(hof,K,0,9,9,12)
 const patronen=[]
 for(let i=0;i<6;i++){
  const winkel=i*PI/3
  const h=teil(hof,'Schnelllader · Patrone',r*Math.sin(winkel),r*Math.cos(winkel),0)
  barrel(h,brass,0,6,tief?5:6,11)
  barrel(h,nickel,0,12,2,2)
  patronen.push(h)
 }
 const riemen=teil(p,'Schnelllader · Lasche',15,22,0)
 rod(riemen,leather,[0,0,0],[18,-21,0],5)
 screw(riemen,20,-21,0,4)
 p.pose33=(g,v,blick)=>{
  p.position.set(29,-28,tief?-30:-15)
  riemen.rotation.z=.98*Math.max(v.loading,blick)
  const n=reserveOf(g,g.selected??'normal')
  for(let i=0;i<6;i++)patronen[i].visible=i<n
 }
}
function rollenhalter(a,p){
 bevel(p,iron,0,0,0,80,12,49,5)
 const hebel=teil(p,'Rollenhalter · Schnapper',-38,0,0)
 for(const s of seiten){
  rod(p,coal,[s*36,0,0],[s*39,-50,0],6)
  screw(p,s*44,-46,0,5)
 }
 bevel(hebel,gelb,0,-17,0,14,41,21,4)
 box(hebel,K,-7,-25,0,3,11,21)
 p.pose33=(g,v,blick)=>{
  p.position.set(0,-36,-167)
  hebel.rotation.z=-.68*Math.max(v.loading,blick)
 }
}
function amMagazin(a,p){
 // Boden und Bügel verlassen die Waffe mit dem zugehörigen Magazin.
 // Während der Übergabe kann kurz keines der beiden zu sehen sein.
 const boden=a.id==='compact'
 const teilgruppe=teil(p,boden?'P229 · Abdeckplatte':'USAS · Aufnahme')
 let buegel
 if(boden){
  bevel(teilgruppe,blau,0,0,0,40,8,47,3)
  for(let j=-2;j<=2;j++)box(teilgruppe,j===2?minze:iron,0,-5,j*8,33,3,4)
 }else{
  bevel(teilgruppe,coal,0,0,0,52,18,13,4)
  buegel=teil(teilgruppe,'USAS · Klappbügel')
  for(const s of seiten){
   rod(buegel,steel,[s*19,0,0],[s*19,-32,0],4)
   screw(teilgruppe,s*26,0,0,4)
  }
  rod(buegel,iron,[-19,-32,0],[19,-32,0],7)
  for(let i=-2;i<=2;i++)cyl(buegel,K,i*6,-32,0,8,3,0,0,PI/2)
 }
 p.pose33=(g,v,blick)=>{
  const m=a.mag.visible?a.mag:a.spare
  const k=m===a.spare&&v.view.install?v.view.install.after.magazine:g.magazine
  teilgruppe.visible=m.visible
  p.position.copy(m.position)
  p.quaternion.copy(m.quaternion)
  if(boden)p.translateY(k==='long'?-46:k==='stick'?-94:k==='drum'?-79:-14)
  else{
   const kasten=k==='box'||k==='clear'
   p.translateY(kasten?-134:k==='long'?-117:-97)
   p.translateZ(kasten?40:68)
   buegel.rotation.x=-1.2*Math.max(blick,v.loading)
  }
 }
}
function trichter(a,p){
 const {id}=a
 const vector=id==='vector',breite=vector?23:id==='m1911'?18:20
 const farbe=vector?gelb:id==='m1911'?brass:id==='m92'?steel:blau
 for(const s of seiten){
  box(p,iron,s*breite,0,0,7,19,51,0,0,s*.23)
  box(p,coal,0,0,s*24,2*breite+5,19,6,-s*.22)
  bevel(p,farbe,s*(breite+2),-8,0,9,5,57,2)
  if(id!=='m1911')screw(p,s*(breite+4),2,0,2)
 }
 p.pose33=()=>p.position.set(0,vector?-71:-100,vector?-111:16)
}
export function form33(a,p,k){
 const id=a.id
 if(k==='punkt'&&id==='fmg9')mikrovisier(p)
 else if(k==='griff')griff(p,id)
 else if(k==='kappe')kappe(a,p)
 else if(k==='auflage')auflage(p,id)
 else if(k==='boden'||k==='halter'&&id==='rotation')amMagazin(a,p)
 else if(k==='halter'&&id==='nail')rollenhalter(a,p)
 else if(k==='halter')schnelllader(a,p)
 else if(k==='trichter')trichter(a,p)
 else return false
 return true
}
