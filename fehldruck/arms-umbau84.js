// Die festen Wangen stehen neben dem Schlitten. Die freien Felder der
// Karabiner und Skelettgehäuse bleiben auch in der Handkamera durchsehbar.
import {K,PI,coal,iron,steel,wood,leather,bevel,box,rod,screw,cyl} from './arms-mesh.js'
import {teil} from './arms-serie.js'
import {form} from './arms-form31.js'

const seiten=[-1,1],blau=0x384655,nuss=0x794323
function nabe(p,x,y,z,r){
 cyl(p,coal,x,y,z,r,6,0,0,PI/2)
 cyl(p,steel,x+3*Math.sign(x),y,z,r*.72,3,0,0,PI/2)
 screw(p,x+5*Math.sign(x),y,z,r*.42)
}

function vollschale(p){
 // Um das kurze Schlittenfenster laufen zwei eingelassene Stahlschienen.
 for(const s of seiten){
  const x=s*30
  bevel(p,blau,x,3,-61,12,58,194,5)
  bevel(p,iron,s*32,7,-149,16,44,27,6)
  bevel(p,coal,s*36,9,-80,4,22,105,2)
  for(let j=0;j<7;j++)box(p,blau,s*38,9,-121+13*j,5,18,7,.24)
  bevel(p,steel,s*36,-11,-46,5,5,134,2)
  bevel(p,iron,s*32,2,27,16,53,24,6)
  for(const z of [-147,27])nabe(p,38*s,6,z,8)
 }
 bevel(p,coal,0,-20,-139,65,13,38,5)
}

function fachwerk(p){
 // Zwei getrennte Bögen um den freien Lauf, der kurze untere Träger
 // trägt den Holzgriff. Das Rücklaufstück bleibt sichtbar.
 for(const s of seiten){
  const x=s*31
  const kurve=[[-17,-146],[12,-134],[24,-100],[24,-44],[15,11],[-17,36]]
  for(const [j,[y,z]] of kurve.entries()){
   if(j>0)rod(p,iron,[x,...kurve[j-1]],[x,y,z],6)
   if(j!==1&&j!==4)nabe(p,x+3*s,y,z,7)
  }
  rod(p,steel,[x,-18,-118],[x,24,-100],4)
  rod(p,steel,[x,-18,-5],[x,24,-44],5)
  rod(p,nuss,[x,-15,-122],[x,-15,-24],5)
 }
 for(const z of [-143,-118,-8,34])bevel(p,iron,0,-17,z,64,10,14,4)
}

function langbett(p){
 for(const s of seiten){
  const x=s*26
  bevel(p,iron,x,-2,-53,11,29,216,5)
  bevel(p,blau,x,10,-121,14,28,58,6)
  bevel(p,blau,x,-6,37,15,35,48,6)
  rod(p,steel,[x,21,-105],[x,8,43],5)
  bevel(p,coal,x,-12,-48,17,8,192,3)
  for(const y of [-6,3])box(p,steel,s*32,y,-56,3,3,143)
  for(const z of [-143,-100,31])screw(p,s*34,6,z,4)
  for(let j=0;j<4;j++)box(p,coal,s*33,9,-134+7*j,3,19,3,.2)
 }
 bevel(p,iron,0,-24,46,60,14,27,4)
}

export function karabinerlager84(p,a){
 // Beim Colt reicht der tiefe Leichtschlitten bis knapp hinter die
 // Mündung. Die Bettung greift erst davor an den feststehenden Lauf.
 if(a.id==='m1911'){
  bevel(p,iron,0,-13,-147,23,17,48,4)
  bevel(p,steel,0,0,-166,17,14,11,3)
 }
 // Der Lichtschuh liegt aussen neben dem Vordergriff. Bei der linken
 // Waffe wird er zusammen mit Lichtmodul und Laser gespiegelt.
 const x=39*a.side
 bevel(p,iron,x,-10,(a.id==='m92'?73:a.id==='m1911'?66:77)-a.front,21,12,43,4)
}

export function karabiner84(p,a){
 const beretta=a.id==='m92',colt=a.id==='m1911'
 const v=beretta?-158:colt?-146:-151
 const z=beretta?-96:colt?-92:-84
 // Unterzug und Abschluss stehen unter dem Verschluss, auch wenn der
 // Schaft entfernt wird. Die Anschlussfläche liegt direkt am Griff.
 form(p,iron,[[v,-14,22,9],[v+14,-17,27,13],[-53,-15,26,11],[14,-16,22,12],[42,-18,25,13]])
 bevel(p,coal,0,-24,30,51,22,29,5)
 if(beretta)vollschale(p)
 else if(colt)fachwerk(p)
 else langbett(p)
 karabinerlager84(p,a)
 const q=p.griff80=teil(p,'Rahmengriff',0,-36,z)
 bevel(q,coal,0,8,0,38,18,42,5)
 if(beretta){
  bevel(q,blau,0,-26,0,36,67,35,7)
  for(let j=0;j<5;j++)bevel(q,coal,0,-9-j*10,0,39,5,38,2)
  bevel(q,iron,0,-60,0,41,10,42,4)
 }else if(colt){
  bevel(q,wood,0,-27,0,33,59,38,7)
  for(const s of seiten){
   bevel(q,nuss,16*s,-26,0,5,48,28,2)
   for(let j=-2;j<=2;j++)box(q,leather,19*s,-26+5*j,0,2,2,23,.22)
   for(const y of [-9,-44])screw(q,19*s,y,0,3)
  }
  bevel(q,iron,0,-56,0,34,8,38,3)
 }else{
  for(const s of seiten){
   const x=s*13
   rod(q,iron,[x,1,-15],[x,-53,12],7)
   rod(q,steel,[x,1,15],[x,-53,12],5)
   for(let j=0;j<4;j++)box(q,coal,x,-10-10*j,-13+5*j,16,4,14,-.43)
  }
  bevel(q,blau,0,-54,11,40,12,31,5)
 }
}

export function anschlag84(q,k,l){
 if(k==='kurz84'){
  form(q,wood,[[-8,-6,16,13],[14,-6,19,15],[46,-11,16,19],[72,-14,18,27],[l-9,-21,21,40],[l,-21,20,39]])
  for(const s of seiten){
   for(let j=-2;j<=2;j++)rod(q,nuss,[s*17,-9+j*4,57],[s*20,-10+j*6,l-12],1.4)
   screw(q,20*s,-9,l-18,4)
  }
 }else if(k==='klapp84'){
  // Das Scharnier dreht den Holm um den seitlichen Gelenksattel.
  form(q,blau,[[-6,-9,14,11],[18,-10,18,16],[l-35,-11,15,18],[l,-28,18,38]])
  for(const s of seiten){
   bevel(q,coal,s*16,-12,l*.47,6,13,l*.66,3)
   bevel(q,steel,s*19,-12,l*.46,2,4,l*.52,1)
   nabe(q,s*17,-11,19,6)
  }
  bevel(q,coal,0,6,l*.52,37,11,l*.51,4)
 }else{
  bevel(q,iron,0,-8,0,44,30,29,6)
  for(const s of seiten){
   const x=14*s
   rod(q,iron,[x,0,2],[x,4,l],7)
   rod(q,blau,[x,-18,2],[x,-60,l],7)
   rod(q,steel,[x,-46,l*.68],[x,1,l*.34],5)
   rod(q,iron,[x,-46,l*.68],[x,4,l-27],5)
   nabe(q,x+5*s,-46,l*.68,6)
  }
  bevel(q,coal,0,9,l*.67,41,15,l*.57,6)
 }
 // Gleiche Montagefläche, unterschiedliche Fersen und Teilung der Kappe.
 const y=k==='kurz84'?-21:-29
 bevel(q,iron,0,y,l,43,83,16,6)
 bevel(q,K,0,y,l+8,43,84,9,4)
 for(let j=-3;j<=3;j++)box(q,coal,0,y+j*10,l+13,36,5,3)
}

// Die Verstärkungen werden mit den bisherigen Schalen gebacken.
// Für die feststehenden Knoten sind keine weiteren Gelenke nötig.
export function skelett84(p,gross,w,v,ende){
 const felder=gross?4:3
 const abstand=(-v-92)/felder
 for(const s of seiten){
  const x=s*(w/2-4)
  for(let i=0;i<felder;i++){
   const z=v+8+abstand*(i+.5)
   if(gross){
    nabe(p,x+s*6,5.5,z,10)
    for(const j of [-1,1])bevel(p,iron,x,j<0?-28:40,z+j*(abstand*.5-5),16,18,28,4)
   }else{
    // Helle Einfassung folgt der hölzernen Diagonale.
    rod(p,steel,[x+s*5,-23,z-abstand*.39],[x+s*5,34,z+abstand*.39],2)
    for(const j of [-1,1])nabe(p,x+s*6,5.5+j*27,z+j*abstand*.37,7)
   }
  }
  // Durchgehender Steg zwischen dem letzten Feld und der Bettung.
  bevel(p,gross?blau:nuss,x+s*5,6,-74,12,78,25,5)
  for(const y of [-19,32])nabe(p,x+s*10,y,-73,7)
  bevel(p,iron,x+s*4,2,ende-18,12,65,22,5)
  for(const y of [-18,21])screw(p,x+s*11,y,ende-18,4)
  for(let i=0;i<4;i++)box(p,gross?iron:leather,x+s*6,15,ende-95+13*i,4,16,6,.28)
 }
}
