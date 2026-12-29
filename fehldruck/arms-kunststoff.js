// Durchgriffe und Träger der einteiligen Kunststoffschalen. Die Rundungen
// sind Teil des Gehäuses, die Öffnungen bleiben auch schräg durchsehbar.
import {PI,K,coal,iron,group,box,cyl,bevel,facette,screw} from './arms-mesh.js'
import {form} from './arms-form31.js'
const seiten=[-1,1],oliv=0x687051,schiefer=0x364754,gruen=0x475845,graphit=0x454d48
export const griffPolymere={p90:graphit,aug:oliv,f2000:gruen}

// Das Profil steht senkrecht zur lokalen Bogenrichtung. Dadurch bleibt
// der Querschnitt auch im fast senkrechten Abschnitt am Griff rund.
function bogen(q,c,kurve){
 let alt
 for(const [j,[z,y,b,h]] of kurve.entries()){
  const a=kurve[Math.max(0,j-1)],e=kurve[Math.min(j+1,kurve.length-1)]
  const t=Math.atan2(e[1]-a[1],e[0]-a[0]),sy=Math.sin(t),cy=Math.cos(t)
  const rand=Array.from({length:12},(_,i)=>{
   const u=(i+.5)*PI/6,x=Math.cos(u),v=Math.sin(u)
   return [x*b,y+cy*v*h,z-sy*v*h,x,cy*v,-sy*v]
  })
  for(let i=0;i<12;i++){
   const n=(i+1)%12
   if(alt)facette(q,c,alt[i],alt[n],rand[n],rand[i])
   else facette(q,c,[0,y,z],rand[n],rand[i])
   if(j===kurve.length-1)facette(q,c,[0,y,z],rand[i],rand[n])
  }
  alt=rand
 }
}

export function p90Schale(a){
 const q=a.body
 a.serienBuegel=true
 form(q,graphit,[[-250,-6,23,23],[-239,-5,29,27],[-202,-4,31,28],
  [-148,-4,32,30],[-127,-2,33,28],[-27,0,33,26],[44,0,32,26],
  [91,-3,32,29],[103,-13,33,39],[118,-24,34,50],[152,-28,34,54],[199,-29,34,54]])
 bevel(q,K,0,-29,199,69,112,14,9)
 // Der vordere Fingerstopp und die beiden getrennten Öffnungen liegen
 // unter dem Magazin. Der hintere Bogen umfasst die Daumenmulde.
 bogen(q,graphit,[[-235,-20,23,14],[-238,-33,24,12],[-238,-48,20,9],[-236,-56,16,7]])
 bogen(q,graphit,[[-185,-16,28,22],[-174,-35,28,21],[-162,-63,28,20],
  [-149,-86,29,20],[-129,-100,29,19],[-102,-105,28,16],[-77,-103,26,14],[-68,-98,22,11]])
 bogen(q,graphit,[[-166,-49,19,14],[-150,-66,21,14],[-130,-78,23,16],
  [-108,-84,25,18],[-81,-84,22,17],[-48,-79,21,14],[-20,-67,21,15],[-9,-42,22,17]])
 bogen(q,graphit,[[15,-78,18,14],[36,-92,24,16],[57,-97,26,17],[78,-95,28,17],
  [96,-86,30,21],[110,-67,31,22],[122,-44,31,21]])
 for(const s of seiten){
  bevel(q,schiefer,33*s,-37,157,4,54,65,2)
  for(const z of [130,181])screw(q,35*s,-44,z,4)
  screw(q,28*s,-85,-139,4)
  screw(q,26*s,-94,66,4)
  box(q,iron,s*32,6,-157,3,5,92)
 }
 // Die Kassette fährt hinter der Visierbrücke nach oben. Beide
 // Pfeiler bleiben vor dem Magazinkopf.
 bogen(q,coal,[[-242,9,17,13],[-244,35,18,12],[-238,60,18,12],[-229,68,18,11]])
 bogen(q,coal,[[-193,67,18,11],[-181,54,18,11],[-173,23,20,12]])
 for(const s of seiten)screw(q,18*s,49,-241,4)
}

export function augSchale(a){
 const q=a.body
 a.serienBuegel=true
 form(q,oliv,[[-261,6,21,19],[-239,3,27,26],[-163,1,29,30],[-133,3,29,27],
  [-94,4,29,25],[-22,4,32,29],[33,0,32,34],[89,-3,34,39],
  [157,-4,34,40],[174,-9,34,45],[189,-22,34,57],[259,-27,34,60],[273,-28,33,57]])
 bevel(q,K,0,-28,279,70,118,19,9)
 bevel(q,coal,0,-38,137,55,19,82,6)
 bogen(q,oliv,[[-125,-13,24,17],[-121,-34,21,13],[-108,-57,18,11],[-88,-84,17,10],
  [-70,-100,18,10],[-48,-108,20,10],[-22,-108,22,11],[-3,-102,21,11],[8,-90,18,11]])
 for(const i of seiten){
  box(q,iron,34*i,8,124,2,3,119)
  for(const z of [75,199,254])screw(q,34*i,4,z,4)
  for(let j=0;j<5;j++)box(q,K,28*i,4,-168-j*13,4,17,5,.21)
  bevel(q,iron,29*i,-4,-130,4,17,31,2)
  screw(q,31*i,-4,-130,5)
 }
 // Zwei schräge, unterschiedlich breite Pfeiler unter dem Visierrohr.
 form(q,oliv,[[-164,26,15,6],[-121,41,18,19],[-94,55,17,24],[-77,61,15,19],[-67,70,12,10]])
 form(q,oliv,[[-30,70,15,9],[-15,57,16,24],[5,50,16,26],[28,34,18,10],[46,30,13,6]])
 bevel(q,oliv,0,76,-52,34,15,156,5)
 for(const i of seiten)for(const z of [-98,1])screw(q,17*i,71,z,3.5)
 klappgriff(a,-213,-34)
}

export function mp7Schale(a){
 const q=a.body
 form(q,schiefer,[[-250,5,22,24],[-229,2,26,30],[-196,1,27,33],
  [-101,1,27,33],[-76,2,27,32],[32,1,27,33],[44,0,22,27]])
 bevel(q,coal,0,-28,-167,53,16,117,6)
 for(const i of seiten){
  bevel(q,coal,27*i,2,-166,4,26,110,2)
  for(let j=0;j<8;j++)box(q,iron,29*i,1,-119-j*13,4,21,6,.12)
  screw(q,27*i,-12,-105,4)
  for(const y of [-22,24])box(q,coal,26*i,y,-47,3,4,146)
 }
 klappgriff(a,-199,-44)
}

// Die A1-Vordergriffe gehören zur Grundschale. Das MP7-Gelenk ruht
// eingeklappt unter der Schiene, der AUG-Griff zeigt zur Stützhand.
function klappgriff(a,z,y){
 const aug=a.id==='aug',c=aug?oliv:coal
 const q=a.serienVordergriff=group(a.body,0,y,z)
 q.name=aug?'AUG A1 · Seriengriff':'MP7A1 · Seriengriff'
 q.userData.sitzZ=z
 bevel(q,iron,0,10,0,33,21,36,5)
 cyl(q,coal,0,0,0,13,46,0,0,PI/2)
 for(const i of seiten)screw(q,23*i,0,0,6)
 const griff=group(q)
 griff.name='Griffgelenk'
 griff.rotation.x=aug?-.09:-1.46
 const l=aug?94:83
 bogen(griff,c,[[0,1,18,17],[0,-17,19,19],[0,-34,17,16],
  [0,-l+24,16,16],[0,-l+8,19,19],[0,-l,18,18]])
 for(let j=0;j<(aug?3:5);j++)cyl(griff,aug?0x535b40:iron,0,-l+10+j*7,0,18.5,3)
 cyl(griff,K,0,-l,0,18,5)
}

export function f2000Schale(q,a){
 a.serienBuegel=true
 form(q,gruen,[[-407,13,22,23],[-378,5,31,36],[-340,0,37,43],[-308,-3,39,48],
  [-261,-5,40,50],[-206,-2,38,46],[-173,3,37,39],[-145,7,34,31],
  [-93,10,33,27],[-27,7,33,32],[34,6,38,38],[62,4,39,42],[104,2,39,45],
  [145,0,39,50],[164,-7,39,57],[183,-14,39,67],[215,-19,38,70],[239,-20,34,70]])
 // Der breite untere Griffbogen bildet mit dem tiefen Hinterteil die
 // Daumenöffnung. Im Mittelteil kann das Magazin nach unten ausfahren.
 bogen(q,gruen,[[-202,-31,33,20],[-174,-48,33,20],[-146,-66,30,19],
  [-110,-78,26,17],[-65,-84,24,16],[-32,-81,23,16],[-5,-70,21,17]])
 bogen(q,gruen,[[12,-89,19,15],[28,-102,23,16],[53,-99,26,18],
  [72,-83,29,19],[82,-61,32,19],[85,-30,33,19]])
 for(const s of seiten){
  for(const z of [61,186,-271])screw(q,s*39,23,z,5)
  screw(q,s*37,-38,191,5)
  for(let j=0;j<5;j++)box(q,coal,39*s,-20-j*4,-261+j*6,3,3,74,.04)
  box(q,iron,s*39,-5,151,3,5,116)
 }
 bevel(q,iron,36,14,-79,14,30,389,6)
 form(q,coal,[[-278,44,16,6],[-199,58,21,16],[43,58,24,22],[93,45,24,10]])
 bevel(q,iron,0,-35,122,72,21,93,6)
 bevel(q,coal,0,-19,238,78,143,19,8)
 for(let j=1;j<12;j++)box(q,K,0,-89+j*12,248,70,6,4)
}
