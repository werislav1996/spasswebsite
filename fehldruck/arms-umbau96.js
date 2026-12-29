// Lokale Formteile für sechs Sondermodelle. Lagerteile benutzen die
// Gelenke des Serienmodells und werden beim Rahmenwechsel mit ausgeblendet.
import {coal,K,iron,steel,brass,orange,bake,box,rod,cyl,bevel,barrel,ring,screw} from './arms-mesh.js'
import {teil} from './arms-serie.js'
const seiten=[-1,1],oliv=0x596143,blau=0x354556,petrol=0x25514e,gelb=0xf4b440

function strebe(p,a,q){
 // Der Kran schwenkt nach links aus. Unterhalb der Kammern bleibt
 // die ganze Strecke bis zur vorderen Kante der Griffaufnahme frei.
 bevel(p,blau,0,-7,13,48,36,44,8)
 bevel(p,blau,0,18,3,44,33,23,6)
 bevel(p,iron,0,-15,32,42,28,36,6)
 for(const s of seiten){
  const x=s*15
  bevel(p,blau,x,43,-78,11,13,149,4)
  rod(p,steel,[x,25,8],[x,43,-9],5)
  bevel(p,iron,x,15,21,12,26,17,5)
  cyl(p,steel,s*14,20,24,5,14,0,0,Math.PI/2)
  screw(p,s*22,20,24,4)
  bevel(p,iron,x,22,-138,12,44,56,5)
  for(const z of [-150,-123])screw(p,s*22,33,z,3)
  // Die Fassung begleitet die Hand unter der Leuchte. Auch mit
  // Kombimodul bleibt der Bereich vor beiden Linsen frei.
  rod(p,blau,[s*19,12,-154],[s*21,-50,-146],5)
  rod(p,blau,[s*17,9,-117],[s*21,-49,-128],6)
  screw(p,s*26,-42,-144,4)
  bevel(p,iron,s*21,-9,6,12,31,37,4)
  screw(p,27*s,-6,14,5)
 }
 bevel(p,iron,0,4,-136,35,16,55,5)
 for(const z of [-130,-160])barrel(p,iron,22,z,18,11)
 for(const z of [-31,-78,-120])box(p,steel,0,43,z,26,6,11)
 // Die Kranstirn bleibt beim Ausschwenken am Drehpunkt.
 cyl(q,steel,0,0,0,8,29,0,0,Math.PI/2)
 for(const s of seiten)screw(q,s*15,0,0,4)
 const g=p.griff80=teil(p,'Rahmengriff',0,-53,-135)
 bevel(g,iron,0,3,0,50,19,35,5)
 bevel(g,blau,0,-27,0,36,59,35,7)
 for(let j=0;j<5;j++)bevel(g,coal,0,-11-j*9,0,40,5,39,2)
 bevel(g,iron,0,-56,0,42,10,42,4)
}

function viererkern(p,a,q){
 // Die vier beweglichen Rohrmündungen und die beiden Wechselblöcke
 // bleiben am ursprünglichen Träger. Die Kassette fährt links ein.
 for(const x of [-46,46])for(const y of [27,119]){
  barrel(p,oliv,y,-235,44,531,x)
  for(const z of [-477,-363,-268])barrel(p,iron,y,z,46,11,x)
  barrel(p,gelb,y,-465,45,7,x)
 }
 for(const z of [-446,-308,-213,32]){
  bevel(p,blau,0,73,z,195,195,19,20)
  for(const s of seiten)for(const y of [15,132])screw(p,98*s,y,z,6)
 }
 bevel(p,oliv,0,73,-91,182,180,244,16)
 for(const s of seiten){
  for(const y of [16,130])box(p,iron,s*91,y,-99,9,17,218)
  for(let j=0;j<7;j++)box(p,coal,s*91,75,-171+j*21,8,66,9,-.32)
 }
 bevel(p,iron,0,156,-51,108,19,153,5)
 bevel(p,iron,0,181,-447,28,39,22,6)
 bevel(p,blau,0,-58,-289,42,136,48,8)
 bevel(p,iron,0,-127,-289,47,11,53,4)
 for(let i=0;i<6;i++)bevel(p,coal,0,-57-i*12,-289,46,6,52,3)
 // Die obere und die rechte Schiene bilden den hinteren Anschlag.
 for(const x of [-76,76])bevel(p,blau,x,179,146,36,16,235,5)
 for(const y of [13,133]){
  bevel(p,iron,108,y,142,19,24,218,6)
  for(const z of [34,262])bevel(p,iron,98,y,z,27,24,19,5)
 }
 bevel(p,oliv,0,73,273,197,199,25,16)
 bevel(p,iron,0,73,286,175,173,22,15)
 for(const x of [-46,46])for(const y of [27,119]){
  barrel(p,coal,y,300,39,11,x)
  ring(p,steel,x,y,305,31,3)
 }
 for(const x of [-57,57])bevel(p,iron,x,-21,290,34,31,53,7)
 // Die gerändelte Entriegelung dreht sich mit dem vorhandenen Hebel.
 cyl(q,steel,0,0,0,15,22,0,0,Math.PI/2)
 for(let j=0;j<4;j++)box(q,iron,-13,0,44+j*10,6,29,4)
}

function kurzjoch(p,a,q){
 bevel(p,orange,0,8,-48,78,57,184,11)
 bevel(p,coal,0,-19,-49,67,32,201,7)
 bevel(p,iron,0,-5,-137,79,56,43,10)
 barrel(p,iron,4,-273,22,271)
 for(const z of [-170,-234,-347,-395])barrel(p,brass,4,z,29,12)
 cyl(p,iron,0,-30,-148,43,17)
 for(const s of seiten){
  const x=34*s
  rod(p,brass,[x,-16,-150],[x,1,-203],5)
  rod(p,brass,[x,1,-203],[s*25,4,-357],5)
  bevel(p,blau,x,-10,-54,18,28,115,5)
  for(const z of [-98,-45,-9])screw(p,43*s,-11,z,4)
  for(let j=0;j<5;j++)box(p,coal,s*39,19,-108+j*16,4,17,6,.34)
 }
 // Abstand zwischen den Backen entspricht dem bewegten Ventil.
 for(const s of seiten)bevel(q,brass,s*38,7,0,12,11,24,3)
 bevel(p,iron,0,-17,-286,56,45,123,10)
 for(let j=0;j<8;j++)barrel(p,j===3?orange:coal,4,-245-j*13,32,8)
}

function fachwerk(p,a,q){
 // Das Bediengerät hängt am unteren Träger. Die obere Auflage und
 // die Ringsegmente sitzen am abnehmbaren Rohr und reisen mit ihm.
 bevel(p,oliv,0,-24,-126,85,24,335,8)
 for(const s of seiten){
  bevel(p,iron,s*42,-18,-122,14,22,281,6)
  for(const z of [-253,-102,-14])screw(p,s*50,-15,z,5)
 }
 for(const y of [22,80]){
  barrel(p,blau,y,-143,28,215,-114)
  for(const z of [-224,-64])barrel(p,iron,y,z,32,13,-114)
  barrel(p,coal,y,-252,31,22,-114)
  barrel(p,0x376a62,y,-265,24,6,-114)
  ring(p,steel,-114,y,-268,24,3)
  barrel(p,coal,y,-33,30,26,-114)
  barrel(p,K,y,-19,21,5,-114)
 }
 bevel(p,blau,-87,-19,-134,111,26,182,7)
 for(const z of [-219,-137,-55]){
  rod(p,iron,[-138,-13,z],[-138,96,z],6)
  for(const y of [1,51,94])screw(p,-145,y,z,5)
 }
 for(const s of seiten){
  rod(p,oliv,[-138,0,-137+s*80],[-138,99,-137],7)
  rod(p,steel,[-138,99,-137+s*80],[-138,0,-137],4)
  rod(p,iron,[-44,-14,-142+s*96],[-90,-4,-137+s*62],8)
 }
 bevel(p,iron,57,-6,-225,17,24,42,5)
 bevel(p,iron,-99,-4,-34,38,21,42,4)
 bevel(q,oliv,0,144,-97,76,18,175,7)
 for(const z of [-156,-36]){
  for(const s of seiten)rod(q,iron,[0,150,z],[s*43,127,z],6)
  barrel(q,blau,67,z,76,9)
 }
}

function fensterkasten(p,a,q){
 // An der linken Flanke bleibt die Gurtbahn offen. Rechts läuft der
 // Griff am Schubstück entlang der zurückgesetzten oberen Leiste.
 bevel(p,blau,0,-12,-169,102,39,396,8)
 bevel(p,iron,0,-22,-158,141,29,163,8)
 bevel(p,iron,0,20,-19,78,43,89,6)
 bevel(p,coal,0,19,-292,98,48,92,9)
 for(const s of seiten){
  const x=s*34
  bevel(p,blau,x,38,-169,13,12,284,4)
  bevel(p,iron,x,-7,-157,15,15,262,4)
  for(const z of [-220,-101])rod(p,blau,[x,2,z],[x,36,z+19],6)
  for(const z of [-260,-58])screw(p,s*50,-13,z,6)
 }
 barrel(p,iron,21,-556,29,471)
 bevel(p,coal,0,-22,-362,90,37,113,7)
 for(const z of [-368,-489,-612,-771])barrel(p,blau,21,z,48,24)
 for(const s of seiten){
  const x=s*39
  for(const y of [-14,56])bevel(p,blau,x,y,-487,12,15,270,5)
  for(let j=0;j<4;j++){
   const z=-368-61*j
   rod(p,iron,[x,j%2?-12:56,z],[x,j%2?56:-12,z-61],7)
   screw(p,s*46,j%2?-12:56,z,5)
  }
  barrel(p,iron,21,-700,6,156,37*s)
  bevel(q,iron,s*54,10,149,12,14,255,4)
  for(const z of [37,112,187,262])screw(q,61*s,10,z,5)
 }
 for(const z of [-640,-686,-732])ring(p,iron,0,21,z,36,5)
 // Die beiden Griffe sind getrennt. Der rechte bleibt austauschbar.
 for(const y of [-11,-103])bevel(p,blau,-44,y,13,151,19,41,7)
 cyl(p,iron,-99,-54,13,16,97)
 for(let j=0;j<7;j++)cyl(p,coal,-99,-24-10*j,13,19,6)
 bevel(p,iron,-40,6,28,43,21,31,6)
}

function schiene(p,a,q){
 // Diese Aufnahme gehört zur Pistole. Beim Anheben der separat
 // geführten Platte bleibt sie unterhalb der Schlittenbahn.
 bevel(p,iron,0,-26,-85,53,12,89,4)
 for(const s of seiten){
  bevel(p,petrol,s*24,-16,-78,9,17,107,4)
  for(const z of [-116,-56,-32])screw(p,s*29,-16,z,3)
  rod(p,steel,[s*22,-20,-115],[s*22,-37,-86],4)
  bevel(q,iron,s*23,2,-63,6,9,71,2)
  for(let j=0;j<4;j++)box(q,petrol,s*26,2,-44-j*11,3,7,6,.28)
 }
 bevel(p,coal,0,-33,-91,45,11,34,4)
 for(let i=0;i<3;i++)box(p,steel,0,-33,-115+i*9,47,5,4)
}

const bauarten={
 judge:[strebe,a=>a.neu.ausschwenken,'Kranlager'],
 quad:[viererkern,a=>a.boltLever,'Blockhebel'],
 flamer:[kurzjoch,a=>a.coupling,'Ventilbacken'],
 javelin:[fachwerk,a=>a.lauf,'Rohrauflage'],
 m2:[fensterkasten,a=>a.neu.deckel,'Deckelleisten'],
 shield:[schiene,a=>a.slide,'Gleitleisten']
}
export function bau96(p,a){
 const [bauen,lager,name]=bauarten[a.id]
 const q=p.gelenkTeil=teil(lager(a),name)
 q.visible=false
 bauen(p,a,q)
 bake(q)
}

// Diese Übergänge sitzen auf dem Schulterstück. Beim Wechsel auf das
// Seriengehäuse bleiben die Gelenkbolzen auf derselben gemeinsamen Achse.
export const ziele96={gitter96:236,mulde96:358,sattel96:209,steg96:192}
export function anschlag96(p,k,l){
 if(k==='gitter96'){
  bevel(p,iron,0,-13,-8,46,32,38,6)
  for(const s of seiten){
   const x=s*16
   bevel(p,blau,x,-14,11,14,29,28,5)
   rod(p,iron,[x,-5,14],[x,-5,l],6)
   rod(p,blau,[x,-25,11],[x,-74,l],7)
   rod(p,steel,[x,-72,l],[x,-5,l*.42],5)
   screw(p,x+s*7,-14,13,5)
   screw(p,x+s*7,-56,l,4)
  }
  bevel(p,coal,0,1,l*.59,43,15,82,5)
  bevel(p,iron,0,-41,l,44,103,16,5)
 }else if(k==='mulde96'){
  bevel(p,blau,0,-40,-53,131,26,129,7)
  bevel(p,iron,0,-23,-25,112,32,58,7)
  for(const s of seiten){
   const x=s*40
   rod(p,iron,[x,-45,-110],[x,-107,-51],11)
   rod(p,blau,[x,-107,-51],[x,-46,l],12)
   rod(p,iron,[x,-35,-45],[x,-43,l],10)
   screw(p,s*52,-86,-16,6)
  }
  bevel(p,iron,0,-48,l,96,112,21,9)
 }else if(k==='sattel96'){
  bevel(p,blau,0,-23,27,82,21,99,9)
  bevel(p,blau,0,-41,l*.68,82,18,l*.64,8)
  for(const s of seiten){
   const x=s*42
   rod(p,iron,[x,-18,-6],[x,-43,47],8)
   rod(p,iron,[x,-43,47],[x,-39,l],8)
   bevel(p,coal,x,-33,92,25,25,149,8)
   for(let j=0;j<7;j++)box(p,K,x,-45,34+18*j,26,6,9)
   for(const z of [11,147])screw(p,x+s*6,z===11?-22:-39,z,6)
  }
  return
 }else{
  bevel(p,blau,0,2,-2,84,36,47,7)
  for(const s of seiten){
   const x=s*27
   rod(p,iron,[x,9,14],[x,-8,l],9)
   rod(p,blau,[x,-10,14],[x,-83,l],9)
   rod(p,steel,[x,-83,l],[x,-8,l],7)
   screw(p,x+s*15,1,8,6)
  }
  bevel(p,iron,0,-42,l,73,111,21,8)
 }
 const breite=k==='mulde96'?95:k==='gitter96'?45:75
 bevel(p,coal,0,-42,l+14,breite,102,21,8)
 for(let j=0;j<8;j++)box(p,K,0,-2-j*11,l+25,breite-9,6,4)
}

export function griffbau96(p,k,form){
 if(k==='bogen96'){
  form(p,coal,[[9,5,18,24],[28,6,21,29],[48,6,18,22],[88,10,18,22],[112,15,22,25]])
  for(const s of seiten){
   bevel(p,iron,s*19,-20,16,11,21,56,5)
   screw(p,s*25,-21,23,4)
   rod(p,iron,[s*16,-22,38],[s*16,-88,70],7)
   rod(p,blau,[s*16,-88,70],[s*16,-115,21],7)
  }
  for(let j=0;j<5;j++)bevel(p,coal,0,-44-11*j,9,43,6,51,3)
  bevel(p,orange,0,-108,15,48,12,52,5)
  bevel(p,iron,0,-116,20,48,10,51,4)
  return
 }
 // Durchgehende Innenhülse für den Magazinwechsel der Schildpistole.
 const keil=k==='keil96'
 form(p,coal,[[9,-3,20,24,42],[32,1,20,27,38],[53,6,18,24,33],[83,10,19,23,keil?37:29],[103,14,21,26,keil?45:25]])
 for(const s of seiten){
  if(keil){
   bevel(p,petrol,s*20,-85,21,9,34,56,4)
   for(let j=0;j<5;j++)box(p,iron,s*20,-40-9*j,9,6,4,39,.16)
   screw(p,s*25,-87,29,4)
  }else{
   for(const z of [-11,19])rod(p,iron,[s*20,-27,z],[s*20,-98,z+14],5)
   for(const y of [-28,-95])bevel(p,petrol,s*21,y,y===-28?4:19,12,16,46,4)
   for(const y of [-28,-95])screw(p,s*27,y,y===-28?4:19,4)
  }
 }
 bevel(p,iron,0,-101,keil?23:14,46,9,keil?69:54,4)
}
