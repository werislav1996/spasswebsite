// Lokale Profile der Serienkolben. Die beweglichen Gelenke und die
// Aufnahme für das Zubehör gehören weiterhin dem jeweiligen Schaft.
import {form} from './arms-form31.js'
import {K,coal,iron,steel,wood,leather,rod,box,bevel,barrel,screw} from './arms-mesh.js'

const seiten=[-1,1]
// Höhe des Kamms, Mitte und Halbhöhe der Ferse, Beginn der Backe, Holzton.
// Die Form des Halses läuft bis unter das Handgelenk und bleibt auch
// mit einer anderen Griffschale am hinteren Ende des Gehäuses befestigt.
const holz={
 k31:[6,-40,59,125,0xb06a3f],sks:[-4,-44,53,112,0x99502c],
 rifle:[11,-34,58,119,0x884323],pump:[-7,-47,57,132,wood],
 gl:[-15,-54,56,148,0x764128],double:[-11,-51,54,139,0x884323],
 lever:[-8,-48,53,151,wood],nitro:[5,-36,57,124,0x6b381e],
 garand:[1,-41,53,123,wood],mosin:[-6,-52,57,141,0x764128],
 w1887:[-13,-56,55,151,0x884323],w1897:[-9,-51,54,140,wood],
 ppsh:[-9,-49,55,131,wood],dp27:[-13,-54,54,136,0x764128],m1918:[9,-33,53,112,wood]
}
export const schaftfarbe=id=>holz[id]?.[4]??wood
export function holzkolben(q,id,start=0){
 if(!Object.hasOwn(holz,id))return false
 const [kamm,y,h,z,c]=holz[id],ende=254-start
 const wange=['rifle','nitro','k31'].includes(id)
 const hals=[[26,-21,20,17],[44,-29,20,18],[73,-39,19,19],[95,-42,21,21],
  [z-11,-42,22,23],[z,(kamm-66)/2,23,(kamm+64)/2],[z+10,(kamm-67)/2,24,(kamm+67)/2],
  [z+32,(kamm-73)/2,26,(kamm+77)/2],[219,y+4,27,h-6],[254,y,27,h]]
 form(q,c,hals.map(([ort,...rest])=>[ort-start,...rest]))
 if(wange){
  form(q,c,[[z+7-start,kamm-14,24,12],[z+26-start,kamm-9,29,14],
   [ende-26,kamm-9,29,15],[ende-13,kamm-11,26,12]])
 }
 const stahl=['k31','mosin','sks','garand','lever','m1918','ppsh'].includes(id)
 form(q,stahl?iron:leather,[[ende-1,y,27,h],[ende+5,y,28,h+1],[ende+10,y,27,h]])
 form(q,stahl?coal:K,[[ende+9,y,27,h],[ende+13,y-1,26,h-2]])
 for(const s of seiten){
  // Dem geschwungenen Rand folgen, damit keine flachen Streifen neben
  // dem Kolben schweben, wenn man ihn von oben betrachtet.
  for(let j=-2;j<=2;j++){
   const a=[s*25.2,-35+6*j,z+24-start],b=[s*26.7,y+7+6*j,206-start],d=[s*27,y+4+8*j,241-start]
   rod(q,j===1?0xb07142:leather,a,b,.74)
   rod(q,j===1?0xb07142:leather,b,d,.74)
  }
  screw(q,s*27,y-13,ende-18,3)
 }
 if(id==='k31'||id==='sks'){
  bevel(q,leather,0,y-h+14,ende-40,23,10,26,3)
  for(const s of seiten)rod(q,iron,[s*9,y-h+15,ende-40],[s*9,y-h-3,ende-44],2)
  barrel(q,iron,y-h-3,ende-44,2,6)
  rod(q,steel,[-9,y-h-3,ende-44],[9,y-h-3,ende-44],2.4)
 }
 return true
}

function draht(q,id,l){
 const klein=id==='vz61'
 // Beide Bügel umschliessen die freie Mitte. Sie laufen mit dem Scharnier
 // mit, damit die hintere Schlaufe auch eingeklappt vollständig bleibt.
 bevel(q,coal,0,-9,0,51,31,25,7)
 const pfad=klein?[[16,-4,3],[18,0,32],[21,4,l-42],[24,3,l-12],
  [25,-6,l+3],[24,-29,l+8],[20,-52,l+6],[12,-68,l-3],[0,-72,l-9]]:
  [[19,-5,0],[22,-4,28],[22,-12,l-38],[24,-12,l-6],
   [26,-22,l+2],[23,-66,l-2],[19,-83,l-11],[0,-86,l-16]]
 for(const s of seiten){
  const weg=pfad.map(([x,y,z])=>[x*s,y,z])
  for(let i=1;i<weg.length;i++)rod(q,klein?iron:coal,weg[i-1],weg[i],klein?3.8:6)
  if(!klein){
   box(q,iron,s*22,-8,l*.47,8,14,l-54,.06)
   bevel(q,coal,s*20,-48,l-1,10,51,15,4)
  }
  screw(q,26*s,-7,0,5)
 }
}

export function historisch(q,id,k,l,start){
 if(k==='wire'&&(id==='mp40'||id==='vz61')){
  draht(q,id,l)
  return true
 }
 if(k==='wood'&&holzkolben(q,id,start))return true
 if(k==='wood'&&(id==='thompson'||id==='stg44')){
  const mp=id==='thompson'
  form(q,mp?0x764128:wood,mp?
   [[-14,-7,21,23],[9,-12,23,24],[38,-24,20,19],[72,-38,19,19],[87,-39,22,23],
    [106,-32,25,36],[142,-39,26,43],[l-13,-55,27,56],[l,-56,26,55]]:
   [[-9,-1,25,25],[18,1,26,28],[42,7,25,22],[76,9,24,21],[112,6,24,24],
    [l-70,-4,25,34],[l-32,-22,26,48],[l,-29,26,54]])
  const y=mp?-56:-29
  bevel(q,coal,0,y,l+3,55,111,12,5)
  for(const t of seiten){
   screw(q,t*26,y,l-24,4)
   if(!mp)for(let j=0;j<6;j++)box(q,leather,t*25,7-j*4,106,2,1.5,123,-.043)
   else rod(q,iron,[t*17,-20,0],[t*16,-46,57],4)
  }
  return true
 }
 if(id==='stgw57'&&k==='factory'){
  form(q,coal,[[-12,-5,25,30],[13,-5,25,30],[37,-14,20,21],[70,-21,19,19],
   [96,-24,20,21],[113,-21,23,30],[l-48,-23,26,40],[l,-34,27,55]])
  bevel(q,iron,0,-5,6,53,60,9,6)
  for(const t of seiten)screw(q,26*t,-4,5,5)
  bevel(q,K,0,-34,l,57,112,17,6)
  for(let j=-4;j<=4;j++)box(q,coal,0,-34+10*j,l+9,46,5,4)
  return true
 }
 return false
}

// Die UMP trägt den langen Kunststoffrahmen nur in der ausgeklappten
// Serienausführung. Der kurze Wechselrahmen behält seine eigene Aufnahme.
export const umpAnschlag=351
export function umpSchaft(q){
 const l=umpAnschlag
 bevel(q,coal,0,-6,49,61,63,25,7)
 form(q,coal,[[49,-3,25,21],[86,1,23,17],[l-57,4,22,15],[l,3,24,17]])
 form(q,coal,[[47,-14,19,17],[77,-21,18,13],[l-26,-78,16,13],[l,-77,18,17]])
 form(q,coal,[[l-59,0,20,17],[l-22,-31,23,53],[l,-36,26,58]])
 bevel(q,K,0,-36,l+7,55,118,14,6)
 for(let j=0;j<9;j++)box(q,coal,0,10-j*12,l+14,49,6,5)
 for(const s of seiten){
  screw(q,s*31,-7,47,7)
  bevel(q,iron,s*23,2,106,3,8,79,1)
  screw(q,s*25,-59,l-14,5)
 }
}

export function karabinerschaft(q){
 barrel(q,iron,5,96,17,134)
 barrel(q,coal,5,59,22,19)
 form(q,coal,[[103,5,18,18],[124,6,24,22],[238,6,25,22],[262,1,24,24]])
 form(q,coal,[[119,-8,17,8],[153,-11,18,13],[220,-35,23,41],[257,-37,24,50]])
 bevel(q,K,0,-30,263,53,116,13,5)
 for(const s of seiten){
  rod(q,iron,[s*18,-18,132],[s*22,-68,226],4)
  bevel(q,iron,s*17,-24,157,9,13,62,4)
  screw(q,24*s,-28,227,6)
  box(q,K,24*s,-56,239,3,24,9)
 }
 for(let j=-4;j<=4;j++)box(q,coal,0,-30+12*j,270,43,6,4)
}

function klapprahmen(q,id,l){
 const hk=id==='g36c',farbe=hk?coal:id==='vector'?0xb79969:id==='fmg9'?0x37414a:iron
 const tief=hk?-69:id==='vector'?-54:-60
 bevel(q,coal,0,-6,4,55,51,23,6)
 form(q,farbe,[[-4,-3,22,16],[24,0,22,14],[l-34,2,21,13],[l,1,21,15]])
 form(q,farbe,[[-1,-14,15,12],[28,-22,16,10],[l-28,tief+6,16,10],[l,tief,19,13]])
 if(id==='fmg9'){
  // Beim Zusammenklappen bildet dieser Rücken die Aussenwand des Koffers.
  form(q,farbe,[[5,-13,22,21],[l*.5,-20,23,31],[l,-24,24,40]])
  for(const s of seiten)box(q,K,s*23,-11,l*.55,2,3,l*.82)
 }else if(hk){
  for(const s of seiten)rod(q,coal,[s*13,2,l-38],[s*13,tief+9,l-32],7)
 }else if(id==='vector'){
  form(q,K,[[l*.17,11,19,6],[l*.28,13,24,9],[l-28,13,24,9],[l-12,9,20,4]])
 }
 form(q,farbe,[[l-25,0,19,14],[l-12,-26,23,47],[l,-29,25,53]])
 bevel(q,K,0,-30,l+6,53,110,12,5)
 for(const s of seiten)screw(q,28*s,-6,5,6)
}

export function modernerSchaft(q,id,k,l){
 if(k==='factory'&&id==='tvrocket'){
  // Abgestufte Abschlussringe am langen Rohr des Falke.
  barrel(q,0x566444,12,l*.45,39,l*.97)
  for(const z of [96,l-37,l-14])barrel(q,coal,12,z,45,20)
  barrel(q,iron,12,l-2,51,21)
  barrel(q,K,12,l+9,39,4)
  return true
 }
 if(k==='factory'&&id==='sticky'){
  form(q,coal,[[-7,-4,26,26],[28,-5,29,30],[67,-7,27,25],[l-62,-16,26,22],
   [l-22,-24,30,38],[l,-26,31,46]])
  for(const s of seiten){
   bevel(q,iron,26*s,-10,61,9,28,99,4)
   for(let j=0;j<4;j++)box(q,0xd65c1a,s*31,-9,24+21*j,4,23,7,-.21)
   screw(q,s*31,-25,l-22,6)
  }
  bevel(q,K,0,-26,l+5,66,94,14,6)
  return true
 }
 if(k==='factory'&&id==='mortar'){
  barrel(q,0x566444,12,l*.41,32,l*.94)
  for(const z of [6,l-64])barrel(q,iron,12,z,38,17)
  form(q,iron,[[l-48,12,30,28],[l-19,5,51,48],[l-9,0,64,62]])
  bevel(q,coal,0,0,l,139,134,22,16)
  for(const s of seiten){
   rod(q,iron,[s*19,-8,25],[s*22,-58,54],8)
   rod(q,coal,[s*22,-58,54],[s*22,-58,l-52],10)
   rod(q,iron,[s*22,-58,l-52],[s*20,-23,l-31],8)
   box(q,iron,s*38,0,l+11,14,105,6)
  }
  return true
 }
 if(k==='factory'&&id==='s18'){
  bevel(q,iron,0,1,29,84,91,105,11)
  form(q,coal,[[49,-2,40,44],[105,-6,37,40],[l-34,-19,40,51],[l,-24,43,60]])
  for(const s of seiten){
   bevel(q,iron,s*37,-1,111,8,28,120,5)
   for(const z of [68,146])screw(q,41*s,-1,z,5)
  }
  bevel(q,K,0,-23,l+5,94,133,21,9)
  return true
 }
 if(k==='factory'&&id==='m1919'){
  // Gepresstes Blech mit umlaufendem Falz und zwei geprägten Sicken.
  bevel(q,coal,0,0,5,60,77,36,8)
  form(q,iron,[[3,1,27,34],[47,0,20,26],[102,-6,19,29],[l-21,-29,24,55],[l,-31,25,61]])
  for(const s of seiten){
   rod(q,coal,[s*18,20,17],[s*23,23,l-7],4)
   rod(q,coal,[s*18,-23,41],[s*23,-87,l],4)
   for(const y of [6,-11])rod(q,0x414952,[s*19,y,36],[s*24,y*2-20,l-23],4)
   screw(q,s*30,6,5,6)
   screw(q,s*25,-56,l-16,5)
  }
  bevel(q,coal,0,-31,l,55,128,16,5)
  return true
 }
 if((k==='factory'||k==='fold')&&id==='billard'){
  bevel(q,iron,0,-2,4,55,53,26,7)
  form(q,coal,[[-4,1,22,18],[44,0,22,14],[l-42,2,21,14],[l,1,24,16]])
  form(q,coal,[[2,-10,20,12],[40,-24,18,9],[l*.61,-39,17,8],
   [l-46,-49,17,9],[l-31,-62,19,10],[l-22,-72,20,11],[l,-73,21,15]])
  bevel(q,coal,0,-35,l-6,47,96,25,9)
  bevel(q,K,0,-35,l+6,53,112,15,6)
  for(const s of seiten){
   barrel(q,iron,3,60,5,84,s*20)
   screw(q,s*28,0,4,7)
   screw(q,s*24,-66,l-7,4)
  }
  return true
 }
 if(k==='fold'&&id==='scar'){
  const sand=0xb79969
  bevel(q,iron,0,-1,6,59,62,30,6)
  form(q,sand,[[0,-2,25,29],[56,-2,28,33],[106,-1,28,32],[l-80,-12,27,34],
   [l-47,-27,26,45],[l-20,-33,28,55],[l,-32,28,58]])
  form(q,0xb29569,[[21,24,21,9],[53,31,28,16],[144,30,29,17],[173,22,24,11]])
  for(const s of seiten){
   bevel(q,coal,28*s,-6,l*.48,3,10,l*.65,2)
   for(let j=0;j<5;j++)box(q,steel,s*30,-6,l*.32+j*18,3,6,4)
   screw(q,30*s,-3,9,7)
   screw(q,28*s,-29,l-36,6)
   box(q,coal,s*26,-45,l-31,4,26,9)
  }
  bevel(q,coal,0,-33,l+5,61,121,17,7)
  for(let j=-4;j<=4;j++)box(q,K,0,-33+12*j,l+14,53,5,4)
  return true
 }
 if(k==='fold'&&['g36c','fmg9','vector','mp9'].includes(id)){
  klapprahmen(q,id,l)
  return true
 }
 if(k==='factory'&&id==='snake'){
  barrel(q,iron,3,l*.28,17,l*.69)
  form(q,coal,[[l*.24,3,20,17],[l*.39,5,24,19],[l,5,25,23]])
  for(const s of seiten){
   rod(q,coal,[s*14,-4,l*.33],[s*20,-77,l],10)
   rod(q,iron,[s*15,-9,l*.46],[s*18,-35,l*.6],6)
   screw(q,25*s,1,l*.54,4)
  }
  bevel(q,coal,0,-27,l,55,113,23,9)
  return true
 }
 if(k==='factory'&&(id==='fal'||id==='g3')){
  const fal=id==='fal',c=fal?0x342e2a:0x425441
  form(q,c,[[-10,-2,25,31],[12,-1,26,33],[61,-7,20,26],[93,-6,22,27],
   [l*.62,-12,24,37],[l-25,fal?-31:-23,27,51],[l,fal?-36:-27,27,56]])
  bevel(q,iron,0,-2,6,57,70,19,8)
  bevel(q,coal,0,fal?-36:-27,l,58,118,18,8)
  for(const s of seiten){
   screw(q,29*s,-6,6,5)
   box(q,iron,s*27,-29,l-37,4,11,28)
  }
  return true
 }
 return false
}
