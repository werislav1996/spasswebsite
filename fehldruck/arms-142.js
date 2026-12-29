// Die Gehäuse sitzen auf denselben Baugruppen in Handkamera und Werkstatt.
// Der Steinwächter behält beim Übergang in die Welt seine Laufrichtung (-Z).
import {PI,K,coal,steel,iron,nickel,brass,wood,leather,group,box,cyl,rod,bevel,barrel,ring,screw,legend,bake} from './arms-mesh.js'
import {teil} from './arms-serie.js'
const gruen=0x566652,blau=0x334c5b,ocker=0xf1b13e,eis=0x78f5ef,glas=0x215863,
 dunkel=0x1c2b33,rot=0xef5d39,hell=0xc2d6d3
const seiten=[-1,1]
const reihe=(n,fn)=>Array.from({length:n},(_,i)=>fn(i))
function schiene(p,y,z,n){
 bevel(p,iron,0,y-6,z,33,11,n*13,3)
 for(let j=0;j<n;j++)box(p,steel,0,y,z+13*(j-(n-1)*.5),36,5,7)
}
function optik(p,x,y,z,r,c,richtung=1){
 barrel(p,coal,y,z,r,18,x)
 barrel(p,glas,y,z+richtung*9,.84*r,3,x)
 ring(p,c,x,y,z+richtung*10,.84*r,1.8)
 barrel(p,c,y+r*.37,z+richtung*11,r*.18,2,x+r*.26)
}
function lochblech(p,x,y,z,n,c=coal){
 for(const s of seiten)for(let j=0;j<n;j++)box(p,c,s*x,y,z-13*j,5,17,7,.27)
}
export function schale142(p,a,key){
 const mg=a.id==='steinwaechter',druck=a.id==='gletscher',glas=a.id==='alpenblick'
 const frei=key==='frei112',klassik=key==='klassik112',modern=key==='modern112'||key.startsWith('kit')
 const c=klassik?wood:frei?hell:modern?blau:mg?gruen:druck?hell:glas?gruen:dunkel
 const farbe=klassik?brass:frei?rot:modern?nickel:druck?blau:mg?ocker:eis
 const x=glas?41:mg?42:druck?41:47
 if(glas){
  bevel(p,c,-50,4,-62,182,74,156,14)
  bevel(p,iron,-115,-47,-67,41,119,49,8)
  for(let j=0;j<6;j++)box(p,coal,-115,-34-11*j,-42,38,6,4)
  for(const d of [-121,16])rod(p,farbe,[d,39,-29],[d,38,-135],5)
  bevel(p,dunkel,0,45,-66,57,17,134,4)
  schiene(p,57,-66,10)
 }else{
  bevel(p,c,0,mg?-2:7,-105,2*x,mg?78:85,297,12)
  bevel(p,coal,0,-27,-141,2*x-6,35,mg?163:116,8)
  if(!mg)schiene(p,druck?55:68,-81,15)
  if(!mg&&!druck)bevel(p,blau,0,55,-94,49,15,217,5)
  if(mg){
   bevel(p,gruen,0,7,-335,77,65,189,11)
   lochblech(p,38,11,-270,11)
   for(const s of seiten)box(p,iron,s*38,-11,-334,7,10,158)
  }else if(druck){
   bevel(p,blau,0,3,-281,67,66,113,13)
   lochblech(p,32,4,-240,7)
  }else{
   bevel(p,iron,0,12,-290,93,96,109,11)
   lochblech(p,45,-5,-251,7)
  }
 }
 for(const s of seiten){
  const bord=glas&&s<0?-141:s*x
  const z=glas?-68:-105
  box(p,farbe,bord,14,z,5,5,glas?101:186)
  for(const d of [-1,1])screw(p,bord+s*3,2,z+(glas?56:104)*d,5)
  if(klassik)for(let j=0;j<5;j++)box(p,leather,bord,-21+j*4,z,2,1.3,91+j*5,.024*j)
  else if(frei)rod(p,rot,[bord,-14,z+43],[bord+10*s,23,z-54],7)
  else if(modern){
   bevel(p,iron,bord,0,z,10,23,86,4)
   for(let j=-3;j<=3;j++)box(p,dunkel,bord+5*s,2,z+10*j,4,14,6,.33)
  }else for(let j=-2;j<=2;j++)box(p,iron,bord,0,z+j*10,5,13,6,.15)
 }
}
// Tanks und Zielkarten benutzen denselben Zeichenbereich wie Magazine,
// aber der sichtbare Inhalt ist eine Flüssigkeitssäule bzw. ein Kartenfach.
function fenster(p,n,x,y,hoehe,breite,karten=false){
 const halter=teil(p,'Füllstand',x,y,0),schritt=hoehe/n
 box(halter,K,0,-hoehe/2,0,3,hoehe+3,breite+4)
 const felder=teil(halter,'Sichtpatronen')
 felder.userData.felder=n
 for(let i=0;i<n;i++){
  const y=-(n-i-.5)*schritt
  box(felder,karten?ocker:eis,-2,y,0,3,schritt*(karten?.68:.89),breite)
  if(!i)felder.userData.indices=felder.userData.build.i.length
  if(karten||!(i%3))box(halter,nickel,-1.6,y,breite*.5+3,3,2,6)
 }
}
export function magazin142(parent,a,n,witness){
 const p=teil(parent,'Magazinkörper'),top=teil(p,'Zubringerpatrone')
 if(a.id==='gletscher'){
  const h=n===50?144:n===35?108:190
  cyl(p,blau,0,-h*.5,0,49,h-17)
  for(const y of [-9,-h+9]){
   cyl(p,coal,0,y,0,52,18)
   cyl(p,ocker,0,y,0,53,5)
  }
  for(const s of seiten){
   box(p,hell,s*47,-h*.51,0,9,h-22,29)
   box(p,steel,s*38,-h*.5,30,6,h-26,6)
  }
  cyl(top,brass,0,4,0,19,15)
  cyl(top,eis,0,15,0,8,13)
  fenster(p,12,-52,-16,h-32,18)
  return [-36,-h*.58,28]
 }
 if(a.id==='alpenblick'){
  bevel(p,coal,0,-19,0,54,39,74,5)
  for(let j=-1;j<=1;j++){
   box(top,brass,j*13,3,0,8,7,52)
   box(p,steel,j*13,-39,0,7,4,58)
  }
  fenster(p,3,-28,-4,29,29,true)
  return [-26,-24,9]
 }
 const h=n===24?106:n===16?76:146
 bevel(p,dunkel,0,-h/2,0,81,h,99,9)
 for(const x of [-23,23]){
  for(const z of [-25,25]){
   cyl(top,steel,x,3,z,15,17)
   cyl(top,brass,x,12,z,12,2)
  }
  box(p,blau,x,-h/2,48,29,h-18,6)
 }
 for(const s of seiten)for(const z of [-37,37])box(p,iron,40*s,-h/2,z,6,h-11,12)
 bevel(p,iron,0,-h,0,87,14,107,5)
 box(p,rot,0,8-h,0,84,4,101)
 witness(p,n/4,-42,-9,0,h-25,31).userData.felder=n/4
 return [-42,-h*.55,4]
}
function mgRohr(p){
 barrel(p,iron,18,-435,21,718)
 for(const z of [-486,-635,-722,-773])barrel(p,coal,18,z,26,33)
 for(let j=0;j<8;j++)ring(p,steel,0,18,-522-11*j,23,3)
 barrel(p,K,18,-794,17,4)
 ring(p,nickel,0,18,-794,18,2)
}
function steinwaechter(a){
 const {neu:f,body:b}=a
 mgRohr(a.lauf)
 const funk=f.funk=teil(b,'Steuergerät')
 funk.visible=false
 bevel(funk,gruen,0,-29,0,71,143,52,10)
 bevel(funk,dunkel,0,11,25,61,46,7,4)
 for(const s of seiten)box(funk,eis,s*16,12,29,5,15,3)
 box(funk,ocker,0,12,29,15,5,3)
 legend(funk,'AUTO',0,-6,30,31,7)
 cyl(funk,coal,21,79,0,5,93)
 barrel(funk,rot,32,31,9,8)
 bevel(b,gruen,0,9,-462,67,72,98,10)
 lochblech(b,33,12,-429,6)
 f.zug=teil(a.slide,'Spannhebel',-45,8,-187)
 rod(f.zug,iron,[0,0,0],[-26,0,0],6)
 barrel(f.zug,coal,0,3,10,43,-28)
 bevel(a.slide,steel,39,18,-115,12,27,99,3)
 const teller=f.teller=teil(b,'Stativkopf',0,-36,-271)
 cyl(teller,iron,0,0,0,47,25)
 cyl(teller,gruen,0,-16,0,39,16)
 f.stuetzen=[-1,0,1].map(s=>{
  const q=teil(teller,'Stativbein '+(s+2),s*24,-21,0)
  barrel(q,iron,0,-96,12,202)
  for(const z of [-28,-175])barrel(q,coal,0,z,14,16)
  const fuss=teil(q,'Teleskopfuss',0,0,-191)
  barrel(fuss,steel,0,-17,8,45)
  bevel(fuss,coal,0,0,-42,26,39,15,6)
  return {q,fuss,s}
 })
}
function gletscher(a){
 const {neu:f,body:b,lauf:l}=a
 barrel(l,steel,16,-384,23,278)
 for(let j=0;j<6;j++)barrel(l,j%2?coal:blau,16,-342-j*18,29,13)
 for(const s of seiten){
  rod(b,brass,[s*28,0,-182],[s*33,-16,-316],6)
  rod(b,brass,[s*33,-16,-316],[s*17,16,-435],6)
 }
 barrel(l,blau,16,-487,32,49)
 barrel(l,K,16,-516,18,24)
 ring(l,nickel,0,16,-526,19,3)
 f.duese=teil(b,'Schaumventil',0,16,-459)
 barrel(f.duese,ocker,0,0,34,22)
 for(let j=0;j<10;j++)box(f.duese,iron,33*Math.sin(j*PI/5),33*Math.cos(j*PI/5),0,7,5,24,0,0,-j*PI/5)
 const druck=teil(b,'Manometer',-47,23,-24)
 barrel(druck,blau,0,0,28,26)
 barrel(druck,dunkel,0,14,22,4)
 ring(druck,nickel,0,0,15,23,2)
 for(let j=-4;j<=4;j++)box(druck,j<-2?rot:eis,17*Math.sin(j*.49),17*Math.cos(j*.49),17,2,5,2,0,0,-j*.49)
 f.zeiger=teil(druck,'Drucknadel',0,0,19)
 box(f.zeiger,ocker,0,7,0,3,19,3)
 barrel(f.zeiger,nickel,0,0,4,5)
 f.hebel=teil(b,'Tankverriegelung',-41,-16,-188)
 rod(f.hebel,iron,[0,0,0],[-14,-14,-19],6)
 barrel(f.hebel,ocker,-14,-28,9,32,-14)
}
function metalstorm(a){
 const {neu:f,body:b,lauf:l}=a
 for(const z of [-375,-527]){
  bevel(l,blau,0,16,z,102,102,63,13)
  lochblech(l,50,20,z+18,4)
  for(const s of seiten)box(l,rot,s*47,-19,z,10,8,54)
 }
 f.lauefe=reihe(4,j=>{
  const x=j%2?23:-23,y=j<2?39:-7
  const p=teil(l,'Impulsrohr '+(j+1),x,y,-598)
  barrel(p,coal,0,133,21,265)
  for(const z of [7,29,148,167,186])ring(p,steel,0,0,z,20,2)
  barrel(p,K,0,0,16,4)
  ring(p,nickel,0,0,0,15,1)
  const licht=teil(p,'Zündring',0,0,15)
  ring(licht,rot,0,0,0,21,3)
  return {p,licht}
 })
 const wahl=teil(b,'Salvenprogramm',-43,28,-53)
 bevel(wahl,iron,-8,0,0,34,43,57,5)
 bevel(wahl,dunkel,-8,0,29,29,37,4,4)
 f.salve=reihe(6,j=>{
  const q=teil(wahl,'Takt '+(j+1),-14+(j%2)*12,10-Math.floor(j/2)*10,32)
  box(q,ocker,0,0,0,7,6,3)
  return q
 })
 f.schieber=teil(a.slide,'Kontaktschiene',-46,-14,-168)
 bevel(f.schieber,steel,-4,0,0,14,19,79,5)
 box(f.schieber,rot,-12,0,-20,4,9,23)
}
function alpenblick(a){
 const {neu:f,body:b,lauf:l}=a
 f.ringe=[-99,0].map((x,i)=>{
  barrel(l,iron,13,-104,36,251,x)
  barrel(l,gruen,13,-176,40,69,x)
  for(const z of [-145,-205])ring(l,coal,x,13,z,39,3)
  optik(l,x,13,-237,35,eis,-1)
  optik(b,x,13,26,31,ocker)
  const ringteil=teil(b,'Fokusring '+(i+1),x,13,12)
  barrel(ringteil,dunkel,0,0,37,26)
  for(let j=0;j<16;j++)box(ringteil,j?iron:ocker,37*Math.sin(j*PI/8),37*Math.cos(j*PI/8),0,7,4,24,0,0,-j*PI/8)
  return ringteil
 })
 bevel(b,iron,39,2,-161,19,27,89,4)
 for(let i=0;i<6;i++)box(b,steel,47,2,-131-i*12,8,31,6)
 const bruecke=teil(b,'Entfernungsmesser',-50,21,-93)
 bevel(bruecke,blau,0,0,0,53,51,215,9)
 optik(bruecke,0,0,-111,17,rot,-1)
 bevel(bruecke,K,0,-2,109,37,41,8,4)
 f.ziele=reihe(3,j=>{
  const feld=teil(bruecke,'Zielkarte '+(j+1),9*(j-1),7,114)
  box(feld,eis,0,0,0,6,14,3)
  return feld
 })
 f.pegel=teil(bruecke,'Zielerfassung',-14,-12,114)
 box(f.pegel,rot,14,0,0,28,5,3)
 f.wippe=teil(b,'Laserwippe',-25,39,-29)
 bevel(f.wippe,rot,-5,3,0,21,9,39,3)
}
export function bau142(a){
 a.neu.serie142=true
 ;({steinwaechter,gletscher,metalstorm,alpenblick})[a.id](a)
}
export function zubehoer142(a,p,k){
 let sitz
 switch(k){
 case 'sensor':
  bevel(p,gruen,0,0,0,39,37,81,6)
  optik(p,0,0,-41,15,rot,-1)
  sitz=[47,26,-311];break
 case 'stand':
  cyl(p,gruen,0,0,0,49,11)
  for(const s of seiten)rod(p,iron,[s*31,0,0],[s*29,32,-48],9)
  sitz=[0,-46,-271];break
 case 'duese':
  barrel(p,blau,0,0,34,24)
  bevel(p,ocker,0,0,-17,94,31,19,6)
  bevel(p,coal,0,0,-26,79,14,5,2)
  for(let i=-3;i<=3;i++)box(p,nickel,i*10,0,-29,3,11,3)
  sitz=[0,16,-519];break
 case 'druck':
  barrel(p,blau,0,0,19,134)
  for(const z of [-47,47])ring(p,ocker,0,0,z,19,3)
  rod(p,brass,[0,0,67],[-32,9,72],6)
  sitz=[45,11,-177];break
 case 'takt':
  bevel(p,iron,0,0,0,17,45,73,6)
  for(let j=-2;j<=2;j++)box(p,eis,8,0,j*10,5,26,5,.22)
  sitz=[48,12,-103];break
 case 'kuehler':
  bevel(p,blau,0,0,0,91,19,143,5)
  for(let j=0;j<10;j++)box(p,steel,0,-12,63-14*j,87,9,6)
  sitz=[0,-32,-451];break
 case 'ziel':
  bevel(p,dunkel,0,0,0,37,33,71,5)
  optik(p,0,0,-34,13,rot,-1)
  sitz=[-50,42,-79];break
 case 'filter':
  for(const x of [-99,0]){
   barrel(p,0x944625,0,-5,34,6,x)
   ring(p,iron,x,0,-4,35,4)
   barrel(p,ocker,8,-9,5,2,x-6)
  }
  sitz=[0,13,-246];break
 }
 p.pose33=()=>p.position.set(...sitz)
}
export function feldgeschuetz142(){
 const q=group(),b=teil(q,'Dreibein')
 b.scale.setScalar(.001)
 for(let j=0;j<3;j++){
  const winkel=j*2*PI/3,x=535*Math.sin(winkel),z=-535*Math.cos(winkel)
  rod(b,iron,[0,709,0],[.62*x,283,.62*z],33)
  rod(b,steel,[.54*x,338,.54*z],[x,25,z],23)
  rod(b,gruen,[0,461,0],[.4*x,434,.4*z],13)
  bevel(b,coal,x,23,z,106,46,106,7)
 }
 cyl(b,gruen,0,573,0,63,309)
 cyl(b,coal,0,724,0,123,54)
 const turm=q.turm=teil(q,'Drehkranz',0,.83,0),basis=teil(turm,'Drehplattform')
 basis.scale.setScalar(.001)
 cyl(basis,gruen,0,-56,0,124,60)
 for(const s of seiten)bevel(basis,gruen,92*s,27,0,43,176,149,8)
 const rohr=q.rohr=teil(turm,'Lafette',0,.102,0),k=teil(rohr,'Geschütz',0,0,.263)
 k.scale.setScalar(.001)
 mgRohr(k)
 bevel(k,gruen,0,4,-154,134,133,434,14)
 bevel(k,coal,0,66,-154,87,25,349,7)
 bevel(k,gruen,0,14,-415,81,86,151,8)
 for(const s of seiten)box(k,ocker,s*66,21,-122,9,13,160)
 bevel(k,iron,-68,-99,-102,128,131,161,11)
 for(let j=0;j<5;j++)barrel(k,brass,3-j*10,-113,9,91,-71-14*j)
 bevel(k,blau,0,102,-189,77,61,129,7)
 optik(k,0,102,-260,25,rot,-1)
 return bake(q)
}
