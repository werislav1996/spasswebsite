// Profil des Seriengriffs zwischen Abzugsbügel und Schaftbacke.
// Sämtliche Masse liegen im Koordinatensystem des Gehäuses.
import {form} from './arms-form31.js'
import {schaftfarbe} from './arms-serienschaefte.js'
import {K,coal,iron,steel,brass,rod,facette,screw,box} from './arms-mesh.js'

const seiten=[-1,1]
export const holzgriff=new Set(['lever','rifle','pump','k31','sks','double','gl','nitro','axe','w1887','w1897'])

// Die Maserung folgt der Flanke jedes Querschnitts, auch am runden
// Abschluss der beiden Kurzmodelle. Keine abstehenden geraden Platten.
export function maserung(q,profil){
 for(const s of seiten)for(let j=-2;j<=2;j++){
  let a,b
  for(const [i,[z,y,x,h]] of profil.entries()){
   const v=y+h*(.19*j+.065*Math.sin(i*.94+j))
   const d=i&&i<profil.length-1?.58:.09
   const l=[s*(x+.28),v-d,z],r=[s*(x+.28),v+d,z]
   if(i){
    const c=j===1||j===-2?0xc6814e:0x693320
    if(s>0)facette(q,c,a,b,r,l)
    else facette(q,c,b,a,l,r)
   }
   a=l;b=r
  }
 }
}

export function hals(q,a){
 const {id}=a,kurz=id==='axe'||id==='w1887'
 const c=id==='axe'?0x884323:schaftfarbe(id)
 const flach=id==='lever'||id==='k31'||id==='sks'
 // Gerade Unterkante beim Unterhebelrepetierer, kräftigerer Handballen
 // bei den Repetierbüchsen und den beiden nebeneinanderliegenden Läufen.
 const profil=kurz?
  [[-8,-12,20,21],[13,-12,23,24],[36,-15,23,25],[56,-24,21,24],[77,-34,20,23],
   [95,-41,21,23],[112,-45,23,25],[124,-45,22,24],[132,-43,19,21],[137,-42,14,15],[139,-42,9,10]]:
  [[-8,-11,19,19],[7,-12,23,24],[26,-21,22,22],[44,-29,21,flach?19:23],
   [57,-35,20.5,flach?19:22],[73,-39,20,20],[86,-41,20.8,20.5],[98,-42,21.4,21],[109,-41,20,19]]
 form(q,c,profil)
 maserung(q,profil.slice(2,-1))
 // Die hintere Feder des Abzugsbügels läuft bündig unter den Hals.
 rod(q,coal,[0,-55,-12],[0,-47,-5],3.8)
 rod(q,coal,[0,-47,-5],[0,-31,10],3.8)
 if(kurz){
  for(const s of seiten)screw(q,s*23,-44,113,3.1)
  if(id==='w1887')hahn(a)
 }else if(id==='w1897')hahn(a)
}

// Das geriffelte Daumenstück ist am vorhandenen beweglichen Hahn befestigt.
function hahn(a){
 const p=a.neu.hahn
 rod(p,iron,[0,13,6],[0,27,18],5)
 box(p,steel,0,27,22,15,6,18,-.18)
 for(let j=0;j<4;j++)box(p,K,0,29.5+j*.6,16+4*j,15,1.5,1.5,-.18)
}

// Ein gebogener Bügel aus einem Stück. Das Profil folgt der Mittellinie,
// damit keine offenen Rohrenden an den Übergängen sichtbar werden.
export function unterhebel(q,id){
 const weg=id==='w1887'?
  [[0,0],[-21,1],[-37,7],[-47,19],[-49,42],[-53,57],[-79,65],[-101,78],
   [-115,102],[-121,137],[-119,158],[-111,174],[-96,180],[-77,179],[-65,170],
   [-58,151],[-49,127],[-40,107],[-32,86],[-29,75]]:
  id==='axe'?
  [[0,0],[-20,4],[-35,13],[-41,27],[-42,47],[-46,63],[-61,80],[-75,105],
   [-81,128],[-81,153],[-76,163],[-67,168],[-57,165],[-50,157],[-41,135],[-33,112],[-24,87],[-17,70],[-12,59]]:
  [[0,0],[-17,4],[-28,11],[-33,24],[-33,51],[-36,65],[-46,77],[-57,96],
   [-66,126],[-69,152],[-67,166],[-62,172],[-53,174],[-45,170],[-40,159],[-33,132],[-23,107],[-16,89],[-11,76]]
 let alt
 for(const [i,[y,z]] of weg.entries()){
  const [ay,az]=weg[i-1]||weg[0],[by,bz]=weg[i+1]||weg.at(-1)
  const d=Math.hypot(by-ay,bz-az),r=i<2?5:3.9
  const ring=[]
  for(let j=0;j<8;j++){
   const t=j*Math.PI/4,x=Math.cos(t),v=Math.sin(t)
   ring.push([x*6,y+v*r*(bz-az)/d,z-v*r*(by-ay)/d])
  }
  if(alt)for(let j=0;j<8;j++){
   const k=(j+1)%8
   facette(q,j===2?steel:iron,alt[j],alt[k],ring[k],ring[j])
  }
  alt=ring
 }
 for(const s of seiten)screw(q,s*6,-2,1,3)
 const [y,z]=weg[9]
 if(id!=='axe')for(const s of seiten)rod(q,brass,[s*5,y+3,z-26],[s*5,y,z],1.2)
}
