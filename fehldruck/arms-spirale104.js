import {PI,K,brass,steel,iron,nickel,group,box,barrel,ring,rod} from './arms-mesh.js'

// Ein Zeichenbereich pro Magazin. Bei den Doppelrollen wechseln sich
// die Seiten in der Indexfolge ab, auch bei ungeraden Füllständen.
export function spirale104(g,n,r,b,y=0,abstand=0,beide=false){
 const anzahl=abstand?2:1,panel=group(g,0,y)
 panel.name='Sichtpatronen'
 const reihen=Math.ceil(n/anzahl/40),breite=.48*r/reihen
 const seiten=beide?[-1,1]:[1]
 for(let i=0;i<anzahl;i++){
  const x=i?abstand:-abstand
  const rad=group(g,x,y)
  rad.name='Spannrad 104 · '+i
  const feder=group(rad)
  feder.name='Spiralfeder'
  for(const s of seiten){
   barrel(g,K,y,s*(b+7.4),r*.88,2,x)
   barrel(g,iron,y,s*(b+8.7),r*.38,2,x)
   ring(g,steel,x,y,s*(b+9),r*.89,1.2)
   barrel(rad,steel,0,s*(b+9.6),r*.24,2)
   box(rad,brass,0,r*.27,s*(b+10),r*.09,r*.28,2)
   // Spiralfeder hinter der Nabe
   let alt=[0,r*.24,s*(b+10)]
   for(let j=1;j<=16;j++){
    const t=j*PI/8,rho=r*(.24+j*.007)
    const neu=[rho*Math.sin(t),rho*Math.cos(t),s*(b+10)]
    rod(feder,nickel,alt,neu,.85)
    alt=neu
   }
  }
 }
 for(let j=0;j<n;j++){
  const i=j%anzahl,k=Math.floor(j/anzahl),reihe=k%reihen
  const zahl=Math.ceil((n-i)/anzahl),plaetze=Math.ceil((zahl-reihe)/reihen)
  const rho=.87*r-(reihe+.5)*breite
  const t=(i?-1:1)*2*PI*(Math.floor(k/reihen)+.5*reihe)/plaetze
  const x=(i?abstand:-abstand)+rho*Math.sin(t),yy=rho*Math.cos(t)
  const w=Math.min(breite*.68,4.8*rho/plaetze,r*.18),h=Math.min(breite*.8,r*.21)
  for(const s of seiten){
   box(panel,brass,x,yy,s*(b+9.4),w,h,2.8,0,0,-t)
   box(panel,nickel,x,yy,s*(b+11),w*.48,h*.43,1,0,0,-t)
  }
  if(!j)panel.userData.indices=panel.userData.build.i.length
 }
 return panel
}
function weiter(rad,n,cap,richtung){
 const anteil=1-n/cap
 rad.rotation.z=richtung*2*PI*anteil*Math.ceil(cap/40)
 // Entspannen in der Deckelebene, ohne axial durch den Deckel zu wandern.
 const r=.87+.21*anteil
 rad.children[0].scale.set(r,r,1)
}
export function spannen104(f,n,cap,restweg=0){
 if(!f.rechts104)return weiter(f.links104,n+restweg,cap,1)
 // Nur die zuletzt entleerte Seite legt den Restweg zurück.
 weiter(f.links104,Math.ceil(n/2)+(n%2?0:restweg),Math.ceil(cap/2),1)
 weiter(f.rechts104,Math.floor(n/2)+(n%2?restweg:0),Math.floor(cap/2),-1)
}
