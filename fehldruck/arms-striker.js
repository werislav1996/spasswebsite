import {korb80} from './arms-magazin80.js'
import {fenstertrommel75} from './arms-zufuhr75.js'
import {rastkranz} from './arms-zufuhr66.js'
// Die Trommel und ihre zwölf Plätze drehen gemeinsam. Bügel, Ladeklappe
// und Vordergriff sitzen am Rahmen und bleiben bei einem Gehäusewechsel.
import {PI,K,coal,iron,steel,nickel,brass,box,barrel,ring,rod,bevel,screw,facette} from './arms-mesh.js'
import {form} from './arms-form31.js'
import {teil} from './arms-serie.js'

const seiten=[-1,1]
const graphit=0x384655
const schritt=PI/6

// Umlaufende Flächen mit angeschrägten Deckelkanten. Anders als bei
// einem Zwölfeck bleibt der Umriss beim Weiterschalten nahezu rund.
function mantel(p){
 const punkt=(i,r,z)=>[r*Math.sin(i*PI/24),r*Math.cos(i*PI/24),z]
 const profil=[[-49,61],[-47,67],[-43,69],[-38,69],[-36,66],[36,66],[38,69],[43,69],[47,67],[49,61]]
 for(let j=1;j<profil.length;j++){
  const [a,r]=profil[j-1],[b,s]=profil[j]
  for(let i=0;i<48;i++)facette(p,j===5?coal:j%2?iron:graphit,
   punkt(i,r,a),punkt(i,s,b),punkt(i+1,s,b),punkt(i+1,r,a))
 }
 for(const z of [-47,47]){
  barrel(p,iron,0,z,62,4)
  ring(p,coal,0,0,z,59,3.2)
  barrel(p,coal,0,z,22,9)
  barrel(p,steel,0,z,11,12)
 }
 for(let j=0;j<12;j++){
  const u=j*schritt,x=Math.sin(u),y=Math.cos(u)
  // Längsrippen liegen zwischen den Kammern, frei von den 2.9c-Segmenten.
  const winkel=u+schritt/2
  box(p,graphit,66*Math.sin(winkel),66*Math.cos(winkel),0,6,3,68,0,0,-winkel)
  for(const z of [-49,49])barrel(p,K,47*y,z,13,3,47*x)
  rod(p,graphit,[18*Math.sin(winkel),18*Math.cos(winkel),49],
   [55*Math.sin(winkel),55*Math.cos(winkel),49],2)
 }
}

// Jeder Querschnitt legt die Rundung und den Fingereinzug am Griff fest.
function vordergriff(b){
 const p=teil(b,'Striker · Vordergriff',0,0,-267)
 const profil=[[-137,16,20,5],[-132,20,26,5],[-125,20,26,5],[-116,17,21,4],
  [-94,18,23,2],[-68,18,22,0],[-52,17,20,-1],[-44,19,27,-2],[-35,21,28,-2]]
 let alt
 for(const [y,r,d,z] of profil){
  const kreis=Array.from({length:16},(_,j)=>[r*Math.cos(j*PI/8),y,z+d*Math.sin(j*PI/8)])
  for(let j=0;j<16;j++){
   const k=(j+1)%16
   if(alt)facette(p,y===-125||y===-35?iron:coal,alt[j],kreis[j],kreis[k],alt[k])
   else facette(p,K,[0,y,z],kreis[j],kreis[k])
  }
  alt=kreis
 }
 for(let i=0;i<6;i++)for(const s of seiten)
  rod(p,K,[16*s,-63-i*10,-10+i],[17*s,-66-i*10,11+i],2)
 bevel(p,iron,0,-26,0,50,25,66,9)
 for(const s of seiten)screw(p,s*25,-26,0,5)
}

export function striker(a){
 const {body:b,neu:f}=a
 f.walze=teil(b,'Trommel',0,0,-126)
 f.aussen46=teil(f.walze,'Trommelmantel')
 mantel(f.aussen46)
 f.kammern=Array.from({length:12},(_,i)=>{
  const u=i*schritt,k=teil(f.walze,'Kammer '+i,47*Math.sin(u),47*Math.cos(u),50.5)
  barrel(k,brass,0,0,11,4)
  barrel(k,iron,0,2,5.5,1.5)
  barrel(k,nickel,0,3,3,1)
  return k
 })
 fenstertrommel75(f)
 korb80(f)
 rastkranz(f,b)
 f.klappe=teil(b,'Ladeklappe',-64,0,-67)
 bevel(f.klappe,graphit,16,0,0,33,40,7,6)
 bevel(f.klappe,iron,23,0,5,11,20,6,3)
 for(const h of [-14,14])rod(f.klappe,steel,[0,h-6,0],[0,h+6,0],4)
 f.schluessel=teil(b,'Striker · Spannschlüssel',0,0,-182)
 barrel(f.schluessel,steel,0,0,13,21)
 rod(f.schluessel,iron,[0,0,-10],[0,-31,-10],7)
 barrel(f.schluessel,coal,-31,-17,9,23)
 barrel(f.schluessel,nickel,-31,-29,5,3)
 // Der hintere Sattel trägt die Kimme. Seitliche Streben lassen die
 // Ladeöffnung frei, auch wenn die Schulterstütze eingeklappt ist.
 bevel(b,coal,0,-5,-13,55,53,121,10)
 bevel(b,graphit,0,22,-8,48,23,103,7)
 bevel(b,iron,0,51,13,34,47,32,8)
 form(b,graphit,[[-227,69,21,8],[-207,72,21,7],[-183,81,18,4],[-69,81,18,4],[-49,72,21,7],[25,71,21,6]])
 bevel(b,coal,0,34,-210,53,62,58,14)
 bevel(b,graphit,0,-6,-255,46,32,90,9)
 for(const s of seiten)rod(b,iron,[-21,21*s,-61],[-64,22*s,-67],4)
 for(const s of seiten){
  const x=26*s
  rod(b,iron,[x,24,-60],[x,69,-38],7)
  rod(b,coal,[x,69,-38],[x,69,8],7)
  rod(b,iron,[x,67,-218],[x,7,-251],7)
  bevel(b,graphit,s*28,-2,-9,5,28,97,2)
  for(const z of [26,-43])screw(b,s*30,1,z,4)
  screw(b,s*31,15,-232,5)
  for(let j=0;j<5;j++)box(b,K,s*31,-3,-23+j*7,2,14,3,.25)
 }
 vordergriff(f.serienStuetze=teil(b,'Striker · Serienstütze'))
}

// Die Aussparungen im Mantel sind offene Felder mit Innenkante.
// Durch die Öffnungen bleibt der Lauf sichtbar.
function lochblech(p,von,bis,y,r,n,doppelt){
 const punkt=(i,z,radius=r)=>[radius*Math.cos(i*PI/12),y+radius*Math.sin(i*PI/12),-z]
 for(let i=0;i<24;i++){
  const lage=(i+6)%12
  const offen=doppelt?lage===3||lage===4||lage===7||lage===8:lage===5||lage===6
  const feld=(a,b)=>{
   facette(p,graphit,punkt(i,a),punkt(i,b),punkt(i+1,b),punkt(i+1,a))
   facette(p,coal,punkt(i+1,a,r-3),punkt(i+1,b,r-3),punkt(i,b,r-3),punkt(i,a,r-3))
  }
  if(!offen){feld(von,bis);continue}
  const d=(bis-von)/n
  for(let j=0;j<n;j++){
   const a=von+j*d,b=a+d*.45
   feld(a,b)
   for(const z of [b,a+d]){
    const [k,l]=z===b?[i,i+1]:[i+1,i]
    facette(p,iron,punkt(k,z),punkt(k,z,r-3),punkt(l,z,r-3),punkt(l,z))
   }
  }
 }
}
export function strikerSchale(q,wahl){
 const kurz=wahl==='kurzrahmen',lang=wahl==='langrahmen'
 const ende=kurz?318:lang?408:381
 barrel(q,coal,34,-218,34,43)
 if(kurz){
  barrel(q,graphit,34,-271,28,94)
  for(let j=0;j<6;j++)barrel(q,coal,34,-237-14*j,31,6)
 }else{
  lochblech(q,229,ende,34,lang?32:28,lang?8:6,lang)
  if(lang)for(const s of seiten){
   bevel(q,iron,s*31,34,-316,6,8,180,2)
   for(const z of [-242,-397])screw(q,s*34,34,z,3)
  }
 }
 for(const z of [229,ende])barrel(q,iron,34,-z,lang?34:31,9)
 if(lang)for(const z of [259,367])barrel(q,coal,34,-z,34,8)
}
