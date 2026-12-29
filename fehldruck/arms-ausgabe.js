import {form} from './arms-form31.js'
// Neue Ausgaben. Der Griffursprung und die Kontaktpunkte benutzen dieselben
// Millimeter wie die alte Serie. Bewegliche Teile bleiben getrennt beim Backen.
import {vierdruck,dauerfeuer} from './arms-schwer.js';
import {PI,K,coal,iron,steel,nickel,white,red,brass,wood,leather,group,box,oval,cyl,barrel,rod,ring,bevel,facette,screw,legend,wear,streak} from './arms-mesh.js';
const blau=0x354657,lack=0x515f45,see=0x31cfc3,gelb=0xffc22b,rot=0xd44927,haut=0x84725c;
const signs=[-1,1];
function schild(a,label,x,y,z,w,h,farbe='#fff2cd'){
 for(const i of signs){
  const zeile=legend(a.body,label,x*i,y,z,w,h,PI/2*i,0,farbe);
  zeile.name='Materialausgabe '+label;
 }
}
// Jede gebogene Kapsel folgt einer Mittellinie. Die Endpunkte des Falzes
// und der Rippen werden jeweils aus dem gleichen Kreisbogen berechnet.
function magazin(a,witness,n,z,depth,breadth,arc,c=iron,grip=false){
 const y=grip?-19:-31,m=a.mag=group(a.body,0,y,z),h=depth/7;
 const center=t=>arc?[(Math.sin(t*arc)/arc)*depth,(1-Math.cos(t*arc))/arc*depth]:[depth*t,0];
 const side=-a.side;
 for(let i=0;i<7;i++){
  const f=(i+.5)/7,[d,b]=center(f);
  box(m,c,0,-d,-b,34,h+4,breadth,f*arc);
  for(const j of signs){
   for(const k of [-.3,0,.3])box(m,j===side&&k===0?iron:coal,j*17,-d,-b+k*breadth,2.3,h+2,4.7,f*arc);
   if(i===5)box(m,a.id==='sg550'?nickel:blau,j*17.8,-d,-b,2.4,7,breadth-4,f*arc);
  }
 }
 const [d,b]=center(1);
 box(m,K,0,-d,-b,40,10,breadth+6,arc);
 box(m,a.id==='sg550'?see:a.id==='m82'?brass:rot,0,-d+7,-b+arc*7,35,5,breadth+2,arc);
 for(const i of signs)wear(m,18.33*i,-d+9,-b,breadth*.81,329,steel,nickel);
 const round=group(m,0,6,0);round.name='Zubringerpatrone';
 barrel(round,brass,0,5,5.4,breadth-16);barrel(round,nickel,0,breadth/2-2,6,2);
 oval(round,rot,0,0,-breadth/2+7,5,5,10);
 for(const i of signs)box(m,steel,8*i,4,5,4,11,breadth-13);
 // Der Sichtstreifen hat auf beiden Seiten des Paars eine eigene Zeichenspanne.
 const [dy,dz]=center(.58),fenster=group(m,0,-dy,-dz);
 fenster.rotation.x=arc*.58;
 witness(fenster,n,19.2*side,depth*.346,1,depth*.692,Math.min(20,breadth*.36));
 a.magHome=[0,y,z];a.magHold=[side*16,-dy,-dz];
}
function schlitten(a,wide,y,z,len){
 const g=a.body,x=wide*a.side,h=a.slide=group(g);
 box(g,K,x,y,z,6,19,len+14);
 bevel(h,nickel,x+1*a.side,y,z,6,15,len,2);
 box(h,iron,x+4*a.side,y-3,z,5,6,len-6);
 box(g,steel,-x,y+3,z,5,3,len+41);
 const griffig=a.kammergriff=group(h,x+5*a.side,y,z-len/2+7);
 griffig.name='Kammerstengel';
 rod(griffig,iron,[0,0,0],[a.side*22,-1,4],4);
 barrel(griffig,coal,-1,5,7,19,a.side*23);
}
function lauf(g,y,from,to,r=12){
 barrel(g,iron,y,-(from+to)/2,r,to-from);
 for(let n=0;n<3;n++)barrel(g,n===1?steel:coal,y,-to+12+14*n,r+2,6);
 barrel(g,K,y,-to-1,r*.82,4);ring(g,nickel,0,y,-to,r-1,1.8);
}
function lochkranz(g,y,z,n,r){
 for(let j=0;j<n;j++)ring(g,j===0?nickel:coal,0,y,z-4*j,r,3.5);
}
function darstellung(a,{witness,ironSights}){
 const g=a.body,mini=a.id==='uzi',schaft=a.serieSchaft=group(g);schaft.name='Serienschaft';
 if(mini){
  bevel(g,blau,0,6,-69,52,60,241,7);
  bevel(g,iron,0,30,-68,48,14,223,5);
  for(const i of signs){
   bevel(g,K,i*26,-7,-141,5,38,79,2);
   for(let j=0;j<7;j++)box(g,iron,i*29,-8,-112-10*j,4,36,5,.07);
   box(g,steel,i*26,24,-62,3,4,211);
   for(const z of [31,-39,-94,-174])screw(g,i*27,4,z);
   wear(g,i*26.7,-12,-34,76,370);
   cyl(g,iron,i*27,-8,43,9,6,0,0,PI/2);
  }
  bevel(g,blau,0,-29,-137,53,36,92,7);
  box(g,K,0,38,-17,34,7,118);
  schlitten(a,26,11,-55,58);
  box(a.slide,steel,0,41,-57,23,5,29);
  bevel(a.slide,iron,0,34,-57,19,15,22,3);
  box(a.slide,K,0,47,-57,45,9,12);
  lauf(a.lauf=group(g),8,177,244,13);
  const visier=ironSights(g,19,-167,59);
  bevel(visier,iron,0,42,19,34,6,19,2);
  bevel(visier,coal,0,41,-167,32,12,20,3);
  for(const i of signs)box(visier,K,i*15,43,-167,6,34,17);
  magazin(a,witness,32,8,173,35,-.073,iron,true);
  schild(a,'M I N I   /   32',28.5,-7,-49,76,12,'#ffcf66');
  Object.assign(a,{front:244,height:8,sight:59,off:[-17,-45,-139]});
 }else{
  bevel(g,coal,0,-5,-58,52,66,222,12);
  barrel(g,blau,12,-64,25,244);
  barrel(g,iron,27,-175,13,243);
  bevel(g,iron,0,-15,-133,52,66,59,6);
  for(const i of signs){
   box(g,steel,i*24,9,-71,4,5,213);
   rod(schaft,iron,[i*25,4,40],[i*27,-9,202],6);
   box(g,K,i*26,-6,34,7,36,16);
   for(const z of [30,-57,-155])screw(g,i*27,-13,z,4);
   for(let j=0;j<9;j++)box(g,0x444b50,i*27,-7,-175-14*j,4,42,6,-.21);
   wear(g,i*27,-27,-120,61,73);
  }
  bevel(schaft,K,0,-39,207,57,115,23,11);
  for(let j=0;j<9;j++)box(schaft,iron,0,-83+11*j,219,39,4,2);
  bevel(g,coal,0,-4,-237,54,60,141,13);
  barrel(g,steel,28,-281,13,23);lauf(a.lauf=group(g),6,292,374,13);
  const diopter=a.mechanik=group(g);diopter.name='Trommelvisier';
  box(diopter,coal,0,28,-304,14,39,21);
  group(diopter,0,57,-303).name='Korn';
  group(diopter,0,57,22).name='Kimme';
  lochkranz(diopter,57,-303,3,14);box(diopter,red,0,47,-304,4,13,5);
  bevel(diopter,iron,0,36,14,36,24,26,5);lochkranz(diopter,57,22,4,12);
  schlitten(a,25,13,-86,68);
  a.charger=group(g);a.charger.name='Spannhebel';
  rod(a.charger,steel,[-14,28,-225],[-43,26,-225],5);
  oval(a.charger,coal,-43,27,-224,9,9,17);box(a.charger,red,-50,29,-221,4,7,10);
  magazin(a,witness,30,-132,169,42,.39);
  schild(a,'MP5  /  30',27.6,-9,-67,78,13);
  Object.assign(a,{front:374,height:6,sight:57,off:[-17,-34,-235]});
 }
}
function lang(a,{witness,ironSights}){
 const g=a.body,swiss=a.id==='sg550',c=swiss?lack:wood,len=swiss?623:567;
 const frame=swiss?iron:blau,sch=a.serieSchaft=group(g);sch.name='Serienschaft';
 bevel(g,frame,0,1,-77,56,70,277,9);
 bevel(g,coal,0,25,-78,49,28,273,11);
 barrel(g,iron,14,-288,16,208);
 lauf(a.lauf=group(g),7,257,len,12);
 for(const i of signs){
  box(g,steel,28*i,13,-68,3,4,229);
  for(const z of [33,-68,-132,-191])screw(g,29*i,-11,z);
  wear(g,i*28.6,-13,-122,164,317);
  if(swiss){
   rod(sch,c,[13*i,8,32],[18*i,4,259],16);
   rod(sch,c,[14*i,-17,54],[18*i,-67,259],10);
   box(g,coal,19*i,3,65,9,44,15);
   cyl(g,nickel,23*i,2,66,9,8,0,0,PI/2);
  }else{
   for(let n=0;n<4;n++)streak(sch,leather,26*i,-15-n*6,214,78-n*8,1.6,.14);
   for(let n=0;n<4;n++)streak(g,0xc88641,28.7*i,-8-n*7,-280,112-n*13,2,-.067);
  }
 }
 if(swiss){
  bevel(sch,lack,0,-6,60,61,59,31,8);
  for(const i of signs){
   screw(sch,31*i,-7,61,7);
   rod(sch,lack,[17*i,4,211],[17*i,-53,225],8);
  }
  bevel(sch,K,0,-33,260,49,106,29,9);box(sch,iron,0,-35,277,46,84,7);
  bevel(g,lack,0,1,-317,61,62,231,12);
  for(const i of signs)for(let j=0;j<13;j++){
   box(g,coal,30.5*i,14,-220-j*16,3,10,11);
   box(g,iron,31*i,-12,-223-j*16,2,24,5,-.17);
  }
  for(let j=0;j<5;j++)barrel(a.lauf,coal,7,-len+12+j*9,18,6);
  for(let j=0;j<15;j++)box(g,steel,0,41,30-j*13,34,6,8);
  const diopter=a.mechanik=group(g);diopter.name='Klappdiopter';
  group(diopter,0,67,-451).name='Korn';group(diopter,0,67,33).name='Kimme';
  box(diopter,coal,0,34,-451,20,46,23);lochkranz(diopter,67,-451,2,12);
  box(diopter,iron,0,43,26,32,28,24);lochkranz(diopter,67,33,3,13);
  for(const i of signs)box(diopter,white,i*13,67,37,4,6,2);
  box(diopter,red,0,59,-449,3.5,14,4);
  magazin(a,witness,20,-132,147,63,.224,0x70634b);
  for(const i of signs)for(const y of [-42,-93])box(a.mag,haut,i*19,y,21,10,18,15);
  schild(a,'SG   550',29.3,1,-84,92,15);
 }else{
  form(sch,wood,[[45,-9,24,31],[79,-9,25,32],[116,-15,23,27],[149,-15,25,29],
   [201,-23,26,37],[252,-30,26,45],[273,-34,26,48]]);
  barrel(g,iron,20,-72,21,258);
  bevel(sch,leather,0,-34,274,52,95,14,11);
  for(const z of [68,83])bevel(sch,coal,0,-13,z,54,69,9,9);
  bevel(g,c,0,-5,-280,57,52,147,10);barrel(g,0xae6640,29,-279,21,132);
  for(const z of [-347,-214])bevel(g,coal,0,2,z,59,74,12,13);
  barrel(g,iron,34,-387,10,84);box(g,blau,0,23,-419,21,36,21,.32);
  box(g,iron,0,30,-504,13,49,13,.16);
  box(g,iron,0,36,-156,29,25,133);
  ironSights(g,-118,-509,62);
  for(const i of signs){
   box(g,coal,14*i,53,-508,4,23,13);
   box(g,iron,8*i,43,-508,16,6,13);
  }
  box(a.lauf,K,0,8,-len+14,31,30,20,-.39);
  magazin(a,witness,30,-132,192,68,.694,coal);
  schild(a,'A K M   /   47',29.3,1,-75,99,13,'#ffe3ae');
 }
 schlitten(a,29,7,-73,83);
 Object.assign(a,{front:len,height:7,sight:swiss?67:62,off:[-18,-36,swiss?-332:-288]});
}
function schwer(a,{witness,scope,ironSights}){
 const g=a.body,rail=a.returning=group(g);rail.name='Rücklauf';
 bevel(g,0x514d44,0,-1,-117,78,90,405,15);
 const heck=a.serieSchaft=group(g);heck.name='Serienschaft';
 bevel(heck,blau,0,-7,173,71,83,216,14);bevel(heck,K,0,-23,286,78,128,36,13);
 bevel(heck,iron,0,28,184,61,42,153,7);
 // Sichtbare Wangenauflage, wenn die hohe Optik abgenommen ist.
 bevel(heck,coal,0,49,192,54,6,112,3);
 for(let j=0;j<9;j++){
  const z=148+j*10;
  box(heck,iron,0,53,z,49,2,5);
  for(const i of signs)box(heck,steel,i*25,51,z,3,3,5);
 }
 for(const i of signs)box(heck,brass,18*i,51,123,4,3,26);
 box(heck,K,0,51,121,27,4,17);box(heck,steel,0,54,121,14,1.5,3);
 for(let i=0;i<22;i++)box(g,coal,0,49,66-i*16,43,8,10);
 for(const i of signs){
  box(g,steel,39*i,18,-97,3,4,351);
  for(let j=0;j<7;j++)screw(g,i*41,-18,45-j*51,4);
  wear(g,i*39.6,14,-77,231,176);
  for(let j=0;j<5;j++)box(g,K,40*i,-5,-190-24*j,4,17,12,.17);
 }
 bevel(g,haut,0,1,-451,70,80,275,12);
 for(let j=0;j<11;j++)for(const i of signs){
  box(g,K,35*i,7,-327-j*23,3,23,15,-.24);
  box(g,iron,35*i,-14,-328-j*23,3,6,15);
 }
 for(const i of signs){
  const leg=group(g,36*i,-27,-528);(a.bipod??=[]).push(leg);
  bevel(leg,iron,-14*i,7,0,39,29,18,4);
  leg.name='Stützfuss';rod(leg,coal,[0,0,0],[0,0,-197],7);
  rod(leg,steel,[0,0,-160],[0,0,-240],5);
  box(leg,coal,0,0,-241,24,16,17);screw(g,39*i,-25,-528,10);
 }
 lauf(rail,6,534,922,22);barrel(rail,K,6,-625,26,58);
 const brake=a.muzzleBrake=group(rail);brake.name='Mündungsbremse';
 for(const i of signs)for(let j=0;j<4;j++){
  box(brake,coal,27*i,6,-856-j*22,23,54,10,.1,.42*i);box(brake,steel,29*i,29,-858-j*22,20,4,12,0,.42*i);
 }
 for(const k of [-842,-928])bevel(brake,coal,0,6,k,81,62,13,11);
 barrel(brake,K,6,-936,18,4);
 const halte=a.muzzleLock=group(rail);halte.name='Dämpferaufnahme';
 barrel(halte,iron,6,-890,24,92);
 for(const z of [-852,-862,-872,-925])barrel(halte,coal,6,z,26,5);
 schlitten(a,40,5,-57,129);
 const optic=a.scope=group(g);optic.name='Fernrohr';
 for(const z of [31,-149]){
  bevel(optic,K,0,60,z,41,25,26,5);
  bevel(optic,iron,0,40,z,32,21,29,4);
 }
 a.knob=scope(optic,101,-57,257);
 for(let i=0;i<4;i++)ring(optic,i?iron:brass,0,101,-188-i*8,37,6);
 const mech=a.mechanik=group(g);mech.name='Klappleiter';
 bevel(mech,iron,0,57,-28,38,23,12,5);
 bevel(mech,coal,0,40,-28,29,17,15,3);
 bevel(mech,iron,0,40,-578,20,67,18,4);
 bevel(mech,coal,0,66,-578,33,8,13,3);
 for(const k of signs){
  box(mech,steel,15*k,72,-578,4,24,19);
  screw(mech,20*k,56,-28,4);
 }
 ironSights(mech,-28,-578,81);
 magazin(a,witness,5,-126,141,115,.025,0x5b5649);
 schild(a,'M82   /   05',40,3,-141,111,18,'#ffdf9b');
 Object.assign(a,{front:937,height:6,sight:101,off:[-22,-56,-361]});
}
function granul(a,{ironSights,stock}){
 const g=a.body;
 stock(g,'gl');bevel(g,iron,0,-5,-38,67,72,171,14);
 const h=a.hinge=group(g,0,-28,-148);h.name='Kipplauf';
 barrel(h,coal,35,-119,38,328);barrel(h,K,35,38,32,18);
 barrel(h,blau,35,-277,39,24);barrel(h,K,35,-291,29,4);
 // Die Holzschale und das Korn kippen zusammen mit dem Rohr.
 form(h,wood,[[-222,12,26,17],[-209,12,39,26],[-181,10,42,29],[-57,10,42,28],[-23,11,39,23],[-17,13,28,18]])
 for(const i of signs){
  for(let j=0;j<3;j++)box(h,leather,42*i,6+6*j,-114,2,2,126,.02*j)
  screw(h,42*i,10,-166,4)
  // Leiterseiten ausserhalb der offenen Visierlinie.
  rod(g,coal,[22*i,41,19],[22*i,94,16],3.5)
  for(let j=0;j<5;j++)box(g,steel,22*i,52+j*9,16,8,2,5)
 }
 for(const i of signs){screw(g,36*i,-22,-143,12);box(g,steel,32*i,-21,-123,12,34,65);}
 const latch=a.release=group(g,0,24,-48);latch.name='Entriegelung';
 rod(latch,iron,[0,0,0],[-44,9,0],7);
 bevel(g,coal,0,45,21,32,34,16,6);
 // ironSights erwartet Gehäusekoordinaten. Die inverse Scharniertranslation
 // erhält den geschlossenen Kornanker (0, 104, -218) im Kipplauf.
 const basis=group(h,0,-h.position.y,-h.position.z);
 a.korn=ironSights(g,24,-366,76,basis);
 bevel(h,iron,0,82,-218,16,28,17,4);
 a.payload=group(h);a.payload.name='Wurfpatrone';
 barrel(a.payload,brass,0,0,26,69);barrel(a.payload,nickel,0,37,28,6);barrel(a.payload,rot,0,-44,23,23);
 barrel(a.payload,K,0,41,9,2);
 a.spent=group(h);a.spent.name='Leerhülse';
 barrel(a.spent,brass,0,0,26,58);barrel(a.spent,coal,0,28,27,8);
 schild(a,'SATZ   /   40',34.5,3,-44,88,16);
 Object.assign(a,{front:440,height:7,sight:76,off:[-24,-43,-286]});
}
// Der hintere Trichter hat auch innen eine eigene Oberfläche.
// Die Vorderkante schliesst erst hinter der beweglichen Ladeschale an.
function trichter(g){
 const rand=[[328,62,lack],[348,62,iron],[395,85,lack],[402,89,coal],
  [414,89,steel],[414,78,iron],[400,79,coal],[339,50,K]]
 for(let j=0;j<24;j++){
  const ecke=(i,k)=>{
   const [z,r]=rand[k],phi=2*PI*i/24
   return [r*Math.cos(phi),25+r*Math.sin(phi),z]
  }
  for(let k=0;k<rand.length-1;k++)
   facette(g,rand[k][2],ecke(j,k),ecke(j+1,k),ecke(j+1,k+1),ecke(j,k+1))
 }
 barrel(g,K,25,334,59,12)
}
function rohr(a,{ironSights}){
 const g=a.body;
 // Der Mittelteil bleibt oben wirklich offen. Auch die Spannringe und der
 // Unterzug dürfen die lichte Ladebahn (x ±58, z 1 … 327) nicht schneiden.
 barrel(g,lack,25,-448,35,211);
 form(g,iron,[[-365,25,34,34],[-333,25,43,43],[-141,25,43,43],[-109,25,62,62]]);
 barrel(g,lack,25,-55,62,111);
 for(let j=0;j<14;j++){
  const phi=2*PI*j/14
  box(g,j%2?wood:0x99512b,45*Math.cos(phi),25+45*Math.sin(phi),-236,9,20,198,0,0,phi)
 }
 trichter(g);
 const schale=group(g);schale.name='Ladeschale';
 for(let j=0;j<8;j++){
  const phi=(j+.5)*PI/8;
  box(schale,j%2?lack:0x49563e,61*Math.cos(phi),25-61*Math.sin(phi),164,8,25,329,0,0,-phi);
 }
 for(const i of signs){
  box(schale,lack,i*62,49,164,8,61,329);
  box(schale,steel,i*63,80,164,10,5,329);
  for(const z of [44,134,231,251,267]){
   box(schale,z===231||z===251?blau:coal,i*68,46,z,6,66,11);
   screw(schale,i*71,32,z);
  }
 }
 const lift=a.lift=group(g);lift.name='Ladesattel';
 for(const z of [78,209]){
  box(lift,iron,0,-26,z,57,4,14);
  for(const i of signs)box(lift,steel,32*i,-16,z,23,4,14,0,0,.65*i);
 }
 for(const i of signs)box(lift,coal,19*i,-29,144,9,3,155);
 a.guides=[];
 for(const z of [78,209]){
  const rail=group(g,0,-32,z);rail.name='Hubführung';
  box(rail,steel,0,.5,0,19,1,8);a.guides.push(rail);
 }
 for(const [z,r] of [[-548,43],[-512,38],[-427,40],[-321,52],[-155,52],[337,65]]){
  barrel(g,coal,25,z,r,16);barrel(g,steel,25,z-5,r+1,3);
 }
 for(const z of [-491,-473])barrel(g,gelb,25,z,36,7);
 barrel(g,K,25,-557,32,5);
 bevel(g,coal,0,-32,-234,67,74,64,11);
 bevel(g,iron,0,-68,-236,56,73,49,8);bevel(g,K,0,-64,118,93,51,263,12);
 for(const i of signs){
  for(const z of [-321,-155])screw(g,52*i,25,z,4);
  box(g,blau,54*i,61,-93,28,19,127);
  rod(g,iron,[38*i,57,-44],[23*i,102,-44],9);
 }
 bevel(g,coal,0,99,-44,75,13,67,5);
 for(const i of signs)box(g,blau,39*i,133,-36,8,67,34);
 box(g,coal,0,168,-36,84,9,37);box(g,steel,0,170,-38,86,4,42);
 const notch=a.mechanik=group(g);notch.name='Sichtfenster';
 ironSights(notch,-36,-427,134);
 bevel(notch,iron,0,94,-427,14,67,19,4);
 bevel(notch,iron,0,111,-36,32,20,19,4);
 const rest=a.leerhuelse=group(g);rest.name='Leerer Ladungsträger';rest.visible=false;
 barrel(rest,iron,0,0,48,24);barrel(rest,gelb,0,7,49,5);
 for(const s of signs)barrel(rest,K,0,12*s,40,2);
 const cartridge=a.payload=group(g);cartridge.name='Ladekörper';
 barrel(cartridge,haut,0,0,49,243);barrel(cartridge,gelb,0,90,52,22);barrel(cartridge,iron,0,-108,52,22);
 barrel(cartridge,K,0,125,48,13);oval(cartridge,blau,0,0,-118,36,36,44);
 const hatch=a.hatch=group(g,70,91,164);hatch.name='Ladeluke';
 bevel(hatch,blau,-70,0,0,136,15,326,6);
 box(hatch,steel,-70,8,0,93,2,267);
 box(hatch,lack,-70,10,0,87,3,260);
 for(const z of [-139,139])box(hatch,gelb,-70,9,z,128,4,10);
 for(const z of [-121,121]){
  barrel(g,iron,91,164+z,8,56,70);
  box(g,coal,70,78,164+z,14,24,21);
 }
 for(const z of [-44,44])box(hatch,iron,-126,31,z,14,50,9);
 barrel(hatch,coal,54,0,9,98,-126);
 barrel(hatch,gelb,54,0,10,51,-126);
 for(let i=0;i<5;i++)box(hatch,coal,-71,13,-65+20*i,53,3,8);
 legend(hatch,'R 17   /   AUF',-70,12,80,76,19,0,-PI/2,'#fff0bd');
 schild(a,'R 17   /   FREI',64,25,-54,96,23,'#ffdf76');
 Object.assign(a,{front:558,height:25,sight:134,off:[-21,-74,-234]});
}
function taser(a,{ironSights}){
 const g=a.body;
 // Gewölbter Rücken und abgesetzter Kartuschenschuh. Die Front
 // wird beim Nachladen zusammen mit den Kontakten herausgezogen.
 form(g,gelb,[[-119,8,28,32],[-96,6,28,34],[-77,5,27,34],
  [-52,6,26,31],[-29,3,25,35],[-5,1,26,40],[14,3,24,36],[26,7,21,27]]);
 form(g,blau,[[-94,25,20,13],[-68,30,24,12],[-14,31,23,12],[12,30,21,11],[24,28,17,6]]);
 bevel(g,K,0,8,-104,61,71,25,11);
 for(const i of signs){
  rod(g,coal,[i*24,11,11],[i*27,15,-66],5);
  for(let j=0;j<4;j++)box(g,iron,i*26,23,-38-j*9,4,15,4,.29);
  screw(g,i*27,-10,-79);
  screw(g,i*25,-14,5);
  cyl(g,coal,25*i,11,8,8,8,0,0,PI/2);
  box(g,gelb,29*i,14,7,4,5,13,.27);
 }
 const m=a.payload=group(g);m.name='Doppelkartusche';
 form(m,coal,[[-29,0,34,37],[-20,0,36,39],[15,0,34,36],[27,0,29,32]]);
 bevel(m,K,0,0,-27,71,74,8,12);
 for(const i of signs){
  barrel(m,steel,0,-30,11,10,i*14);barrel(m,K,0,-34,7,5,i*14);
  bevel(m,gelb,34*i,0,-4,6,21,26,3);
  for(const y of [-23,23])bevel(m,iron,14*i,y,-32,21,12,4,3);
 }
 a.charge=group(g);a.charge.name='Ladeanzeige';
 bevel(g,K,0,6,27,44,28,6,5);
 for(let j=0;j<4;j++)box(a.charge,see,-12+8*j,6,31,5,12,3);
 a.probe=group(m);a.probe.name='Kontakte';
 for(const i of signs)barrel(a.probe,nickel,0,-38,4,12,i*14);
 ironSights(g,14,-110,53);
 schild(a,'X26',26,0,-17,33,11,'#262724');
 Object.assign(a,{front:174,height:8,sight:53,off:[-24,-60,-37]});
}
export const ausgabe={quad:vierdruck,gatling:dauerfeuer,mp5:darstellung,uzi:darstellung,sg550:lang,akm:lang,m82:schwer,gl:granul,rocket:rohr,taser};
