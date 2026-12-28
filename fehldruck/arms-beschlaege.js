// Beschläge der dritten Serie. Feste Teile werden zusammen mit ihrem Träger
// gebacken. Eigene Gruppen gibt es nur für unabhängig bewegte Elemente.
import {PI,K,coal,iron,steel,nickel,white,brass,red,leather,group,box,rod,cyl,barrel,ring,bevel,screw,wear,streak} from './arms-mesh.js'
const R=PI/2,minze=0x68ebcc,sand=0xb29a71,blau=0x354554
const seiten=[-1,1]
function punkt(p,name,...ort){
 const g=group(p,...ort)
 g.name=name
 return g
}

// Abgesetzte Stirnseite, dem Betrachter beim Anschlag zugewandt.
function kappe(b,z,w,h,y=0){
 bevel(b,coal,0,y,z,w,h,12,10)
 bevel(b,K,0,y,z+6,w-9,h-11,7,8)
 for(let i=-4;i<=4;i++)
  box(b,i%2?iron:coal,0,y+i*h*.083,z+10,w-19-Math.abs(i)*2,3.4,2.5)
 for(const i of seiten)barrel(b,steel,y+i*h*.32,z+12,3.3,3)
}
function entfernung(a){
 const {body:b,neu:f}=a
 kappe(a.schulterstueck,251,96,116,-24)
 // Belüftung am Objektiv, Rippen auf dem Batterieeinschub.
 for(const i of seiten){
  bevel(f.display,blau,i*44,0,-50,9,41,72,4)
  for(let j=0;j<6;j++)box(f.display,iron,i*49,2,-76+j*10,3,31,4,.15)
  bevel(b,coal,i*45,-21,132,7,27,83,3)
  for(let j=0;j<5;j++)box(b,iron,i*49,-20,107+j*12,3,16,5,-.14)
  for(const y of [-12,12])screw(f.display,i*50,y,-44,3)
  for(const z of [185,220])screw(a.schulterstueck,i*48,-52,z,4)
  wear(b,i*45,34,-121,192,335)
 }
 bevel(f.display,K,0,0,100,81,42,8)
 bevel(f.display,blau,0,4,105,66,24,4,3)
 // Der Schieber zeigt die gewählte Zündung. Ein gültiger Messwert
 // bleibt dem Zielbild vorbehalten.
 for(const x of [-17,17]){
  box(f.display,K,x,4,107.4,25,18,2)
  if(x<0)box(f.display,nickel,x,2,109,15,4,2)
  else ring(f.display,minze,x,4,109,5.5,1.55)
 }
 f.modus=punkt(f.display,'Zündungsanzeige',0,-13,107)
 box(f.modus,minze,0,0,0,22,3.5,3)
 bevel(b,iron,0,-56,128,86,17,112,6)
 for(const x of [-35,35])box(b,K,x,-65,127,6,7,94)
}
function roehren(a){
 const {body:b,neu:f}=a
 kappe(b,233,87,111,1)
 f.luken=[]
 for(const i of seiten){
  const x=i*21
  // Tiefes Fenster mit eigener Zunge. Ein bzw. zwei Stege unterscheiden
  // die Schächte auch bei ausgeschalteten Farben.
  bevel(b,K,x,-36,80,38,12,92,5)
  for(const k of [-1,1])box(b,steel,x+k*16,-43,80,2,3,91)
  box(b,iron,x,-43,126,31,4,4)
  for(let j=0;j<(i<0?1:2);j++)box(b,white,x,-44,42+j*6,24,3,3)
  const klappe=punkt(b,'Ladeklappe '+(i<0?'A':'B'),x,-41,54)
  bevel(klappe,iron,0,0,34,26,4,66,1)
  for(const dx of [-8,8])box(klappe,nickel,dx,-2,32,2,2,52)
  const boden=punkt(b,'Zubringer '+(i<0?'A':'B'),x,-42,68)
  cyl(boden,brass,0,0,0,9,4)
  cyl(boden,coal,0,-2,0,4,2)
  f.luken.push({klappe,boden})
  bevel(b,coal,i*40,7,135,5,36,90,2)
  for(let j=0;j<5;j++)box(b,iron,i*43,6,105+j*14,3,24,6,-.24)
  barrel(b,nickel,-10,-440,15,4,i*20)
  barrel(b,coal,-10,-444,11,4,i*20)
  box(f.pumpe,iron,45*i,-5,0,5,19,140)
  for(let j=0;j<6;j++)box(f.pumpe,K,i*48,-5,-45+j*18,2,7,9)
 }
 for(const z of [127,134,141])box(f.schalter,white,0,-8,z-132,17,3,2)
 bevel(b,iron,0,-35,148,74,13,32,5)
 for(const x of [-29,29])cyl(b,steel,x,-42,146,4,4)
}
function kassette(a){
 const {body:b,neu:f}=a
 kappe(b,229,85,109,-16)
 // Der Spannknopf ist exzentrisch markiert. Seine Drehung lässt sich
 // auch beim verdeckten Griff verfolgen.
 ring(f.knopf,steel,-7,0,0,23,2.3,0,R)
 for(let i=0;i<12;i++){
  const u=PI*i/6
  box(f.knopf,i%3?iron:nickel,-7,25*Math.sin(u),25*Math.cos(u),5,3.5,6,-u)
 }
 cyl(f.knopf,red,-14,0,15,4,3,0,0,R)
 for(const i of seiten){
  box(b,K,i*24,42,-202,10,11,350)
  box(b,iron,i*24,49,-201,8,5,333)
  for(const z of [-343,-264,-83])box(b,nickel,i*23,51,z,9,3,8)
  bevel(b,blau,i*39,5,-272,8,44,167,4)
  for(let j=0;j<8;j++)box(b,K,i*43,12,-333+j*17,3,15,9,.26)
  for(const z of [-343,-199,148])screw(b,i*42,-8,z,4)
  for(const z of [25,64,103])box(b,iron,i*29,50,z,4,18,6)
  wear(b,i*39.5,28,35,181,55)
 }
 // Der Schlitten bewegt sich als Einheit mit der Kassette in der Mulde.
 box(a.slide,coal,0,39,-202,43,6,361)
 for(const x of [-19,19])box(a.slide,steel,x,44,-364,5,11,49)
}

function praezision(a){
 const {body:b,id,slide}=a
 const holz=id==='svd',rahmen=id==='m14ebr',gruen=id==='sg550sn'
 const farbe=holz?iron:rahmen?blau:gruen?0x44604b:sand
 for(const i of seiten){
  // Vorgezogene Magazinführung und eingesenkter Verschlusskanal.
  bevel(b,farbe,32*i,-22,-118,7,39,99,3)
  box(b,coal,33*i,17,-54,4,19,152)
  for(const z of [-179,-56,28])screw(b,33*i,-12,z,3.6)
  box(b,iron,i*32,30,-96,6,4,211)
  if(i>0){
   box(slide,steel,36,17,-81,5,14,77)
   for(const z of [-109,-102,-95,-88])box(slide,iron,39,17,z,2,13,3,.28)
  }else for(let j=0;j<6;j++)box(b,iron,-35,16,-102+j*18,3,9,10)
  if(holz){
   for(let j=0;j<7;j++)streak(b,0x693320,28.8*i,-11+j*3.5,-314-j*16,127-j*6,1.87,.01*j)
   for(const z of [-475,-254])screw(b,30*i,-9,z,4)
  }else if(rahmen){
   for(let j=0;j<4;j++){
    const z=-224-j*68
    bevel(b,iron,i*35,-11,z,12,43,19,4)
    screw(b,i*43,-13,z)
   }
   rod(b,steel,[40*i,8,-196],[40*i,8,-456],3.5)
  }else if(gruen){
   for(let j=0;j<11;j++)box(b,coal,i*31,-11,-220-j*26,4,24,6,.24)
   box(b,iron,i*32,-22,-359,5,6,294)
  }else{
   box(b,iron,i*36,-6,-353,5,13,185)
   for(let j=0;j<9;j++)box(b,farbe,i*39,-6,-428+j*19,6,16,10)
   for(const z of [-454,-246])screw(b,i*36,9,z,4.4)
  }
  wear(b,35*i,-32,-119,81,216)
 }
 bevel(b,coal,0,-42,-116,66,8,99,4)
 box(b,farbe,0,37,-32,61,8,102)
 if(holz)barrel(b,iron,8,-511,21,14)
 if(rahmen)barrel(b,coal,0,-471,32,21)
 if(gruen)barrel(b,iron,11,-522,39,12)
}
export function beschlaege63(a){
 const {body:b,neu:f,id,slide}=a
 if(id==='xm25')entfernung(a)
 else if(id==='ksg')roehren(a)
 else if(id==='g11')kassette(a)
 else if(['svd','m14ebr','g28','sg550sn'].includes(id))praezision(a)
 else if(id==='sw500'){
  // Die bis jetzt freischwebende Gruppe erhält den drehenden Träger.
  f.schnell=punkt(a.loader,'Träger Schnelllader')
  barrel(f.schnell,coal,0,15,34,16)
  barrel(f.schnell,steel,0,27,12,22)
  barrel(f.schnell,iron,0,44,17,18)
  for(let i=0;i<5;i++){
   const u=i*PI*2/5
   box(f.trommel,coal,36*Math.sin(u),36*Math.cos(u),0,12,3,48,0,0,-u)
   barrel(f.schnell,brass,20*Math.cos(u),24,5,4,20*Math.sin(u))
  }
 }else for(const i of seiten){
  if(id==='c96'){
   for(const z of [-113,-53])screw(b,i*19,-19,z,2.7)
   for(let j=0;j<8;j++)box(slide,iron,13*i,18,4+j*4,2,16,2,.11)
   streak(b,steel,19*i,12,-48,81,1.7)
  }else if(id==='k31'||id==='sks'){
   for(let j=0;j<7;j++)streak(b,leather,i*26.3,-24+j*4,-134-j*18,132+j*9,1.82,.016*j)
   for(const z of [-151,-257])screw(b,i*26,-14,z,3)
   if(i>0)for(const z of [-44,-51,-58])barrel(slide,iron,17,z,14,3)
  }else if(id==='pkm'){
   for(const z of [43,118,203])screw(f.deckel,i*46,11,z,4)
   box(b,K,i*43,11,-128,4,31,111)
   wear(f.deckel,46*i,16,113,186,19)
  }else if(id==='s18'){
   for(const z of [-254,-43,51])screw(a.returning,44*i,26,z,6)
   for(let j=0;j<6;j++)box(a.returning,iron,i*45,28,-235+j*20,4,19,8,-.25)
   box(b,steel,i*43,-34,-92,7,7,280)
  }else if(id==='stgw57'){
   if(i>0)for(const z of [-248,-392,-518])barrel(b,iron,11,z,40,11)
   for(const z of [-164,18])screw(b,38*i,13,z,4)
   wear(b,35*i,18,-427,157,57)
  }else if(id==='fmg9'||id==='mp9'){
   for(const z of [-121,21])screw(b,i*29,-8,z,3.3)
   if(id==='fmg9'){
    cyl(b,iron,i*30,9,39,14,6,0,0,R)
    screw(b,i*34,9,39,5)
    box(f.buegel,steel,11*i,13,0,4,13,8)
   }else{
    for(let j=0;j<6;j++)box(b,iron,i*29,1,-77+j*9,4,23,4,.23)
    box(f.griff,blau,19*i,-4,1,4,48,12)
   }
  }
 }
}
