// Die Schale ist austauschbar. Bewegte Baugruppen und die festen
// Aufnahmen bleiben am Griff, auch beim Umbau in der Werkstatt.
import {PI,K,coal,iron,steel,nickel,leather,brass,box,cyl,barrel,ring,rod,bevel,screw,streak,facette} from './arms-mesh.js'
import {form} from './arms-form31.js'
import {teil} from './arms-serie.js'
import {modell100} from './arms-100-daten.js'
import {dreifachblock,wendel,rohrmagazin} from './arms-33.js'
const seiten=[-1,1],blau=0x3a505f,grau=0x6b7379,gruen=0x475845,oliv=0x6d704e,nuss=0x743c23
const rille=(p,x,y,z,n,abstand,h,farbe=coal,winkel=.18)=>{
 for(const s of seiten)for(let j=0;j<n;j++)
  box(p,farbe,s*x,y,z-j*abstand,4,h,abstand*.56,winkel)
}
function schiene(p,y,z,l){
 bevel(p,coal,0,y,z,29,9,l,3)
 const n=Math.round(l/15)
 for(let j=0;j<n;j++)box(p,iron,0,y+5,z-l*.5+(j+.5)*l/n,36,5,8)
}
function maserung(p,x,y,z,l){
 for(const s of seiten)for(let j=-3;j<=3;j++)
  streak(p,j%2?leather:0xca7d40,s*x,y+j*4,z-j*7,l*(.84-j*.03),1.45,j*.013)
}
function polster(p,z,w,h){
 bevel(p,coal,0,1,z,w+5,h,19,8)
 for(let j=1;j<10;j++)box(p,K,0,1+h*(j/10-.5),z+10,w-2,6,4)
}
function rippen(p,c,y,von,bis,r,n){
 for(let j=0;j<n;j++)barrel(p,c,y,von+(bis-von)*j/(n-1),r,6)
}
function verriegelung(p,w,y,z,l){
 for(const s of seiten){
  bevel(p,iron,s*w,y,z,8,19,l,4)
  for(const j of seiten)screw(p,s*(w+4),y,z+j*(l/2-11),4)
 }
}

// Die beiden Aufnahmen haben dieselbe Achse wie der Block. So kippen
// auch Korn und lange Wechselrohre mit dem dahinterliegenden Lager.
function derringer(a){
 const {body:b,neu:f,lauf}=a
 f.scharnier=teil(b,'Kippachse',0,-8,-96)
 const q=f.block=teil(f.scharnier,'Vierlaufblock',0,8,96)
 q.add(lauf)
 bevel(q,steel,0,14,-77,45,43,65,5)
 for(const s of seiten){
  bevel(q,iron,s*22,14,-82,3,5,48,1)
  cyl(b,steel,s*20,-8,-96,10,7,0,0,PI/2)
  screw(b,s*24,-8,-96,5)
 }
 f.kammern=Array.from({length:4},(_,j)=>{
  const x=j%2?10:-10,y=j<2?4:24
  barrel(q,K,y,-44,9,2,x)
  ring(q,nickel,x,y,-43,8,.9)
  const k=teil(q,'Kammer '+j,x,y,-42)
  barrel(k,brass,0,0,7.2,3)
  barrel(k,nickel,0,2,2.8,2)
  return k
 })
 f.riegel=teil(b,'Kippverschluss',0,31,-23)
 bevel(f.riegel,iron,0,0,0,27,10,52,3)
 for(let i=0;i<6;i++)box(f.riegel,steel,0,5,-13+i*5,23,3,2)
}
function fallblock(a){
 const {body:b,neu:f,slide}=a
 f.hebel=teil(b,'Fallblockhebel',0,-16,-83)
 rod(f.hebel,steel,[0,0,0],[0,-18,123],6)
 rod(f.hebel,iron,[0,-18,123],[0,-24,154],9)
 bevel(slide,steel,0,16,-71,34,42,49,5)
 for(const s of seiten)screw(slide,s*17,21,-70,6)
 const k=teil(b,'Kammer 0',0,14,-101)
 barrel(k,brass,0,0,10,4)
 barrel(k,iron,0,2,4,2)
 f.kammern=[k]
 barrel(b,coal,14,-121,18,38)
 ring(b,steel,0,14,-102,13,3)
}
function revolver(a){
 const {body:b,neu:f}=a
 const p=f.walze=teil(b,'Trommel',0,-3,-78)
 barrel(p,iron,0,0,41,64)
 for(const z of [-30,30])barrel(p,steel,0,z,42,4)
 // Das Zentrum bleibt unabhängig von der Trommeldrehung.
 barrel(b,coal,-3,-73,14,90)
 f.kammern=Array.from({length:9},(_,j)=>{
  const u=j*2*PI/9,x=32*Math.sin(u),y=32*Math.cos(u)
  box(p,blau,.614*x,.614*y,0,9,39,57,0,0,-u)
  box(p,steel,x*1.27,y*1.27,0,8,2.5,41,0,0,-u)
  barrel(p,K,y,32,7,2,x)
  const k=teil(p,'Kammer '+j,x,y,33)
  barrel(k,brass,0,0,6.8,3)
  barrel(k,nickel,0,2,2.5,2)
  return k
 })
 f.hahn=teil(b,'Hahn',0,16,21)
 rod(f.hahn,iron,[0,0,0],[0,26,14],8)
 rod(f.hahn,steel,[0,26,14],[0,30,32],6)
 f.umsteller=teil(f.hahn,'Zündstift',0,18,9)
 bevel(f.umsteller,steel,0,0,-11,14,8,26,3)
 f.klappe=teil(b,'Ladeklappe',-37,-10,-38)
 bevel(f.klappe,brass,9,11,0,20,25,7,5)
 f.schrot=teil(b,'Zentralpatrone',0,-3,-32)
 barrel(f.schrot,brass,0,0,10,7)
 barrel(f.schrot,iron,0,4,4,2)
}
function pumpe(a){
 const {id,body:b,neu:f}=a,neo=id==='neostead',y=neo?-27:-25,l=neo?145:156
 const p=f.pumpe=teil(b,'Pumpenschlitten',0,y,-modell100[id].hand)
 bevel(p,coal,0,0,0,71,49,l,11)
 for(let j=0;j<8;j++)bevel(p,neo?blau:iron,0,-2,(j-3.5)*16,75,53,7,9)
 for(const s of seiten)rod(p,iron,[s*24,13,6],[s*24,13,193],6)
 f.verlaengert=teil(b,'Magazinverlängerung')
 if(neo){
  f.scharnier=teil(b,'Röhrenscharnier',0,39,-327)
  const q=f.rohrlager=teil(f.scharnier,'Kipplager',0,-39,327)
  rohrmagazin(a,q)
  q.add(f.verlaengert)
  f.wahl=teil(q,'Röhrenwahl',0,49,123)
  bevel(f.wahl,steel,0,0,0,16,14,15,4)
  for(const s of seiten){
   const x=s*18
   barrel(q,K,39,116,13,4,x)
   ring(q,steel,x,39,118,14,1.5)
   barrel(f.verlaengert,iron,39,-344,17,40,x)
   for(const z of [-303,-156,87])barrel(q,coal,39,z,19,14,x)
  }
  bevel(q,iron,0,57,-99,17,11,415,3)
  schiene(q,66,-54,204)
 }else{
  rohrmagazin(a,b)
  barrel(f.verlaengert,iron,53,-366,24,78)
  barrel(f.verlaengert,coal,53,-397,26,14)
  f.klappe=teil(b,'Ladeklappe',0,73,-147)
  bevel(f.klappe,iron,0,0,51,50,11,110,5)
  rille(f.klappe,24,0,88,5,16,11,steel)
  for(const i of seiten)bevel(b,blau,26*i,53,-90,9,38,135,4)
  for(const z of [-163,-311])barrel(b,coal,53,z,26,13)
 }
}
function geschoss(p){
 barrel(p,iron,0,44,12,88)
 for(let i=0;i<4;i++)box(p,oliv,0,0,69,3,43,54,0,0,i*PI/4)
 for(const [z,r,d] of [[5,22,19],[-15,32,25],[-46,38,43],[-73,32,16],[-87,22,13],[-99,11,16]])
  barrel(p,oliv,0,z,r,d)
 for(const z of [-32,-39])barrel(p,brass,0,z,39,3)
 barrel(p,steel,0,-110,8,9)
}
function feder(a){
 const {body:b,neu:f,slide}=a
 // Wendel aus verbundenen Segmenten. Nur die Längsachse wird gestaucht.
 const q=f.feder=teil(b,'Rückholfeder',0,12,-135)
 const punkt=j=>[32*Math.sin(j*PI/6),32*Math.cos(j*PI/6),-j*1.7]
 for(let j=0;j<120;j++)rod(q,steel,punkt(j),punkt(j+1),4)
 barrel(slide,iron,12,-357,29,96)
 barrel(slide,steel,12,-418,11,121)
 barrel(slide,coal,12,-314,35,12)
 f.geschoss=teil(b,'Wurfkörper',0,12,-560)
 geschoss(f.geschoss)
}
// Weitere Verschlüsse können frei laufen, ohne Magazin, Griff oder die
// starre Schale mitzunehmen. Beim Gyrojet ist nur der Hahn beweglich.
function schieber(a){
 const {body:b,id,neu:f,slide}=a,{w}=modell100[id]
 if(id==='gyrojet'){
  f.hahn=teil(b,'Innenhahn',0,25,-32)
  bevel(f.hahn,steel,0,0,-15,11,13,42,4)
  return
 }
 const hinten=['ash12','tkb059','f2000'].includes(id)
 const z=hinten?61:id==='fg42'?-137:-67
 const x=-w*.5
 bevel(slide,steel,x+1,12,z,10,16,94,3)
 f.zug=teil(slide,'Spannstück',x-3,12,z-35)
 rod(f.zug,iron,[0,0,0],[-22,2,8],6)
 bevel(f.zug,coal,-23,2,8,10,18,28,4)
 for(let j=-2;j<3;j++)box(f.zug,steel,-29,1,7+j*5,3,12,2)
 if(id==='fg42'){
  // Oberhalb des seitlich eingesteckten Magazins.
  slide.position.y=22
  bevel(b,iron,-32,7,-134,24,52,91,7)
  bevel(b,coal,-44,7,-134,7,47,83,5)
  f.wahl=teil(b,'Feuerwahl',-29,8,-27)
  bevel(f.wahl,steel,0,0,-11,7,11,31,3)
 }else if(id==='f2000'){
  f.klappe=teil(b,'Auswurfklappe',41,28,-308)
  bevel(f.klappe,gruen,2,-12,0,7,27,72,4)
  for(let i=-1;i<=1;i++)box(f.klappe,coal,6,-9,i*15,2,12,5)
 }
}
function rohr(q,x,y,r,von,bis){
 barrel(q,iron,y,-(von+bis)/2,r,bis-von,x)
 barrel(q,coal,y,-bis+8,r+.8,17,x)
 barrel(q,K,y,-bis,r*.78,4,x)
 ring(q,nickel,x,y,-bis-1,r*.82,1.1)
}
export function bau112(a,patrone){
 const {id,lauf:q,body:b,neu:f}=a,{front,y,r,hand}=modell100[id]
 f.neu112=true
 if(id==='cop357'){
  for(const x of [-10,10])for(const h of [-10,10])rohr(q,x,y+h,r,45,front)
  derringer(a)
 }else if(id==='piat'){
  // Die offene Schale zeigt oben den eingesetzten Wurfkörper.
  for(let i=0;i<12;i++){
   const e=(t,z,r)=>[Math.cos(t*PI/12)*r,y-Math.sin(t*PI/12)*r,-z]
   facette(q,gruen,e(i,417,42),e(i,front,42),e(i+1,front,42),e(i+1,417,42))
   facette(q,gruen,e(i,417,47),e(i+1,417,47),e(i+1,front,47),e(i,front,47))
   for(const z of [417,front])facette(q,iron,e(i,z,42),e(i,z,47),e(i+1,z,47),e(i+1,z,42))
  }
  for(const s of seiten){
   bevel(q,oliv,44*s,11,-564,11,12,293,3)
   for(const z of [-449,-605,-694])screw(q,50*s,11,z,4)
  }
  feder(a)
 }else{
  if(id==='tkb059')for(const x of [-25,0,25])rohr(q,x,y,r,85,front)
  else rohr(q,0,y,r,hand<30?45:71,front)
  if(id==='lemat'){rohr(q,0,y-32,13,101,front-5);revolver(a)}
  else if(id==='martini')fallblock(a)
  else if(id==='gm94'||id==='neostead')pumpe(a)
  else schieber(a)
 }
 if(f.kammern||f.pumpe||id==='piat'){
  f.patrone=teil(b,'Ladepatrone')
  if(id==='piat')geschoss(f.patrone)
  else if(id==='gm94'){
   barrel(f.patrone,oliv,0,0,20,77)
   barrel(f.patrone,brass,0,36,21,11)
   barrel(f.patrone,coal,0,-43,15,12)
  }else patrone(f.patrone,hand<30?6:10,hand<30?36:59,id==='neostead')
  if(id==='lemat'){
   f.zentral=teil(b,'Schrotladung')
   patrone(f.zentral,10,49,true)
  }
  f.patrone.visible=false
 }
 if(['tkb059','ash12','f2000','neostead','piat'].includes(id))f.heck={tkb059:229,ash12:235,f2000:242,neostead:204,piat:173}[id]
 if(id==='piat')a.off=[-34,-52,-317]
 if(id==='gm94'||id==='neostead')a.off=[-26,-51,-hand]
}

export function schale112(q,a){
 const {id}=a
 switch(id){
  case 'cop357':
   form(q,grau,[[-102,-12,18,7],[-45,-12,20,10],[-39,4,21,25],[14,4,20,25],[34,-2,16,20]])
   verriegelung(q,20,-6,-7,57)
   rille(q,20,14,-4,6,6,12,iron,-.24)
   break
  case 'lemat':
   form(q,blau,[[-42,2,22,22],[-28,4,25,27],[18,0,21,27],[34,-8,18,16]])
   bevel(q,iron,0,44,-59,22,9,154,4)
   bevel(q,blau,0,13,-122,35,62,19,7)
   bevel(q,blau,0,29,-174,24,26,92,5)
   for(const s of seiten){
    rod(q,brass,[s*15,-19,-120],[s*15,-21,-220],4)
    screw(q,s*25,-6,-21,6)
    screw(q,s*21,4,14,4)
   }
   break
  case 'gyrojet':
   form(q,grau,[[-198,18,18,19],[-115,16,19,20],[-88,6,20,30],[19,6,20,28],[44,2,16,20]])
   bevel(q,coal,0,14,39,34,33,10,6)
   for(const s of seiten){
    for(let j=0;j<5;j++)bevel(q,K,19*s,16,-114-j*17,4,17,10,4)
    for(const y of [-8,18])screw(q,20*s,y,-66,4)
   }
   rille(q,20,0,23,6,6,19,iron)
   break
  case 'martini':
   form(q,nuss,[[-691,1,17,15],[-620,-4,21,20],[-275,-6,24,25],[-137,-3,25,30]])
   maserung(q,23,-8,-353,287)
   for(const z of [-657,-494,-184])bevel(q,iron,0,1,z,53,58,16,12)
   bevel(q,blau,0,-11,-46,50,27,186,7)
   for(const s of seiten){
    bevel(q,blau,s*22,9,-48,8,43,181,4)
    for(const z of [-119,-83,-13,22])screw(q,s*26,6,z,z===-83?7:4)
   }
   bevel(q,blau,0,17,-3,43,27,80,6)
   rod(q,iron,[0,-24,-157],[0,-21,-684],4)
   ring(q,iron,0,14,-705,17,4)
   break
  case 'fg42':
   form(q,nuss,[[-453,-9,21,22],[-394,-6,30,32],[-256,-6,30,32],[-191,-4,25,29]])
   maserung(q,30,-11,-327,135)
   bevel(q,blau,0,4,-81,62,64,324,11)
   rille(q,31,3,-190,5,10,37,coal,.27)
   for(const s of seiten)for(let j=0;j<6;j++)
    cyl(q,coal,s*29,15,-255-j*26,7,4,0,0,PI/2)
   verriegelung(q,30,-5,-17,107)
   barrel(q,iron,-10,-468,11,183)
   for(const z of [-435,-532])bevel(q,iron,0,5,z,44,56,21,8)
   rippen(q,blau,18,-452,-509,21,8)
   break
  case 'tkb059':
   // Der breite Holzschaft umschliesst drei parallele Magazine.
   form(q,nuss,[[-389,5,36,28],[-340,0,44,37],[-177,0,43,35],[-96,4,40,34],[43,3,41,39],[91,5,44,48],[193,6,44,48],[229,1,39,47]])
   maserung(q,44,-4,-266,132)
   for(let i=0;i<4;i++)bevel(q,leather,0,-30,-212-24*i,81,15,8,4)
   for(const s of seiten)rod(q,iron,[s*37,13,-99],[s*37,19,61],5)
   for(const s of seiten){
    bevel(q,blau,41*s,10,123,12,63,197,4)
    bevel(q,leather,45*s,-17,118,6,9,157,3)
    for(const z of [48,176,207])screw(q,s*47,28,z,5)
    rod(q,iron,[s*34,29,-155],[s*18,57,-142],6)
   }
   bevel(q,iron,0,-31,118,92,24,103,7)
   for(const z of [-374,-190])bevel(q,blau,0,3,z,94,78,21,16)
   schiene(q,54,-48,208)
   polster(q,227,84,116)
   break
  case 'ash12':
   form(q,blau,[[-396,9,24,24],[-338,-1,31,35],[-179,1,33,34],[-107,3,32,33],[52,2,35,38],[187,4,35,41],[230,1,33,49]])
   bevel(q,coal,0,-33,116,73,25,116,6)
   rille(q,32,-2,-214,8,16,49,coal,-.19)
   verriegelung(q,35,-5,134,133)
   for(const z of [-352,-175,12]){
    bevel(q,coal,0,42,z,31,42,26,6)
    for(const s of seiten)screw(q,s*15,49,z,5)
   }
   schiene(q,64,-172,392)
   barrel(q,iron,-14,-367,11,128)
   polster(q,232,70,121)
   break
  case 'f2000':
   // Breiter, nach aussen gewölbter Vorderteil, freier Daumenbogen und
   // durchgehender Auswurfkanal an der rechten Flanke.
   form(q,gruen,[[-407,13,22,23],[-374,9,30,33],[-317,2,38,43],[-221,0,39,44],[-176,6,38,38],[-141,11,33,27],[-29,7,33,32],[63,5,39,44],[160,6,39,47],[216,0,38,50],[240,-3,32,53]])
   for(const s of seiten){
    rod(q,gruen,[s*16,-75,-15],[s*26,-35,-161],12)
    rod(q,gruen,[s*26,-35,-161],[s*29,-17,-199],14)
    rod(q,gruen,[s*17,-79,13],[s*21,-31,68],10)
    for(const z of [61,186,-271])screw(q,s*39,23,z,5)
   }
   rille(q,39,9,-225,6,14,22,coal,.42)
   bevel(q,iron,36,14,-79,14,30,389,6)
   form(q,coal,[[-278,44,16,6],[-199,58,21,16],[43,58,24,22],[93,45,24,10]])
   schiene(q,77,-85,253)
   bevel(q,iron,0,-35,122,72,21,93,6)
   polster(q,238,73,112)
   break
  case 'gm94':
   form(q,coal,[[-173,14,33,43],[-106,10,33,42],[-24,4,35,35],[46,0,33,32]])
   barrel(q,blau,53,-11,25,67)
   for(const s of seiten){
    bevel(q,iron,32*s,33,-156,6,15,325,4)
    for(const z of [-298,-219,-169,-46,-17])screw(q,s*35,34,z,4)
    rod(q,blau,[s*24,12,-329],[s*24,51,-321],7)
   }
   rille(q,35,1,20,5,9,22,blau)
   break
  case 'neostead':
   form(q,blau,[[-147,0,24,21],[-103,0,30,29],[-32,0,32,26],[76,-4,38,36],[179,-5,38,43],[204,-2,32,45]])
   verriegelung(q,36,8,132,123)
   rille(q,37,-18,164,6,14,24,coal)
   for(const s of seiten){
    rod(q,coal,[s*18,-66,10],[s*28,-31,71],11)
    rod(q,iron,[s*19,4,-327],[s*19,39,-327],10)
    screw(q,35*s,39,-327,8)
   }
   bevel(q,coal,0,42,171,73,32,54,6)
   polster(q,201,75,119)
   break
  case 'piat':
   barrel(q,gruen,12,13,45,309)
   barrel(q,gruen,12,-368,46,116)
   for(const z of [-404,-311,-125,-41,84,158])barrel(q,oliv,12,z,49,15)
   for(const s of seiten){
    rod(q,gruen,[s*32,39,-344],[s*32,39,-91],13)
    rod(q,iron,[s*32,-14,-348],[s*32,-14,-94],9)
    rod(q,gruen,[s*28,-25,-340],[s*19,-49,-294],9)
   }
   bevel(q,coal,0,-52,-315,69,32,103,9)
   polster(q,167,85,119)
   break
  case 'calico':
   form(q,blau,[[-193,6,17,20],[-150,-2,26,32],[-44,-1,26,32],[39,0,25,31]])
   bevel(q,coal,0,26,40,49,19,206,5)
   for(const z of [-79,96])bevel(q,iron,0,34,z,54,19,15,5)
   rippen(q,iron,10,-165,-207,21,5)
   verriegelung(q,26,-7,-88,118)
   rille(q,26,-4,25,5,8,23,iron)
   for(const s of seiten){
    rod(q,blau,[s*13,16,-119],[s*13,49,-161],6)
    rod(q,blau,[s*13,49,-161],[s*13,16,-188],6)
   }
   bevel(q,iron,0,52,-169,38,13,43,4)
   break
 }
}

// Für jedes Wechselmagazin sind Zubringer und Kontrollfenster an derselben
// Baugruppe befestigt. Der Einbau und der Abwurf kopieren diese vollständig.
export function magazin112(p,a,n,witness,k,patrone){
 const {id}=a,f=teil(p,'Magazinkörper'),top=teil(f,'Zubringerpatrone')
 if(id==='calico'){
  const l=n>50?333:n<50?184:248
  if(k==='clear')wendel(f,n,l)
  else barrel(f,coal,0,0,30,l)
  for(const s of seiten){
   const z=s*l/2
   barrel(f,iron,0,z,31,17)
   barrel(f,coal,0,z+8*s,25,9)
   ring(f,steel,0,0,z+11*s,18,2)
  }
  // Spiralnut statt gerader Kastensicken.
  const punkt=i=>[29*Math.sin(i*.33),29*Math.cos(i*.33),l*(i/80-.5)]
  for(let j=0;j<80;j++)rod(f,blau,punkt(j),punkt(j+1),2.8)
  for(let i=-3;i<=3;i++)barrel(f,iron,0,i*l/8,32,6)
  bevel(f,blau,0,-24,-65,27,24,32,6)
  top.position.set(0,-35,-65)
  patrone(top,5,32)
  if(k!=='clear')witness(f,10,-31,20,0,40,27).userData.felder=10
  return [-26,9,31]
 }
 if(k==='drum'&&(id==='ash12'||id==='f2000')){
  const r=id==='ash12'?61:69
  bevel(f,coal,0,-29,0,43,75,76,6)
  for(const z of [-37,37])barrel(f,iron,-r-39,z,r+3,9)
  barrel(f,blau,-r-39,0,r,74)
  barrel(f,steel,-r-39,41,13,9)
  for(let i=0;i<12;i++){
   const t=i*PI/6
   box(f,coal,r*Math.sin(t),r*Math.cos(t)-r-39,0,7,5,68,0,0,-t)
  }
  patrone(top,6,61)
  witness(f,9,-r-3,-r,0,68,24).userData.felder=9
  return [-r,-r-41,4]
 }
 const seitlich=id==='fg42',drei=id==='tkb059',kurz=id==='gyrojet'
 const h=kurz?21+(n-6)*6:drei?49+n*2.4:id==='ash12'?47+n*6.4:44+n*4.5
 const d=kurz?42:id==='ash12'?89:seitlich?82:71
 const breite=drei?79:kurz?26:seitlich?35:41
 if(drei&&k==='clear')return dreifachblock(f,top,n,h,d)
 if(seitlich)f.rotation.z=-PI/2
 bevel(f,coal,0,-h*.5,0,breite,h,d,kurz?4:7)
 bevel(f,iron,0,-h,0,breite+3,10,d+3,4)
 if(drei){
  for(const x of [-25,0,25]){
   bevel(f,blau,x,-h*.51,0,23,h-14,d+4,3)
   barrel(top,brass,0,0,6,59,x)
  }
 }else patrone(top,kurz?7:6,d-11)
 if(!kurz)for(const s of seiten){
  for(const z of [-.37,.37])box(f,iron,s*breite/2,-h/2,z*d,5,h-21,6)
  if(id==='ash12')for(let i=0;i<5;i++)box(f,blau,s*breite/2,-h*(.19+i*.15),0,5,5,d-27)
 }
 witness(f,n,-breite/2-1,-4,0,h-9,kurz?12:21)
 if(seitlich)return [-h*.67,9,0]
 return [-breite/2,-h*.63,0]
}
