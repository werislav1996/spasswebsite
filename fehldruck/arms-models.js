import {bolzenheber68} from './arms-schacht68.js'
import {pruefbau142} from './arms-pruefung142.js'
import {feldbau138} from './arms-feld138.js'
import {sigRahmen} from './arms-sig.js'
import {holzkolben,karabinerschaft,umpSchaft} from './arms-serienschaefte.js'
import {doppel128} from './arms-128-daten.js'
import {eigenerGriff,kurzbuegel,modell29,sporn,kurzvisier} from './arms-kurzwaffen.js'
import {kitTraeger} from './werkstatt-kits.js'
import {gewehre29b,ids29c} from './werkstatt-29bc.js'
import {bau29b} from './arms-29b.js'
import {mechanik89} from './arms-mechanik89.js'
import {bau29c} from './arms-29c.js'
import {bauKurz29} from './arms-kurz29.js'
import {bauMP29} from './arms-mp29.js'
import {kurz29a,mp29a} from './werkstatt-29a.js'
import {bau100} from './arms-arsenal100.js'
import {modell100} from './arms-100-daten.js'
import {fenster,huelse} from './auswurf.js';
import {bau63} from './arms-arsenal63.js';
import {arsenal63} from './arsenal63-profile.js';
import {PI,K,coal,iron,steel,nickel,white,red,rust,brass,wood,leather,group,box,oval,cyl,barrel,rod,ring,bevel,screw,legend,wear,streak} from './arms-mesh.js';
import {serienRahmen} from './arms-gehaeuse.js';
import {schlittenBau} from './arms-schlitten.js';
import {laufBau} from './arms-lauf.js';
import {serie} from './arms-serie.js';
import {ausgabe} from './arms-ausgabe.js';
import {kennfarben} from './arms-ladung.js';
import {posten} from './arms-posten.js';
import {arsenal} from './arms-arsenal.js';
import {beschlaege} from './arms-anbau.js';
import {railsOn} from './arms-optik.js';
import {specialTools} from './arms-sonder.js';
import {workshop} from './arms-atelier.js';
const T=globalThis.THREE;
function ironSights(frame,rear,front,y,lauf){
  const g=group(frame);g.name='Offene Visierung';
  group(g,0,y,rear).name='Kimme';
  const spitze=lauf?group(lauf):g;
  group(spitze,0,y,front).name='Korn';
  bevel(g,K,0,y-11,rear,41,10,16,3);
  for(const sign of [-1,1]){
    box(g,K,sign*12,y-5,rear,12,14,14);
    barrel(g,white,y-4,rear+7.4,2.7,1,sign*12);
  }
  box(spitze,K,0,y-9,front,7,13,15);
  box(spitze,red,0,y-5,front+7,4,6,3);
  return spitze;
}
function torpedo(g,y,start,end,r=12){
  barrel(g,coal,y,(start+end)/2,r,start-end);
  barrel(g,steel,y,end+12,r+1.4,18);
  barrel(g,K,y,end-1,r*.76,4);
  ring(g,nickel,0,y,end-2,r-.5,1.5);
}
function stock(parent,id){
  const g=group(parent);g.name='Serienschaft';
  if(holzkolben(g,id))return;
  if(id==='carbine')return karabinerschaft(g);
  const walnut=id==='bow';
  bevel(g,coal,0,-9,62,42,52,57);
  bevel(g,walnut?wood:iron,0,-23,125,46,65,111,12);
  bevel(g,walnut?leather:coal,0,-35,209,51,79,94,13);
  bevel(g,K,0,-37,257,55,93,16);
  if(walnut){
    for(let i=0;i<4;i++)box(g,leather,-23,-9-i*7,131,2,2,78,.073*i);
    for(const side of [-1,1]){
      wear(g,23.15*side,-7,124,84,163,0xc47946,0xf1be83);
      for(let j=0;j<4;j++)streak(g,0x4c281e,25.65*side,-24-j*7,208,72-j*8,1.9,.095*j-.11);
    }
  }else{
    for(let j=0;j<6;j++)box(g,coal,0,7,95+j*12,34,5,8);
    box(g,nickel,-23,-19,128,3,4,84);
  }
}
function scope(g,y,z,len){
  // Offene, koaxiale Ringe. Kein zweites gerendertes Bild für das Fernrohr.
  for(const side of [-1,1]){
    for(let i=0;i<4;i++)ring(g,i===1?steel:coal,0,y,z+side*(len/2-i*5),32,5.1);
    ring(g,nickel,0,y,z+side*(len/2+3),34,2);
    ring(g,K,0,y,z+side*(len/2+3),29,2.5);
    bevel(g,K,0,y-32,z+side*len*.32,27,15,18);
  }
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6;
    box(g,j%3===0?steel:coal,32*Math.cos(a),y+32*Math.sin(a),z,6,19,len-22,0,0,a);
  }
  cyl(g,coal,0,y+37,z,16,21);
  const knob=group(g,0,y+47,z);
  cyl(knob,iron,0,0,0,18,9);
  cyl(knob,K,0,6,0,15,3);
  box(knob,red,0,7.8,8,3,1,13);
  for(let i=0;i<16;i++)box(knob,i%4?steel:white,17*Math.sin(i*PI/8),0,17*Math.cos(i*PI/8),2,8,4,0,i*PI/8);
  for(const side of [-1,1])cyl(g,coal,side*36,y,z,14,14,0,0,PI/2);
  for(const side of [-1,1]){
    box(g,K,side*15,y,z,26,1.3,1);
    box(g,K,0,y+side*15,z,1.3,26,1);
  }
  box(g,red,0,y,z,1.8,1.8,1);
  return knob;
}
function abzug(a){
  const g=a.body;
  // Der Bügel folgt von der Unterseite des Rahmens zum Griffansatz.
  // Die Öffnung bleibt auch beim Abknicken des Zeigefingers frei.
  // Im Serienkörper ist der abgerundete Bügel bereits ausgeformt.
  // Der Ersatzbügel erscheint nur zusammen mit einer anderen Schale.
  const b=a.serienBuegel?(a.wechselBuegel=group(g)):g;
  if(a.wechselBuegel){b.name='Wechselbügel';b.visible=false;}
  const ecken=a.id==='b93'?[[-23,-105],[-41,-102],[-56,-94],[-61,-83],[-60,-23],[-54,-12]]
    :a.id==='famas'?[[-24,-71],[-37,-72],[-54,-65],[-58,-56],[-57,-24],[-47,-16]]:[[-22,-73],[-38,-71],[-54,-65],[-60,-54],[-60,-22],[-55,-12]];
  if(eigenerGriff(a.id))kurzbuegel(g,a.id);
  else for(let j=1;j<ecken.length;j++){
    const [y,z]=ecken[j-1],[v,w]=ecken[j];
    box(b,j===2?iron:coal,0,(y+v)/2,(z+w)/2,13,6.6,Math.hypot(y-v,z-w)+2,Math.atan2(y-v,w-z));
  }
  a.trigger=group(g,0,-26,-38);
  rod(a.trigger,nickel,[0,0,0],[0,-16,-5],4);
  rod(a.trigger,steel,[0,-16,-5],[0,-24,-11],4);
}
// Zubringer, Lippen und oberste Patrone bleiben am jeweiligen Magazin.
// Die Messingpunkte sitzen unter den Kontrollöffnungen im Magazinkörper.
// Sichtstreifen am Magazin. Ein durchgehendes Messinggitter wird einmal
// gebacken. Seine Zeichenspanne endet an der letzten belegten Reihe.
function witness(parent,n,x,y,z,span,width,strip=false,gegenueber=0){
  const holder=group(parent,x,y,z),step=span/n,r=step*.39;
  holder.rotation.y=x>0?PI:0;holder.userData.span=span;
  box(holder,K,0,-span/2,0,2.1,span+3,width+3);
  for(const side of [-1,1])box(holder,steel,-1.6,-span/2,side*(width/2+1.5),1.8,span+4,2.1);
  if(gegenueber){
    box(holder,K,gegenueber,-span/2,0,2.1,span+3,width+3);
    for(const s of [-1,1])box(holder,steel,gegenueber+1.6,-span/2,s*(width/2+1.5),1.8,span+4,2.1);
  }
  const rounds=group(holder);rounds.name='Sichtpatronen';
  for(let j=0;j<n;j++){
    const yy=-(j+.5)*step;
    if(strip){
      barrel(rounds,steel,yy,0,r*.59,width*.91,-1.85);
      barrel(rounds,nickel,yy,width*.447,r*1.17,2.1,-1.85);
      barrel(rounds,nickel,yy,-width*.436,r*.41,5,-1.85);
    }else{
      barrel(rounds,brass,yy,0,r,width*.76,-1.33);
      barrel(rounds,nickel,yy,width*.39,r*1.04,1.57,-1.33);
      oval(rounds,0xc88243,-1.33,yy,-width*.39,r*.91,r*.86,width*.145);
    }
    // Beide Fenster des XM25 teilen eine einzige Zeichenspanne pro Patrone.
    if(gegenueber){
      barrel(rounds,brass,yy,0,r,width*.76,gegenueber+1.33);
      barrel(rounds,nickel,yy,width*.39,r*1.04,1.57,gegenueber+1.33);
      oval(rounds,0xc88243,gegenueber+1.33,yy,-width*.39,r*.91,r*.86,width*.145);
    }
    if(j===0)rounds.userData.indices=rounds.userData.build.i.length;
    if((j+1)%5===0)box(holder,nickel,-1.8,yy,-width/2-3.1,2.3,1.8,3);
  }
  return rounds;
}
function feed(a,pistol=false){
  const mag=a.mag,y=pistol?91:8;
  const r=pistol?5.4:6.1,d=pistol?22:a.id==='mp'?28:38;
  for(const side of [-1,1])box(mag,nickel,side*(r+2),y-1,5,3,8,d-7);
  box(mag,K,0,y-4,0,14,3,d);
  const round=group(mag,0,y+2,0);round.name='Zubringerpatrone';
  barrel(round,brass,0,2,r,d-5);
  barrel(round,nickel,0,d/2,r+.5,1.7);
  barrel(round,brass,0,d/2+1.3,r*.89,1.1);
  barrel(round,K,0,d/2+2,r*.43,1);
  oval(round,0xd6824e,0,0,-d/2+2,r*.92,r*.92,pistol?7:10);
  a.windows=[];
  if(pistol)witness(mag,a.id==='compact'?9:a.id==='shield'?10:12,-14*a.side,83,-3,77,12);
  else if(a.id==='mp')witness(mag,30,-17.4,-7,-6,132,13);
  else if(a.id==='carbine')witness(mag,20,-17.9,-7,-4,102,21);
  else if(a.id==='rivet')witness(mag,4,-19,-5,0,73,59,true);
  else witness(mag,5,-18,-5,0,49,25);
  if(pistol||a.id==='mp')for(let i=0;i<5;i++){
    const x=pistol?-14.5*a.side:-18,at=pistol?78-i*14:-22-i*21;
    cyl(mag,K,x,at,9,4,2,0,0,PI/2);
    const slot=group(mag,x-1.2*a.side,at,9);
    slot.name='Kontrollloch-'+i;
    cyl(slot,brass,0,0,0,2.45,1.3,0,0,PI/2);
    a.windows.push(slot);
  }
}
function pistol(a){
  const g=a.body;
  sigRahmen(a,coal);
  box(g,K,0,-26,-111,28,5,62);
  for(let i=0;i<5;i++)box(g,iron,0,-29,-91-i*12,28,5,6);
  for(const side of [-1,1]){
    box(g,iron,side*21,-16,-33,3,8,102);
    box(g,steel,side*22,-14,-43,3,6,18,.095);
    screw(g,side*22,-14,-69);screw(g,side*22,-14,15);
  }
  const slide=a.slide=group(g);
  bevel(slide,iron,0,9,-72,44,34,215,6);
  bevel(slide,steel,0,18,-72,43,17,211,5);
  box(slide,nickel,0,26,-73,30,2,203);
  box(slide,K,0,27.3,-54,25,2,51);
  box(slide,coal,0,28,-54,22,2,45);
  box(slide,steel,0,29.2,-66,19,1,21);
  for(const side of [-1,1]){
    box(slide,nickel,side*21,16,-73,2,3,188);
    for(let i=0;i<7;i++)box(slide,K,side*22,10,26-i*6,2,24,3,-.26);
    for(let i=0;i<4;i++)box(slide,coal,side*22,11,-148-i*7,2,23,3,-.27);
    wear(slide,side*22.15,15,-78,118,side*a.side+95);
    for(let i=0;i<4;i++)streak(slide,steel,side*23.15,9,21-6*i,15,1.4,1.3);
  }
  bevel(slide,K,0,9,36,35,26,4,5);
  barrel(slide,steel,10,38,8,4);
  barrel(slide,K,10,40,5,2);
  barrel(slide,red,10,41,3,1);
  box(slide,red,0,27.4,-148,6,1,48);
  legend(slide,'SIG SAUER P226',-22.4,7,-80,72,12,-PI/2);
  legend(slide,'MK 09    ·    '+(a.side<0?'L / 068':'R / 041'),22.51,6,-78,100,13,PI/2);
  if(a.id==='dual'||a.side<0){
    const c=a.side<0?0x6dd4d4:red;
    for(const side of [-1,1]){
      box(slide,c,22.55*side,9,-139,1,22,6,-.21);
      if(a.side<0)box(slide,c,22.55*side,9,-129,1,22,6,-.21);
    }
    box(slide,c,0,28.1,-132,30,1,8);
  }
  legend(slide,'09',0,11,41,22,9);
  ironSights(slide,19,-164,40);
  a.barrel=a.lauf=group(g);
  torpedo(a.barrel,10,-45,-188,12);
  if(a.id==='pistol'){
    const comp=a.comp=group(g,0,10,-188);comp.name='Kompensator';
    bevel(comp,iron,0,0,-17,42,33,39,5);
    barrel(comp,K,0,-37,12,5);
    for(const sign of [-1,1])for(let j=0;j<3;j++){
      box(comp,K,sign*20.2,2,-7-j*10,3,18,6,-.21);
      box(comp,brass,sign*10,16.5,-7-j*10,13,1.6,4);
    }
    const sight=a.matchSight=group(slide);sight.name='Feinvisier';
    bevel(sight,brass,0,25,19,47,9,19,2);
    for(const sign of [-1,1]){
      barrel(sight,brass,34,26,4,4,sign*12);
      barrel(sight,K,34,29,2,2,sign*12);
      box(sight,brass,sign*22.66,9,-133,2,25,6,-.27);
      box(sight,brass,sign*22.66,9,-141,2,25,3,-.27);
    }
    legend(sight,'P',0,10,42.5,15,11,0,0,'#ffcf70');
  }
  a.mag=group(g,0,-107,17);
  bevel(a.mag,iron,0,45,0,27,88,36);
  bevel(a.mag,K,0,-5,0,40,10,51,4);
  box(a.mag,red,0,-4,24,22,3,5);
  feed(a,true);
  Object.assign(a,{front:188,height:10,sight:40,off:[-27,-74,-16],magHome:[0,-107,17],magHold:[-12,-5,0]});
}
function revolver(a){
  const g=a.body,rot=a.rotor=group(g,0,-3,-92);
  a.crane=group(g);
  cyl(a.crane,steel,0,0,0,6,1);
  a.lauf=group(g);
  modell29(g,a.lauf);
  barrel(rot,steel,0,0,32,74);
  barrel(rot,coal,0,37,30,4);
  a.chambers=[];a.primers=[];
  for(let i=0;i<6;i++){
    const u=Math.sin(i*PI/3),v=Math.cos(i*PI/3);
    barrel(rot,iron,29*v,-7,7,49,29*u);
    barrel(rot,K,19*v,39,8,1,19*u);
    const round=group(rot,19*u,19*v,40);
    barrel(round,brass,0,0,7,2);barrel(round,nickel,0,1.6,3.7,1);barrel(round,K,0,2.5,1.4,1);
    const primer=group(round,0,0,3.17);primer.name='Zündhütchen-'+i;
    barrel(primer,0xffd887,0,0,3.3,1.3);a.primers.push(primer);
    a.chambers.push(round);
  }
  wear(a.lauf,-13.85,14,-208,117,41,steel,white);
  box(rot,rust,-32.6,0,20,1.3,4,14);
  const star=a.ejector=group(rot);star.name='Auswerferstern';
  barrel(star,nickel,0,40,7,6);
  barrel(star,iron,0,-18,4,123);
  barrel(star,coal,0,-78,7,18);
  for(let n=0;n<6;n++){
    const angle=(n+.5)*PI/3;
    box(star,steel,12*Math.sin(angle),12*Math.cos(angle),41,4,20,3,0,0,-angle);
  }
  a.hammer=group(g,0,12,38);
  a.hammer.name='Hahn';
  cyl(a.hammer,coal,0,0,-4,9,20,0,0,PI/2);
  sporn(a.hammer,iron);
  a.loader=group(g);
  barrel(a.loader,K,0,0,26,22);
  a.loaderRounds=[];
  for(let i=0;i<6;i++){
    const round=group(a.loader,19*Math.sin(i*PI/3),19*Math.cos(i*PI/3),0);
    barrel(round,brass,0,-23,6,31);
    oval(round,0xc47047,0,0,-39,5.9,5.9,9);
    a.loaderRounds.push(round);
  }
  Object.assign(a,{front:284,height:12,sight:47,off:[-35,-70,-19]});
  a.korn=kurzvisier(a,17,-259,47);
}
function magazine(a,z,depth,curve){
  const mag=a.mag=group(a.body,0,-36,z);
  bevel(mag,coal,0,-depth*.29,0,32,depth*.64,58,5);
  box(mag,iron,0,-depth*.77,-curve,33,depth*.52,57,curve*.019);
  box(mag,K,0,-depth,-1.44*curve,39,10,64,curve*.019);
  for(const side of [-1,1]){
    for(let j=0;j<3;j++)box(mag,K,side*17,-depth*.36,-16+j*16,3,depth*.53,6);
    box(mag,red,side*17,-depth*.86,-curve,3,10,55,curve*.019);
    wear(mag,side*18.7,-depth*.86+3,-curve,41,depth*side,0xa44735,nickel);
  }
  feed(a);
  a.magHome=[0,-36,z];a.magHold=[-18,-depth*.54,0];
}
function repeater(a,id){
  const g=a.body,pump=id==='pump',rifle=id==='rifle',mp=id==='mp',carbine=id==='carbine';
  const length=pump?583:rifle?641:mp?320:524;
  const y=6;
  if(rifle){
    a.holzschaft=group(g);a.holzschaft.name='Holzschaft';
    stock(a.holzschaft,id);
  }else if(!mp)stock(g,id);
  else{
    a.stock=group(g);a.stock.name='Schulterstütze';
    umpSchaft(a.stock);
    const gefaltet=a.kurzschaft=group(g),short=a.compact=group(g);short.name='Kurzlauf';
    const dye=0x36d2b9;
    for(const side of [-1,1]){
      rod(gefaltet,iron,[28*side,-8,1],[31*side,-7,-166],6);
      rod(gefaltet,steel,[30*side,-40,-144],[31*side,-7,-166],5);
      cyl(gefaltet,coal,side*27,-8,1,14,13,0,0,PI/2);
      cyl(gefaltet,dye,side*34,-8,1,8,3,0,0,PI/2);
      box(short,dye,side*27.5,17,-157,3,21,12,-.16);
      box(short,dye,side*27.5,17,-171,3,21,5,-.16);
    }
    bevel(gefaltet,coal,0,-20,-165,65,49,15,7);
    box(short,dye,0,36,-59,25,3,6);
    barrel(short,dye,6,-263,18,6);
    barrel(short,K,6,-268,15,6);
  }
  bevel(g,mp?steel:coal,0,-3,-71,53,63,234,9);
  bevel(g,iron,0,14,-77,52,31,230);
  for(const side of [-1,1]){
    for(let i=0;i<3;i++)screw(g,side*27,-12,28-i*88,4);
    box(g,nickel,side*26,16,-80,2,3,205);
    box(g,rust,side*28,-14,-23,3,9,38,.18);
    box(g,red,side*29,-11,-36,3,4,9);
  }
  bevel(g,K,0,0,38,47,47,19);
  const tube=a.lauf=group(g);
  if(mp)a.tube=tube;
  torpedo(tube,y,-125,-length,pump?17:12);
  for(let j=0;j<3;j++)barrel(tube,j===2?steel:coal,y,-length+32+j*7,pump?19:15,5);
  a.slide=group(g);
  bevel(a.slide,nickel,0,5,-72,56,19,72);
  barrel(a.slide,steel,18,-76,13,69);
  box(a.slide,K,0,31,-72,13,2,46);
  for(const side of [-1,1]){
    wear(g,side*27.11,15,-83,185,length+side);
    wear(a.slide,side*28.1,7,-72,61,length*side,steel,white);
    for(let i=0;i<5;i++)streak(g,steel,side*26.7,-15+i*.7,-156+i*4,13,1.45,1.1);
  }
  if(pump){
    barrel(g,iron,-28,-325,16,366);
    barrel(g,steel,-28,-497,20,27);
    a.pump=group(g);
    bevel(a.pump,wood,0,-22,-314,59,58,196,14);
    for(let j=0;j<11;j++)bevel(a.pump,j%3?leather:coal,0,-23,-237-j*15,62,60,6,14);
    wear(a.pump,-29.68,-12,-316,157,165,0xce814e,0xf0bc82);
    for(let n=0;n<4;n++)streak(a.pump,0xc6814e,-31.2,-17-4*n,-253-30*n,5,2,.15);
    a.gate=group(g,0,-33,-163);
    bevel(a.gate,steel,0,0,35,27,6,75,2);
    box(a.gate,iron,0,-3,31,17,1.5,44);
    for(let i=0;i<4;i++)box(a.gate,nickel,0,-4,51+i*5,21,1,2);
    box(g,red,0,31,-152,11,4,49);
    const gauge=group(g,-4,-29,-454);
    gauge.rotation.x=PI/2;
    a.tubeRounds=witness(gauge,7,-14,42,0,84,17);
    a.shell=group(g);
    barrel(a.shell,red,0,0,11,64);
    barrel(a.shell,brass,0,29,12,14);
    barrel(a.shell,coal,0,36,5,2);
    a.korn=ironSights(g,24,-530,45,tube);
    box(tube,K,0,26,-532,16,23,31);
    legend(g,'REMINGTON 870',-27,-2,-138,82,17,-PI/2);
    Object.assign(a,{sight:45,off:[-19,-46,-320]});
  }else if(rifle){
    bevel(g,wood,0,-18,-239,52,50,322,13);
    for(let j=0;j<7;j++)box(g,leather,-26,-22,-247-j*18,2,26,6,.33);
    a.bolt=group(a.slide,0,4,-21);
    rod(a.bolt,steel,[0,0,0],[52,-15,13],6);
    oval(a.bolt,coal,53,-16,14,14,13,14);
    oval(a.bolt,nickel,55,-14,20,8,7,9);
    a.scope=group(g);a.scope.name='Fernrohr';
    a.knob=scope(a.scope,75,-55,179);
    for(const z of [-112,2])bevel(a.scope,iron,0,30,z,26,17,23,4);
    const open=a.mechanik=group(g);open.name='Standvisier';
    ironSights(open,9,-573,54);
    bevel(open,coal,0,32,9,36,22,21,6);bevel(open,steel,0,26,-573,15,37,18,4);
    wear(g,-26.2,-9,-320,115,209,0xc57d4b,0xefbe8e);
    for(let j=0;j<5;j++)streak(g,leather,-26.3,-21+j*2,-180,98-j*8,1.8,.05*j);
    magazine(a,-121,71,0);
    legend(g,'REMINGTON 700',-27,-13,-270,120,22,-PI/2);
    Object.assign(a,{sight:75,off:[-18,-37,-282]});
  }else{
    const end=mp?259:423;
    bevel(g,mp?coal:iron,0,1,-(end+179)/2,49,50,end-179,9);
    for(let j=0;j<(mp?6:14);j++){
      bevel(g,K,0,-1,-191-j*16,52,55,8,7);
      for(const side of [-1,1])box(g,steel,side*26,12,-192-j*16,4,6,6);
    }
    for(let j=0;j<(mp?8:20);j++)box(g,coal,0,31,17-j*13,35,8,7);
    if(carbine){
      a.mechanik=group(g);a.mechanik.name='Offene Visierung';
      ironSights(a.mechanik,19,-401,57);
      box(a.mechanik,iron,0,35,19,14,24,16);
      // Das Dreieck liegt unter dem offenen Korn und wird mit ihm abgenommen.
      for(const s of [-1,1]){
        rod(a.mechanik,coal,[s*6,17,-420],[s*6,45,-402],4.5);
        rod(a.mechanik,coal,[s*6,45,-402],[s*6,21,-366],4.5);
      }
      barrel(a.mechanik,coal,6,-416,22,15);
      barrel(tube,K,6,-491,18,54);
      for(let i=0;i<4;i++)barrel(tube,iron,6,-474-i*11,20,6);
      a.sturmZierrat=group(g);
      const streben=a.sturmschaft=group(g),brake=a.brake=group(g);brake.name='Sturmbremse';
      barrel(brake,steel,6,-530,21,24);
      barrel(brake,brass,6,-525,22,6);
      bevel(brake,iron,0,6,-551,52,43,43,7);
      barrel(brake,K,6,-574,13,5);
      for(const sign of [-1,1]){
        for(let i=0;i<3;i++){
          box(brake,K,sign*25.25,7,-537-i*12,3.5,25,6.7,-.18);
          box(brake,nickel,sign*14,27.4,-537-i*12,12,2,6);
        }
        // Zwei abgestützte Schienen und ein geriffelter, weicher Schaft.
        rod(streben,steel,[sign*19,-14,14],[sign*30,-7,172],6);
        rod(streben,iron,[sign*26,-39,103],[sign*30,-7,172],8);
        box(a.sturmZierrat,brass,sign*28.8,13,-282,5,33,13,.15);
        box(a.sturmZierrat,brass,sign*28.8,13,-301,5,33,6,.15);
        for(let j=0;j<7;j++)box(streben,coal,sign*30,-19-j*7,230,9,4,69);
      }
      bevel(streben,leather,0,-4,188,58,24,129,10);
      bevel(streben,K,0,-38,276,65,103,22,9);
      box(streben,brass,0,-36,266,61,92,4);
      legend(streben,'ASSAULT',-30.35,-4,186,79,15,-PI/2,0,'#ffce72');
      // Rückklappbares Notvisier mit Federstift, vor der Reflexoptik.
      a.fold=group(g,0,37,-169);
      bevel(g,coal,0,30,-169,36,17,21,4);
      cyl(a.fold,steel,0,0,0,6,32,0,0,PI/2);
      cyl(g,steel,0,37,-169,5,48,0,0,PI/2);
      for(const sign of [-1,1])rod(a.fold,coal,[sign*13,0,0],[sign*7,26,0],4);
      ring(a.fold,K,0,34,0,11,3.6);
      ring(a.fold,nickel,0,34,2,10,1);
      box(a.fold,red,0,16,2,4,9,3);
      wear(g,-27.8,10,-355,102,100,iron,nickel);
    }else{
      ironSights(g,17,-250,51);
      box(g,coal,0,32,-250,21,17,19);
      a.charger=group(g);a.charger.name='Spannhebel';
      rod(a.charger,steel,[-29,6,-124],[-50,11,-123],5);
      oval(a.charger,K,-50,10,-122,7,7,13);
      for(const side of [-1,1]){
        box(a.stock,rust,side*17,-36,141,11,11,16,.19);
        box(a.stock,white,side*17,-34,132,10,10,5,.19);
      }
    }
    magazine(a,-127,mp?169:139,mp?3:16);
    if(mp){
      legend(a.mag,'36',-18.8,-121,-3,27,17,-PI/2);
    }
    legend(g,mp?'HK UMP45':'COLT M4A1',-27.4,23,-86,115,13,-PI/2);
    Object.assign(a,{sight:mp?51:57,off:[-21,-22,mp?-215:-309]});
  }
  Object.assign(a,{front:length,height:y});
}
function crossbow(a){
  const g=a.body;
  stock(g,'bow');
  bevel(g,iron,0,-6,-177,58,50,411);
  bevel(g,coal,0,-7,-443,48,39,185);
  for(const sign of [-1,1]){
    box(g,nickel,sign*15,19,-262,13,9,530);
    box(g,red,sign*21,0,-482,6,17,83);
    box(g,K,sign*31,2,-115,4,18,233);
    for(let j=0;j<4;j++)screw(g,sign*32,2,-67-j*38);
  }
  bevel(g,leather,0,-36,-245,46,30,171);
  for(let i=0;i<9;i++)bevel(g,wood,0,-35,-169-i*19,51,32,10);
  a.limbs=[];a.strings=[];a.cams=[];
  const brace=a.brace=group(g);brace.name='Hebelspanner';
  const accent=0x48c9bc;
  for(const sign of [-1,1]){
    box(brace,accent,sign*32,5,-259,6,19,133);
    rod(brace,steel,[sign*32,1,-176],[sign*35,3,-396],4);
    for(let j=0;j<4;j++)box(brace,K,sign*36,4,-229-j*23,3,17,6,.27);
  }
  const lever=a.lever=group(brace,-34,4,-225);lever.name='Spannbügel';
  cyl(lever,brass,0,0,0,16,15,0,0,PI/2);
  cyl(lever,K,-10,0,0,9,6,0,0,PI/2);
  rod(lever,iron,[0,0,0],[-12,-38,96],9);
  rod(lever,steel,[-12,-38,96],[-18,-22,165],7);
  rod(lever,coal,[-18,-22,159],[-18,-22,195],13);
  rod(lever,accent,[-18,-22,185],[-18,-22,190],14);
  legend(brace,'S / 90',-36,6,-352,52,15,-PI/2,0,'#6bffdd');
  for(const sign of [-1,1]){
    const limb=group(g,sign*23,8,-487);
    limb.scale.x=sign;
    for(const y of [-12,12]){
      rod(limb,coal,[0,y,0],[106,y,23],12);
      rod(limb,iron,[96,y,21],[228,y,112],9);
      rod(limb,nickel,[226,y,111],[281,y,131],7);
      rod(limb,red,[116,y+5,30],[203,y+5,92],3.5);
    }
    cyl(limb,coal,279,0,127,32,18);
    cyl(limb,brass,279,10,127,24,4);
    cyl(limb,K,279,13,127,17,4);
    cyl(limb,steel,279,0,127,7,36);
    const cam=group(limb,279,17,127);cam.name=sign<0?'Umlenkrolle-L':'Umlenkrolle-R';
    cyl(cam,coal,0,0,0,43,10);cyl(cam,accent,0,6,0,39,4);cyl(cam,iron,0,9,0,33,5);
    for(let j=0;j<6;j++){
      const theta=j*PI/3;
      cyl(cam,K,21*Math.sin(theta),12,21*Math.cos(theta),7,3);
    }
    cyl(cam,brass,0,13,0,10,6);box(cam,white,0,15,24,5,2,24);
    a.cams.push(cam);
    const cable=group(brace);cyl(cable,accent,0,0,0,2,1);
    (a.auxCords??=[]).push(cable);
    a.limbs.push(limb);
    const cord=group(g);
    cyl(cord,K,0,0,0,2.4,1);
    a.strings.push(cord);
  }
  const kassette=a.kassette=group(g);kassette.name='Bolzenkassette';
  // Eine Schiene, drei sichtbare Bolzen im offenen Kasten darunter.
  bevel(kassette,coal,0,-111.5,-314,56,9,451,4);
  for(const z of [-127,-288,-491]){
    bevel(kassette,iron,0,-40,z,52,42,25,6);
    for(const i of [-1,1]){
      bevel(kassette,coal,i*24,-81,z,9,64,28,4);
      screw(kassette,i*29,-93,z,4);
    }
  }
  for(let i=0;i<7;i++)box(kassette,iron,0,-117,-226-i*17,52,5,9);
  a.hubplatte=bolzenheber68(kassette);
  a.bolzen=Array.from({length:3},(_,j)=>{
    const p=group(kassette);p.name='Kassettenbolzen '+(j+1);
    barrel(p,nickel,0,-328,4,462);
    barrel(p,K,0,-556,6,24);
    for(const i of [-1,1])box(p,red,i*6,0,-165,13,6,41,0,i*.1);
    return p;
  });
  a.arrow=group(g,0,27,0);
  barrel(a.arrow,nickel,0,-345,4,508);
  barrel(a.arrow,K,0,-591,7,33);
  for(const side of [-1,1])box(a.arrow,red,side*7,0,-126,14,5,54,0,side*.099);
  a.scope=group(g);a.scope.name='Fernrohr';
  scope(a.scope,71,-36,92);
  for(const z of [-65,-7])bevel(a.scope,iron,0,22,z,27,24,18,4);
  const sights=a.mechanik=group(g);sights.name='Compoundarmbrust · Brücke';
  ironSights(sights,16,-395,58);
  for(const k of [-1,1]){
    rod(sights,coal,[k*22,13,16],[k*11,46,16],5);
    rod(sights,iron,[k*20,12,-395],[k*7,48,-395],4);
  }
  legend(g,'COMPOUND',-33.4,2,-147,96,18,-PI/2);
  wear(g,-33.2,7,-123,158,98,iron,steel);
  for(let i=0;i<8;i++)box(g,i%4===0?red:iron,-17,24.2,-325-21*i,i%4===0?12:7,1,2);
  Object.assign(a,{sight:71,off:[-23,-55,-256],front:605,height:27});
}
function powderTrail(a){
  const uniforms={phase:{value:0}};
  const material=new T.ShaderMaterial({
    uniforms,transparent:true,depthWrite:false,side:T.DoubleSide,
    vertexShader:`
      varying vec2 st;
      void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}
    `,
    fragmentShader:`
      varying vec2 st;
      uniform float phase;
      void main(){
        float v=st.y;
        float curl=.055*sin(v*13.-phase*6.)+.094*sin(v*9.-phase*8.);
        float dist=abs(st.x-.5-curl*v*1.7);
        float fog=1.-smoothstep(.011,.072+v*.11,dist);
        float ink=1.-smoothstep(.007,.022,abs(dist-.023-.06*v));
        float fade=(1.-v)*(1.-smoothstep(.38,.84,phase));
        gl_FragColor=vec4(.95,.94,.89,(fog*.22+ink*.17)*fade);
      }
    `
  });
  const plume=new T.Mesh(new T.PlaneGeometry(126,169),material);
  a.body.add(plume);plume.visible=false;plume.name='Laufrauch';return plume;
}
// Die beiden Signaturen der Setzerei mit gestanzten Blechen und sichtbaren
// Schellen. Alle Teile liegen im lokalen Koordinatensystem des Verschlusses.
function signature(a){
  const g=a.print=group(a.body),ink=0x145051,dye=0x70ecda;
  g.visible=false;
  if(a.id==='mp'){
    g.name='HK UMP45 SD · Mantel';
    const streben=a.sdSchaft=group(a.body);
    barrel(g,ink,6,-368,24,143);
    for(let i=0;i<9;i++)barrel(g,i===1?brass:coal,6,-308-i*15,25,4);
    for(const side of [-1,1]){
      for(let j=0;j<3;j++)box(g,dye,29*side,-2,-52-j*13,4,34,6,-.38);
      rod(streben,ink,[side*23,-1,32],[side*26,-54,155],6);
      box(streben,brass,side*23,-32,105,15,22,12,.43);
    }
    barrel(g,steel,6,-438,22,8);
    barrel(g,K,6,-443,14,5);
    bevel(g,ink,0,1,-159,62,44,74,7);
    legend(g,'UMP45 SD',-31.4,2,-157,53,21,-PI/2,0,'#8cfee6');
  }else{
    g.name='Remington 700 Prisma · Hartkern';
    const glas=a.messing=group(a.scope);glas.name='Remington 700 Prisma · Messingoptik';
    for(const z of [-167,-152,-45,-26]){
      ring(glas,brass,0,75,z,34,5.6);
      ring(glas,ink,0,75,z+4,34,3);
    }
    cyl(glas,brass,0,110,-110,15,13);
    cyl(glas,coal,0,118,-110,13,4);
    for(let j=0;j<12;j++)box(glas,white,14*Math.sin(j*PI/6),111,-110+14*Math.cos(j*PI/6),2,7,2);
    const kopf=a.prismaKopf=group(g);
    bevel(kopf,iron,0,6,-643,46,43,91,8);
    for(let j=0;j<3;j++)for(const k of [-1,1]){
      box(kopf,K,k*22.8,6,-619-j*18,3,23,10);
      box(g,brass,k*29,-16,-154-j*18,4,46,7,.35);
    }
    barrel(kopf,brass,6,-688,17,7);barrel(kopf,K,6,-693,12,4);
    box(g,ink,-27.5,-11,-279,5,31,119);
    legend(g,'700 PRISMA',-30.2,-10,-279,99,21,-PI/2,0,'#ffd880');
  }
}
// Öffnung und Verschlussfläche haben ihren Nullpunkt am Auswurf.
// Der bewegliche Teil bleibt in der Führung, auch beim Zurückspulen.
function auswurffenster(a){
  const sitz=fenster[a.id];
  if(!sitz)return;
  const [x,y,z]=sitz,{laenge,durchmesser}=huelse(a.id);
  const b=a.fenster=group(a.returning||a.neu?.rolle||a.body,x*a.side,y,z);
  b.name='Auswurffenster';
  b.rotation.z=Math.atan2(x?0:y,x*a.side);
  const d=laenge+10,h=durchmesser+4;
  // Mit dem Rahmen bis ins Gehäuse greifen.
  bevel(b,iron,-10,0,0,17,h+8,d+9,3);
  if(a.id==='p90')bevel(b,coal,-21,0,0,18,h+4,d+4,3);
  box(b,K,-1.5,0,0,2,h,d);
  box(b,steel,-.8,h/2+1,0,2.5,1.6,d-2);
  const schieber=a.fensterschieber=group(b,0,0,d/2);
  schieber.name='Verschlussfläche';
  box(schieber,steel,0,0,-d/2,1.6,h-1.4,d);
  box(schieber,nickel,.84,h*.28,-d/2,.6,h*.17,d-1);
  for(let j=0;j<3;j++)box(schieber,coal,.86,-h*.1,-4-j*3,.6,h*.6,1.3);
}
export function firearm(parent,id,side=1){
  const body=group(parent),a={body,id,side};
  body.name=id+(side<0?'-L':'-R');
  if(modell100[id])bau100(a,{ironSights,witness,scope});
  else if(arsenal63[id])bau63(a,{ironSights,witness,scope});
  else if(serie[id])serie[id](a,{ironSights,witness,scope});
  else if(posten[id])posten[id](a,{ironSights,scope,witness});
  else if(arsenal[id])arsenal[id](a,{ironSights,stock,witness});
  else if(ausgabe[id])ausgabe[id](a,{ironSights,stock,feed,witness,scope});
  else if(specialTools[id])specialTools[id](a,{ironSights,stock,feed});
  else if(workshop[id])workshop[id](a,{ironSights,stock,feed,witness});
  else if(id==='pistol'||id==='dual')pistol(a);
  else if(id==='revolver')revolver(a);
  else if(id==='bow')crossbow(a);
  else repeater(a,id);
  if(id==='mp'||id==='rifle')signature(a);
  serienRahmen(a);
  if(!a.messer&&!['bar','compound'].includes(id))abzug(a);
  auswurffenster(a);
  a.serieSchaft??=a.holzschaft||a.stock||body.getObjectByName('Serienschaft');
  schlittenBau(a);
  railsOn(a);
  laufBau(a);
  beschlaege(a,witness);
  feldbau138(a);
  if(id==='billard'){
    for(const teil of [a.laser,...Object.values(a.supports||{}),...Object.values(a.laeufe)])if(teil)a.neu.kippblock.add(teil)
  }
  if(id==='nitro'){
    for(const part of [a.can,a.bremse,a.laser,...Object.values(a.laeufe||{})])if(part?.isObject3D)a.neu.rohre.add(part);
  }
  for(const name of ['mag','slide','rotor','knob','fold','gate','pump','arrow','bolt']){
    if(a[name])a[name].name=name;
  }
  if(a.limbs)a.limbs.forEach((limb,i)=>{limb.name=i?'Bogen-R':'Bogen-L';});
  body.visible=false;
  if(a.neu||serie[id]&&id!=='harpoon'||['mp','carbine','dual','pistol','lmg','compact','double','lever','pump','rifle','revolver','flare','shield','rivet','mp5','uzi','sg550','akm','m82','gl','rocket','quad','gatling','rotation','sechser','eagle','fern'].includes(id))a.plume=powderTrail(a);
  const serienHebel=!a.neu?.hundert||arsenal63[id].modus.length>1;
  if((serienHebel||kitTraeger(id))&&!['pump','dual','bow','bar'].includes(id)){
    const edge=id==='quad'?103:id==='gatling'?77:id==='double'?37:id==='lmg'?41:id==='flamer'?41:id==='nail'?40:id==='revolver'?25:id==='pistol'||id==='compact'||id==='shield'?24:31;
    const rocker=a.selector=group(body,-edge,-18,-20);
    rocker.name='Wahlhebel';
    if(!serienHebel){a.kitHebel=rocker;rocker.visible=false;}
    cyl(rocker,coal,0,0,0,6,6,0,0,PI/2);
    if(['b93','vz61','c96','quad','g18','ppsh','m60','xm25','pkm'].includes(id))
      cyl(rocker,iron,10,0,0,5,21,0,0,PI/2);
    box(rocker,steel,-3,0,7,5,7,18);
    box(rocker,red,-6,0,13,3,6,6);
  }
  a.flash=group(body,0,a.height,-a.front-4);
  a.flash.name='Mündungslicht';
  // Uneinheitliche gerissene Umrisse. Die Blitzform sitzt physisch an der Laufmündung.
  if(!['bar','nail','bow','rivet','flamer','taser','harpoon'].includes(id))for(let j=0;j<2;j++){
    const star=new T.Shape();
    for(let k=0;k<24;k++){
      const angle=k*PI/12,r=k%2?18:46+(k*67%71);
      const x=r*Math.cos(angle),y=r*Math.sin(angle);
      if(k===0)star.moveTo(x,y);else star.lineTo(x,y);
    }
    star.closePath();
    const flare=new T.Mesh(new T.ShapeGeometry(star),new T.MeshBasicMaterial({color:id==='gotthard'?(j?0xdafff9:0x5ddfed):j?0xfff7dd:0xfc3919,side:T.DoubleSide}));
    flare.scale.setScalar(j?.66:1);flare.position.z=j*1.2;a.flash.add(flare);
  }
  if(id==='tkb059'){
    a.seitenlicht=[-25,25].map(x=>{
      const q=a.flash.clone();
      q.name=x<0?'Mündungslicht links':'Mündungslicht rechts';
      q.position.x=x;q.visible=false;body.add(q);return q;
    });
  }
  if(id==='double'||doppel128[id]){
    a.secondFlash=a.flash.clone();
    if(doppel128[id])a.secondFlash.name='Zweites Mündungslicht';
    body.add(a.secondFlash);a.secondFlash.visible=false;
  }
  if(serie[id]&&id!=='harpoon'||['pistol','dual','mp','carbine','compact','shield','rifle','lmg','pump','lever','mp5','uzi','sg550','akm','m82','rotation','eagle','fern'].includes(id)){
    const side=-a.side;
    const x=side*({pistol:23,dual:23,mp:31,carbine:33,shield:24,compact:21,rifle:32,lmg:44,pump:34,lever:29,mp5:29,uzi:27,sg550:30,akm:30,m82:41,fern:36,eagle:28,rotation:38,g18:22,b93:22,p90:33,vector:32,mp7:29,bizon:29,scar:33,aug:34,famas:34,g36c:33,vss:33,spas:36,aa12:36,m60:42,mg42:42}[id]);
    const port=a.port=group(body,x,12,-63);
    port.name='Patronenlager';port.visible=false;
    bevel(port,K,0,0,0,4,18,51,3);box(port,steel,side,9,0,6,2,50);
    const round=a.chamber=group(port,3*side,0,0);round.name='Lagerpatrone';
    barrel(round,brass,0,2,5,26);barrel(round,nickel,0,16,6,3);
    oval(round,id==='pump'?red:0xbc6b34,0,0,-14,5,5,7);
  }
  if(a.plume){
    const size=id==='flare'?34:id==='rivet'?19:id==='double'?29:15;
    const band=a.hot=new T.Mesh(new T.CylinderGeometry(size+2,size,34,12,1,true),
      new T.MeshBasicMaterial({color:0xff451d,transparent:true,depthWrite:false}));
    band.rotation.x=PI/2;band.name='Laufhitze';band.visible=false;body.add(band);
    if(a.bundle){
      // Die glühenden Enden drehen sich mit den Läufen. Alle sechs teilen
      // ein Material, dessen Deckkraft nur aus der gespeicherten Hitze folgt.
      const alle=a.glut=group(a.bundle);alle.name='Glutbänder';alle.visible=false;
      for(let i=0;i<6;i++){
        const ring=band.clone();ring.name='Glut '+(i+1);ring.visible=true;
        ring.position.copy(a.bundle.getObjectByName('Lauf '+(i+1)).position);
        ring.position.z=-741;alle.add(ring);
      }
    }
  }
  if(id==='corner'){
    const p=a.points
    // Alle Aufnahmen sind in Waffenkoordinaten gebaut und drehen sich
    // zusammen mit dem Lauf, einschliesslich Licht, Hitze und Rauch.
    for(const teil of [a.can,a.bremse,a.laser,a.flash,a.plume,a.hot,
      p.barrel,p.silencer,p.muzzle,p.laser,p.support,...Object.values(a.laeufe),...Object.values(a.supports)]){
      if(teil)a.neu.front.add(teil)
    }
  }
  pruefbau142(a);
  kennfarben(a);
  if(kurz29a.includes(id))bauKurz29(a);
  if(mp29a.includes(id))bauMP29(a);
  if(gewehre29b.includes(id))bau29b(a);
  if(ids29c.includes(id))bau29c(a);
  mechanik89(a);
  return a;
}
