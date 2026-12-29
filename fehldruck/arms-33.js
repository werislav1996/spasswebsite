// Sichtbare Ladungen gehören zur jeweiligen Zuführung. Bei Wechselmagazinen
// schneidet loadedRounds die Geometrie von Original und Ersatz getrennt zu.
import {PI,coal,iron,steel,brass,nickel,barrel,bevel,rod,ring} from './arms-mesh.js'
import {teil,klarsicht,klarsichtRohr} from './arms-serie.js'

export function dreifachblock(f,top,n,h,d){
 const reihe=teil(f,'Sichtpatronen')
 const schritt=(h-19)/(n/3)
 const block=teil(f,'Dreifachzubringer')
 block.userData={schritt,h}
 for(let i=0;i<3;i++){
  const x=(i-1)*25
  klarsicht(f,x,-h/2,0,24,h-8,d)
  const lippe=teil(top,'Zuführung '+(i+1),x,0,0)
  barrel(lippe,brass,0,0,5,59)
  const platte=teil(block,'Schiene '+(i+1),x,-9,0)
  bevel(platte,steel,0,-2,0,18,4,d-12,1.5)
  // Die drei Federn enden getrennt an derselben Bodenleiste.
  const feder=teil(platte,'Druckfeder',0,-4,0)
  for(let j=0;j<8;j++)rod(feder,iron,[0,-j*16,j%2?19:-19],[0,-(j+1)*16,j%2?-19:19],1.4)
 }
 for(const x of [-38,-12.5,12.5,38])for(const s of [-1,1])
  bevel(f,iron,x,-h/2,s*(d/2-2),5,h,7,2)
 bevel(f,iron,0,-6,0,81,11,d+2,3)
 bevel(f,coal,0,-h,0,82,11,d+4,4)
 // Eine Salve entfernt genau eine Querreihe. Auch ein unterfülltes
 // Magazin mit einer oder zwei restlichen Patronen bleibt ablesbar.
 for(let i=0;i<n;i++){
  const x=(i%3-1)*25,y=-9-(Math.floor(i/3)+.5)*schritt
  barrel(reihe,brass,y,0,schritt*.4,57,x)
  barrel(reihe,nickel,y,29,schritt*.47,3,x)
  if(!i)reihe.userData.indices=reihe.userData.build.i.length
 }
 return [-41,-h*.63,0]
}

export function wendel(f,n,l){
 klarsichtRohr(f,0,0,0,30,l)
 const reihe=teil(f,'Sichtpatronen')
 // Sechs Patronen je Windung. Vor der nächsten Hülse in gleicher
 // Winkellage bleiben zwei Millimeter Luft, auch zwischen zwei Rastpunkten.
 const laenge=6*(l-42)/(n-1)-3
 barrel(f,iron,0,0,13,l)
 for(let i=0;i<n;i++){
  const t=i*PI/3,x=21*Math.sin(t),y=21*Math.cos(t),z=(l-42)*(.5-i/(n-1))
  barrel(reihe,brass,y,z,5.8,laenge,x)
  barrel(reihe,nickel,y,z+laenge/2,6,2,x)
  if(!i)reihe.userData.indices=reihe.userData.build.i.length
 }
}

// Die Röhre bleibt am bewegten Lager. Metallmantel und Sichtfenster
// teilen sich Endringe und Verschluss, auch bei geöffneter Neostead.
export function rohrmagazin(a,lager){
 const f=a.neu,neo=a.id==='neostead'
 const mantel=f.mantel33=teil(lager,'Rohrmantel')
 const fenster=f.fenster33=teil(lager,'Sichtröhren')
 const y=neo?39:53,z=neo?-106:-235,r=neo?17:24,l=neo?442:191
 for(const x of neo?[-18,18]:[0]){
  barrel(mantel,0x3a505f,y,z,r,l,x)
  klarsichtRohr(fenster,x,y,z,r,l)
  for(const s of [-1,1]){
   ring(fenster,steel,x,y,z+s*(l/2-3),r,2)
   rod(fenster,iron,[x,y+s*r,z-l/2],[x,y+s*r,z+l/2],2)
  }
 }
 f.fuellung=Array.from({length:neo?12:3},(_,j)=>{
  const x=neo?(j%2?18:-18):0
  const schritt=(l-10)/(neo?6:3)
  const p=teil(fenster,'Rohrpatrone '+(j+1),x,y,z+l/2-5-(Math.floor(j/(neo?2:1))+.5)*schritt)
  barrel(p,neo?0x983e32:0x737942,0,0,r-4,schritt-8)
  barrel(p,brass,0,schritt*.5-8,r-3,10)
  barrel(p,nickel,0,schritt*.5-3,r-2,2)
  return p
 })
}
