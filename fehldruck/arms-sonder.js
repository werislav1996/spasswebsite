// Fünf Werkzeuge des Nachtdiensts. Alle Beschläge, Anzeigen und Verschlüsse
// hängen an ihren mechanischen Achsen. Die X-Achse verläuft quer zum Lauf.
import {PI,K,coal,iron,steel,nickel,white,red,rust,brass,leather,group,box,oval,cyl,barrel,rod,ring,bevel,screw,legend,wear} from './arms-mesh.js';

import {shieldWindow} from './arms-punkte.js';
const signal=0xff4b32,honey=0xeaa32c,petrol=0x136764,
 sea=0x5addc5,indigo=0x365578,blue=0x72cdf8,voltage=0xb775f1,purple=0x5e366e;
const part=(g,name,...p)=>{const o=group(g,...p);o.name=name;return o;};
function rim(g,x,y,z,r,c){
  barrel(g,coal,y,z,r+2,4,x);barrel(g,c,y,z+2,r,3,x);
  barrel(g,K,y,z+4,r*.59,2,x);ring(g,nickel,x,y,z+4,r*.79,.75);
}
function flare(a,{ironSights}){
  const g=a.body;
  bevel(g,coal,0,-10,-38,51,39,146,7);
  bevel(g,leather,0,-9,8,53,37,53,9);
  bevel(g,signal,0,18,8,52,53,45,8);
  bevel(g,K,0,16,31,40,32,7);
  rim(g,0,16,35,10,brass);
  const hammer=a.hammer=part(g,'Schlaghahn',0,18,34);
  rod(hammer,iron,[0,-4,0],[0,28,9],7);
  for(let j=0;j<4;j++)box(hammer,steel,0,21+j*3,16,14,2,5);
  const b=a.hinge=part(g,'Kipplauf',0,-6,-98);
  barrel(b,rust,27,-12,29,186);
  barrel(b,signal,27,-21,30,159);
  for(let j=0;j<3;j++)barrel(b,white,27,-49-j*12,31,6);
  for(const [z,r] of [[68,32],[-91,34],[-107,34]]){
    barrel(b,coal,27,z,r,11);barrel(b,steel,27,z+4,r+1,2);
  }
  barrel(b,K,27,-113,25,5);ring(b,nickel,0,27,-116,25,2);
  barrel(b,K,27,82,25,5);ring(b,brass,0,27,85,22,2);
  for(const s of [-1,1]){
    cyl(g,K,s*27,-7,-98,14,6,0,0,PI/2);screw(g,s*31,-7,-98);
    box(g,red,s*26,-13,-53,3,12,51);
    wear(b,30.1*s,27,12,79,14+s,rust,white);
  }
  legend(b,'LF  /  01',-30.35,27,13,76,22,-PI/2);
  const shell=a.signalRound=part(b,'Signalpatrone',0,27,83);
  barrel(shell,signal,0,-39,17,72);barrel(shell,brass,0,-5,18,15);
  barrel(shell,brass,0,3,20,4);barrel(shell,K,0,6,7,1);barrel(shell,nickel,0,7,4,1);
  const ringMark=a.blitz=part(b,'Blitzring',0,27,-25);barrel(ringMark,brass,0,0,31,13);
  ironSights(b,56,-86,70);
  Object.assign(a,{front:214,height:21,sight:64,off:[-29,-55,-53]});
}
function rivet(a,{ironSights,stock,feed}){
  const g=a.body;
  stock(g,'rivet');
  bevel(g,coal,0,-3,-89,67,57,257,11);
  bevel(g,honey,0,19,-88,69,47,226,9);
  bevel(g,K,0,30,-95,55,33,215,8);
  bevel(g,iron,0,30,21,51,39,32,6);
  rim(g,0,29,40,14,honey);
  for(const s of [-1,1]){
    for(let j=0;j<5;j++)box(g,coal,s*35,17,-146-j*9,3,23,4,-.29);
    box(g,K,s*34,-15,-127,4,11,78);screw(g,s*35,-12,-15);
    wear(g,s*35.5,12,-79,102,23+s,rust,white);
    rod(g,steel,[s*23,12,-192],[s*23,12,-413],9);
    rod(g,K,[s*23,12,-343],[s*23,12,-406],12);
    for(let j=0;j<6;j++)barrel(g,nickel,12,-249-j*13,11,3,s*23);
    bevel(g,honey,s*25,12,-425,25,38,62);
    box(g,coal,s*27,12,-453,26,39,16);
  }
  legend(g,'NIETWERK   /   IV',-35.8,14,-68,108,23,-PI/2);
  bevel(g,iron,0,-12,-275,49,34,117);
  for(let j=0;j<8;j++)box(g,coal,0,-24,-234-j*12,52,19,8);
  barrel(g,iron,12,-398,15,69);barrel(g,K,12,-434,12,7);
  const sled=a.slide=part(g,'Stempel');
  bevel(sled,steel,0,23,-172,25,33,112);
  box(sled,coal,0,46,-165,33,8,102);
  for(let j=0;j<4;j++)box(sled,brass,0,50,-138-j*16,29,4,9);
  barrel(sled,steel,12,-269,9,118);
  cyl(sled,iron,-39,35,-119,6,41,0,0,PI/2);cyl(sled,K,-61,35,-119,12,19,0,0,PI/2);
  const pin=a.rivet=part(g,'Setzbolzen',0,12,-350);
  barrel(pin,brass,0,0,10,78);barrel(pin,nickel,0,30,14,12);
  const mag=a.mag=group(g,0,-36,-135);
  bevel(mag,iron,0,-47,0,36,109,82,5);
  bevel(mag,honey,0,-95,0,43,20,87);
  for(let j=0;j<4;j++){
    box(mag,K,0,-15-j*18,41,29,8,3);
    box(mag,steel,0,-13-j*18,43,22,4,3);
  }
  bevel(g,coal,0,38,-398,23,33,24,4);
  box(g,honey,0,40,-385,11,17,2);
  feed(a);ironSights(g,8,-398,65);
  Object.assign(a,{front:461,height:12,sight:65,off:[-16,-37,-288],magHome:[0,-36,-135],magHold:[-23,-62,1]});
}
function shield(a,{ironSights,feed}){
  const g=a.body;
  bevel(g,coal,0,-12,-52,45,27,157);
  const upper=a.slide=group(g);
  bevel(upper,petrol,0,12,-59,45,38,187,7);
  box(upper,iron,0,31,-55,32,4,151);
  box(upper,K,0,33,-59,25,2,55);
  for(const s of [-1,1]){
    for(let j=0;j<7;j++)box(upper,K,s*23,10,22-j*7,2,26,3,-.21);
    box(upper,sea,s*23,15,-128,3,22,11,-.21);
  }
  rim(upper,0,12,36,10,sea);legend(upper,'DB  /  10',-23.5,8,-77,70,17,-PI/2);
  barrel(g,steel,12,-138,13,58);barrel(g,K,12,-168,10,4);
  ironSights(upper,13,-130,45);
  const mag=a.mag=group(g,0,-107,17);
  bevel(mag,steel,0,45,0,27,88,36);bevel(mag,petrol,0,-6,0,40,12,49);
  box(mag,sea,0,-6,25,24,5,3);feed(a,true);
  // Das Sichtfenster bleibt in der Deckung frei. Plexikante und Nieten
  // folgen der linken Hand, die rechte führt die Waffe neben der Platte.
  const wall=a.guard=part(g,'Schutzplatte',-286,-67,-220);
  bevel(wall,petrol,0,-82,0,384,284,26,15);
  bevel(wall,K,0,-78,15,354,256,14,12);
  bevel(wall,iron,0,-76,22,311,218,9,12);
  a.bars=[];a.wings=[];
  for(const y of [68,176]){
    const bar=part(wall,'Fensterkante',0,y,0);
    bevel(bar,K,0,0,0,384,34,34,8);box(bar,steel,0,0,18,355,5,5);
    box(bar,sea,0,-7,19,330,3,3);a.bars.push(bar);
  }
  for(const s of [-1,1]){
    const rail=part(wall,'Fenstersteg',173*s,122,0);
    bevel(rail,coal,0,0,0,38,129,32);a.wings.push(rail);
    bevel(wall,K,186*s,-78,0,16,284,36);
    box(rail,sea,s*-14,0,16,7,76,9);
    for(let i=0;i<6;i++)barrel(wall,nickel,141-i*67,20,5,8,s*174);
    for(const y of [24,-87])barrel(wall,steel,y,54,9,64,s*30);
    cyl(wall,coal,s*30,-32,86,13,126);
    for(let j=0;j<9;j++)cyl(wall,leather,s*30,17-j*12,86,14,7);
  }
  // Die Aussenseite ist von der Werkbank und am Fundort zu sehen.
  bevel(wall,coal,0,-63,-14,342,223,8,6);
  bevel(wall,petrol,0,-66,-21,327,200,8);
  for(const s of [-1,1]){
    for(let j=0;j<5;j++)barrel(wall,steel,25-j*49,-27,5,4,149*s);
    box(wall,sea,s*93,-40,-27,81,12,5);
  }
  legend(wall,'04',0,-40,-29,84,76,PI,0,'#adffec');
  legend(wall,'WERKSCHUTZ',0,-117,-28,252,44,PI);
  for(let j=-3;j<=3;j++)box(wall,honey,j*41,-196,-16,21,29,5,0,0,.39);
  box(wall,petrol,0,-152,29,290,31,7);
  legend(wall,'DECKBLATT    |    WERKSCHUTZ',0,-151,34,274,22);
  for(let j=-3;j<=3;j++)box(wall,honey,j*40,-215,16,21,18,3,0,0,-.39);
  Object.assign(a,{front:170,height:12,sight:45,off:[-36,-74,-17],magHome:[0,-107,17],magHold:[-13,-4,0]});
}
function cellMarks(a,g,count,color,x,y,z,dx,dy){
  a.cells=[];
  for(let j=0;j<count;j++){
    const led=part(g,'Ladeanzeige-'+j,x+j*dx,y+j*dy,z);
    box(g,K,led.position.x,led.position.y,z-1,dx?7:27,dy?7:16,5);
    box(led,color,0,0,2,dx?5:21,dy?5:11,3);
    a.cells.push(led);
  }
}
function air(a,{ironSights}){
  const g=a.body;
  bevel(g,indigo,0,-4,-61,76,56,197,11);
  barrel(g,iron,21,-139,34,286);
  for(const [z,r,c] of [[-40,41,indigo],[-113,40,brass],[-212,38,indigo],[-245,40,steel]]){
    barrel(g,c,21,z,r,33);barrel(g,K,21,z-15,r+2,4);
  }
  const flare=a.valve=part(g,'Trichter',0,21,-260);
  for(let j=0;j<6;j++)barrel(flare,j===5?brass:indigo,0,-12*j,37+j*6,14);
  barrel(flare,coal,0,-68,60,4);ring(flare,nickel,0,0,-70,57,2);
  barrel(flare,K,0,-72,48,3);
  // Die Schlitze geben beim breiten Impuls den ganzen Trichter frei.
  // Im Einzelbetrieb sitzt die weiche Kugel in der mittleren Führung.
  for(const j of [-3,-2,2,3])box(flare,steel,j*13,0,-76,4,100-Math.abs(j)*12,7);
  ring(flare,steel,0,0,-76,22,3);
  const ball=a.foam=part(flare,'Schaumkugel',0,0,-64);
  oval(ball,white,0,0,0,19,19,16);
  ring(ball,blue,0,0,-8,16,2);
  const piston=a.piston=part(g,'Druckschieber',0,21,-159);
  barrel(piston,coal,0,0,37,57);
  for(const i of [-1,1]){
    barrel(piston,brass,0,i*22,38,7);
    box(piston,steel,i*38,3,0,5,20,38);
    box(piston,sea,i*41,4,0,3,9,26);
  }
  for(let j=-1;j<=1;j++)box(piston,blue,0,37,j*9,18,4,4);
  for(const s of [-1,1]){
    const x=s*38;
    rod(g,brass,[x,9,10],[x,9,-188],6);
    rod(g,brass,[x,9,-188],[s*24,0,-236],6);
    for(let j=0;j<4;j++)box(g,K,x,-9,-30-j*13,4,16,8,-.17);
    wear(g,x,-17,-106,66,98+s,blue,white);
  }
  const tank=a.cylinder=part(g,'Druckflasche',0,-34,-171);
  cyl(tank,indigo,0,-74,0,40,127);
  oval(tank,indigo,0,-18,0,40,24,40);oval(tank,indigo,0,-137,0,40,23,40);
  for(let j=0;j<3;j++)cyl(tank,j===1?white:blue,0,-44-j*10,0,41,9);
  cyl(tank,coal,0,-135,0,43,21);cyl(tank,brass,0,7,0,25,32);
  for(let j=0;j<8;j++)cyl(tank,iron,0,j*4,0,26,2);
  legend(tank,'PRESSLUFT',-41,-92,0,61,17,-PI/2);
  const dial=part(g,'Manometer',-53,33,-80);
  rod(g,brass,[-18,5,-80],[-53,33,-80],8);
  barrel(dial,coal,0,0,32,22);barrel(dial,brass,0,11,29,7);barrel(dial,white,0,15,25,3);
  for(let j=0;j<=10;j++){
    const a=-2.2+j*.44;
    rod(dial,j<2?red:coal,[17*Math.sin(a),17*Math.cos(a),17],[22*Math.sin(a),22*Math.cos(a),17],1.3);
  }
  const needle=a.needle=part(dial,'Zeiger',0,0,19);
  box(needle,red,0,9,0,3,22,3);barrel(needle,K,0,0,4,5);
  cellMarks(a,g,7,blue,-27,-5,40,9,0);
  ironSights(g,-13,-306,93);bevel(g,coal,0,62,-13,32,39,24);
  Object.assign(a,{front:340,height:21,sight:93,off:[-19,-77,-172]});
}
function baton(a){
  const g=a.body;
  bevel(g,purple,0,-6,-54,52,40,166,7);
  bevel(g,K,0,17,-59,49,28,168,6);
  for(const s of [-1,1]){
    rod(g,coal,[s*24,-4,-101],[s*64,29,-108],9);
    rod(g,steel,[s*64,29,-108],[s*64,29,-150],7);
    screw(g,s*26,-6,1);screw(g,s*26,-6,-65);
    for(let j=0;j<5;j++)box(g,voltage,s*25,16,-113+j*10,2,19,4,-.25);
  }
  ring(g,purple,0,20,-152,65,8);ring(g,voltage,0,20,-147,65,3);
  barrel(g,steel,20,-184,28,118);
  for(let j=0;j<7;j++)barrel(g,coal,20,-161-j*11,31,8);
  const wand=a.wand=part(g,'Teleskop',0,20,-215);
  barrel(wand,iron,0,-78,20,190);barrel(wand,coal,0,-160,26,63);
  for(let j=0;j<3;j++)barrel(wand,voltage,0,-143-j*11,27,6);
  for(const s of [-1,1]){
    barrel(wand,steel,0,-214,8,62,s*15);
    barrel(wand,brass,0,-247,10,15,s*15);
  }
  const sparks=a.sparks=part(wand,'Lichtbogen',0,0,-249);
  for(let j=0;j<3;j++){
    const z=j*4;
    rod(sparks,blue,[-15,0,0],[-5,8-j*7,z],2);
    rod(sparks,white,[-5,8-j*7,z],[6,-7+j*7,z-3],2);
    rod(sparks,voltage,[6,-7+j*7,z-3],[15,0,0],2);
  }
  sparks.visible=false;
  const cell=a.cylinder=part(g,'Akkupack',0,-21,-109);
  bevel(cell,iron,0,-34,0,45,74,53,7);bevel(cell,purple,0,-64,0,53,22,64);
  for(const s of [-1,1])cyl(cell,brass,s*12,7,0,7,21);
  for(let j=0;j<3;j++)box(cell,voltage,0,-31-j*9,0,46,4,54);
  cellMarks(a,g,6,voltage,0,23,31,0,-9);
  legend(g,'K S',-26.6,-5,-42,67,16,-PI/2);
  Object.assign(a,{front:472,height:20,sight:93,off:[-21,-62,-93]});
}
export const specialTools={flare,rivet,shield,air,baton};

const smooth=x=>(x=Math.max(0,Math.min(1,x)),x*x*(3-2*x));
const ease=(v,l,h)=>smooth((v-l)/(h-l));
const pulse=(v,l,h,a,b)=>ease(v,l,h)*(1-ease(v,a,b));
export function toolPose(a,g,w,t,v){
  const {age,rp,loading,reload,weight,u,view,probe}=v;
  switch(a.id){
  case 'flare':{
    const open=v.open=Math.max(pulse(rp,.089,.244,.738,.848),weight*pulse(u,.26,.38,.57,.683));
    a.body.rotation.y+=loading*.19;a.body.rotation.x+=open*.05;
    a.body.rotation.z-=loading*.68;
    a.body.position.y-=loading*41;a.body.position.z-=loading*126;
    a.hinge.rotation.x=-.92*open;
    a.hammer.rotation.x=.62*(1-pulse(age,0,.022,.11,.43));
    const pull=1-ease(rp,.445,.655);
    a.signalRound.visible=!!g.mag||!!reload&&rp>.355;
    const out=reload?pull:0;
    a.signalRound.position.set(-107*out,27-18*out,83+92*out+6*open);
    a.signalRound.rotation.x=-.57*out;
    a.blitz.visible=g.alt;
    break;
  }
  case 'rivet':{
    const cock=Math.max(pulse(age,.028,.145,.21,.431),probe*.49,reload?.empty?pulse(rp,.701,.81,.838,.917):0);
    a.slide.position.z=cock*86;
    a.rivet.visible=!!g.mag&&(age>.21||age<.019);
    a.rivet.position.z=-350+34*cock;
    a.body.rotation.x-=.08*cock;
    break;
  }
  case 'shield':{
    const mode=w.mode?ease((t-w.mode.start)/w.mode.duration,.08,.91):1;
    const window=shieldWindow(g,v.aim);
    for(let i=0;i<2;i++){
      const side=i*2-1;
      a.bars[i].position.y=122+side*(window.height*500+17);
      a.wings[i].position.x=side*(window.width*500+19);
    }
    const open=1-pulse(age,0,.043,.163,g.extra==='guard'?.219:.27);
    const cover=(g.alt?mode:1-mode)*open*(1-loading)*(1-probe);
    const hit=pulse(t-(w.guardHit??-2),0,.04,.063,.251)*view.amount;
    const stow=Math.max(loading,weight*pulse(u,0,.177,.744,.97));
    const x=-336+54*cover-181*stow;
    a.guard.position.set(x,-245+227*cover-108*stow,-233-68*cover+51*hit);
    a.guard.rotation.set(.42-.37*cover-.134*hit,-.38+.24*cover,-.35+.34*cover+.15*hit);
    break;
  }
  case 'air':
  case 'baton':{
    const air=a.id==='air',capacity=v.cap;
    const mehr=capacity-(air?5:4);
    a.cylinder.scale.set(1+mehr*.056,1+mehr*.12,1+mehr*.056);
    const n=!reload||rp<.434||rp>=.73?g.mag:Math.min(capacity,reload.initial+g.reserve);
    const pass=v.pass=pulse(rp,.16,.415,.437,.73);
    const twist=pulse(rp,.11,.204,.701,.821);
    const show=probe*(air?.28:.39);
    a.body.rotation.y+=loading*.47;a.body.position.y+=loading*46;
    a.cylinder.position.set(-106*pass,-(air?34:21)-pass*224-show*84,air?-171:-109);
    a.cylinder.rotation.set(-.35*pass,.87*twist+.72*show,-.48*pass);
    a.cells.forEach((m,j)=>{m.visible=j<n;});
    if(air){
      a.needle.rotation.z=2.2-4.4*n/capacity+.37*pulse(age,.009,.042,.088,.191);
      const recoil=pulse(age,.01,.065,.094,.253);
      a.foam.visible=!g.alt&&!!g.mag&&age>.177;
      a.piston.position.z=-159+24*recoil+13*probe;
      a.valve.position.z=-260+(g.alt?27:14)*recoil;
      a.valve.rotation.z=(g.alt?.48:0)+.32*twist;
    }else{
      const extend=Math.max(view.strike?pulse(view.u,.12,.296,.45,.94):0,probe*.72);
      a.wand.position.z=-215-72*extend;
      a.sparks.visible=!view.reduced&&(age<.155||g.mag>0&&probe>.5);
      a.sparks.rotation.x=Math.sin(t*73)*.57;
      a.body.rotation.x+=.49*view.free*(1-extend)*(1-loading)*(1-(weight||0));
      a.body.rotation.z-=.48*view.free*(1-extend)*(1-loading)*(1-(weight||0));
    }
    break;
  }
  }
}
export function toolHands(a,off,v,track){
  const {rp,probe,loading}=v;
  switch(a.id){
  case 'flare':
    track(off.g,a.hinge,-28,-30,-41,.12,.19,1.05,Math.max(probe,loading));
    track(off.g,a.signalRound,-52,-31,6,.11,.23,.81,pulse(rp,.242,.374,.685,.766));
    break;
  case 'rivet':
    track(off.g,a.slide,-74,25,-119,.13,.03,.79,Math.max(probe,v.reload?.empty?pulse(rp,.7,.772,.851,.958):0));
    break;
  case 'shield':
    track(off.g,a.guard,24,-28,88,-.046,.04,.23,(1-loading)*(1-probe));
    track(off.g,a.mag,-17,-5,7,.25,.12,.32,probe);
    break;
  case 'air':
  case 'baton':
    track(off.g,a.cylinder,-29,a.id==='air'?-93:-54,7,.03,.26,.31,Math.max(loading,probe));
    break;
  }
}
