import {K,brass,nickel,steel,box} from './arms-mesh.js'
import {teil} from './arms-serie.js'

// Die Gurte liegen lagenweise im Kasten, die Patronen der AF2011
// nebeneinander in zwei Schächten. Pro Fenster reicht ein Indexbereich
// auch bei 200 Patronen. Messinghülse und Boden bleiben zusammen.
export function fenster109(p,n,x,y,z,h,d,paar=false){
 const stand=teil(p,'Magazinfenster',x,y,z)
 const spalten=paar?2:Math.min(d<30?2:Math.floor(d/8),Math.ceil(n/Math.floor(h/4)))
 const schritt=h/Math.ceil(n/spalten),breite=paar?d:d/spalten
 const q=teil(stand,'Sichtpatronen')
 for(const s of paar?[0,-2*x]:[0]){
  box(stand,K,s,-h/2,0,3,h+2,d+2)
  for(const k of [-1,1])box(stand,steel,s,-h/2,k*(d/2+1),4,h+4,2)
 }
 for(let i=0;i<n;i++){
  const j=i%spalten,lage=Math.floor(i/spalten)
  const seite=paar&&j?1:Math.sign(x)
  const u=(paar&&j?-2*x:0)+seite*1.7,v=-(lage+.5)*schritt
  const mitte=paar?0:(j+.5)*breite-d/2
  box(q,brass,u,v,mitte,2,schritt*.78,breite*.69)
  box(q,nickel,u,v,mitte+breite*.39,2.3,schritt*.86,breite*.1)
  if(!i)q.userData.indices=q.userData.build.i.length
 }
 return q
}
