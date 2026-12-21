// Die Druckerei hinterlässt ihre Spuren auch an den Werkzeugen. Alle Gelenke
// liegen im lokalen Koordinatensystem des Beschlags, der sie trägt.
import {PI,K,coal,iron,steel,nickel,white,red,rust,brass,wood,leather,orange,
  group,box,oval,cyl,barrel,rod,ring,bevel,screw,legend,wear,streak} from './arms-mesh.js';

const teal=0x36d2b9,blue=0x214063,ink=0x063333,cyan=0x08cbe8,pink=0xef1765,yellow=0xfacb32;
const sides=[-1,1];
function hinge(parent,name,...pos){
  const p=group(parent,...pos);p.name=name;return p;
}
function band(g,c,y,z,r,n){
  for(let i=0;i<n;i++)barrel(g,c,y,z-6*i,r,3);
}
function pin(g,y,z,span,r){
  cyl(g,iron,0,y,z,r,2*span,0,0,PI/2);
  for(const side of sides)screw(g,side*span,y,z,r*.65);
}
function caseEnd(g,x,y,z,r){
  barrel(g,brass,y,z,r,7,x);
  barrel(g,leather,y,z+3,r*.64,2,x);
  barrel(g,nickel,y,z+4,r*.37,2,x);
}
function walnut(g,y,z,length,w){
  bevel(g,wood,0,y,z,w,46,length,11);
  for(const side of sides){
    const x=side*(w*.5+.15);
    for(let i=0;i<5;i++)streak(g,i%2?leather:0xce7b42,x,y+7-i*3,
      z-5+12*Math.cos(i),length*(.56+i*.043),1.8,.035*i-.05);
    wear(g,x,y+9,z,length*.81,27+side,0xc87b47,0xf2c188);
  }
}
function double(a,{stock,ironSights}){
  const g=a.body;
  stock(g,'pump');
  bevel(g,steel,0,-3,-13,69,58,106,10);
  bevel(g,iron,0,-17,-66,64,32,57,6);
  bevel(g,coal,0,3,-59,66,43,15,7);
  const hingeZ=-147;
  a.break=hinge(g,'Kipplauf',0,-24,hingeZ);
  const tubes=group(a.break,0,0,54);
  bevel(tubes,iron,0,7,-35,54,24,49);
  pin(g,-24,hingeZ,37,10);
  a.shells=[];a.incoming=[];
  for(const side of sides){
    const x=side*16;
    barrel(tubes,iron,31,-194,16,451,x);
    barrel(tubes,coal,31,-263,15.5,366,x);
    barrel(tubes,nickel,31,-435,16.4,6,x);
    barrel(tubes,K,31,-446,12.9,2,x);
    barrel(tubes,steel,31,17,17,33,x);
    barrel(tubes,K,31,34,13.8,2.6,x);
    const shell=hinge(tubes,'Patrone-'+side,x,31,35);
    caseEnd(shell,0,0,1,12);
    const primer=hinge(shell,'Schlagstelle-'+side);
    barrel(primer,K,0,7,2.85,1.7);
    const fresh=hinge(tubes,'Schrotladung-'+side,x,31,35);
    barrel(fresh,red,0,27,11,56);caseEnd(fresh,0,0,57,12);
    band(fresh,rust,0,15,11.3,2);
    a.shells.push({shell,primer});a.incoming.push(fresh);
    const x1=side*35;
    bevel(g,brass,x1,-3,-10,3,29,72,1);
    box(g,leather,x1+side,-3,-10,3,23,65);
    for(let j=0;j<4;j++){
      const z=-35+16*j;
      cyl(g,brass,x1+side*3,-3,z,4.5,1.8,0,0,PI/2);
      box(g,nickel,x1+side*4,-3,z,1,1.3,13,.54);
    }
    wear(g,side*34.8,14,-12,68,232+side);
    box(tubes,steel,side*17,46,-195,2,1,365);
  }
  walnut(tubes,7,-159,210,58);
  for(let n=0;n<12;n++)for(const side of sides)box(tubes,leather,side*29,5,-97-10*n,2,17,4,.38);
  box(tubes,coal,0,44,-209,9,7,463);
  for(let j=0;j<20;j++)box(tubes,steel,0,48,-9-j*22,8,1,1.6);
  oval(tubes,red,0,53,-430,4.7,5.5,6);
  a.release=hinge(g,'Laufverschluss',0,26,-23);
  cyl(a.release,brass,0,0,0,10,7);bevel(a.release,coal,0,2,24,14,6,51,2);
  for(let i=0;i<5;i++)box(a.release,steel,0,6,25+i*5,15,2,2);
  legend(tubes,'SCHLUSSSTRICH   /   12',-32.34,29,-15,85,12,-PI/2);
  ironSights(g,6,-521,47);
  box(g,coal,0,31,-519,13,16,18);
  Object.assign(a,{sight:47,front:539,height:7,off:[-24,-45,-256]});
}
function lmg(a,{stock,ironSights,witness}){
  const g=a.body,olive=0x53644b;
  stock(g,'lmg');
  bevel(g,coal,0,-4,-98,71,68,291,8);
  bevel(g,olive,0,-5,-105,73,51,265,6);
  for(const side of sides){
    for(let j=0;j<5;j++)screw(g,side*37,-9,11-j*52,4.2);
    wear(g,side*37,11,-116,204,83+side);
    box(g,iron,side*37,-12,-146,3,6,93);
  }
  barrel(g,iron,4,-406,19,417);
  band(g,coal,4,-487,23,15);band(g,nickel,4,-577,22,2);
  barrel(g,K,4,-612,24,48);
  for(let i=0;i<4;i++)barrel(g,iron,4,-598-i*10,25,5);
  bevel(g,olive,0,-6,-351,64,71,220,12);
  for(const side of sides){
    for(let j=0;j<10;j++){
      box(g,K,32*side,5,-267-j*18,3,18,11,-.22);
      box(g,K,14*side,30,-267-j*18,15,3,12);
    }
    rod(g,coal,[side*21,-27,-459],[side*34,-63,-247],9);
    rod(g,iron,[side*21,-29,-459],[side*41,-60,-285],7);
    bevel(g,K,side*37,-61,-251,22,25,38);
  }
  const lid=a.lid=hinge(g,'Gurtdeckel',0,27,-218);
  bevel(lid,iron,0,7,109,76,24,220,8);
  bevel(lid,olive,0,19,116,53,7,171,3);
  for(let i=0;i<11;i++)box(lid,coal,0,23,39+i*11,37,4,5);
  pin(g,29,-217,42,7);
  box(lid,yellow,0,23,182,43,3,9);
  box(lid,K,0,24,193,43,3,8);
  legend(lid,'DAUERAUFTRAG',-38.2,7,120,139,13,-PI/2);
  const boxMag=a.bin=hinge(g,'Gurtkasten',-62,-85,-125);
  bevel(boxMag,olive,0,0,0,93,126,105,9);
  for(const k of [-49,48])bevel(boxMag,coal,0,k,0,99,12,109,4);
  for(const k of [-36,-14,9,32])box(boxMag,iron,-47,0,k,4,88,8);
  box(boxMag,coal,0,3,53,75,80,4);
  a.binLabels=[60,90].map(n=>legend(boxMag,String(n),12,16,56,34,32,0,0,'#efcd65'));
  a.links=witness(boxMag,90,-48,39,18,80,15);
  a.links.parent.rotation.y=PI/2;a.links.parent.position.set(-19,39,56);
  a.feed=hinge(g,'Gurtzuführung',-22,20,-123);
  a.belt=[];
  for(let i=0;i<7;i++){
    const link=hinge(a.feed,'Gurtglied-'+i);
    barrel(link,brass,0,4,6,51);barrel(link,nickel,0,29,6.6,3);
    oval(link,0xc67738,0,0,-28,5.6,5.6,11);
    barrel(link,coal,0,8,7,8);
    a.belt.push(link);
  }
  a.handle=hinge(g,'Zugstange');
  rod(a.handle,steel,[30,4,-133],[72,4,-133],6);
  barrel(a.handle,coal,4,-127,9,31,68);
  bevel(g,coal,0,39,-489,22,64,24,7);bevel(g,coal,0,47,24,33,34,19,4);
  ironSights(g,24,-489,76);
  Object.assign(a,{front:636,height:4,sight:76,off:[-23,-48,-311]});
}
function lever(a,{stock,ironSights,witness}){
  const g=a.body;
  stock(g,'rifle');
  bevel(g,leather,0,-15,-55,51,44,198);
  bevel(g,brass,0,-2,-61,55,59,171,10);
  bevel(g,iron,0,22,-61,41,16,170,5);
  for(const side of sides){
    for(let j=0;j<3;j++)screw(g,side*28,-3,9-j*69,4);
    wear(g,side*27.7,11,-71,105,294+side,0x996332,white);
  }
  barrel(g,coal,14,-353,14,473);
  barrel(g,iron,-15,-358,12,426);
  band(g,brass,14,-535,15,2);band(g,brass,-15,-539,14,2);
  walnut(g,-11,-273,227,49);
  for(const z of [-172,-370])bevel(g,coal,0,-3,z,54,60,12,12);
  const latch=a.loop=hinge(g,'Unterhebel',0,-27,-76);
  const outline=[[-1,0],[-37,14],[-38,46],[-98,53],[-105,75],[-101,117],[-73,123],[-45,106],[-29,81],[-21,65]];
  for(let i=1;i<outline.length;i++)rod(latch,i>4?leather:iron,[0,...outline[i-1]],[0,...outline[i]],7);
  rod(latch,brass,[0,-100,68],[0,-97,109],8);
  pin(g,-27,-76,26,6);
  const bolt=a.breech=hinge(g,'Blockverschluss');
  bevel(bolt,steel,0,19,-30,33,27,119,5);
  for(let i=0;i<5;i++)box(bolt,K,0,33,-20+i*6,22,2,2);
  const hammer=a.dog=hinge(g,'Spannhahn',0,9,28);
  rod(hammer,iron,[0,0,0],[0,23,16],7);bevel(hammer,steel,0,22,17,12,8,23,2);
  a.trap=hinge(g,'Ladeklappe',-28,4,-97);
  box(a.trap,coal,0,-7,0,3,14,53);box(a.trap,iron,-2,-7,-4,2,9,42);
  const round=a.cartridge=hinge(g,'Gewehrpatrone');
  barrel(round,brass,0,0,6.7,43);caseEnd(round,0,0,21,7);oval(round,0xd37835,0,0,-25,6,6,11);
  const gauge=group(g,0,-14,-462);gauge.rotation.x=PI/2;
  a.stockRounds=witness(gauge,9,-12,43,0,86,12);
  legend(g,'NACHTRAG',-25,-6,-254,119,17,-PI/2);
  ironSights(g,-13,-563,48);box(g,coal,0,30,-563,10,17,21);
  Object.assign(a,{front:590,height:14,sight:48,off:[-18,-42,-269]});
}
function compact(a,{ironSights,feed}){
  const g=a.body,slide=a.slide=group(g);
  bevel(g,blue,0,-14,-48,38,27,152,6);
  barrel(g,coal,8,-64,10,164);band(g,nickel,8,-133,11,2);
  bevel(slide,steel,0,9,-52,39,33,166,8);
  bevel(slide,blue,0,9,-33,41,26,124,4);
  box(slide,nickel,0,26,-43,26,3,123);
  box(slide,K,0,28,-54,19,2,51);
  box(slide,iron,0,29,-58,15,2,39);
  for(const side of sides){
    for(let n=0;n<6;n++)box(slide,iron,side*21,10,22-6*n,3,21,3,-.36);
    for(let n=0;n<4;n++)box(slide,teal,side*21,11,-73-6*n,2,18,3,-.29);
    box(slide,teal,side*20.5,17,-41,2,2,42);
    wear(slide,side*21,9,-42,38,71+side);
    screw(g,side*20,-14,-20);
  }
  bevel(slide,K,0,9,32,30,23,6);
  barrel(slide,nickel,11,36,7,3);barrel(slide,teal,11,38,4,2);
  legend(slide,'KLEINGEDRUCKTES',-21.42,6,-42,51,9,-PI/2);
  ironSights(slide,17,-122,40);
  a.mag=group(g,0,-107,17);
  bevel(a.mag,iron,0,45,0,27,88,36);
  bevel(a.mag,blue,0,-6,0,39,12,49,4);
  box(a.mag,teal,0,-6,25,25,4,4);
  feed(a,true);
  Object.assign(a,{front:147,height:8,sight:40,off:[-28,-72,-19],magHome:[0,-107,17],magHold:[-12,-5,0]});
}
function paint(a,{ironSights}){
  const g=a.body;
  bevel(g,ink,0,-6,-22,64,71,107,12);
  for(const side of sides){
    box(g,teal,side*32,-2,-24,4,29,77);
    for(let i=0;i<3;i++)box(g,[cyan,pink,yellow][i],side*34.5,1,-44+i*21,2,20,11,.13);
    screw(g,side*33,21,-57);
  }
  bevel(g,iron,0,42,-127,39,17,207,6);
  bevel(g,teal,0,47,-112,36,10,174,4);
  for(let j=0;j<10;j++)box(g,coal,0,53,-51-j*13,26,3,5);
  barrel(g,iron,12,-262,34,123);
  barrel(g,ink,12,-326,35,35);
  for(let j=0;j<3;j++)barrel(g,[yellow,pink,cyan][j],12,-302-9*j,36,5);
  barrel(g,coal,12,-353,29,25);barrel(g,K,12,-366,23,3);
  ring(g,cyan,0,12,-367,23,2);
  bevel(g,ink,0,-27,-249,52,43,87,9);
  for(let j=0;j<6;j++)box(g,teal,-26,-26,-221-11*j,3,33,5,.16);
  const carrier=a.carrier=hinge(g,'Schwenkarm',-29,-35,-69);
  pin(g,-35,-69,37,7);
  rod(carrier,steel,[0,0,0],[25,14,-14],8);
  const drum=a.drum=hinge(carrier,'Kapselrad',29,22,-66);
  barrel(drum,coal,0,0,52,118);barrel(drum,teal,0,48,54,10);barrel(drum,iron,0,-52,54,13);
  barrel(drum,ink,0,59,51,3);barrel(drum,nickel,0,62,12,6);
  a.capsules=[];a.holes=[];
  for(let n=0;n<9;n++){
    const angle=n*PI/3,x=31*Math.sin(angle),y=31*Math.cos(angle),c=[cyan,pink,yellow][n%3];
    const hole=hinge(drum,'Kapselplatz-'+n,x,y,60);barrel(hole,K,0,0,16,6);a.holes.push(hole);
    const capsule=hinge(drum,'Farbkapsel-'+n,x,y,61);
    barrel(capsule,c,0,0,13,11);barrel(capsule,white,0,5,7,4);barrel(capsule,c,0,8,4,2);
    const panel=group(capsule);panel.rotation.z=-angle;
    box(panel,c,0,20,-61,16,4,80);
    a.capsules.push(capsule);
  }
  const loader=a.refill=hinge(carrier,'Kapselkranz',29,22,57);
  barrel(loader,iron,0,0,44,12);barrel(loader,pink,0,5,35,7);
  a.refills=[];
  for(let n=0;n<9;n++){
    const c=[cyan,pink,yellow][n%3],tube=hinge(loader,'Reserve-'+n,31*Math.sin(n*PI/3),31*Math.cos(n*PI/3),-36);
    barrel(tube,c,0,0,11,63);barrel(tube,white,0,-14,12,5);a.refills.push(tube);
  }
  ironSights(g,10,-318,71);
  box(g,ink,0,44,10,38,36,22);box(g,coal,0,49,-318,15,28,18);
  legend(g,'BLINDDRUCK',-34.2,-21,-19,75,14,-PI/2);
  a.paintLabels=[4,6,9].map(n=>legend(g,'0'+n,0,-2,33,33,20,0,0,'#37d9da'));
  Object.assign(a,{front:367,height:12,sight:71,off:[-25,-51,-253]});
}
function nail(a,{ironSights,witness}){
  const g=a.body;
  bevel(g,yellow,0,3,-53,76,80,177,12);
  bevel(g,coal,0,-5,32,65,63,21,9);
  barrel(g,iron,10,-179,24,212);
  barrel(g,yellow,10,-189,30,103);
  band(g,coal,10,-223,32,5);
  barrel(g,steel,10,-284,18,77);
  const nose=a.nose=hinge(g,'Sicherungsnase');
  for(const side of sides){
    rod(nose,iron,[side*18,-2,-253],[side*18,-2,-342],6);
    for(let j=0;j<6;j++)box(g,coal,side*38,18,-33-j*13,3,23,7,-.27);
    for(let j=0;j<4;j++)box(g,coal,side*38,-11,-77-j*14,3,18,6,-.54);
    screw(g,side*38,8,19,5);wear(g,side*38.2,-20,-86,89,180+side,orange,nickel);
  }
  barrel(nose,coal,10,-342,22,12);barrel(nose,K,10,-349,14,3);
  const rail=a.rail=hinge(g,'Nagelschiene',0,-85,-167);
  bevel(rail,steel,0,0,0,37,128,88,6);
  bevel(rail,coal,0,-65,0,43,16,93,5);
  box(rail,yellow,-20,-53,0,3,11,77);
  a.nails=witness(rail,22,-19,53,0,96,53,true);
  const catchPart=a.catch=hinge(rail,'Vorschub',-24,-48,34);
  bevel(catchPart,orange,0,0,0,16,17,14,3);
  const dial=hinge(g,'Manometer',-30,20,36);
  dial.rotation.y=.28;
  barrel(dial,coal,0,0,26,14);barrel(dial,steel,0,8,24,4);barrel(dial,white,0,11,20,3);
  for(let i=0;i<=10;i++){
    const angle=-2.1+.42*i;
    box(dial,i>7?red:iron,16*Math.sin(angle),16*Math.cos(angle),13,2,i%2?4:7,2,0,0,-angle);
  }
  a.needle=hinge(dial,'Druckzeiger',0,0,14);
  box(a.needle,red,0,6,0,2.2,20,2);barrel(a.needle,K,0,1,4,2);
  const valve=a.valve=hinge(g,'Druckventil',-43,11,-109);
  cyl(valve,coal,0,0,0,12,25,0,0,PI/2);
  cyl(valve,orange,-11,0,0,15,9,0,0,PI/2);
  box(valve,white,-16,0,0,2,4,24);
  barrel(g,coal,-20,-69,16,138,37);
  legend(g,'LOCHER',-39,-8,-24,71,16,-PI/2,0,'#151822');
  box(g,coal,0,37,-271,14,37,17);
  ironSights(g,8,-271,60);
  Object.assign(a,{front:350,height:10,sight:60,off:[-24,-59,-143]});
}
function bar(a){
  const g=a.body;
  // Geschmiedeter Nageleisenkopf mit zweigeteilter Klaue an der Innenkurve.
  barrel(g,rust,-62,-212,15,676);
  bevel(g,red,0,-62,-192,26,28,599,6);
  for(const z of [-21,-190]){
    barrel(g,coal,-62,z,19,121);
    for(let n=0;n<11;n++)barrel(g,n%4===0?iron:K,-62,z+51-n*10,20,6);
    for(const s of sides)barrel(g,nickel,-62,z+s*58,20,6);
  }
  for(const side of sides){
    wear(g,side*13.2,-57,-361,188,side*62,0x892216,nickel);
    for(let j=0;j<9;j++)streak(g,j%2?iron:steel,side*13.2,-64+(j%3)*1.7,-417-j*8,24-j,2,.277);
  }
  const path=[[-62,-484],[-60,-543],[-54,-571],[-39,-591],[-12,-601],[9,-596],[24,-581],[31,-559]];
  for(let n=1;n<path.length;n++){
    const c=n<4?red:n===4?rust:iron;
    rod(g,c,[0,...path[n-1]],[0,...path[n]],15.5);
    oval(g,c,0,...path[n],15.5,15.5,15.5);
  }
  for(const side of sides){
    box(g,steel,side*9,35,-539,15,16,52,-.16,-side*.071);
    box(g,nickel,side*11,40,-511,15,9,16,-.31,-side*.071);
    box(g,K,side*11,44,-517,7,2,9,-.23);
  }
  bevel(g,iron,0,-62,131,32,26,42,6);
  box(g,steel,0,-68,166,41,13,36,.19);
  box(g,nickel,0,-72,184,44,7,13,.19);
  band(g,white,-62,-281,16,2);band(g,teal,-62,-257,17,4);
  legend(g,'SCHLAGZEILE',-13.42,-62,-347,124,14,-PI/2);
  Object.assign(a,{front:615,height:-62,sight:0,off:[-8,-64,-186]});
}
export const workshop={double,lmg,lever,compact,paint,nail,bar};
