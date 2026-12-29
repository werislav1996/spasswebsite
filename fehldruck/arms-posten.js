// AWM und Flammenwerfer. Masse in Millimetern ab der Abzugshand.
// Tragende Teile und Kontrollanzeigen bleiben an ihren beweglichen Baugruppen.
import {PI,K,coal,iron,steel,nickel,white,brass,red,leather,group,box,barrel,bevel,ring,oval,rod,cyl,screw,wear,legend} from './arms-mesh.js';
const nacht=0x22333a,petrol=0x276265,hell=0x7cdacf,sand=0xd6b97d,
 rost=0x942d21,orange=0xee5225,gelb=0xffbf36,keramik=0xded7bb;
const seiten=[-1,1];
function teil(g,name,...at){
 const p=group(g,...at);p.name=name;return p;
}
function fern(a,{scope,ironSights,witness}){
 const g=a.body;
 // Durchbrochener Schaft mit verstellbarer Wangenauflage und Kappe.
 bevel(g,nacht,0,-9,47,59,62,67,8);
 const hinten=a.serieSchaft=teil(g,'Serienschaft');
 bevel(hinten,nacht,0,-28,273,61,111,33,8);
 bevel(hinten,coal,0,-29,297,67,124,21,7);
 for(let i=0;i<9;i++)box(hinten,iron,0,19-i*12,308,62,5,4);
 for(const side of seiten){
  rod(hinten,steel,[side*19,3,62],[side*19,4,272],9);
  rod(hinten,petrol,[side*21,1,60],[side*21,-59,262],12);
  bevel(hinten,petrol,side*24,-38,239,11,58,44,5);
  for(const z of [65,235,263])screw(hinten,side*30,-10,z,6);
 }
 bevel(hinten,iron,0,12,177,51,14,122,4);
 bevel(hinten,leather,0,22,177,55,12,113,5);
 // Träger, Patronenfenster und der aus dem Gehäuse laufende Verschluss.
 bevel(g,nacht,0,-5,-102,69,79,304,12);
 bevel(g,petrol,0,-17,-139,72,58,121,9);
 bevel(g,iron,0,33,-101,49,16,287,5);
 for(let j=0;j<19;j++)box(g,coal,0,43,30-15*j,42,8,9);
 box(g,K,35,12,-59,3,25,120);
 const schlitten=a.slide=teil(g,'Kammer');
 barrel(schlitten,nickel,11,-59,15,127,21);
 barrel(schlitten,steel,11,10,17,23,21);
 const hebel=a.bolt=teil(schlitten,'Kammerstängel',0,11,2);
 rod(hebel,steel,[21,0,0],[65,-20,11],7);
 oval(hebel,coal,68,-21,12,16,14,16);
 barrel(hebel,sand,-21,26,8,4,68);
 for(const side of seiten){
  box(g,steel,35*side,-2,-77,3,3,199);
  for(const z of [23,-39,-199])screw(g,36*side,-14,z,5);
  for(let i=0;i<4;i++)box(g,sand,37*side,-16,-172-i*7,3,27,4,.16);
  wear(g,36.2*side,-33,-128,97,240+side);
  legend(g,'AWM',37*side,-14,-124,74,14,side*PI/2,0,'#fbe3a4');
 }
 const vorn=a.serienRahmen=teil(g,'Seriengehäuse');
 bevel(vorn,petrol,0,3,-371,68,68,266,13);
 for(const side of seiten){
  bevel(vorn,nacht,32*side,0,-375,9,40,238,5);
  for(let i=0;i<10;i++){
   box(vorn,K,37*side,6,-282-21*i,4,15,14,-.23);
   box(vorn,hell,37*side,-12,-282-21*i,3,3,10);
  }
  for(const z of [-266,-485])screw(vorn,38*side,0,z,5);
 }
 bevel(vorn,coal,0,-32,-332,53,13,127,5);
 for(let j=0;j<9;j++)box(vorn,iron,0,-40,-280-j*13,47,6,6);
 a.lauf=group(g);
 barrel(a.lauf,steel,10,-632,15,272);
 for(let k=0;k<8;k++)barrel(a.lauf,k===1?sand:coal,10,-506-k*6,20,4);
 barrel(a.lauf,coal,10,-744,21,71);
 for(const z of [-718,-727,-770])barrel(a.lauf,iron,10,z,23,5);
 barrel(a.lauf,nickel,10,-780,17,6);barrel(a.lauf,K,10,-784,13,2);
 const glas=a.scope=teil(g,'Fernrohr');
 for(const z of [21,-182]){
  bevel(glas,iron,0,56,z,49,24,23,5);
  ring(glas,petrol,0,97,z,35,5);
 }
 a.knob=scope(glas,97,-82,292);
 for(let i=0;i<6;i++){
  ring(glas,i===1?sand:coal,0,97,-226-i*7,35+1.3*i,6);
  ring(glas,i===2?petrol:iron,0,97,59+i*5,34,5);
 }
 for(const k of seiten)legend(glas,'5  /  10',k*35,97,-132,61,14,k*PI/2,0,'#afe9d3');
 const open=a.mechanik=teil(g,'Standvisier');
 bevel(open,iron,0,52,15,40,23,21,4);
 bevel(open,coal,0,43,-487,19,41,18,5);
 ironSights(open,15,-487,74);
 a.magHome=[0,-41,-137];a.magHold=[-23,-54,7];
 const m=a.mag=group(g,...a.magHome);
 bevel(m,iron,0,-39,0,42,93,84,6);
 bevel(m,nacht,0,-86,0,51,14,94,5);
 box(m,sand,0,-78,0,46,5,88);
 for(const k of seiten)for(const z of [-33,33])box(m,coal,k*21,-43,z,4,63,6);
 witness(m,5,-22,-8,0,65,32);
 const r=teil(m,'Zubringerpatrone');
 barrel(r,brass,6,6,7,62);oval(r,sand,0,6,-29,7,7,15);
 Object.assign(a,{front:785,height:10,sight:97,off:[-26,-51,-334]});
}
export function tank(g,n){
 // Ein einziger Zeichenbereich für den Füllstand. Jeder Strich markiert
 // eine verbrauchsgenaue Einheit, auch beim Austausch mit Restinhalt.
 const h=n===50?95:n===80?136:184,r=n===50?39:n===80?45:52;
 cyl(g,steel,0,-6,0,26,26);
 const valve=teil(g,'Zubringerpatrone');
 cyl(valve,brass,0,8,0,19,11);
 cyl(g,rost,0,-h/2-17,0,r,h);
 for(const y of [-16,-h-18]){
  oval(g,orange,0,y,0,r,17,r);
  cyl(g,coal,0,y,0,r+3,13);
  cyl(g,nickel,0,y-6,0,r+1,3);
 }
 for(let i=0;i<4;i++)cyl(g,i===2?gelb:orange,0,-40-7*i,0,r+1,5);
 for(const k of seiten){
  box(g,coal,k*(r-1),-h*.65,0,6,41,49);
  legend(g,String(n),k*(r+2.3),-h*.65,0,39,23,k*PI/2,0,'#ffda91');
 }
 box(g,coal,0,-h/2-17,r,26,h-12,9);
 const fuel=teil(g,'Sichtpatronen');
 for(let i=0;i<n;i++){
  const y=-h-7+(i+.5)*(h-20)/n;
  box(fuel,i<n*.18?red:gelb,0,y,r+5,10,(h-20)/n,3);
  if(!i)fuel.userData.indices=fuel.userData.build.i.length;
 }
 for(let i=0;i<=8;i++)box(g,white,9,-h-7+i*(h-20)/8,r+5,5,2,2);
 return [-r+1,-h*.52-23,5];
}
function flamer(a,{ironSights}){
 const g=a.body;
 bevel(g,coal,0,-6,-65,73,79,239,14);
 bevel(g,orange,0,16,-71,79,46,220,9);
 bevel(g,iron,0,-24,-148,99,51,95,9);
 cyl(g,coal,0,-48,-148,47,19);
 for(const k of seiten){
  for(const z of [10,-70,-153])screw(g,40*k,21,z,6);
  wear(g,40.2*k,3,-65,108,721+k);
  box(g,coal,39*k,16,-52,4,28,102);
  legend(g,'FLAMMENWERFER',42*k,16,-52,87,16,k*PI/2,0,'#ffca5e');
  rod(g,steel,[k*27,-22,31],[k*28,-43,130],8);
  rod(g,nacht,[k*23,5,31],[k*28,-43,130],10);
  rod(g,brass,[k*42,-29,-169],[k*38,4,-222],6);
  rod(g,brass,[k*38,4,-222],[k*32,4,-361],6);
 }
 bevel(g,iron,0,-49,135,74,81,26,8);
 bevel(g,coal,0,-49,151,76,89,16,7);
 barrel(g,iron,4,-304,27,262);
 bevel(g,coal,0,-13,-286,71,48,132,9);
 for(let j=0;j<9;j++)barrel(g,j===0?orange:nacht,4,-233-j*13,37,7);
 for(const z of [-352,-383,-404])barrel(g,brass,4,z,33,13);
 const hals=a.nozzle=teil(g,'Fächerdüse',0,4,-413);
 barrel(hals,keramik,0,-7,37,41);barrel(hals,coal,0,-34,39,19);
 barrel(hals,orange,0,-42,35,8);barrel(hals,K,0,-47,29,9);
 ring(hals,brass,0,0,-50,21,4);
 for(let k=0;k<8;k++){
  const j=k*PI/4;
  box(hals,k%2?steel:gelb,38*Math.sin(j),38*Math.cos(j),-8,8,6,36,0,0,-j);
 }
 const pilot=a.pilot=teil(g,'Zündflamme',0,-19,-468);
 oval(pilot,orange,0,0,-12,8,12,28);oval(pilot,gelb,0,4,-31,6,8,22);
 const ventil=a.coupling=teil(g,'Tankverschluss',0,-48,-148);
 bevel(ventil,iron,0,5,0,94,15,21,4);
 for(const k of seiten){
  box(ventil,gelb,k*46,2,0,14,13,28);
  screw(ventil,k*53,2,0,4);
 }
 const dial=teil(g,'Tankuhr',-42,15,46);
 barrel(dial,coal,0,0,30,23);barrel(dial,brass,0,12,28,5);barrel(dial,keramik,0,15,23,4);
 for(let j=-4;j<=4;j++){
  const phi=j*.51;
  box(dial,j>2?red:coal,18*Math.sin(phi),18*Math.cos(phi),18,2,6,2,0,0,-phi);
 }
 a.needle=teil(dial,'Tankzeiger',0,0,20);
 box(a.needle,red,0,8,0,3,21,2);barrel(a.needle,coal,0,2,4,4);
 bevel(g,coal,0,43,12,38,24,24,6);
 bevel(g,iron,0,44,-396,18,26,22,5);
 ironSights(g,12,-396,68);
 a.magHome=[0,-57,-148];a.mag=group(g,...a.magHome);a.magHold=tank(a.mag,80);
 Object.assign(a,{front:466,height:4,sight:68,off:[-27,-47,-292]});
}
export const posten={fern,flamer};
