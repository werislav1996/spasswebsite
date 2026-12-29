import {schaftText106} from './werkstatt-106.js'
import {schulter106} from './arms-teile106.js'
import {schaftText101} from './werkstatt-101.js'
import {schulter101} from './arms-teile101.js'
import {schulter96} from './werkstatt-96.js'
import {anschlag96,ziele96} from './arms-umbau96.js'
import {schulter90} from './werkstatt-90.js'
import {anschlag90} from './arms-umbau90.js'
import {schulter84} from './werkstatt-84.js'
import {anschlag84} from './arms-umbau84.js'
import {schulter79} from './werkstatt-79.js'
import {anschlag79} from './arms-umbau79.js'
import {schulter75} from './werkstatt-75.js'
import {schaft75} from './arms-zufuhr75.js'
import {historisch,modernerSchaft,umpAnschlag} from './arms-serienschaefte.js'
import {form,formSchaft} from './arms-form31.js'
import {lochschaft} from './arms-lochschaefte.js'
import {schulter35} from './werkstatt-formen35.js'
import {schaefte56} from './werkstatt-56.js'
import {bake} from './arms-mesh.js'
import {kitSchaefte} from './werkstatt-kits.js';
// Schaft und Hauptgriff folgen einem eigenen Gelenk. Eine abgelegte Waffe
// benutzt dieselbe Auswahl wie das animierte Exemplar im Vordergrund.
import {PI,K,coal,iron,steel,nickel,brass,wood,leather,box,oval,cyl,barrel,rod,ring,bevel,screw} from './arms-mesh.js';
import {waehleGriff} from './arms-griffe.js';
import {teil} from './arms-serie.js';
import {bullpupEnde,imHeck} from './arms-rahmen.js';
import {schaefte,klappbar,einschiebbar,seitlichKlappbar} from './werkstatt-teile.js';
import {halterVorrat} from './munition.js';
const minze=0x61d7c5,gelb=0xffbf38,dunkel=0x334353,s=[-1,1];
const fest112=['tkb059','ash12','piat','f2000','neostead']
const abstand={chronos:31,alien:36,af2011:36,rsh12:36,cop357:35,martini:47,tkb059:229,lemat:35,gyrojet:35,gm94:47,fg42:47,ash12:235,piat:173,calico:35,f2000:242,neostead:204,
 shockwave:152,p08:33,m1911:34,m92:34,p210:34,compact:35,mp9:49,fmg9:50,s18:65,hs10:212,six12:212,wa2000:228,m95:256,m60:75,ksg:224,xm25:221,g11:220,c96:19,shield:29,eagle:35,pistol:40,revolver:51,g18:37,b93:39,mp:38,mp5:46,mp7:42,uzi:47,nail:41,
 p90:196,aug:277,famas:345,quad:313,rocket:181,flamer:138,fern:78,m82:76};
const anschlag={chronos:206,alien:223,af2011:239,rsh12:246,luchs:298,cop357:161,martini:324,lemat:202,gyrojet:198,gm94:282,fg42:289,calico:230,
 p08:201,m1911:195,m92:209,p210:194,c96:230,compact:176,mp9:203,fmg9:217,mac10:188,vz61:177,mp40:217,fern:290,xm25:221,shield:181,eagle:197,pistol:185,revolver:199,g18:172,b93:212,mp:168,mp5:222,mp7:184,uzi:232,
 nail:169,scar:309,vector:255,bizon:258,spas:306,m60:324,mg42:317,harpoon:261};
// Die XM25 tauscht bei der Schubstütze das gesamte abnehmbare Heck aus.
const basisZ=(id,k)=>id==='xm25'&&k==='telescopic'?184:abstand[id]??43
const ziele90={draht90:204,joch90:253,brett90:231,kappe90:252,spange90:364,flach90:401}
const zielZ=(id,k)=>k==='puffer106'?basisZ(id,k)+76:k==='stummel101'?basisZ(id,k)+91:Object.hasOwn(ziele96,k)?ziele96[k]:Object.hasOwn(ziele90,k)?ziele90[k]:k==='kurz84'?153:k==='skelett84'?248:k==='sporn79'?abstand[id]+(id==='m95'?110:94):id==='xm25'&&k==='telescopic'?328:anschlag[id]??266
function schaft(a,k){
 const {id,body}=a,alt=a.serieSchaft,start=basisZ(id,k),ende=zielZ(id,k);
 const schmal=['chronos','cop357','lemat','gyrojet','calico','p08','m1911','m92','p210','c96','compact','pistol','revolver','sw500','g18','b93','nail','shield','eagle'].includes(id);
 if(k==='none'||k==='factory'&&(alt||['fern','shield','rocket','m82'].includes(id))||k==='body'&&id!=='vss')return;
 const fest=['pad','precision','heavy','brace'].includes(k);
 const gehtBis=fest&&(fest112.includes(id)||['hs10','six12','wa2000','m95','ksg','g11','xm25','fern','m82','quad','rocket','p90','aug','famas'].includes(id)||alt);
 const z=gehtBis?(alt?ende:start):start;
 const p=teil(k==='strap'?a.guard:body,k==='strap'?'Schildträger':'Schaft · '+k,0,k==='strap'?0:schmal?-32:0,k==='strap'?43:z);
 p.userData.z=z;
 if(Object.hasOwn(schulter96,k)){
  anschlag96(p,k,ende-z)
  return p
 }
 if(Object.hasOwn(schulter90,k)){
  anschlag90(p,k,ende-z)
  return p
 }
 if(Object.hasOwn(schulter79,k)&&k!=='falt79'){
  anschlag79(p,id,k,ende-z)
  return p
 }
 if(Object.hasOwn(schulter75,k)){
  schaft75(p,k,id,ende-z)
  return p
 }
 if(id==='rivet'&&k==='telescopic'){
  // Die Führung sitzt fest am Nietgerät, auch bei ganz eingefahrenen Holmen.
  bevel(p,iron,0,-4,-3,56,38,26,5)
  for(const i of s)barrel(p,steel,0,5,11,23,i*19)
 }
 if(id==='xm25'&&k==='telescopic'){
  bevel(p,iron,0,-5,2,90,92,26,8)
  for(const i of s){
   barrel(p,coal,-4,12,14,42,i*18)
   screw(p,i*44,-7,2,6)
  }
 }
 if((k==='factory'||k==='pad')&&['m2','javelin','intervention'].includes(id)){
  // Die Lafette lässt den Spatengriff frei. Beim Werfer ruht das Rohr
  // auf einer flachen Schulterauflage.
  const l=id==='javelin'?137:ende-z
  if(id==='javelin'){
   // Der hintere Schutzring des Rohres liegt tiefer als der Mantel.
   bevel(p,iron,0,-26,23,90,28,90,9)
   bevel(p,iron,0,-39,l*.46,89,16,l+26,6)
   bevel(p,k==='pad'?dunkel:coal,0,-52,l*.48,97,k==='pad'?28:16,l+17,7)
   for(let j=0;j<6;j++)box(p,iron,0,k==='pad'?-64:-58,j*21+11,99,7,9)
  }else if(id==='m2'){
   bevel(p,iron,0,4,14,87,62,38,9)
   bevel(p,coal,0,1,40,66,49,27,6)
   for(const t of s)screw(p,t*43,3,10,8)
   if(k==='pad')bevel(p,dunkel,0,1,60,73,59,29,8)
  }else{
   bevel(p,coal,0,6,3,62,53,25,8)
   for(const t of s){
    barrel(p,steel,-7,l/2,8,l,t*21)
    barrel(p,iron,14,l/2,7,l,t*21)
    rod(p,iron,[t*19,-6,l*.57],[t*19,-61,l],6)
   }
   bevel(p,coal,0,-22,l,51,114,31,10)
   bevel(p,0xb79969,0,24,l*.58,52,31,l*.55,10)
   if(k==='pad')bevel(p,K,0,-26,l+19,57,118,21,9)
  }
  return p
 }
 if(['chronos','alien','af2011','rsh12'].includes(id))p.position.y=-25;
 if(k==='skeleton'&&schaefte56.skeleton.includes(id)){
  // Die kurze MP-Stütze hat einen Diagonalsteg, das Gewehr zwei offene
  // Dreiecke. Die schwere Ausführung stützt die Ferse separat ab.
  const l=ende-z,kurz=anschlag[id]<245,schwer=['mag58','dp27','bren','aa12'].includes(id)
  const x=kurz?17:schwer?24:21,y=kurz?-58:schwer?-85:-72,t=schwer?9:6
  bevel(p,iron,0,-7,-2,2*x+12,44,33,8)
  for(const i of s){
   const u=i*x
   rod(p,iron,[u,5,1],[u,5,l],t)
   rod(p,coal,[u,-21,0],[u,y,l],t)
   rod(p,steel,[u,-21+(y+21)*.29,l*.29],[u,5,l*.56],t-1)
   if(!kurz)rod(p,iron,[u,5,l*.56],[u,schwer?y:-21+(y+21)*.8,schwer?l:l*.8],t-1)
   screw(p,u+i*6,-7,1,4)
  }
  bevel(p,coal,0,11,l*.67,2*x+10,16,l*(kurz?.36:.52),6)
  bevel(p,iron,0,y*.43,l,2*x+12,42-y,24,8)
  bevel(p,K,0,y*.43,l+13,2*x+10,39-y,13,6)
  for(let j=0;j<8;j++)box(p,coal,0,10+j*(y-12)/7,l+20,2*x+5,4,4)
  return p
 }
 if(id==='luchs'&&k==='skeleton'){
  // Die offene Wange lässt den Blick durch zwei Dreiecke frei.
  const l=ende-z
  form(p,iron,[[-17,-7,20,22],[3,-8,28,29],[23,-8,24,22]])
  for(const i of s){
   rod(p,dunkel,[i*17,4,5],[i*22,8,l],9)
   rod(p,iron,[i*17,-23,6],[i*22,-74,l],8)
   rod(p,steel,[i*18,-46,l*.45],[i*20,7,l*.68],6)
   rod(p,steel,[i*20,7,l*.68],[i*22,-74,l],6)
   screw(p,i*27,-6,3,5)
   screw(p,i*27,7,l*.68,4)
  }
  bevel(p,coal,0,17,l*.65,51,16,l*.54,6)
  bevel(p,dunkel,0,-32,l,57,112,23,8)
  bevel(p,K,0,-32,l+11,56,109,13,6)
  for(let i=-4;i<=4;i++)box(p,coal,0,-32+i*11,l+18,48,5,5)
  return p
 }
 if(Object.hasOwn(schulter35,k)){
  const l=ende-z
  // Die Manschette bleibt beim Wechsel zwischen kurzem und langem Heck
  // am Gelenk. Die gesamte Baugruppe folgt dem vorhandenen Bullpup-Sitz.
  form(p,iron,[[-18,-5,20,21],[0,-6,28,31],[14,-5,25,26]])
  if(k==='gabel'){
   for(const i of s){
    rod(p,steel,[i*17,7,5],[i*20,3,l],7)
    rod(p,iron,[i*17,-24,6],[i*20,-64,l],8)
    rod(p,iron,[i*20,-60,l-6],[i*17,6,l*.52],5)
    bevel(p,coal,i*15,11,l*.67,20,17,l*.48,5)
   }
  }else{
   form(p,coal,[[6,-6,22,22],[l*.39,-4,24,30],[l*.74,-11,27,43],[l,-26,29,56]])
   form(p,K,[[l*.28,18,16,4],[l*.42,23,26,10],[l*.82,27,26,10],[l*.91,21,22,6]])
   for(const i of s)for(let j=0;j<5;j++)
    box(p,iron,i*26,-20,l*(.61+j*.066),4,33+j*5,5,-.38)
  }
  bevel(p,iron,0,-28,l,59,111,22,8)
  bevel(p,K,0,-28,l+11,56,108,13,5)
  for(let j=-4;j<=4;j++)box(p,coal,0,-28+10*j,l+18,48,5,4)
  for(const i of s){
   screw(p,i*27,-4,0,5)
   for(const y of [4,-59])screw(p,i*29,y,l,4)
  }
  return p
 }
 if(k==='strap'){
  for(const i of s)rod(p,leather,[i*43,39,-26],[i*43,-111,123],7);
  bevel(p,dunkel,0,-117,129,112,29,36,9);return p;
 }
 if(k==='walnut'){
  // Die flache Backe reicht bis an den Kipplaufkasten.
  bevel(p,0x42231b,0,-18,63,46,52,153,13);
  bevel(p,0x4f291d,0,-31,159,54,88,129,13);
  bevel(p,leather,0,-31,220,57,91,16,6);
  bevel(p,K,0,-31,229,55,89,7,4);
  for(const i of s){
   for(let j=0;j<6;j++){
    const y=-8-8*j;
    rod(p,j%2?0x693923:0x331914,[i*27,y,110],[i*27,y-j+4,206-j*3],1.25);
   }
   screw(p,i*27,-34,196,4);
  }
  return p;
 }
 if(k==='draht'||k==='stumpf'){
  const lang=k==='draht',d=ende-z;
  if(id==='shockwave')p.position.y=-40;
  const ort=lang?d:Math.min(83,Math.round(.42*d));
  const w=schmal?18:24;
  if(lang){
   // Verschiebbare Holme mit starrer, gebogener Schulterkappe.
   // Die Führung gehört zum Gehäuse und bleibt beim Einschieben stehen.
   if(id==='c96')p.position.y=-81;
   const lager=teil(p,'Drahtführung');
   const kappe=a.drahtkappe=teil(p,'Drahtkappe');
   const holme=a.drahtholme=teil(lager,'Drahtholme');
   bevel(lager,coal,0,-7,-5,w*2+6,32,34,6);
   for(const i of s){
    const x=i*w;
    barrel(lager,iron,-3,1,8,41,x);
    screw(lager,x+i*8,-3,3,3);
    rod(holme,steel,[x,-3,0],[x,-3,ort-13],4.3);
    rod(kappe,iron,[x,-3,ort-14],[x,-16,ort],5);
    rod(kappe,steel,[x,-16,ort],[x*.69,-63,ort],4.8);
    rod(kappe,steel,[x*.69,-63,ort],[x*.54,-73,ort-12],4.5);
   }
   bevel(kappe,coal,0,-23,ort,w*2+5,27,14,5);
   bevel(kappe,iron,0,-68,ort-5,w*1.65,16,14,4);
   for(let j=0;j<3;j++)box(kappe,dunkel,0,-15-j*7,ort+7,w*2,3,4);
  }else{
   bevel(p,iron,0,-7,ort*.38,w*2,41,ort*.98,7);
   bevel(p,dunkel,0,-21,ort*.76,w*2+3,66,ort*.49,9);
   bevel(p,K,0,-23,ort,w*2+6,81,16,6);
   for(let j=0;j<6;j++)box(p,iron,0,6-j*11,ort+9,w*2,5,5);
   for(const i of s){
    screw(p,i*(w+2),-11,ort*.64,4);
    box(p,steel,i*w,-2,8,4,22,6,-.29);
   }
  }
  return p;
 }
 if(id==='c96'){
  p.position.y=-82;
  bevel(p,leather,0,1,14,38,53,31,5);
  bevel(p,wood,0,11,112,42,52,206,12);
  bevel(p,wood,0,0,201,56,93,95,11);
  for(const i of s)screw(p,i*28,0,220,7);
  return p;
 }
 if(id==='eagle'){
  // Unterhalb der Verschlussbahn verriegelt die abnehmbare Stütze am Griff.
  const l=ende-z;
  bevel(p,iron,0,-7,-5,46,35,26,6);
  for(const i of s){
   rod(p,steel,[i*15,-2,-4],[i*19,-13,l-6],8);
   rod(p,coal,[i*14,-18,-7],[i*21,-69,l-6],7);
   screw(p,i*24,-7,-8,5);
  }
  bevel(p,dunkel,0,-12,l-45,54,21,90,8);
  bevel(p,coal,0,-41,l,61,92,27,10);
  for(let i=0;i<7;i++)box(p,i===1?steel:iron,0,-6-i*11,l+14,45,4,4);
  return p;
 }
 const c=k==='wood'||k==='thumb'?wood:id==='g3'?0x425441:id==='fal'?0x342e2a:id==='scar'?0xb29569:id==='m60'?0x6a7452:dunkel;
 const l=k==='light'?Math.round((ende-z)*.77):ende-z;
 if(id==='revolver'&&k==='wood')bevel(p,iron,0,-5,-10,29,23,32,4);
 if(id==='flamer'&&k==='factory'){
  // Die Serienform trägt eigene Streben. Der abnehmbare Schaft braucht
  // auf den Wechselgehäusen seinen eigenen Anschluss bis zur Rückwand.
  for(const i of s){
   rod(p,iron,[i*24,5,-109],[i*17,-19,12],8);
   rod(p,coal,[i*24,-26,-109],[i*17,-19,12],7);
  }
 }
 if(!gehtBis){
  const knick=seitlichKlappbar(k);
  if(knick){
   // Das Scharnier sitzt am äusseren Rand. Der feste Sattel bleibt
   // beim seitlichen Einschwenken auf beiden Händen mit dem Griff verbunden.
   // An der Snake muss die eingeklappte Stütze beide Magazinschächte
   // und deren Sichtfenster auch beim kurzen Bullpup-Heck freilassen.
   const x=(k==='klapp84'?49:id==='striker'||id==='gm94'?53:id==='snake'?46:id==='calico'?41:31)*a.side;
   const breit=k==='klapp84'||id==='striker'||id==='gm94'||id==='calico'||id==='snake'
   if(!a.schaftlager){
    const lager=a.schaftlager=teil(body,'Gelenksattel',0,p.position.y,z);
    if(breit)bevel(lager,coal,x*.5,-9,0,63,40,22,6);
    bevel(lager,iron,x*.35,-8,0,52,30,17,4);
   }
   if(breit)rod(p,iron,[0,-9,0],[-x,-9,0],9);
   cyl(p,steel,0,-9,0,8,42);
   bevel(p,iron,-x*.5,-9,0,Math.abs(x)+8,23,15,4);
   p.position.x=x;
   const scharnier=teil(p,'Scharnier',-x,0,0);
   innen(scharnier);return p;
  }
  innen(p);
 }
 function innen(q){
  if(Object.hasOwn(schaftText106,k))return schulter106(q,k,l)
  if(Object.hasOwn(schaftText101,k))return schulter101(q,k,l)
  if(Object.hasOwn(schulter84,k))return anschlag84(q,k,l)
  if(k==='falt79')return anschlag79(q,id,k,l)
  if(lochschaft(q,id,k,l))return;
  if(historisch(q,id,k,l,z)||modernerSchaft(q,id,k,l)||formSchaft(q,id,k,l))return;
  if(['cop357','lemat','gyrojet','calico'].includes(id)){
   // Die untere Strebe der kurzen Stützen endet hinter dem schrägen Griff.
   bevel(q,iron,0,-9,-3,46,32,25,6)
   for(const i of s)screw(q,23*i,-9,-3,4)
  }
  if(k==='wood'&&(id==='martini'||id==='fg42')){
   // Die Martini führt den gebogenen Hals bis in die hohe Backe.
   // Die kompaktere FG hat eine gerade Schulterlinie und eine Fersenplatte.
   const lang=id==='martini'
   form(q,lang?wood:0x6b381e,lang?
    [[-5,-24,22,20],[25,-39,20,19],[58,-45,22,21],[77,-43,23,21],
     [96,-38,24,29],[124,-31,25,42],[166,-28,26,46],[l-20,-34,27,54],[l,-36,26,55]]:
    [[-12,0,29,31],[16,0,28,31],[41,5,23,22],[74,6,23,22],[107,-2,24,30],
     [l-54,-13,27,42],[l-21,-20,29,49],[l,-23,28,53]])
   const y=lang?-36:-23
   bevel(q,coal,0,y,l+5,56,lang?112:108,13,5)
   if(!lang)bevel(q,iron,0,0,7,62,67,16,8)
   for(const i of s){
    for(let j=-2;j<=2;j++){
     const z=lang?191:161
     box(q,j===1?0xb07142:leather,26*i,y+11+7*j,z,2,1.6,(lang?134:113)-4*j,.045*j)
    }
    screw(q,i*28,y-12,l-32,5)
    if(!lang)rod(q,iron,[i*23,-10,36],[i*26,-26,l-62],4)
   }
   for(let j=-4;j<=4;j++)box(q,iron,0,y+11*j,l+12,47,5,4)
   return
  }
  const kurz=k==='light'||k==='wire',w=kurz?32:49,h=kurz?66:99;
  if(k==='pad'&&['w1887','w1897','garand','mosin','ppsh','dp27','m1918'].includes(id)){
   // Durchlaufender Hals und Schaftbacke, der Schaft reicht unter den Handballen.
   const material=0x754027
   rod(q,material,[0,-27,-10],[0,-46,93],24)
   bevel(q,material,0,-41,l*.7,52,78,l*.65,12)
   box(q,material,0,-33,l*.5,47,51,l*.61,.29)
   bevel(q,material,0,-49,l*.91,55,104,l*.24,11)
   for(const i of s){
    for(let j=0;j<7;j++)box(q,leather,26*i,-17-j*6,l*.66,2,1.7,l*.47,.054*j)
    screw(q,27*i,-34,l*.83,4)
   }
   bevel(q,coal,0,-47,l,58,112,16,7)
   return
  }
  if(id==='m1919'){
   bevel(q,iron,0,-5,3,59,70,37)
   for(const i of s){
    rod(q,iron,[i*18,11,1],[i*23,-11,l],8)
    rod(q,iron,[i*18,-28,1],[i*23,-94,l],8)
    rod(q,iron,[i*18,-26,25],[i*23,-11,l-22],6)
   }
   bevel(q,coal,0,-53,l,59,117,25,7)
   return
  }
  if(['fold','wire','skeleton','light','telescopic','thumb'].includes(k)){
   const holme=k==='telescopic'?(a.teleskop=teil(q,'Schubholme')):q;
   for(const i of s){
    const x=i*(w/2-4);
    rod(holme,k==='wire'?steel:c,[x,0,-9],[x,-8,l],kurz?4.6:k==='thumb'?15:9);
    if(k!=='telescopic')rod(q,k==='thumb'?wood:iron,[x,-14,4],[x,-64,l],kurz?4:k==='thumb'?11:7);
    else box(holme,steel,i*21,1,l*.37,4,7,l*.67);
   }
   if(!kurz&&k!=='telescopic')bevel(q,c,0,1,l*.63,46,23,l*.60,8);
   if(k==='thumb')bevel(q,wood,0,-31,l*.86,50,66,54,12);
  }else{
   bevel(q,c,0,-12,l*.34,47,57,l*.79,12);
   bevel(q,c,0,-29,l*.79,52,87,l*.45,13);
   for(const i of s){
    for(let j=0;j<5;j++)box(q,k==='wood'?leather:iron,24*i,2-j*6,l*.39,3,2,l*.55,.074);
    screw(q,26*i,-23,l*.77,4);
   }
  }
  if(k==='telescopic')q=a.schubkappe=teil(q,'Schubkappe');
  bevel(q,K,0,-34,l,w+5,h,19,7);
  for(let j=0;j<6;j++)box(q,j===1?steel:iron,0,h/2-42-j*(h-18)/5,l+10,w,5,4);
 }
 if(fest){
  const d=gehtBis?3:l;
  if(id==='quad'&&k==='pad'){
   // Kassette und Blockpatronen schieben sich quer zwischen die
   // beiden Holme. Die Backe ist ausschliesslich am Heck befestigt.
   for(const i of s){
    rod(p,iron,[22*i,-41,-148],[22*i,-39,7],10)
    rod(p,iron,[22*i,-41,-148],[22*i,-24,-28],7)
    rod(p,iron,[i*17,185,-137],[i*17,186,-36],7)
    cyl(p,steel,i*17,175,-37,7,46)
   }
  }
  if(k==='pad'||k==='heavy')bevel(p,coal,0,-33,d+13,67,124,42,12);
  if(k==='pad'||k==='heavy')for(let j=0;j<9;j++)box(p,j===2?minze:iron,0,13-j*11,d+35,59,5,5);
  const y=id==='m82'?61:id==='quad'?201:id==='rocket'?67:id==='p90'?19:32;
  if(id!=='quad')for(const i of s)for(const j of [46,119])cyl(p,steel,i*17,y-25,d-j,5,50);
  bevel(p,k==='precision'?leather:coal,0,y,d-84,k==='heavy'?77:64,24,153,7);
  if(k==='brace'||k==='precision'){
   for(const i of s)for(const j of [51,118])screw(p,i*32,y-2,d-j,5);
   if(k==='precision')bevel(p,iron,0,-71,d-61,64,18,122,6);
  }
 }
 return p;
}
const spaeter=k=>Object.hasOwn(schaftText106,k)||Object.hasOwn(schaftText101,k)||Object.hasOwn(schulter96,k)||Object.hasOwn(schulter90,k)||Object.hasOwn(schulter35,k)||Object.hasOwn(schulter79,k)||Object.hasOwn(schulter84,k)
export function anlegen(a){
 const {id}=a;
 if(id==='bow'||id==='harpoon')bevel(a.body,iron,0,-7,36,36,33,32,5);
 a.schulter={};
 if(id==='shockwave'){
  // Der steile Pistolengriff ersetzt den gebogenen Griff samt Schaftende.
  // Bei Bedarf verbindet ein abgewinkelter Träger den Kasten mit der
  // weiter hinten liegenden Drahtführung oder der Zubehörstütze.
  const q=a.schaftbruecke=teil(a.body,'Adapter · Schulteraufnahme')
  form(q,iron,[[24,-6,19,16],[51,-8,22,19],[133,-40,17,13],[157,-43,21,17]])
  bevel(q,coal,0,-43,150,48,42,18,6)
  for(const i of s)screw(q,24*i,-43,150,4)
 }
 const arten=kitSchaefte(id,schaefte[id]||[]);
 for(const k of arten)if(!spaeter(k))a.schulter[k]=schaft(a,k);
 if(id==='shield')a.trager=schaft(a,'strap');
 if(arten.includes('none')&&arten[0]!=='none'){
  // Kappe und versenkte Verriegelung bleiben am Ende des Gehäuses.
  const z=({martini:47,gm94:47,fg42:47,benelli:48,w1897:48,striker:44,ppsh:48,mp40:48,fal:48,an94:48,stg44:48,g3:48,sg553:48,m1918:48,s18:65,harpoon:52,bow:50,sechser:47,m82:80,m60:86,mg42:49,vss:52,sks:48,k31:52,fern:79,xm25:186,svd:56,m14ebr:56,g28:56,sg550sn:56,stgw57:56,pkm:58,fmg9:52,mp:46,mp5:53,uzi:51,lever:44,sg550:62,akm:62,gl:47,rotation:38,
   scar:58,g36c:58,spas:55,aa12:55,vector:49,mp7:45,bizon:47,rivet:39})[id]??43;
  const p=a.abschluss=teil(a.body,'Abschlusskappe',0,-6,z);
  const [breite,hoehe]=id==='s18'?[87,76]:id==='xm25'?[89,94]:id==='fern'?[59,58]:['m60','mg42','lmg','pkm','m82','mg34','mag58','rpd','m1919','gotthard','lewis','dp27','bren'].includes(id)?[76,74]:a.neu?[57,58]:[44,44];
  bevel(p,coal,0,0,0,breite,hoehe,11,7);
  bevel(p,iron,0,0,6,breite-10,hoehe-10,4,5);
  for(const i of s)barrel(p,steel,0,8,3.2,2,i*11);
 }
}
// Der Schacht im Heck braucht Platz für das Magazin und die Stützhand.
// Die verkürzte Stütze beginnt am neuen Gehäuseende. Die Gelenke und
// die Handanker benutzen denselben Abstand wie der gewählte Schaft.
function schaftsitz(a,heck,faktor,basis){
 for(const p of [a.serieSchaft,a.sturmschaft,a.schaftlager,a.abschluss]){
  if(!p)continue;
  p.userData.ursprung??=p.position.z;
  const z=p.userData.ursprung;
  if(p===a.abschluss||p===a.schaftlager)p.position.z=heck||z;
  else{
   p.scale.z=faktor;
   p.position.z=heck?heck+(z-basis)*faktor:z;
  }
 }
}
export function auflegen(a,g,w,v){
 const {install}=v.view,id=a.id,ph=install?.phase??0;
 const k=g.schaft??schaefte[id]?.[0]??'none';
 const klappt=klappbar(k);
 const sitz=bullpupEnde(id),heck=imHeck(id,g.gehaeuse)?sitz:0;
 const faktor=heck ? .36 : 1;
 const ziel=id==='mp'&&k==='factory'?umpAnschlag:zielZ(id,k);
 // Bei integrierten Schalen folgt das Schulterstück der tatsächlichen
 // Hinterkante, einschliesslich der verlängerten Kit-Gehäuse.
 const aufnahme=Object.hasOwn(schulter90,k)&&a.rahmenAktiv?.schaftaufnahme;
 const basis=basisZ(id,k),z=heck||aufnahme||basis,l=(ziel-basis)*faktor;
 if(sitz&&a.heck!==heck){
  schaftsitz(a,heck,faktor,basis);
  a.heck=heck;
 }
 if(a.trager){
  a.trager.visible=g.carrier==='strap';
  a.points.carrier.position.set(0,-102,a.trager.visible?166:67);
 }
 if(a.abschluss){
  a.abschluss.visible=k==='none';
  if(id==='s18')a.abschluss.position.z=g.gehaeuse==='none'?92:65;
 }
 if(a.schulterstueck)a.schulterstueck.visible=k!=='none'&&k!=='telescopic';
 if(spaeter(k)&&!a.schulter[k]){
  a.schulter[k]=bake(schaft(a,k))
  if(a.schaftlager?.userData.build)bake(a.schaftlager)
 }
 if(a.schaftlager)a.schaftlager.visible=seitlichKlappbar(k);
 if(a.kurzschaft)a.kurzschaft.visible=a.compact.visible&&k==='factory';
 if(a.sdSchaft)a.sdSchaft.visible=a.print.visible&&k==='factory';
 if(a.sturmschaft)a.sturmschaft.visible=a.brake.visible&&k==='factory';
 if(a.serieSchaft)a.serieSchaft.visible=!a.kurzschaft?.visible&&!a.sturmschaft?.visible&&['factory','brace','pad','precision','heavy'].includes(k);
 let hub=+(klappt&&!!g.geklappt);
 // Beim Anlegen aus der kurzen Trageposition gleiten nur die Holme.
 // Kappe, Griffpunkt und Längenbegrenzung lesen denselben Auszug.
 if(install&&install.before.schaft===install.after.schaft&&klappt){
  const alt=+install.before.geklappt,neu=+install.after.geklappt;
  const t=Math.max(0,Math.min(1,(ph-.11)/.58));hub=alt+(neu-alt)*t*t*(3-2*t);
 }
 if(einschiebbar(k)&&!v.view.menu&&!v.view.ablage&&l>30){
  hub+=(1-hub)*v.view.amount*((k==='draht'?.13:.17)*v.free+.21*v.view.run+.11*v.loading)
 }
 for(const key in a.schulter){
  const p=a.schulter[key];if(!p)continue;
  p.visible=key===k;
  if(!p.visible)continue;
  const schub=einschiebbar(key);
  p.rotation.y=schub?0:klappt?a.side*hub*PI*.985:0;
  if(schub){
   // Nur der freie Teil der Holme ist sichtbar. Die Schulterkappe
   // bleibt auch beim verkürzten Bullpup-Heck gleich gross.
   const d=ziel-basis,auszug=l*(1-hub)+30*hub;
   p.position.z=z;
   if(key==='draht'){
    a.drahtholme.scale.z=(auszug-13)/(d-13);
    a.drahtkappe.position.z=auszug-d;
   }else{
    a.teleskop.scale.z=auszug/d;
    a.schubkappe.position.z=auszug-d;
   }
   continue;
  }
  p.scale.z=faktor;
  p.position.z=z+(p.userData.z-basis)*faktor;
 }
 const griff=a.rush.visible?'rush':a.weight.visible?'weight':g.grip||'factory';
 waehleGriff(a,griff,g);
 if(a.schaftbruecke)a.schaftbruecke.visible=['steep','target','skeleton','funnel'].includes(griff)&&
  (k!=='none'||g.zubehoer==='schaft')
 const ende=fest112.includes(id)?z+(k==='body'||k==='brace'?0:33):id==='rocket'?136:id==='flamer'?146:k==='none'&&a.abschluss?a.abschluss.position.z:k==='none'||a.kurzschaft?.visible?z:k==='light'?z+Math.round(l*.77):
  k==='stumpf'?z+Math.min(83,Math.round(.42*l/faktor))*faktor:einschiebbar(k)?z+l*(1-hub)+30*hub:klappt?z+Math.max(0,l*Math.cos(hub*PI*.985)):z+l;
 a.schaftEnde=a.schulter[k]||a.serieSchaft||a.abschluss?ende+16:a.neu?.heck||0;
 const arm=a.schulter[k];
 if(a.schaftlager?.visible){
  a.points.schaft.position.set(-arm.position.x,-28,l-23).applyQuaternion(arm.quaternion).add(arm.position);
  a.points.geklappt.position.copy(arm.position);
 }else{
  a.points.schaft.position.set(-24,-28,ende-25);
  a.points.geklappt.position.set(-24,-13,z);
 }
 const f=a.hands.fold;
 if(f)f.rotation.x=g.akimbo?1.49:0;
 if(a.ladestand){
  const n=g.mag||0;
  a.ladestand.visible=n>0;
  a.ladestand.scale.y=Math.max(.01,n/v.cap);
 }
 if(a.ruecklauf)a.ruecklauf.position.z=-(v.age<.34?Math.sin(Math.min(1,v.age/.34)*PI)*61:0);
 if(a.tragvorrat)a.tragvorrat.visible=halterVorrat(g)>0;
 if(a.paket)a.paket.visible=g.magazine==='pack';
 if(a.seilrad){
  const einholen=w.einholZeit===undefined?0:Math.max(0,Math.min(1,1-(v.t-w.einholZeit)/.35));
  a.seilrad.rotation.x=(g.mag?0:-4)+Math.max(0,.74-v.age)*7+(v.rp+einholen)*PI*4;
 }
 if(a.pump&&a.gummipumpe)a.gummipumpe.visible=g.grip==='rubber'||g.grip==='contour';
}
export function sonderGriff(a,k,y,z){
 if(k==='guard'){
  const f=teil(a.body,'Handschutz',0,y,z);
  // Der Korb bleibt am Gehäuse, wenn die Nagelschiene nach unten gleitet.
  bevel(f,coal,0,30,1,86,17,35,5);
  for(const i of s){
   const x=47*i;
   rod(f,iron,[32*i,32,4],[x,3,-4],7);
   rod(f,coal,[x,4,-4],[x,-64,15],8);
   rod(f,iron,[x,-64,15],[x,-69,114],7);
   rod(f,coal,[x,-69,114],[32*i,30,146],7);
   box(f,gelb,x,-21,3,17,21,16,-.27);
   screw(f,x+i*8,-59,14,4);
  }
  bevel(f,iron,0,-47,10,98,29,12,5);
  for(let j=0;j<4;j++)box(f,gelb,-30+j*20,-47,17,9,20,3,0,0,-.27);
  return f;
 }
 if(k==='reel'){
  const f=teil(a.body,'Seilrolle',-32,-37,-158);
  const q=a.seilrad=teil(f,'Spule');
  cyl(q,gelb,0,0,0,34,35,0,0,PI/2);
  for(const j of [-1,1])cyl(q,iron,j*19,0,0,41,6,0,0,PI/2);
  for(let j=0;j<6;j++)box(q,minze,-23,Math.cos(j*PI/3)*22,Math.sin(j*PI/3)*22,4,21,5,j*PI/3);
  rod(f,gelb,[0,-34,0],[2,29,-386],2);
  return f;
 }
}

export function spezialteil(a,k){
 const {id,body}=a;
 if(k==='guard'&&id==='shield'||['fine','window','lever','speedloader','quiver'].includes(k)||k==='holder'&&['taser','double','flare'].includes(id))return;
 if(id==='sechser'&&k==='spare'){
  // Der Wechselring sitzt auf der hinteren Felge. Die sechs Rastnasen
  // liegen ausserhalb der Ladeöffnungen und folgen dem Trommelarm.
  const p=teil(a.trommel,'Ausbau · spare',0,0,65);
  ring(p,iron,0,0,0,85,5);
  ring(p,steel,0,0,4,86,2);
  for(let i=0;i<6;i++){
   const r=-i*PI/3,x=-87*Math.sin(r),y=87*Math.cos(r);
   box(p,coal,x,y,2,23,9,13,0,0,r);
   box(p,steel,x,y,9,16,4,2,0,0,r);
  }
  const z=a.wechselmarke=teil(p,'Kammerzeiger');
  bevel(z,brass,0,88,12,20,10,5,2);
  box(z,iron,0,88,15,3,7,2);
  return p;
 }
 const p=teil(a.guard||body,'Ausbau · '+k);
 if(k==='guard'){
  rod(p,iron,[0,-62,-76],[-31,-117,-123],7);rod(p,coal,[-31,-117,-123],[-31,-114,-252],8);
  rod(p,iron,[-31,-114,-252],[0,-62,-275],7);
 }else if(k==='glow'){
  if(id==='bar')for(const z of [-249,-263,-287])barrel(p,minze,-62,z,24,9);
  else for(const i of s)box(p,gelb,i*32,5,-117,3,12,118);
 }else if(k==='light'){
  p.position.set(...(a.guard?[-184,119,-28]:[-39,-1,-149]));
  bevel(p,iron,8,-6,10,34,26,44,7);
  barrel(p,coal,0,-15,16,71);ring(p,nickel,0,0,-51,16,3);barrel(p,0xfffcce,0,-53,14,3);
  box(p,gelb,-18,0,2,5,9,18);
 }else if(k==='pad'){
  for(const i of s)bevel(p,coal,i*197,-5,22,39,425,44,12);
 }else if(k==='charge'||k==='clear'){
  const klein=k==='charge';
  p.position.set(klein?-36:-44,klein?12:-27,klein?-86:-132);
  const h=klein?37:87;
  bevel(p,K,0,0,0,11,h,26,4);
  const q=a.ladestand=teil(p,'Anzeige',-6,-h/2+3,0);box(q,minze,0,(h-6)/2,0,4,h-6,14);
  for(let j=0;j<6;j++)box(p,steel,-9,-h/2+3+j*(h-6)/5,9,2,2,8);
 }else if(k==='cover'){
  p.position.set(0,17,id==='nail'?-111:-194);
  bevel(p,iron,0,9,0,id==='nail'?84:89,35,141,9);
  for(const i of s)for(let j=0;j<7;j++)box(p,K,i*(id==='nail'?42:45),8,41-j*15,4,21,8,.2);
 }else if(k==='gauge'){
  if(id==='quad'){
   p.position.set(-112,121,-205);
   for(const z of [-29,29])bevel(p,iron,12,0,z,29,25,12,3);
   bevel(p,coal,0,0,0,9,55,79,4);
   a.rohrleuchten=[0,1,2,3].map((j)=>{
    const q=teil(p,'Rohr '+(j+1),-6,j<2?12:-12,j%2?16:-16);
    box(q,minze,0,0,0,6,14,21);return q;
   });
  }else{
   p.position.set(-39,10,-151);
   box(p,K,0,0,-31,11,23,109);
   for(let j=0;j<9;j++)box(p,steel,-6,6,4-j*10,2,7,3);
   const q=a.ruecklauf=teil(p,'Rücklaufanzeige');box(q,gelb,-9,0,0,5,22,8);
  }
 }else if(k==='cable'){
  for(let j=0;j<4;j++)ring(p,gelb,-29,0,-123-j*128,7,2);
  rod(p,nickel,[-29,0,-96],[-29,0,-569],2);
 }else if(k==='holder'||k==='spare'){
  const lang=id==='rocket'||id==='harpoon',hebel=id==='lever';
  if(!hebel)p.position.set(id==='rocket'?-79:-48,0,-137);
  const q=a.tragvorrat=teil(p,'Seitenreserve');
  if(hebel){
   bevel(p,leather,11,0,2,14,27,84,4);
   a.schleifen=[];
   for(let j=0;j<5;j++){
    const z=j*16-30,patrone=teil(q,'Vorrat '+(j+1),0,0,z);
    a.schleifen.push(patrone);
    cyl(patrone,brass,0,0,0,6,44);
    cyl(p,leather,0,0,z,8,24);
   }
  }else{
   const r=id==='harpoon'?5:lang?32:19;
   barrel(q,lang?steel:brass,0,0,r,lang?385:71);
   oval(q,gelb,0,0,lang?-194:-38,r+1,r+1,lang?23:9);
   for(const j of [-1,1])barrel(p,leather,0,j*(lang?93:15),r+5,12);
   if(id==='harpoon')for(const z of [-93,93])bevel(p,iron,17,0,z,31,16,12,3);
  }
 }else if(k==='cooling'){
  for(let j=0;j<9;j++)barrel(p,j%4?iron:steel,0,-382-j*29,64,22);
 }else if(k==='frame'){
  for(const i of s)rod(p,iron,[i*32,0,12],[i*40,79,-199],8);
  rod(p,steel,[-40,79,-199],[40,79,-199],8);
 }else if(k==='insulation'){
  p.position.set(0,0,-158);
  for(const i of s)bevel(p,iron,i*58,-104,12,7,116,101,3);
  for(let j=0;j<6;j++)box(p,gelb,-63,-72-j*14,10,4,6,81);
 }
 return p;
}
export function markanteTeile(a){
 if(a.pump){
  const p=a.gummipumpe=teil(a.pump,'Gummierter Pumpgriff');
  for(let i=0;i<8;i++)bevel(p,i===3?minze:K,0,a.id==='spas'?-36:-24,(a.id==='spas'?-283:-248)-i*18,73,63,9,13);
 }
 if(a.id==='gatling'){
  const q=a.paket=teil(a.body,'Rucksackgurt');
  for(let i=0;i<13;i++){
   barrel(q,brass,-98-i*13,-179+i*8,7,54,-196);
   barrel(q,iron,-98-i*13,-170+i*8,8,14,-196);
  }
 }
}
