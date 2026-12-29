import {PI,K,brass,steel,iron,nickel,group,box,barrel,ring,rod} from './arms-mesh.js'

// Ein Zeichenbereich pro Magazin. Bei den Doppelrollen wechseln sich
// die Seiten in der Indexfolge ab, auch bei ungeraden Füllständen.
export function spirale104(g,n,r,b,y=0,abstand=0,beide=false,art=''){
 const teller=art==='teller',rechts=art==='rechts'
 const anzahl=abstand?2:1,panel=group(g,0,y)
 panel.name=rechts?'Sichtpatronen · rechts':'Sichtpatronen'
 const reihen=teller?1:Math.ceil(n/anzahl/40),breite=.48*r/reihen
 const seiten=beide?[-1,1]:[1]
 for(let i=0;i<anzahl;i++){
  const x=i?abstand:-abstand
  const rad=group(g,x,y)
  rad.name='Spannrad 104 · '+(rechts?1:i)
  // Beim Teller dreht bereits der ganze Magazinkörper. Die Nabe
  // dreht relativ zum Teller zurück und bleibt am Gehäuse ausgerichtet.
  rad.userData.windungen=teller?-1:reihen
  const feder=group(rad)
  feder.name='Spiralfeder'
  for(const s of seiten){
   barrel(g,K,y,s*(b+7.4),r*.88,2,x)
   barrel(g,iron,y,s*(b+8.7),r*.38,2,x)
   ring(g,steel,x,y,s*(b+9),r*.89,1.2)
   barrel(rad,steel,0,s*(b+9.6),r*.24,2)
   box(rad,brass,0,r*.27,s*(b+10),r*.09,r*.28,2)
   if(teller)for(let j=0;j<8;j++){
    const t=j*PI/4
    box(rad,iron,r*.18*Math.sin(t),r*.18*Math.cos(t),b+11,r*.04,r*.08,2,0,0,-t)
   }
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
  const t=(i||rechts||teller?-1:1)*2*PI*(Math.floor(k/reihen)+.5*reihe)/plaetze
  const x=(i?abstand:-abstand)+rho*Math.sin(t),yy=rho*Math.cos(t)
  const w=Math.min(breite*.68,4.8*rho/plaetze,r*.18),h=Math.min(breite*.8,r*.21)
  if(teller){
   // Der Teller läuft nur einmal herum. Die Spitzen zeigen zur Nabe,
   // die Hülsenböden liegen kurz vor dem äusseren Greifrand.
   const d=Math.min(r*.066,2.6*r/n)
   box(panel,brass,x,yy,b+9.4,d,r*.35,3,0,0,-t)
   box(panel,nickel,1.3*x,1.3*yy,b+9.4,d*1.12,r*.034,3.3,0,0,-t)
   box(panel,0xbb733e,.69*x,.69*yy,b+9.4,d*.69,r*.065,2.5,0,0,-t)
  }else for(const s of seiten){
   box(panel,brass,x,yy,s*(b+9.4),w,h,2.8,0,0,-t)
   box(panel,nickel,x,yy,s*(b+11),w*.48,h*.43,1,0,0,-t)
  }
  if(!j)panel.userData.indices=panel.userData.build.i.length
 }
 return panel
}
function weiter(rad,n,cap,richtung){
 const anteil=1-n/cap
 rad.rotation.z=richtung*2*PI*anteil*rad.userData.windungen
 // Entspannen in der Deckelebene, ohne axial durch den Deckel zu wandern.
 const r=.87+.21*anteil
 rad.children[0].scale.set(r,r,1)
}
export function spannen104(f,n,cap,restweg=0){
 if(!f.rechts104)return weiter(f.links104,n+restweg,cap,1)
 if(f.rechts109){
  // Zwei einzeln verriegelte Magazine. Auch wenn nur ein Lauf
  // nachgeladen wird, bleibt das andere Spannrad an seinem Platz.
  const {links109,lauf109}=f.mag.userData
  weiter(f.links104,Math.min(cap/2,links109+(lauf109===1?0:restweg)),cap/2,1)
  weiter(f.rechts104,Math.min(cap/2,n-links109+(lauf109===0?0:restweg)),cap/2,-1)
  return
 }
 // Die AF2011 löst beide Läufe gleichzeitig aus. Bei einem einzelnen
 // Zubringer legt nur die zuletzt entleerte Seite den Restweg zurück.
 if(f.mag.userData.parallel109&&restweg&&n%2===0&&n<cap){
  weiter(f.links104,n/2+restweg,cap/2,1)
  weiter(f.rechts104,n/2+restweg,cap/2,-1)
  return
 }
 weiter(f.links104,Math.ceil(n/2)+(n%2?0:restweg),Math.ceil(cap/2),1)
 weiter(f.rechts104,Math.floor(n/2)+(n%2?restweg:0),Math.floor(cap/2),-1)
}
