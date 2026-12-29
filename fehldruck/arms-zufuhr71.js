import {radius85,winkel85} from './werkstatt-85.js'
import {leichteTeller} from './werkstatt-71.js'
// Die Hülle, die Darstellung der Patronen und der Mitnehmer sind Geschwister
// im selben Magazin. Ein ausgelöstes Magazin übernimmt so den letzten Stand.
import {PI,coal,iron,steel,brass,nickel,box,cyl,bevel,barrel,rod} from './arms-mesh.js'
import {teil} from './arms-serie.js'

function teller(f,top,n,id){
 const [r,h]=leichteTeller[id],lewis=id==='lewis',speichen=lewis?6:9
 const kreis=(a,r,y)=>[r*Math.sin(a),y,r*Math.cos(a)]
 const mitte=lewis?33:44
 cyl(f,iron,0,3,0,r,6)
 cyl(f,coal,0,h/2,0,mitte,h)
 cyl(f,steel,0,h+3,0,mitte*.62,8)
 cyl(f,iron,0,h+9,0,11,6)
 top.position.y=-3
 barrel(top,brass,0,0,5,54)
 // Die kurzen Randsegmente lassen die Patronen zwischen den Speichen
 // von oben erkennen. Der Ring des DP-27 hat breitere Greifflächen.
 for(let i=0;i<n;i++){
  const a=2*PI*i/n
  box(f,coal,...kreis(a,r-2,h*.56),2*PI*r/n+1,h,6,0,a)
  box(f,steel,...kreis(a,r-5,h+1),2*PI*r/n+1,4,lewis?7:12,0,a)
  if(i%4===0)box(f,iron,...kreis(a,r+2,h*.58),8,h*.88,4,0,a)
 }
 for(let i=0;i<speichen;i++){
  const a=2*PI*i/speichen
  box(f,iron,...kreis(a,r*.6,h+2),lewis?9:13,5,r*.8,0,a)
  cyl(f,nickel,...kreis(a,r-12,h+5),2.8,3)
 }
 const reihe=teil(f,'Sichtpatronen')
 for(let i=0;i<n;i++){
  // Der ganze Teller dreht um einen Platz weiter. Die äusserste
  // sichtbare Patrone fällt dabei an der festen Ausgabe weg.
  const a=(i+.5)*PI*2/n
  rod(reihe,brass,kreis(a,mitte+6,12),kreis(a,r-13,12),4.35)
  rod(reihe,nickel,kreis(a,r-14,12),kreis(a,r-10,12),4.65)
  if(!i)reihe.userData.indices=reihe.userData.build.i.length
 }
 const arm=teil(f,'Mitnehmer')
 arm.userData={n,art:'teller'}
 box(arm,steel,0,12,r*.61,4,10,r*.59)
 box(arm,brass,0,17,r-19,5,5,12)
 return [-r+7,h*.58,0]
}

const hoehe=217,bogen=74
function sichel(f,top,n){
 f.rotation.z=PI
 barrel(top,brass,2,0,5,65)
 // Durchgehende Führungswangen am Einlauf und entlang der Krümmung.
 bevel(f,iron,0,-4,0,46,20,80,4)
 for(let i=0;i<12;i++){
  const u=(i+.5)/12,y=-hoehe*u,z=-bogen*u*u,t=Math.atan(2*bogen*u/hoehe)
  const h=hoehe/12/Math.cos(t)+3
  for(const s of [-1,1]){
   box(f,coal,0,y,z+s*34,42,h,7,t)
   for(const x of [-20,20])box(f,iron,x,y,z+s*26,4,h,20,t)
  }
 }
 box(f,coal,0,-hoehe,-bogen,49,13,81,.59)
 const reihe=teil(f,'Sichtpatronen')
 for(let i=0;i<n;i++){
  const u=(i+.5)/n,y=-hoehe*u,z=-bogen*u*u
  const x=i%2?8:-8
  barrel(reihe,brass,y,z,4.35,53,x)
  barrel(reihe,nickel,y,z+26,4.45,3,x)
  if(!i)reihe.userData.indices=reihe.userData.build.i.length
 }
 const platte=teil(f,'Mitnehmer')
 platte.userData={n,art:'sichel'}
 box(platte,steel,0,0,0,37,5,56)
 for(const x of [-20,20])bevel(platte,nickel,x,0,0,6,9,24,2)
 return [-22,133,-28]
}

export function magazin71(p,a,n){
 const f=teil(p,'Magazinkörper'),top=teil(f,'Zubringerpatrone')
 return a.id==='bren'?sichel(f,top,n):teller(f,top,n,a.id)
}
export function vorschub71(teil,stand){
 const {art,n}=teil.userData,u=Math.max(0,Math.min(1,stand/n))
 if(art==='spirale85')teil.rotation.z=winkel85(radius85(u))
 else if(art==='halbmond')teil.rotation.x=teil.userData.winkel*u
 else if(art==='teller')teil.rotation.y=2*PI*u
 else{
  teil.position.set(0,-hoehe*u,-bogen*u*u)
  teil.rotation.x=Math.atan(2*bogen*u/hoehe)
 }
}
