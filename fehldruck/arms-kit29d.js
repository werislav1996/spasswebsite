import {leichteTeller} from './werkstatt-71.js'
import {kit136} from './arms-kit136.js'
import {kit128} from './arms-128.js'
import {kit120} from './arms-kit120.js'
import {schale32b} from './arms-kit32b.js'
import {baueDetails} from './arms-kit32.js'
import {schale29fg} from './arms-kit29fg.js'
import {schale29h} from './arms-kit29h.js'
import {kits29fgh,ids29h} from './werkstatt-29fgh.js'
import {schale29e} from './arms-kit29e.js'
import {kits29e} from './werkstatt-29e.js'
// Bewegte Beschläge der austauschbaren Modernisierungskits.
import {PI,K,coal,iron,steel,nickel,brass,wood,leather,group,box,cyl,bevel,barrel,rod,screw,ring,bake} from './arms-mesh.js'
import {kitSitz,schienenSitz,suppressorLength,suppressorSize} from './arms-punkte.js'
import {capacity} from './ausruestung.js'

// Die untere Schale erhält jeweils die richtige Führung für Verschluss und Lauf.
const unterbau={
 bar:null,shield:null,rocket:null,bow:'sehnenrahmen',ksg:'langrahmen',p90:'langrahmen',
 g11:'oberkanal',fern:'sportchassis',mac10:'modern29',hs10:'langrahmen',w1897:'langrahmen'
}
export const kitBasis=id=>Object.hasOwn(unterbau,id)?unterbau[id]:'kurzrahmen'
export function wechselKit(a,key){
 if(a.kitHebel)a.kitHebel.visible=!!a.kit29d[key]
 for(const k in a.kit29d)for(const p of a.kit29d[k])p.visible=k===key
}
export function baueKit(q,a,key){
 const teile=(a.kit29d??={})[key]=[]
 const t=key==='kittaktik'
 q.userData.kit=key
 const f={a,q,t,teile,beweglich}
 const teilebau={riegel,schiene,bruestung,stoss,beweglich}
 if(a.neu?.serie136||a.neu?.serie142||a.neu?.serie138)kit136(f,teilebau)
 else if(a.neu?.serie128)kit128(f,teilebau)
 else if(a.neu?.spezial)kit120(f,teilebau)
 else if(a.neu?.neu112)schale32b(f,teilebau)
 else if(Object.hasOwn(kits29e,a.id))schale29e(f,teilebau)
 else if(ids29h.includes(a.id)||a.id==='gl'||a.id==='sechser')schale29h(f,teilebau)
 else if(Object.hasOwn(kits29fgh,a.id))schale29fg(f,teilebau)
 else{
  const [bauen,modern,taktik,kennfarbe]=profile[a.id]
  f.c=t?taktik:modern
  f.akzent=t&&a.side<0?minze:kennfarbe
  bauen(f)
 }
 if(a.can&&suppressorLength(a.id)&&a.id!=='double')mantel(f)
 if(t)baueDetails(f)
 for(const p of teile)bake(p)
}

const seiten=[-1,1],blau=0x354657,graphit=0x28343e,oliv=0x586248,sand=0xaf966d
const nuss=0x764128,kupfer=0xdf8954,minze=0x76d2bb,gelb=0xffb848,rot=0xe14a36

// Der Regler ist an der Waffe verankert. Die Betätigung kommt von der
// normalen Einbau- und Inspektionsuhr. Linke Paare haben den Regler gespiegelt.
function riegel(f,w,y=-11,z=-55){
 const {a,q,c,akzent}=f,x=-a.side*w
 const halter=group(q,x,y,z)
 halter.name='Kit-Schieberführung'
 bevel(halter,c,0,0,0,11,17,51,4)
 box(halter,K,-a.side*5,0,0,3,10,39)
 for(const i of seiten)screw(halter,-a.side*6,0,i*22,2)
 const p=group(halter)
 p.name='Kit-Riegel'
 bevel(p,akzent,-a.side*7,0,-7,6,11,14,2)
 for(const k of [-10,-6,-2])box(p,coal,-a.side*10,0,k,1.6,7,1.7,.15)
}
function beweglich(f,parent,name,...ort){
 const p=group(parent,...ort)
 p.name='Kit · '+name
 p.visible=false
 f.teile.push(p)
 return p
}

// Eine durchgehende Schiene bei den sechs Modulträgern, eine kurze
// Auflage bei den übrigen Modellen. Pumpen und Kipplauf nehmen sie mit.
function schiene(f,g=f.q,dy=0,dz=0){
 const {a,c,t}=f,[y,z]=kitSitz[a.id],m=schienenSitz[a.id]
 const l=m?173:['vz61','mac10'].includes(a.id)?60:t?121:96
 const mitte=(m?m.z-81:z)-dz,h=y-dy
 bevel(g,c,0,h+15,mitte,35,27,l,7)
 bevel(g,coal,0,h+3,mitte,36,7,l+4,3)
 for(let j=7;j<l;j+=14)box(g,iron,0,h+1,mitte-l/2+j,42,4,8)
}

// Gekantete Seitenschalen, mit ausgefrästen Feldern an der Front.
// Der zweite Satz hat zwischen den beiden Holmen echte offene Flächen.
function bruestung(f,v,h,b,o,u,n,form,farbe=f.c){
 const {q,t,akzent}=f,d=h-v,z=(v+h)/2,höhe=o-u,y=(o+u)/2
 const steg=t&&(form==='steg'||form==='bogen')
 for(const r of [v+7,h-7]){
  bevel(q,graphit,0,y,r,2*b+6,höhe+3,15,8)
  bevel(q,farbe,0,y,r,2*b+9,höhe+6,7,9)
 }
 bevel(q,coal,0,u+4,z,2*b-5,11,d,4)
 // Auf diesen breiten Kits ersetzt der gewählte Vorderschaft die
 // Seitenwangen. Beide Endkappen und die tragenden Holme bleiben stehen.
 const wechsel=Object.hasOwn(kits29e,f.a.id)||['hs10','fal','m1918'].includes(f.a.id)
 const seite=wechsel?group(q):q
 if(wechsel){
  seite.name='Kit · Seitenwangen'
  q.kitWangen=seite
 }
 for(const s of seiten){
  const x=s*b
  for(const a of [o-4,u+4])bevel(q,farbe,x,a,z,11,12,d-9,4)
  if(!steg)bevel(seite,farbe,x-s*4,y,z,13,höhe-8,d-12,5)
  for(let i=0;i<n;i++){
   const breite=(d-32)/n,ort=v+16+(i+.5)*breite
   if(steg){
    const delta=breite*.41*(i%2&&form==='bogen'?-1:1)
    rod(seite,farbe,[x,u+5,ort-delta],[x,o-4,ort+delta],6)
    if(i%2===0)screw(seite,x+5*s,u+5,ort-delta,2.7)
   }else if(form==='loch'){
    for(const dir of seiten){
     const y0=y+dir*höhe*.17
     const r=Math.min(8,breite*.36,höhe*.145)
     cyl(seite,iron,x+2*s,y0,ort,r,3,0,0,PI*.5)
     cyl(seite,K,x+4*s,y0,ort,r-1.7,2,0,0,PI*.5)
    }
   }else if(form==='rippe'){
    box(seite,t?iron:coal,x+3*s,y,ort,7,höhe-13,Math.min(11,breite*.53),.23)
    box(seite,t?K:steel,x+7*s,y+4,ort-1,2,höhe*.32,4,.23)
   }else{
    bevel(seite,K,x+2*s,y,ort,5,höhe*.43,breite*.71,2)
    box(seite,form==='holz'&&!t?nuss:iron,x+4*s,y-3,ort,2,5,breite*.53)
   }
  }
  for(const k of [v+7,h-7])screw(q,x+5*s,y,k,4)
  box(q,akzent,x+6*s,u+5,v+24,2,4,27)
 }
}
function stoss(f,g,x,y,z,d,h,c=f.c){
 for(const s of seiten){
  bevel(g,c,s*x,y,z,9,h,d,4)
  for(const i of seiten)screw(g,(x+5)*s,y,z+(d/2-9)*i,3)
  box(g,coal,(x+5)*s,y,z,3,h*.46,d-32)
  box(g,f.akzent,(x+7)*s,y,z+d*.1,2,3,d*.32)
 }
}
function schaftbacke(f,ende=223,tief=false){
 const {a,c,t}=f
 for(const [k,el] of Object.entries(a.schulter)){
  if(!el||!['wood','factory','fold','wire','skeleton','light','walnut'].includes(k))continue
  const arm=el.getObjectByName('Scharnier')||el
  const draht=k==='wire'||k==='light',l=draht?Math.round(ende*.77):ende
  const p=beweglich(f,arm,'Schulterauflage',0,tief?-8:2,l*(draht?.81:.69))
  const d=Math.round(l*(draht?.38:.49)),x=draht?21:28
  bevel(p,coal,0,0,0,x*2,22,d,8)
  bevel(p,t?c:leather,0,8,0,x*2+4,16,d+7,7)
  for(const s of seiten){
   bevel(p,c,s*x,-11,0,8,32,d-15,4)
   for(const i of seiten)screw(p,(x+4)*s,-16,i*(d/2-15))
   if(!draht)for(let j=0;j<4;j++)box(p,iron,s*(x+4),-1,j*9-14,2,14,3,.25)
  }
 }
}
function loop(f){
 const {a,t,akzent,c}=f,alt=a.id==='lever'
 const p=beweglich(f,alt?a.loop:a.neu.hebel,'Hebelschlaufe')
 const y=alt?-101:-113,z=alt?89:110
 barrel(p,t?c:leather,y,z,11,alt?46:65)
 for(let k=-2;k<=2;k++)barrel(p,k?t?coal:brass:akzent,y,z+k*(alt?8:12),12,4)
 for(const s of seiten){
  const x=s*7
  rod(p,t?iron:brass,[x,-38,26],[x,y,z-(alt?19:34)],4)
  rod(p,c,[x,y,z+(alt?21:32)],[x,alt?-73:-68,alt?123:153],5)
 }
}

// Die offene Ladeseite des Garand und die Kammergriffe bleiben frei.
function gewehr(f){
 const {q,a,t,c,akzent}=f
 const [von,bis,w,oben,unten,n,form,x]={
  stg44:[t?-490:-418,-189,34,40,-30,7,'bogen',31],
  garand:[t?-572:-486,-200,32,31,-32,8,'holz',26],
  stgw57:[t?-514:-451,-199,38,42,-35,9,'loch',35],
  sks:[t?-493:-427,-183,34,33,-35,6,'steg',31],
  k31:[t?-522:-452,-184,33,30,-34,8,'steg',30],
  mosin:[t?-654:-504,-192,31,29,-30,10,'bogen',26],
  fal:[t?-529:-449,-209,34,32,-34,12,'rippe',31],
  g3:[t?-488:-424,-191,35,37,-32,8,'loch',31],
  lever:[t?-443:-397,-160,31,26,-36,7,'holz',27]
 }[a.id]
 bruestung(f,von,bis,w,oben,unten,n,form)
 schiene(f)
 riegel(f,x,-14,-48)
 switch(a.id){
  case 'stg44':
   for(const s of seiten){
    bevel(q,c,30*s,-18,-146,11,32,85,5)
    for(let j=0;j<4;j++)box(q,iron,36*s,-19,-117-16*j,3,20,6,.13)
   }
   schaftbacke(f)
   break
  case 'garand':
   stoss(f,q,27,-12,-137,85,29,t?c:nuss)
   for(const s of seiten)for(let j=0;j<4;j++)box(q,j===3?akzent:steel,s*32,-1,-158+14*j,3,6,8)
   schaftbacke(f,223,true)
   break
  case 'stgw57':
   for(const z of [-165,-80]){
    bevel(q,c,0,12,z,77,61,16,9)
    for(const s of seiten)screw(q,39*s,24,z,5)
   }
   for(const s of seiten)rod(q,iron,[36*s,-9,-183],[36*s,19,-135],6)
   break
  case 'sks':
   bevel(q,c,0,-25,-114,51,61,83,10)
   for(const s of seiten){
    rod(q,iron,[26*s,-52,-89],[27*s,-24,-162],5)
    box(q,akzent,28*s,-39,-132,3,6,31,.34)
   }
   break
  case 'k31':
   // Die farbigen Bänder bleiben auf dem geradlinig zurücklaufenden Griff.
   {const ringe=beweglich(f,a.slide,'Geradzugring')
    for(const z of [-33,2])barrel(ringe,akzent,16,z,11.6,6,47)
   }
   stoss(f,q,30,-16,-131,66,25)
   schaftbacke(f)
   break
  case 'mosin':
   stoss(f,q,26,-9,-126,95,29)
   for(const z of [von+47,von+112])bevel(q,iron,0,-1,z,w*2+14,67,9,8)
   schaftbacke(f,223,true)
   break
  case 'fal':
   for(const s of seiten){
    bevel(q,c,30*s,-11,-145,14,35,104,6)
    for(let j=0;j<6;j++)box(q,steel,s*37,-13,-110-j*13,3,18,5,-.25)
   }
   schaftbacke(f)
   break
  case 'g3':
   // Der seitliche Griff gleitet mit dem Verschluss vor der Blende.
   for(const s of seiten)rod(q,steel,[32*s,-18,-202],[32*s,11,-123],5)
   barrel(beweglich(f,a.neu.zug,'Spannhülse'),c,0,0,12,19)
   schaftbacke(f)
   break
  case 'lever':
   loop(f)
   for(const s of seiten){
    bevel(q,t?c:brass,27*s,15,-53,7,12,144,3)
    screw(q,31*s,15,-111,3.5)
   }
   break
 }
}

function mantel(f){
 const {a,c,akzent,t}=f,{id}=a,l=suppressorLength(id)
 const {width:w,height:h,offsetY:y,faceted}=suppressorSize(id)
 const p=beweglich(f,a.can,'Blende')
 if(faceted||t&&w>42){
  const b=w+4
  if(t)bevel(p,c,0,y,-l/2,b,h+4,l-56,8)
  for(const z of [-31,31-l])bevel(p,t?coal:c,0,y,z,b+3,h+7,14,7)
  for(const s of seiten){
   for(const z of [-31,31-l])screw(p,s*(b+3)/2,y,z,3)
   if(t){
    const n=l>180?6:4
    for(let j=0;j<n;j++)box(p,j===0?akzent:iron,s*b/2,y,-48-j*(l-96)/(n-1),4,h*.6,7,.22)
   }
  }
 }else{
  for(const z of [-l*.22,-l*.78]){
   barrel(p,c,0,z,w/2+2,15)
   barrel(p,z>-l*.5?akzent:steel,0,z,w/2+3,4)
  }
  if(t)for(let k=0;k<6;k++){
   const r=w/2,u=PI*k/3
   box(p,c,r*Math.sin(u),r*Math.cos(u),-l/2,5,4,l*.58,0,0,-u)
  }
 }
}
function magazine(f,bauen){
 for(const fach of [f.a.feeder,f.a.spareFeeder])for(const [k,{mag}] of Object.entries(fach)){
  const m=mag.getObjectByName('Magazinkörper')??mag
  bauen(m,k,capacity({id:f.a.id,magazine:k}))
 }
}
function trommel(f,m,r){
 const p=beweglich(f,m,'Trommelring')
 const {c,t,akzent}=f
 for(const s of seiten){
  ring(p,c,0,0,31*s,r-9,t?7:4)
  for(let j=0;j<12;j++){
   const phi=j*PI/6,k=r-(t?13:7)
   box(p,j%3?iron:akzent,k*Math.sin(phi),k*Math.cos(phi),s*35,t?11:6,t?24:10,6,0,0,-phi)
  }
 }
 for(let i=0;i<16;i++){
  const phi=i*PI/8
  box(p,i%2?c:coal,r*Math.sin(phi),r*Math.cos(phi),0,t?17:11,8,62,0,0,-phi)
 }
}
function mp(f){
 const {q,a,t,c,akzent}=f
 const [v,h,w,o,u,n,art,ende]={
  mp40:[t?-322:-295,-158,29,34,-22,8,'rippe',174],
  ppsh:[t?-392:-357,-201,31,38,-27,6,'loch',223],
  thompson:[t?-341:-326,-190,30,28,-26,5,'holz',223],
  mac10:[t?-176:-158,-82,28,31,-26,3,'steg',145],
  vz61:[t?-198:-185,-138,25,27,-24,2,'bogen',134]
 }[a.id]
 bruestung(f,v,h,w,o,u,n,art)
 schiene(f)
 riegel(f,({mp40:25,ppsh:25,thompson:26,mac10:24,vz61:21})[a.id],-10,-57)
 schaftbacke(f,ende,a.id==='ppsh')
 if(a.id==='ppsh'||a.id==='thompson'){
  magazine(f,(m,k)=>{if(k==='drum')trommel(f,m,a.id==='ppsh'?73:63)})
  if(a.id==='ppsh'){
   for(const s of seiten){
    bevel(q,c,s*25,17,-110,9,15,194,4)
    for(let i=0;i<6;i++)box(q,coal,s*30,17,-42-25*i,3,8,14,-.21)
   }
  }else{
   stoss(f,q,26,-10,-136,87,25,t?c:wood)
   const griff=beweglich(f,a.neu.zug,'Rändelknopf')
   cyl(griff,akzent,0,5,0,14.5,5)
  }
 }else if(a.id==='mp40'){
  const huelse=beweglich(f,a.neu.zug,'Rippenhülse')
  for(let j=-1;j<=1;j++)barrel(huelse,j?c:akzent,0,j*7,12,4)
  stoss(f,q,24,-19,-128,72,28)
 }else if(a.id==='mac10'){
  for(const s of seiten){
   bevel(q,c,24*s,13,-28,9,32,107,4)
   for(let i=0;i<5;i++)box(q,i===4?akzent:coal,29*s,15,-67+12*i,2,18,6,.34)
  }
 }else{
  const p=beweglich(f,a.slide,'Spannräder')
  for(const s of seiten){
   cyl(p,c,s*30,10,-17,12,8,0,0,PI/2)
   cyl(p,akzent,s*35,10,-17,7,4,0,0,PI/2)
  }
  stoss(f,q,22,-16,-112,55,25)
 }
}
function kipplauf(f){
 const {q,a,c,t,akzent}=f
 const p=beweglich(f,a.break,'Kippauflage')
 stoss(f,q,34,-4,-30,t?115:92,t?42:37)
 if(t)for(const s of seiten){
  bevel(q,graphit,s*33,-26,-57,12,24,92,4)
  for(let i=0;i<4;i++)box(q,steel,s*39,-25,-32-i*18,3,13,5,.35)
 }
 // Das Gelenk ist der lokale Ursprung der bewegten Vorderschale.
 bruestung({...f,q:p},t?-201:-171,-11,36,32,-12,6,'steg')
 schiene(f,p,-24,-147)
 const l=suppressorLength(a.id)
 const paar=beweglich(f,a.koepfe.duplex,'Geteilte Dämpferbrücke')
 const mantel=beweglich(f,a.can,'Doppelblende')
 for(const s of seiten){
  const x=s*16
  for(let j=0;j<5;j++)barrel(paar,j===0?akzent:c,0,-49-20*j,t?19:17,11,x)
  const y=t?-1:-3
  bevel(mantel,t?nickel:c,37*s,y,-l*.5,10,42,l-49,4)
  for(let j=0;j<7;j++)box(mantel,coal,43*s,y,-39-17*j,4,27,8,.27)
  for(const z of [-27,27-l]){
   if(s>0)bevel(paar,coal,0,-6,z,75,14,11,4)
   screw(paar,38*s,-6,z,3)
   screw(mantel,s*42,y,z,3)
  }
 }
 if(t)bevel(paar,nickel,0,-17,-l*.5,75,13,l-57,5)
}
function flinte(f){
 const {q,a,t,c,akzent}=f
 riegel(f,({w1887:26,w1897:27,double:35,hs10:39,pump:31})[a.id],a.id==='double'?12:-14,-43)
 if(a.id==='double'){
  kipplauf(f)
 }else if(a.id==='w1887'){
  loop(f)
  bruestung(f,t?-393:-356,-186,33,30,-42,8,'holz')
  schiene(f)
  stoss(f,q,26,6,-117,119,27,t?c:nuss)
  schaftbacke(f,223,true)
 }else if(a.id==='hs10'){
  bruestung(f,t?-281:-249,-112,37,32,-43,5,'rippe')
  schiene(f)
  for(const s of seiten){
   rod(q,c,[33*s,25,33],[18*s,74,18],7)
   rod(q,c,[31*s,22,-191],[18*s,74,-143],7)
   bevel(q,c,18*s,77,-53,9,18,208,4)
   for(let j=0;j<5;j++)box(q,j===0?akzent:steel,23*s,77,-106+27*j,3,7,17)
   bevel(q,c,38*s,7,96,9,39,142,4)
   for(let j=0;j<8;j++)box(q,coal,43*s,6,46+j*14,3,24,6,-.18)
  }
  const schutz=beweglich(f,a.leuchte,'Lichtkanal')
  ring(schutz,akzent,0,0,-15,18,2.2)
  for(const s of seiten)bevel(schutz,c,15*s,0,21,7,36,77,3)
 }else{
  const pump=a.id==='pump',y=pump?-22:-21,z=pump?-314:-349
  const p=beweglich(f,pump?a.pump:a.neu.pumpe,'Pumpgriff',0,pump?y:0,pump?z:0)
  const l=pump?186:146
  bevel(p,c,0,0,0,66,pump?63:54,l,13)
  for(let j=0;j<9;j++){
   const v=l*((j+.5)/9-.5)
   bevel(p,j===1?akzent:t?coal:iron,0,-2,v,70,pump?65:55,t?9:5,13)
  }
  schiene(f,p,y,z)
  // Der Laufmantel über dem bewegten Pumpgriff bleibt stehen.
  const ende=pump?t?-481:-419:t?-515:-443
  for(const s of seiten){
   bevel(q,c,19*s,23,(ende-173)/2,11,24,-173-ende,4)
   for(let z=-196;z>ende+9;z-=24)box(q,K,25*s,23,z,3,11,16,.13)
  }
  for(const z of [-184,ende+8])bevel(q,iron,0,19,z,51,35,12,7)
  stoss(f,q,pump?31:27,-10,-132,88,27)
 }
}

// Gehäusefarbe, zweite Beschichtung und Kontur der Bedienelemente.
const profile={
 stg44:[gewehr,oliv,0x465966,gelb],
 garand:[gewehr,nuss,0x4a5658,kupfer],
 stgw57:[gewehr,blau,0x556857,rot],
 sks:[gewehr,wood,0x586150,minze],
 k31:[gewehr,0x99502c,0x607d84,rot],
 mosin:[gewehr,nuss,0x97a6a3,0xc95036],
 fal:[gewehr,0x526048,0x735d49,brass],
 g3:[gewehr,0x425442,blau,minze],
 lever:[gewehr,nuss,graphit,brass],
 mp40:[mp,0x556456,0x495b6f,kupfer],
 ppsh:[mp,0x764128,0x526275,gelb],
 thompson:[mp,nuss,0x64534b,brass],
 mac10:[mp,0x48555a,0x4a4b52,rot],
 vz61:[mp,0x3f5952,sand,minze],
 double:[flinte,wood,blau,brass],
 w1887:[flinte,nuss,graphit,kupfer],
 w1897:[flinte,0x884323,0x566047,gelb],
 hs10:[flinte,0x505863,0x656d71,minze],
 pump:[flinte,0x46594f,sand,rot],
 mg34:[mg,0x4d5e54,0x405469,gelb],
 mg42:[mg,0x5f6354,0x51565c,rot],
 m1919:[mg,0x626655,0x425458,kupfer],
 m1918:[mg,nuss,0x635a4c,brass],
 dp27:[mg,0x764128,oliv,gelb],
 bren:[mg,0x82412a,0x50604d,brass],
 lewis:[mg,0x4e5d67,0x465756,minze],
 rpd:[mg,oliv,0x514c45,rot],
 pkm:[mg,0x60654c,sand,minze],
 chauchat:[mg,wood,blau,kupfer],
 m1911:[kurz,nuss,0x364754,kupfer],
 p08:[kurz,0x754027,0x425d5d,brass],
 c96:[kurz,wood,0x58644e,kupfer],
 saa:[kurz,0x884323,0x465264,brass],
 p210:[kurz,0x526475,0x474952,rot],
 revolver:[kurz,0x6a3821,0x354554,gelb]
}

function deckel(f){
 const {a,c,akzent}=f
 const klappe=a.gurtDeckel||a.neu?.deckel
 if(!klappe)return
 // Die hinteren Enden bewegen sich mit dem jeweiligen Gurtdeckel. Die
 // Deckel drehen um ihre Vorderkante, in ihrem Bezug also nur +Z.
 const d=a.gurtDeckel?277:243,w=a.id==='mg34'?32:38
 const p=beweglich(f,klappe,'Deckelführung',0,12,d*.52)
 for(const s of seiten){
  bevel(p,c,s*w,0,0,12,21,d,5)
  for(let j=0;j<9;j++)box(p,j===1?akzent:coal,s*(w+6),0,(j-4)*d/10,3,14,11,.25)
  for(const j of seiten)screw(p,s*(w+6),0,j*(d/2-10))
 }
}
function gurtkasten(f,m,k,n){
 const {a,c,t,akzent}=f
 if(k==='spiral85')return
 if(a.id==='mg34'&&k==='standard'||a.id==='rpd'){
  trommel(f,m,a.id==='mg34'?63:82)
  return
 }
 if(a.id==='mg42'&&k==='drum'){
  const p=beweglich(f,m.getObjectByName('Gurttrommel · mg42'),'Bandfenster')
  for(const s of seiten){
   ring(p,c,0,0,s*54,60,5)
   for(let j=0;j<8;j++){
    const u=j*PI*.25
    box(p,j<2?akzent:iron,60*Math.sin(u),60*Math.cos(u),55*s,9,14,7,0,0,-u)
   }
  }
  return
 }
 const [w,h,d]=a.id==='mg42'?[54,n===100?152:113,94]:
  a.id==='pkm'?[53,86+n*.55,175]:a.id==='mg34'&&k==='light'?[43,83,147]:
  [a.id==='m1919'?61:53.5,95+Math.min(80,n*.49),147]
 const p=beweglich(f,m,'Kastenschutz',0,-h/2,0)
 for(const s of seiten){
  const x=(w+2)*s
  for(const j of seiten){
   const z=d*.33*j
   bevel(p,c,x,0,z,9,h+7,21,4)
   bevel(p,coal,x+s*4,0,z,6,h*.7,13,2)
   for(const r of seiten)screw(p,x+s*5,r*(h*.5-7),z,3)
   if(t)rod(p,c,[x,-h*.28,z],[x,h*.28,z*.23],6)
   else for(let i=-4;i<=4;i++)box(p,steel,x+s*7,i*h*.067,z+3,1.5,3,4)
  }
  bevel(p,c,0,s*(h/2-5),0,2*w+12,14,d+5,5)
  box(p,akzent,x,-h/2+5,0,11,5,d*.42)
 }
}
function teller(f,m,k,n){
 const {a,c,akzent,t}=f
 const [r,h]=k==='light'?leichteTeller[a.id]:[a.id==='lewis'?119:143,n>50?51:31]
 const p=beweglich(f,m,'Tellerschutz')
 for(let i=0;i<20;i++){
  const u=PI*i/10,x=Math.sin(u),z=Math.cos(u)
  box(p,i%5?c:akzent,x*r,h-6,z*r,PI*r*.093,13,11,0,u)
  if(t&&i%2===0)box(p,iron,x*r*.81,h+6,z*r*.81,11,6,r*.41,0,u)
 }
}
function mg(f){
 const {a,q,t,c,akzent}=f
 const [v,h,w,o,n,form,breite]={
  mg34:[t?-704:-567,-282,35,40,13,'loch',36],
  mg42:[t?-661:-526,-259,39,37,12,'steg',37],
  m1919:[t?-651:-559,-292,42,45,11,'rippe',42],
  m1918:[t?-571:-493,-214,36,32,7,'steg',33],
  dp27:[t?-644:-531,-291,36,38,8,'holz',36],
  bren:[t?-550:-465,-232,34,32,7,'rippe',35],
  lewis:[t?-673:-553,-267,48,53,8,'loch',38],
  rpd:[t?-542:-456,-269,35,40,7,'bogen',35],
  pkm:[t?-611:-499,-235,42,45,11,'steg',40],
  chauchat:[t?-645:-518,-241,35,34,9,'bogen',33]
 }[a.id]
 riegel(f,breite,-15,-50)
 bruestung(f,v,h,w,o,a.id==='pkm'?-41:-31,n,form)
 schiene(f)
 deckel(f)
 for(const bein of a.bipod){
  const p=beweglich(f,bein,'Fusskappe')
  for(const z of [-139,-196,-210])barrel(p,z===-196?akzent:c,0,z,10,t?13:6,Math.sign(bein.position.x)*7)
  bevel(p,c,Math.sign(bein.position.x)*8,-4,-222,t?36:28,13,32,4)
 }
 if(['mg34','mg42','m1919','rpd','pkm'].includes(a.id)){
  magazine(f,(m,k,n)=>gurtkasten(f,m,k,n))
 }else if(a.id==='lewis'||a.id==='dp27'){
  magazine(f,(m,k,n)=>teller(f,m,k,n))
  if(a.id==='lewis')for(let j=0;j<4;j++)barrel(q,j===2?akzent:iron,a.height,v+17+j*25,52,9)
 }else if(a.id==='chauchat'){
  // Den offenen Halbmond nur an den äusseren Kanten einfassen.
  magazine(f,(m,k)=>{
   if(k==='sichel85')return
   const p=beweglich(f,m,'Bogenschutz')
   for(const s of seiten)for(let i=0;i<14;i++){
    const u=i*.158
    box(p,i===3?akzent:c,20*s,-142*Math.sin(u),-108+142*Math.cos(u),11,24,12,u)
   }
  })
 }else if(a.id==='bren'){
  for(const s of seiten){
   bevel(q,c,s*29,28,-131,18,34,134,8)
   for(let j=0;j<4;j++)box(q,j===3?akzent:coal,s*38,31,-87-26*j,3,20,12,.22)
  }
 }else if(a.id==='m1918'){
  stoss(f,q,31,-16,-137,118,39)
  schaftbacke(f,223,true)
 }
}
function kurz(f){
 const {a,q,t,c,akzent}=f,{id}=a
 const [x,v,h,w,y,d,n]={
  m1911:[18,t?-157:-141,-79,21,-12,24,6],
  p08:[17,t?-144:-120,-63,21,-6,24,5],
  c96:[22,t?-215:-186,-114,25,0,32,7],
  p210:[17,t?-147:-128,-69,21,-12,24,6],
  saa:[16,t?-178:-166,-103,18,12,32,5],
  revolver:[24,t?-214:-196,-131,24,4,43,6]
 }[id]
 const walze=id==='saa'||id==='revolver'
 riegel(f,x,walze?-9:-10,walze?0:-26)
 const z=(v+h)/2
 // Beim Trommelausschwenken bleibt der kurze Rahmen vorn stehen.
 bevel(q,c,0,y,z,2*w,d,h-v,7)
 bevel(q,coal,0,y-d*.5,z,2*w-8,9,h-v+2,3)
 for(const s of seiten){
  for(let i=0;i<n;i++)box(q,i===0?akzent:coal,w*s,y,v+(h-v)*(i+.5)/n,3,d*.6,5,.26)
  if(t){
   bevel(q,graphit,s*(w+1),y-d*.43,z,7,12,h-v+8,3)
   for(const k of [v+4,h-4])screw(q,s*(w+4),y-d*.43,k,2.6)
  }
 }
 if(walze){
  const r=id==='saa'?28:36
  const dreh=beweglich(f,a.rotor||a.neu.walze,'Trommelsterne')
  for(let j=0;j<6;j++){
   const u=j*PI/3
   box(dreh,j===0?akzent:c,r*Math.sin(u),r*Math.cos(u),0,7,4,t?41:29,0,0,-u)
  }
  const hahn=beweglich(f,a.hammer||a.neu.hahn,'Hahnplatte')
  bevel(hahn,c,0,20,id==='saa'?12:8,19,9,15,3)
  for(let j=0;j<3;j++)box(hahn,j===0?akzent:steel,0,25,4+j*4,17,2,2)
 }else if(id==='p08'){
  for(const achse of [a.neu.knie,a.neu.gelenk]){
   const p=beweglich(f,achse,'Knieplatten')
   for(const s of seiten){
    cyl(p,c,s*22,0,0,11,4,0,0,PI*.5)
    cyl(p,akzent,s*24,0,0,6,3,0,0,PI*.5)
    screw(p,s*26,0,0,2.5)
   }
  }
 }else if(id==='c96'){
  stoss(f,q,22,-31,-93,66,46)
  const p=beweglich(f,a.slide,'Schlossleiste')
  for(const s of seiten)bevel(p,c,13*s,18,-13,7,19,73,3)
 }else{
  const p=beweglich(f,a.slide,'Schlittenwangen')
  const b=id==='p210'?17:19
  for(const s of seiten){
   bevel(p,c,s*b,13,-5,5,17,t?63:45,2)
   for(let j=0;j<5;j++)box(p,j===0?akzent:iron,s*(b+3),13,8-j*8,3,15,4,.16)
  }
 }
}
