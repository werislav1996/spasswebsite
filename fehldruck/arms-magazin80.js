import {PI,coal,iron,steel,nickel,brass,red,box,rod,ring,bevel,barrel,screw} from './arms-mesh.js'
import {teil} from './arms-serie.js'

const seiten=[-1,1],graphit=0x384655
// Beide Hälften des Korbs drehen am selben Gelenk wie die zwölf
// Patronenböden. Jede offene Strebe liegt zwischen zwei Kammern.
export function korb80(f){
 const p=f.korb80=teil(f.walze,'Korbtrommel')
 barrel(p,iron,0,0,26,102)
 for(const z of [-40,0,40])ring(p,coal,0,0,z,63,z===0?4:6)
 f.huelsen80=[]
 for(let i=0;i<12;i++){
  const u=PI*i/6,x=Math.sin(u),y=Math.cos(u)
  const k=u+PI/12,s=Math.sin(k),c=Math.cos(k)
  for(const z of [-44,44]){
   ring(p,steel,47*x,47*y,z,13,2.5)
   rod(p,graphit,[22*s,22*c,z],[63*s,63*c,z],3.7)
  }
  if(i%2===0){
   box(p,graphit,s*63,c*63,0,16,11,91,0,0,-k)
   box(p,steel,s*69,c*69,0,6,4,65,0,0,-k)
  }else{
   rod(p,iron,[54*s,54*c,-42],[63*s,63*c,0],4)
   rod(p,iron,[54*s,54*c,42],[63*s,63*c,0],4)
  }
  const h=teil(p,'Korbkammer '+(i+1),47*x,47*y,0)
  barrel(h,red,0,-3,10,82)
  barrel(h,brass,0,39,11,18)
  f.huelsen80.push(h)
 }
}

// Die Bank und der Magazinabwurf schneiden den Zeichenbereich auf die
// aktuelle Zahl an Patronen zu. Jede Patrone hat gleich viele Indizes.
function reihe(p,n,bauen){
 const q=teil(p,'Sichtpatronen')
 for(let i=0;i<n;i++){
  bauen(q,i)
  if(i===0)q.userData.indices=q.userData.build.i.length
 }
}
function wabe(p,top,n){
 barrel(p,coal,0,0,17,85)
 for(const s of seiten)ring(p,steel,0,0,s*37,48,5)
 for(let j=0;j<6;j++){
  const u=j*PI/3,x=Math.sin(u),y=Math.cos(u)
  const zelle=teil(p,'Kammerwabe',35*x,35*y,0)
  zelle.rotation.z=-u
  for(let k=0;k<6;k++){
   const a=(k+.5)*PI/3
   for(const z of [-34,34])box(zelle,graphit,15*Math.sin(a),15*Math.cos(a),z,19,5,12,0,0,-a)
   if(k===0||k===5)continue
   box(zelle,iron,15*Math.sin(a),15*Math.cos(a),0,17,4,64,0,0,-a)
  }
  rod(zelle,steel,[-15,7,-34],[-15,7,34],3)
  rod(zelle,steel,[15,7,-34],[15,7,34],3)
 }
 reihe(p,n,(q,i)=>{
  const u=i*PI/3,x=35*Math.sin(u),y=35*Math.cos(u)
  barrel(q,red,y,-4,10,66,x)
  barrel(q,brass,y,32,11,14,x)
 })
 top.position.set(0,35,38)
 barrel(top,nickel,0,0,4,3)
 return [-51,-14,6]
}
function speiche(p,top,n){
 p.position.y=-85
 bevel(p,iron,0,74,0,38,47,46,5)
 barrel(p,graphit,0,0,20,61)
 for(const r of [20,47,70])for(const z of [-28,28])ring(p,iron,0,0,z,r,3)
 for(let j=0;j<8;j++){
  const a=j*PI/4,x=Math.sin(a),y=Math.cos(a)
  box(p,graphit,70*x,70*y,0,15,7,61,0,0,-a)
  for(const s of seiten){
   rod(p,steel,[15*x,15*y,s*30],[69*x,69*y,s*30],3)
   barrel(p,nickel,59*y,s*33,4,4,59*x)
  }
 }
 // Die zwei Führungsringe liegen hinter den Hülsenböden. Sie
 // verbinden auch eine einzelne Patrone zwischen zwei Speichen mit dem Stern.
 for(const r of [35,59])ring(p,iron,0,0,-26,r,4)
 reihe(p,n,(q,i)=>{
  const r=i<30?59:35,a=i<30?PI*i/15:PI*(i-30)/10
  barrel(q,brass,r*Math.cos(a),-1,5,44,r*Math.sin(a))
  barrel(q,nickel,r*Math.cos(a),21,5,4,r*Math.sin(a))
 })
 top.position.y=92
 barrel(top,brass,0,0,5,33)
 return [-70,-87,7]
}
function faecher(p,top,n){
 bevel(p,iron,0,-12,0,47,43,84,5)
 for(const s of seiten)bevel(p,graphit,0,-169,s*32-12,51,15,64,4)
 for(const s of seiten){
  const x=s*20
  for(const z of [-36,36]){
   rod(p,coal,[x,-19,z],[x,-170,z*1.58-12],6)
   rod(p,steel,[x,-26,0],[x,-166,z*1.37-12],4)
  }
  for(const y of [-36,-100,-163])screw(p,25*s,y,.08*y,4)
  box(p,iron,x,-95,-8,6,154,11,.08)
 }
 reihe(p,n,(q,i)=>{
  const u=Math.floor(i/2)/14,x=i%2?-8:8
  barrel(q,brass,-19-u*140,-u*12,4.5,62,x)
  barrel(q,nickel,-19-u*140,33-u*12,4.5,5,x)
 })
 barrel(top,brass,0,0,5,62)
 return [-24,-103,-9]
}
export function magazin80(p,id,n){
 const f=teil(p,'Magazinkörper'),top=teil(f,'Zubringerpatrone')
 if(id==='six12')return wabe(f,top,n)
 if(id==='thompson')return speiche(f,top,n)
 return faecher(f,top,n)
}
