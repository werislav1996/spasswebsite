// Der feste Teil reicht vom Anschluss am Schaft bis zum jeweiligen Lauf.
// Bedienflächen gehören zum bewegten Teil und wechseln mit der Schale.
import {PI,coal,iron,steel,nickel,brass,wood,leather,box,rod,bevel,barrel,ring,screw,streak,bake} from './arms-mesh.js'
import {teil} from './arms-serie.js'
import {form} from './arms-form31.js'

const seiten=[-1,1],blau=0x334c5b,hell=0xb9c9ca,oliv=0x506554,ocker=0xc57832
const farben=[wood,blau,hell,oliv,0x273940]
const position={klassik112:0,modern112:1,frei112:2,kitmodern:3,kittaktik:4}
function steg(p,c,x,z,y,z2,y2,r){
 for(const s of seiten)rod(p,c,[s*x,y,z],[s*x,y2,z2],r)
}
function rippen(p,x,y,z,n,h,d){
 for(const s of seiten)for(let j=0;j<n;j++)box(p,coal,s*x,y,z-j*d,5,h,d*.44,.29)
}
function seitenwand(p,i,x,y,z,l){
 for(const s of seiten){
  if(i===0){
   for(let j=-2;j<=2;j++)streak(p,j%2?leather:0xb97145,x*s,y+4*j,z,l-Math.abs(j)*8,1.3,.022*j)
  }else{
   bevel(p,iron,x*s,y,z,6,10,l,3)
   box(p,i===2?ocker:steel,(x+3)*s,y,z,3,3,l-15)
  }
  for(const d of [-1,1])screw(p,s*x,y,z+d*(l/2+8),4)
 }
}

// Am Stativgeschütz sind Deckel, Schwenkteller und Beinraum beweglich.
// Die seitlichen Streben überbrücken den freien Raum um den Teller.
function feldwache(p,q,i,c){
 bevel(p,c,0,-1,-104,84,75,294,11)
 bevel(p,coal,0,-26,-141,78,35,163,8)
 seitenwand(p,i,42,-13,-92,145)
 if(i===0){
  form(p,c,[[-447,5,33,27],[-405,2,40,37],[-344,6,38,34],[-278,5,39,31],[-236,3,41,33]])
  for(const z of [-426,-297])bevel(p,iron,0,4,z,82,74,15,8)
  seitenwand(p,i,39,6,-358,92)
 }else if(i===1){
  bevel(p,coal,0,8,-326,58,48,196,9)
  for(const y of [-23,40])bevel(p,c,0,y,-365,73,18,237,6)
  for(let j=0;j<4;j++)steg(p,iron,31,-279-j*54,-23,-302-j*54,40,7)
  bevel(p,iron,0,10,-474,77,72,19,9)
 }else if(i===2){
  // Das obere Joch lässt den Lauf abschnittsweise frei.
  bevel(p,iron,0,12,-276,74,57,78,11)
  bevel(p,c,0,18,-481,74,72,51,8)
  steg(p,iron,24,-259,22,-322,63,8)
  steg(p,c,24,-322,63,-432,63,10)
  steg(p,iron,24,-432,63,-477,34,8)
  for(const z of [-358,-396])steg(p,steel,23,z,61,z-10,26,5)
  bevel(p,coal,0,-13,-388,52,13,176,4)
 }else if(i===3){
  form(p,c,[[-526,17,24,21],[-477,13,32,29],[-411,9,37,39],[-363,7,38,42],[-330,6,32,32],[-241,4,39,31]])
  rippen(p,37,6,-359,6,37,13)
  for(const z of [-512,-459])barrel(p,iron,18,z,31,14)
 }else{
  bevel(p,c,0,8,-352,76,65,228,10)
  bevel(p,iron,0,44,-373,57,22,168,5)
  for(let j=0;j<7;j++)bevel(p,steel,0,11,-343-16*j,81,99,7,5)
  rippen(p,39,3,-263,6,24,11)
 }
 // Längsriefen sitzen auf dem mitlaufenden Griff.
 for(let j=0;j<3+i;j++)barrel(q,c,0,-13+34*j/(2+i),12+i*.6,5,-28)
 barrel(q,steel,0,23,10,5,-28)
}

// Der Verriegelungshebel beschreibt unter dem Gehäuse einen Bogen.
// Die Rohrfassung beginnt erst vor dem Hebel und endet vor der Düse.
function schaum(p,q,i,c){
 bevel(p,c,0,7,-105,82,85,297,12)
 bevel(p,coal,0,-27,-141,76,35,116,8)
 seitenwand(p,i,41,13,-129,153)
 if(i===0){
  form(p,c,[[-366,16,25,24],[-316,6,33,34],[-254,3,37,38],[-223,1,40,40]])
  for(const z of [-260,-333])barrel(p,iron,9,z,37,11)
 }else if(i===1){
  bevel(p,c,0,5,-294,70,67,133,10)
  bevel(p,iron,0,45,-304,55,29,154,8)
  for(let j=0;j<5;j++)bevel(p,steel,0,54,-268-j*18,61,22,8,3)
  rippen(p,35,9,-271,6,35,14)
 }else if(i===2){
  bevel(p,iron,0,6,-268,74,75,68,9)
  barrel(p,c,16,-414,37,38)
  for(const s of seiten){
   rod(p,blau,[s*26,-7,-275],[s*26,-48,-327],7)
   rod(p,c,[s*26,-48,-327],[s*26,-48,-377],8)
   rod(p,blau,[s*26,-48,-377],[s*26,9,-412],7)
   screw(p,s*33,-48,-334,4)
  }
  steg(p,steel,21,-291,32,-409,32,5)
 }else if(i===3){
  form(p,c,[[-399,16,25,24],[-357,16,31,32],[-298,5,33,34],[-225,7,38,32]])
  for(let j=0;j<4;j++)barrel(p,j===0?ocker:iron,16,-332-j*18,35,8)
 }else{
  bevel(p,c,0,1,-290,75,76,145,13)
  for(const s of seiten){
   rod(p,steel,[s*24,18,-281],[s*24,54,-330],8)
   rod(p,iron,[s*24,54,-330],[s*24,54,-401],8)
   rod(p,steel,[s*24,54,-401],[s*24,15,-426],8)
  }
  barrel(p,iron,16,-417,35,25)
  rippen(p,38,-6,-264,6,27,14)
 }
 bevel(q,c,-15,-14,-30,22,21,27+i*3,5)
 for(let j=-1;j<=1;j++)box(q,steel,-26,-14,-30+j*(7+i),4,15,4)
}

// Die Kontaktführung liegt links am Schacht. Alle Varianten enden an der
// ersten Rohrbrille, der Bereich zwischen den Brillen gehört dem Kühler.
function vierer(p,q,i,c){
 bevel(p,c,0,7,-105,94,85,297,12)
 bevel(p,coal,0,-27,-141,88,35,116,8)
 bevel(p,blau,0,55,-94,49,15,217,5)
 seitenwand(p,i,47,15,-142,113)
 if(i===0){
  form(p,c,[[-354,14,44,43],[-311,11,47,46],[-264,7,47,42],[-225,5,45,40]])
  for(const z of [-326,-263])bevel(p,iron,0,11,z,99,98,13,12)
  bevel(p,wood,0,-38,-236,81,28,75,8)
  for(let j=0;j<4;j++)box(p,leather,0,-51,-259+15*j,69,6,7)
  seitenwand(p,i,47,8,-296,37)
 }else if(i===1){
  bevel(p,iron,0,16,-293,81,73,118,10)
  for(const y of [-29,59])bevel(p,c,0,y,-302,96,18,143,5)
  for(let j=0;j<3;j++)steg(p,c,44,-253-j*39,-31,-278-j*39,59,8)
  bevel(p,iron,0,66,-234,79,26,121,6)
 }else if(i===2){
  bevel(p,c,0,17,-332,100,100,36,12)
  for(const y of [-13,36])barrel(p,iron,y,-288,24,106)
  for(const s of seiten){
   rod(p,steel,[s*39,-21,-224],[s*39,-60,-262],8)
   rod(p,c,[s*39,-60,-262],[s*39,-60,-315],9)
   rod(p,steel,[s*39,-60,-315],[s*39,12,-341],8)
   rod(p,iron,[s*39,34,-222],[s*39,55,-334],9)
  }
 }else if(i===3){
  form(p,c,[[-353,16,49,48],[-316,18,46,55],[-255,23,46,55],[-188,16,39,38]])
  rippen(p,46,16,-251,7,48,13)
  bevel(p,coal,0,77,-269,62,11,92,4)
 }else{
  bevel(p,c,0,15,-294,92,89,135,11)
  for(let j=0;j<6;j++)bevel(p,iron,0,13,-247-j*19,102,118,9,5)
  bevel(p,steel,0,16,-208,98,104,42,12)
  rippen(p,49,15,-189,4,17,13)
 }
 bevel(q,c,-9,-6,13,15,19,22+4*i,3)
 for(let j=-1;j<=1;j++)box(q,coal,-17,-6,13+j*(6+i),4,13,3)
}

// Linker Handballen und Kartenfach werden getrennt geformt. Beide
// Okulare sitzen fest auf ihren Achsen und lassen die Filter frei.
function fernrohr(p,q,i,c){
 bevel(p,c,-50,4,-41,182,74,109,14)
 bevel(p,iron,-115,-47,-67,41,119,49,8)
 bevel(p,c,0,-13,-113,76,44,64,9)
 bevel(p,coal,0,45,-66,57,17,134,4)
 if(i===0){
  bevel(p,c,-98,5,-118,87,77,60,10)
  for(const x of [-99,0])barrel(p,brass,13,-131,41,12,x)
  bevel(p,c,-115,-71,-58,50,61,70,12)
  for(let j=-2;j<=2;j++)streak(p,leather,-140,-69+6*j,-60,46,2,.08*j)
 }else if(i===1){
  bevel(p,c,-96,15,-132,89,66,105,9)
  for(const x of [-99,0])barrel(p,iron,13,-173,43,29,x)
  for(let j=0;j<6;j++)box(p,coal,-139,11,-95-14*j,8,41,6,.29)
 }else if(i===2){
  // Offener Bügel um den linken Griff, vor dem Okular abgefangen.
  for(const x of [-127,-104]){
   rod(p,iron,[x,-12,-161],[x,-92,-137],8)
   rod(p,c,[x,-92,-137],[x,-97,-67],9)
   screw(p,x-9,-93,-131,4)
  }
  barrel(p,c,13,-152,43,32,-99)
  bevel(p,blau,-116,-5,-127,47,46,76,7)
 }else if(i===3){
  bevel(p,c,-106,-5,-126,66,57,86,9)
  bevel(p,iron,-98,47,-103,74,28,130,5)
  for(let j=0;j<6;j++)bevel(p,steel,-100,42,-78-j*18,83,47,7,4)
  bevel(p,c,-113,-79,-65,44,61,58,8)
 }else{
  bevel(p,c,-56,4,-136,166,80,96,12)
  for(const x of [-99,0])for(let j=0;j<3;j++)barrel(p,iron,13,-142-j*18,44,7,x)
  bevel(p,coal,-113,-100,-72,55,46,77,10)
  for(let j=-2;j<=2;j++)box(p,steel,-140,-96,-73+11*j,6,31,5,.2)
 }
 for(let j=0;j<5;j++)box(p,coal,-115,-35-11*j,-41,39,6,6)
 const n=6+2*i
 ring(q,c,0,0,6,38,3)
 for(let j=0;j<n;j++){
  const u=j*2*PI/n
  box(q,i===0?brass:nickel,40*Math.sin(u),40*Math.cos(u),6,6,4,11,0,0,-u)
 }
}

export function rahmen50(p,a,key,schiene){
 const i=position[key],f=a.neu
 const [bau,lager,name]={
  steinwaechter:[feldwache,f.zug,'Spannhülse'],
  gletscher:[schaum,f.hebel,'Ventilgriff'],
  metalstorm:[vierer,f.schieber,'Kontaktschuh'],
  alpenblick:[fernrohr,f.ringe?.[0],'Fokusskala']
 }[a.id]
 const q=p.gelenkTeil=teil(lager,name)
 bau(p,q,i,farben[i])
 if(a.id==='alpenblick')schiene(p,57,-66,10)
 else if(a.id!=='steinwaechter')schiene(p,a.id==='gletscher'?55:68,-81,15)
 bake(q)
}
