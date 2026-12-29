// Konturen der historischen Serienmodelle. Der bewegliche Verschluss und
// der wechselbare Mantel bleiben getrennte Baugruppen der Werkbank.
import {PI,K,coal,iron,steel,nickel,wood,leather,box,cyl,barrel,rod,ring,bevel,screw,streak,oval,facette} from './arms-mesh.js'
import {form} from './arms-form31.js'
const seiten=[-1,1]

function maserung(q,x,y,z,l){
 for(const s of seiten)for(let j=0;j<4;j++)
  streak(q,j===2?0xd18a50:leather,s*(x+.24),y-6+j*4,z+j*6,l*(.92-.093*j),1.4,.038-.017*j)
}
function band(q,z,w,h){
 bevel(q,coal,0,3,z,w,h,14,9)
 bevel(q,iron,0,3,z-5,w+2,h+1,3,10)
 for(const s of seiten)screw(q,w/2*s,-7,z,3)
}

// Das Schaftholz verjüngt sich über das vordere Band. Zwischen Handschutz
// und Laufkasten bleibt die obere Ladeöffnung frei.
export function ladestreifenGewehr(a){
 const {body:q,slide:s}=a,k=a.id==='k31',c=k?0x99502c:wood,vorn=k?-562:-487
 form(q,c,[[vorn,-6,18,15],[vorn+39,-7,20,18],[-342,-10,24,22],[-294,-11,26,24],
  [-177,-13,26,26],[-51,-12,26,24],[12,-13,23,22]])
 form(q,c,[[vorn+4,19,16,12],[vorn+27,20,18,14],[-327,21,21,15],[-230,21,21,15],[-199,19,19,13]])
 maserung(q,21,20,-284,88)
 for(const i of seiten)rod(q,leather,[i*23,-9,-339],[i*19,-6,vorn+20],1.4)
 band(q,vorn+7,42,60)
 band(q,-346,53,69)
 barrel(q,iron,16,-73,21,230)
 barrel(q,coal,15,-197,23,31)
 for(const i of seiten){
  box(q,coal,i*19,19,-91,5,16,102)
  box(q,steel,i*22,13,-91,2,3,101)
 }
 barrel(s,nickel,17,-23,13,147)
 if(k){
  bevel(q,iron,0,-39,-118,43,31,82,6)
  bevel(q,coal,0,-54,-118,45,5,79,2)
  // Zweiteiliger, rotbrauner Riegelgriff und ein durchbrochener
  // Schlagbolzenring. Beide fahren mit dem Geradzug zurück.
  rod(s,steel,[0,17,-16],[49,17,-16],7)
  barrel(s,iron,17,-16,9,55,49)
  for(const i of seiten){
   barrel(s,0x752f1e,17,-16+16*i,12,25,49)
   barrel(s,steel,17,-16+29*i,6,2,49)
  }
  barrel(s,iron,17,46,16,14)
  barrel(s,steel,17,57,8,15)
  ring(s,steel,0,17,78,16,4,0,PI/2)
 }else{
  barrel(q,iron,29,-465,10,132)
  bevel(q,coal,0,21,-528,28,43,22,5)
  for(const i of seiten)for(let j=0;j<6;j++)box(q,K,i*20,14,-246-j*17,4,7,11)
  // Der feste SKS-Kasten schwenkt optisch vom runden Vordergelenk
  // zur kurzen Rastkante aus. Das lange Wechselmagazin sitzt darüber.
  form(q,iron,[[-175,-31,15,6],[-162,-37,19,12],[-142,-44,21,20],
   [-123,-47,21,23],[-91,-47,20,23],[-73,-39,18,15]])
  for(const i of seiten)screw(q,21*i,-41,-156,4)
  bevel(q,coal,0,-70,-108,40,4,34,1.9)
  rod(s,steel,[2,17,-16],[45,19,-16],6)
  barrel(s,iron,19,-16,9,21,45)
 }
}

export function sturmgewehr57(q){
 barrel(q,iron,14,-94,38,277)
 for(const z of [-220,-28,24])barrel(q,coal,14,z,39,8)
 for(const i of seiten){
  bevel(q,coal,i*36,11,-126,6,15,173,2)
  box(q,steel,i*39,5,-126,2,3,167)
  for(const z of [-196,-57])screw(q,39*i,12,z,4)
 }
}
export function visier57(korn,sockel,z,vis){
 ring(sockel,iron,0,vis,18,14,4)
 for(const [q,v] of [[korn,z],[sockel,19]]){
  bevel(q,coal,0,44,v,31,15,37,6)
  cyl(q,iron,0,51,v,11,37,0,0,PI/2)
  for(const i of seiten){
   rod(q,iron,[10*i,49,v+13],[10*i,vis-13,v],4)
   screw(q,19*i,51,v,5)
  }
 }
}

// Der Schaft geht bis zum Laufband durch. Beim Garand ist der obere
// Handschutz vor dem mittleren Band abgesetzt, beim M91/30 flach und lang.
export function langesHolz(a){
 const q=a.body,g=a.id==='garand',z=g?-578:-708
 form(q,wood,[[z,-6,17,14],[z+39,-7,19,16],[-332,-9,23,19],[-206,-11,25.5,23],[-75,-13,25.5,24],[12,-13,23,21]])
 maserung(q,25.5,-12,-151,111)
 for(const i of seiten)rod(q,leather,[24*i,-10,-255],[17*i,-5,z+18],1.4)
 barrel(q,iron,12,-87,21,253)
 if(g)barrel(q,iron,-8,-618,12,161)
}
function langholz(q,a){
 const g=a.id==='garand',z=g?-578:-708,m=g?-426:-518
 form(q,wood,[[z,15,15,12],[z+21,17,17,14],[m-7,18,19,15],
  [m+7,g?23:18,21,g?18:15],[-236,g?23:19,21,g?18:15],[-192,19,19,13]])
 maserung(q,21,g?22:19,(m-242)/2,-m-261)
 band(q,z+6,40,g?57:53)
 band(q,m,48,g?77:65)
 barrel(q,coal,13,-196,23,22)
 barrel(q,iron,14,-13,22,107)
 for(const i of seiten){
  bevel(q,coal,i*20,15,-85,5,17,121,2)
  box(q,steel,i*22.5,11,-87,2,3,117)
 }
 if(g){
  bevel(q,iron,0,-34,-111,37,13,106,5)
  for(const i of seiten)cyl(q,iron,i*17,32,12,14,12,0,0,PI/2)
 }else{
  barrel(q,iron,14,42,17,26)
  for(let j=0;j<4;j++)barrel(q,coal,14,42+j*4,18,2)
 }
}

function thompson(q){
 bevel(q,coal,0,13,-76,53,47,243,4)
 form(q,iron,[[-194,-13,22,9],[-174,-18,25,15],[-49,-18,25,15],[-15,-12,23,11],[39,-12,21,10]])
 bevel(q,iron,0,14,-196,52,49,11,6)
 for(const s of seiten){
  box(q,iron,26*s,7,-68,3,6,206)
  for(const z of [-183,-36,22])screw(q,26*s,12,z,3)
 }
 // Das Griffstück hängt an der schmalen Schiene unter dem gerippten Lauf.
 bevel(q,coal,0,-29,-250,21,13,124,4)
 bevel(q,iron,0,-15,-196,25,34,16,5)
 barrel(q,coal,14,-263,13.5,132)
 for(let j=0;j<19;j++)barrel(q,iron,14,-207-j*6.5,19,3)
}
function mp40(q){
 form(q,0x472e24,[[-176,-12,20,11],[-143,-17,24,18],[-22,-17,24,18],[12,-13,22,14],[41,-9,18,9]])
 for(const i of seiten){
  for(let j=0;j<8;j++)box(q,leather,i*24,-18,-42-j*10,2,18,4,.09)
  screw(q,i*24,-19,-29,4)
 }
 barrel(q,iron,15,-244,19,61)
 for(const z of [30,-202,-218])barrel(q,iron,17,z,31,10)
 for(const z of [-237,-253,-269])barrel(q,coal,15,z,21,7)
 box(q,K,-28,16,-51,4,13,155)
 box(q,steel,-29,9,-51,3,2,146)
 // Laufauflage mit abgesetztem Haken unter dem freien Laufstück.
 bevel(q,iron,0,1,-307,14,10,83,4)
 bevel(q,coal,0,-5,-342,13,16,12,4)
}
function vz61(q){
 form(q,coal,[[-157,6,17,16],[-145,5,21,23],[-46,5,21,23],[22,4,20,22],[39,2,16,18]])
 bevel(q,iron,0,-13,-49,41,23,154,5)
 for(const i of seiten){
  box(q,K,21*i,10,-10,3,11,76)
  box(q,steel,21*i,-5,-60,2,3,149)
  for(const z of [-131,-61,14])screw(q,20*i,-13,z,3)
 }
 barrel(q,iron,12,-157,17,28)
 for(const z of [-151,-162,-173])barrel(q,coal,12,z,18,4)
}
export function ladegriff61(s){
 for(const i of seiten){
  const x=28*i-s.position.x
  cyl(s,steel,x-9*i,0,0,6,17,0,0,PI/2)
  cyl(s,iron,x,0,0,11,8,0,0,PI/2)
  cyl(s,coal,x+4*i,0,0,8,3,0,0,PI/2)
  screw(s,x+6*i,0,0,3)
 }
}
function stg44(q){
 // Gepresster Kasten mit verrundeter Oberkante und zwei Längssicken.
 form(q,iron,[[-212,5,26,30],[-192,5,29,36],[-28,5,29,36],[38,7,28,33],[51,8,25,28]])
 barrel(q,coal,27,-84,18,248)
 for(const i of seiten){
  for(const y of [-11,16])bevel(q,coal,29*i,y,-81,5,6,198,2)
  for(const z of [-177,-97,9])screw(q,29*i,3,z,4)
 }
 form(q,iron,[[-387,4,21,17],[-366,4,27,24],[-213,4,27,24],[-189,5,26,23]])
 for(const i of seiten){
  box(q,coal,i*27,-5,-285,3,5,161)
  for(let j=0;j<7;j++){
   const z=-221-j*22
   bevel(q,K,27*i,11,z,3,9,14,1)
   box(q,steel,i*28,6,z,1.7,2,14)
   box(q,coal,i*26,-11,z,4,12,4,.13)
  }
 }
 barrel(q,coal,34,-310,12,248)
 bevel(q,iron,0,22,-426,32,52,21,8)
 for(const z of [-396,-411,-438])barrel(q,iron,15,z,17,6)
}

function ppsh(q){
 form(q,iron,[[-202,5,23,23],[-184,5,26,29],[-32,5,26,29],[18,5,24,27],[47,6,17,20]])
 barrel(q,coal,14,-80,25,228)
 for(const s of seiten){
  bevel(q,coal,s*25,-5,-104,4,9,153,2)
  for(const z of [-171,-91])screw(q,s*27,-5,z,4)
 }
 barrel(q,coal,13,-198,28,16)
 // Der gefaltete Mantel ist durchbrochen. Die schräge Vorderkante
 // liegt oben weiter vorn und schliesst mit einer sichtbaren Falz ab.
 const punkt=(i,z,r=26)=>{
  const a=PI*(i-.5)/8,x=Math.cos(a),y=Math.sin(a)
  return [x*r,13+y*r,-z,x,y,0]
 }
 for(let i=0;i<16;i++){
  const vorne=j=>426+19*Math.sin(PI*(j-.5)/8)
  const a=vorne(i),b=vorne(i+1)
  const steg=(lo,hi)=>{
   facette(q,iron,punkt(i,hi),punkt(i+1,hi),punkt(i+1,lo),punkt(i,lo))
   facette(q,coal,punkt(i,lo,23),punkt(i+1,lo,23),punkt(i+1,hi,23),punkt(i,hi,23))
  }
  if(i%2)steg(195,391)
  else for(let j=0;j<7;j++){
   const z=195+28*j
   steg(z,z+10)
   for(const k of [i,i+1]){
    const [v,w]=k===i?[z+10,z+28]:[z+28,z+10]
    facette(q,coal,punkt(k,v),punkt(k,w),punkt(k,w,23),punkt(k,v,23))
   }
  }
  facette(q,iron,punkt(i,a),punkt(i+1,b),punkt(i+1,391),punkt(i,391))
  facette(q,coal,punkt(i,391,23),punkt(i+1,391,23),punkt(i+1,b,23),punkt(i,a,23))
  facette(q,steel,punkt(i,a,23),punkt(i+1,b,23),punkt(i+1,b),punkt(i,a))
 }
}
const serie={ppsh,thompson,mp40,vz61,garand:langholz,mosin:langholz,stg44}
export function historischeSchale(q,a){
 const bauen=serie[a.id]
 if(!bauen)return false
 bauen(q,a)
 return true
}

export function kugelgriff(q,x){
 rod(q,steel,[0,0,0],[-x+8,0,0],6)
 oval(q,steel,4,0,0,14,13,13)
}
