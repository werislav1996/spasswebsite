// Millimeter wie in arms-ausgabe. Der Platz im Block gehört zur Waffe,
// die Stellung des Bündels zur Simulation. Keine Motoruhr im Renderer.
import {PI,K,coal,iron,steel,nickel,brass,group,box,oval,barrel,rod,ring,bevel,screw,legend,wear} from './arms-mesh.js';
import {behalten,menge} from './arms-ladung.js';
const oliv=0x59674f,blau=0x33475b,dunkel=0x213042,gelb=0xffbd27,lack=0xcc4a2b,licht=0x4bedce;
const paar=[-1,1];
function teil(g,name,...at){
 const q=group(g,...at);q.name=name;return q;
}
function stempel(g,text,x,y,z,w,h,f){
 for(const i of paar)legend(g,text,x*i,y,z,w,h,i*PI/2,0,f);
}
function griff(g,z,y){
 for(const i of paar)rod(g,iron,[i*24,y+32,z-24],[i*18,y-5,z],8);
 bevel(g,K,0,y-40,z,42,95,49,8);
 for(let i=0;i<6;i++)bevel(g,coal,0,y-13-12*i,z,46,7,53,6);
 bevel(g,iron,0,y-88,z,52,12,60,6);
}
// Herausnehmbarer Viererblock samt Belegungen. Bei einem abgebrochenen
// Wechsel sind die neue und die alte Kassette eigenständige Modelle.
function kassette(parent,name){
 const g=teil(parent,name,0,73,148);
 bevel(g,dunkel,0,0,0,190,190,156,14);
 for(const z of [-67,54]){
  bevel(g,iron,0,0,z,193,193,11,15);
  bevel(g,gelb,0,0,z+7,194,194,4,15);
 }
 const rounds=[];
 for(let j=0;j<4;j++){
  const x=j%2?46:-46,y=j<2?46:-46;
  barrel(g,K,y,73,42,15,x);ring(g,steel,x,y,82,40,3);
  const q=teil(g,'Blockpatrone '+(j+1),x,y,85);
  barrel(q,oliv,0,0,34,15);barrel(q,iron,0,8,30,3);
  barrel(q,brass,0,11,11,4);ring(q,gelb,0,0,11,26,2.6);
  rounds.push(q);
 }
 // Gerippter Tragebügel an der Aussenseite.
 for(const z of [-42,39])box(g,steel,-111,-24,z,38,17,12);
 barrel(g,K,-24,0,12,92,-127);
 for(let j=0;j<5;j++)barrel(g,iron,-24,-24+12*j,13,5,-127);
 return {g,rounds};
}
export function vierdruck(a,{ironSights}){
 const g=a.body;
 // Freier seitlicher Einschub zwischen Stirnrahmen und Schulterpolster.
 bevel(g,oliv,0,73,-209,202,203,537,16);
 for(const z of [-429,-284,-93,42]){
  bevel(g,coal,0,73,z,209,208,23,16);
  bevel(g,steel,0,73,z+9,211,210,3,16);
 }
 for(const z of [-414,-400,-109])bevel(g,gelb,0,73,z,205,206,8,15);
 bevel(g,blau,0,73,-481,217,217,26,18);
 bevel(g,coal,0,73,-496,201,201,9,12);
 box(g,blau,107,73,156,13,185,222);
 // Die rechte Führung begrenzt die quer eingelegte Kassette.
 for(const y of [13,133])bevel(g,iron,98,y,146,15,16,166,4);
 box(g,iron,0,178,154,194,9,203);
 bevel(g,coal,0,73,267,202,205,35,14);
 bevel(g,dunkel,0,73,301,182,189,37,19);
 for(const y of [-1,41,83,125])box(g,K,0,y,322,142,15,7);
 const visier=teil(g,'Zielmodul');
 bevel(visier,iron,0,166,-45,99,13,89,4);
 bevel(visier,dunkel,0,185,-45,119,34,145,6);
 for(const i of paar){
  box(visier,blau,41*i,221,-43,13,72,47);
  box(visier,gelb,41*i,241,-18,7,14,4);
  for(let j=0;j<6;j++)box(g,coal,i*102,69,-378+j*15,6,105,8,-.29);
  for(const z of [-263,-143,23]){
   screw(g,i*103,145,z,5);screw(g,i*103,10,z,5);
  }
  wear(g,102*i,122,-194,106,233);
 }
 bevel(visier,coal,0,258,-43,91,11,48,4);
 bevel(g,iron,0,189,-449,32,34,27,4);
 ironSights(visier,-29,-449,219);
 stempel(g,'M202 FLASH   /   04',102,67,-192,142,31,'#f4e4b6');
 // Die vier Bohrungen sind einzeln abgesetzt. Die tieferen dunklen Böden
 // bleiben nach dem Abschuss frei von Spitze und farbiger Kontrollmarke.
 a.bores=[];
 for(let j=0;j<4;j++){
  const x=j%2?46:-46,y=73+(j<2?46:-46);
  const bore=teil(g,'Rohr '+(j+1),x,y,-514);
  barrel(bore,iron,0,4,44,24);barrel(bore,K,0,-9,38,5);
  ring(bore,steel,0,0,-13,40,4);ring(bore,coal,0,0,-15,34,4);
  const round=teil(bore,'Belegt');
  oval(round,oliv,0,0,-12,29,29,12);barrel(round,gelb,0,-22,13,4);
  const bx=-64+(j%2)*20,by=224-Math.floor(j/2)*20;
  box(visier,K,bx,by,-16,19,19,8);
  const indicator=teil(visier,'Rohranzeige '+(j+1),bx,by,-11);
  box(indicator,licht,0,0,0,13,13,2);
  const weiter=teil(indicator,'Nächstes Rohr');
  for(const s of paar){box(weiter,gelb,s*9,0,4,2,20,2);box(weiter,gelb,0,s*9,4,19,2,2);}
  a.bores.push({round,indicator,weiter});
 }
 a.lockLamp=teil(visier,'Suchmodus',58,214,-12);
 box(a.lockLamp,gelb,0,0,0,17,4,5);box(a.lockLamp,gelb,0,0,0,4,17,5);
 a.block=kassette(g,'Viererblock');a.nextBlock=kassette(g,'Wechselblock');
 a.boltLever=teil(g,'Blockriegel',-109,14,42);
 bevel(a.boltLever,iron,11,0,0,23,19,21,4);
 box(a.boltLever,coal,0,0,37,17,31,92);
 box(a.boltLever,gelb,-9,0,62,7,19,38);
 griff(g,-289,-48);
 Object.assign(a,{front:533,height:73,sight:219,off:[-15,-94,-289]});
}
function kasten(parent,name,witness){
 const g=teil(parent,name,-130,-91,-158);
 bevel(g,blau,0,0,0,110,175,183,12);
 for(const z of [-72,66]){
  bevel(g,coal,0,0,z,115,182,22,9);
  bevel(g,steel,0,0,z+6,117,184,4,10);
 }
 for(let j=0;j<5;j++)box(g,dunkel,-56,0,-45+15*j,5,131,8);
 box(g,iron,-31,76,0,21,10,176);box(g,lack,0,-70,92,82,11,4);
 const rounds=witness(g,120,-59,76,40,148,27);
 const pack=teil(g,'Rucksackanzeige'),zusatz=witness(pack,180,-59,76,40,148,27);
 for(const j of paar)box(g,iron,-73,-23,50*j,42,18,15);
 barrel(g,coal,-23,0,12,117,-91);barrel(g,lack,-23,0,13,53,-91);
 const standard=teil(g,'Serienanzeige');standard.add(rounds.parent);
 legend(standard,'120',0,16,92,74,44,0,0,'#ffbd57');
 legend(pack,'180',0,16,92,74,44,0,0,'#ffbd57');
 return {g,rounds,pack,standard,zusatz};
}
export function dauerfeuer(a,{ironSights,witness}){
 const g=a.body;
 bevel(g,dunkel,0,44,-106,146,139,361,20);
 bevel(g,blau,0,47,39,158,137,79,18);
 for(const z of [58,-68,-231]){
  bevel(g,coal,0,44,z,158,153,23,17);
  bevel(g,z===-231?lack:steel,0,44,z+9,159,155,6,17);
 }
 for(const i of paar){
  for(let j=0;j<7;j++)box(g,coal,i*80,52,-202+j*16,10,77,10,.24);
  for(const z of [24,-47,-247])screw(g,80*i,84,z,5);
  rod(g,iron,[i*51,107,2],[i*43,140,-37],10);
  rod(g,iron,[i*43,140,-37],[i*43,140,-167],10);
  rod(g,iron,[i*43,140,-167],[i*51,107,-189],10);
  box(g,lack,i*76,12,-7,4,9,78);
 }
 bevel(g,coal,0,118,-47,73,28,46,6);
 bevel(g,iron,0,124,-298,28,38,23,5);
 ironSights(g,-40,-298,153);
 stempel(g,'M134 MINIGUN',80,57,-7,88,19,'#ffd484');
 for(const z of [-293,-324,-352])barrel(g,z===-324?blau:coal,43,z,81,32);
 for(let j=0;j<12;j++){
  const r=PI*j/6;
  box(g,j%3?iron:lack,81*Math.sin(r),43+81*Math.cos(r),-322,19,10,81,0,0,-r);
 }
 // Die Lauföffnungen gehören zum rotierenden Bauteil, die Aufhängung
 // und das hintere Motorgehäuse bleiben stehen.
 const rotor=a.bundle=teil(g,'Laufbündel',0,43,0);
 barrel(rotor,iron,0,-533,18,332);
 for(let j=0;j<6;j++){
  const angle=j*PI/3;
  const rohr=teil(rotor,'Lauf '+(j+1),36*Math.sin(angle),36*Math.cos(angle),0);
  barrel(rohr,steel,0,-555,13,393);
  for(const z of [-407,-614,-716])barrel(rohr,coal,0,z,16,29);
  barrel(rohr,iron,0,-749,16,18);barrel(rohr,K,0,-760,12,7);
  ring(rohr,nickel,0,0,-763,14,2);
  if(j===0)barrel(rohr,lack,0,-674,14,34);
 }
 for(const z of [-390,-562,-699]){
  barrel(rotor,coal,0,z,58,22);barrel(rotor,iron,0,z+4,61,9);
  for(let j=0;j<6;j++){
   const phi=j*PI/3;
   box(rotor,j===0?gelb:blau,61*Math.sin(phi),61*Math.cos(phi),z,29,7,21,0,0,-phi);
  }
 }
 a.thermometer=[];
 bevel(g,K,0,69,83,122,39,12,5);
 for(let j=0;j<10;j++){
  const led=teil(g,'Wärmefeld '+j,-48+j*10.7,69,91);
  box(led,j<6?licht:j<8?gelb:lack,0,0,0,8,21,3);
  a.thermometer.push(led);
 }
 legend(g,'TEMP   /   06',0,31,82,85,18);
 a.feedDoor=teil(g,'Zufuhrdeckel',-64,109,-152);
 box(a.feedDoor,blau,-44,0,0,105,13,117);
 box(a.feedDoor,lack,-90,5,0,15,19,94);
 a.case=kasten(g,'Gurtkasten',witness);a.nextCase=kasten(g,'Wechselkasten',witness);
 a.chain=teil(g,'Zuführung',-77,75,-151);a.ammoBelt=[];
 for(let j=0;j<10;j++){
  const link=teil(a.chain,'Gurtpatrone '+j);
  barrel(link,brass,0,2,7,49);barrel(link,nickel,0,26,7.5,4);
  oval(link,0xb44e24,0,0,-22,6,6,17);
  barrel(link,coal,0,4,8,11);
  a.ammoBelt.push(link);
 }
 griff(g,-277,-33);
 Object.assign(a,{front:765,height:43,sight:153,off:[-15,-81,-277]});
}

const ramp=(t,a,b)=>{const x=Math.min(1,Math.max(0,(t-a)/(b-a)));return x*x*(3-2*x)};
const pulse=(t,a,b,c,d)=>ramp(t,a,b)*(1-ramp(t,c,d));
function belegung(block,mask){
 for(const [j,round] of block.rounds.entries())round.visible=!!mask[j];
}
function zaehler(q,n){
 q.children[0].geometry.setDrawRange(0,n*q.userData.indices);
 q.visible=n>0;
}
export function schwerePose(a,g,v){
 const {body,id}=a,{rp,loading,reload,view,weight,u,age}=v;
 const probe=weight*pulse(u,.236,.403,.594,.731);
 if(id==='rocket'){
  // Getrennte Bahnen: bis zur Oberkante links vom Mantel, dann waagerecht
  // zur Mitte. Nach dem Aufsetzen bewegt allein der Sattel die Patrone.
  const auf=Math.max(probe,pulse(rp,.143,.25,.74,.86));
  const lift=pulse(rp,.27,.5,.66,.74);
  body.position.y-=139*loading;body.position.z-=(172+286*(1-view.fit))*loading;
  body.position.x-=66*loading;
  body.rotation.y+=.46*loading;body.rotation.z-=.89*loading;
  a.hatch.rotation.z=-1.81*auf;
  a.lift.position.y=lift*157;
  for(const rail of a.guides)rail.scale.y=2+lift*157;
  const hoch=ramp(rp,.344,.5),seitlich=1-ramp(rp,.5,.58);
  const aus=ramp(rp,.16,.25);
  a.leerhuelse.visible=!!reload&&!reload.initial&&rp<.25;
  a.leerhuelse.position.set(-96*aus,25+152*aus,269);
  a.leerhuelse.rotation.z=.43*aus;
  a.payload.visible=!!g.mag||!!reload&&rp>=.25;
  a.payload.position.set(reload?-302*seitlich:0,reload&&rp<.66?-820+1082*hoch-80*ramp(rp,.58,.66):25+lift*157,179);
  a.payload.rotation.x=reload?.23*(1-hoch):0;
 }else if(id==='quad'){
  body.position.x+=(39-85*(1-view.fit))*(1-v.aim);
  body.position.z-=(139+233*(1-view.fit))*loading;
  body.position.y+=25*loading;
  body.rotation.y+=.32*loading;
  const mask=g.tubes||[0,1,2,3].map(i=>i<g.mag);
  const old=reload?.tubes||mask,neu=reload?.filled||mask;
  const weg=ramp(rp,.19,.35),ab=ramp(rp,.35,.446),heben=1-ramp(rp,.47,.60),ein=1-ramp(rp,.60,.75);
  a.boltLever.rotation.x=-1.56*Math.max(probe*.66,pulse(rp,.086,.15,.78,.90));
  a.block.g.visible=!reload||rp<.45||rp>=.78;
  a.block.g.position.set(rp<.78?-287*weg-48*ab:0,73-(rp<.78?785*ab:0),148);
  a.block.g.rotation.z=rp<.78?-.36*ab:0;
  a.nextBlock.g.visible=!!reload&&rp>.46&&rp<.78;
  a.nextBlock.g.position.set(-287*ein-48*heben,73-785*heben,148);
  a.nextBlock.g.rotation.z=-.36*heben;
  belegung(a.block,reload&&rp<.78?old:mask);belegung(a.nextBlock,neu);
  for(const [j,p] of a.bores.entries()){
   p.round.visible=!!mask[j]&&(!reload||rp<.215||rp>=.78);
   p.indicator.visible=!!mask[j];p.weiter.visible=g.tube===j;
   if(a.rohrleuchten)a.rohrleuchten[j].visible=!!mask[j];
  }
  a.lockLamp.visible=!!g.seek;
 }else{
  const {fit}=view;
  body.position.x+=89*(1-v.aim)*fit;
  body.rotation.y+=.085*fit*v.free*(1-loading)*(1-probe);
  body.position.z-=36*v.free;
  body.rotation.x+=.027*v.free*(1-loading);
  body.position.z-=(117+237*(1-fit))*loading;
  body.position.y+=19*loading;
  body.rotation.y+=.27*loading;
  a.bundle.rotation.z=(g.phase||0)*2*PI;
  for(const [j,mark] of a.thermometer.entries())mark.visible=(g.temp||0)>j/10;
  a.feedDoor.rotation.z=-1.276*Math.max(probe,pulse(rp,.105,.19,.72,.80));
  const weg=ramp(rp,.27,.36),senken=ramp(rp,.36,.428),holen=1-ramp(rp,.44,.535),ein=1-ramp(rp,.535,.60);
  a.case.g.visible=!reload||rp<.432||rp>=.8;
  a.case.g.position.set(-130-(rp<.8?98*weg:0),-91-(rp<.8?549*senken:0),-158);
  a.case.g.rotation.z=rp<.8?-.27*senken:0;
  a.nextCase.g.visible=!!reload&&rp>.436&&rp<.8;
  a.nextCase.g.position.set(-130-98*ein,-91-549*holen,-158);a.nextCase.g.rotation.z=-.27*holen;
  const bestand=reload&&rp<.8?reload.initial:g.mag;
  const neu=reload&&rp<.8?Math.min(v.cap,behalten(reload)+menge(g)):g.mag;
  for(const [teil,zahl] of [[a.case,bestand],[a.nextCase,neu]]){
   const gross=g.magazine==='pack';
   teil.standard.visible=!gross;teil.pack.visible=gross;
   zaehler(gross?teil.zusatz:teil.rounds,zahl);
  }
  const aus=pulse(rp,.19,.27,.60,.69);
  a.chain.position.set(-77-80*aus,75+25*aus+probe*13,-151);
  const n=rp<.27?bestand:neu;
  for(const [j,p] of a.ammoBelt.entries()){
   const k=j+1-ramp(age,0,.05),winkel=Math.min(1,k/7)*PI/2;
   p.position.set(-68*Math.sin(winkel),68*(Math.cos(winkel)-1)-Math.max(0,k-7)*13.5,0);
   p.rotation.z=winkel;p.visible=j<n&&(!reload||rp<.27||rp>.60);
  }
 }
}
function lukenhand(a,v,off,track){
 const {rp,weight,u,reload}=v;
 // Die Stützhand greift zuerst den Bügel und zieht sich vor der Übergabe
 // seitlich zurück. Beim Prüfen bleibt der Griff auf der Klappe, auch leer.
 const p=reload?rp:u;
 const weit=reload?pulse(p,.006,.07,.908,.992):weight*pulse(p,.09,.156,.785,.88);
 const oben=reload?pulse(p,.059,.105,.89,.956):weight*pulse(p,.144,.20,.77,.826);
 const griff=reload?Math.max(pulse(p,.097,.14,.25,.271),pulse(p,.71,.74,.86,.894)):weight*pulse(p,.19,.232,.731,.78);
 track(off.g,a.body,-151,-32,115,.02,.12,.12,weit);
 track(off.g,a.body,-159,198,158,0,0,.03,oben);
 // Nach dem Öffnen erst am Aussenrand hochziehen, dann über die
 // aufgeklappte Stirnkante zurück zur Tasche greifen.
 const bogen=reload?Math.max(pulse(rp,.23,.25,.269,.286),pulse(rp,.681,.708,.749,.778)):0;
 track(off.g,a.body,166,379,164,0,0,-.5,bogen);
 track(off.g,a.hatch,-127,61,0,0,0,0,griff);
 if(!reload)return;
 // Den Kopf der Rakete nie diagonal in die Ladeöffnung schieben.
 // Seitlich aufsteigen, auf den Sattel legen, Finger vollständig frei.
 const holen=pulse(rp,.261,.344,.615,.664);
 const abholen=pulse(rp,.286,.299,.32,.336);
 track(off.g,a.payload,-77-117*abholen,2,26,.025,.022,.14,holen);
 const frei=pulse(rp,.637,.67,.681,.708);
 track(off.g,a.body,-70,373,164,0,0,0,frei);
}
export function schwereHand(a,v,off,track){
 const {rp,weight,u}=v;
 const probe=weight*pulse(u,.166,.34,.60,.78);
 if(a.id==='rocket')return lukenhand(a,v,off,track);
 if(a.id==='quad'){
  track(off.g,a.boltLever,-11,-5,63,.24,.02,.66,Math.max(probe,pulse(rp,.012,.086,.15,.189),pulse(rp,.762,.80,.90,.993)));
  // In der Tasche stimmen beide lokalen Griffpunkte überein. Hier
  // direkt wechseln, damit die Hand nicht zum Vorderschaft zurückspringt.
  track(off.g,rp<.456||rp>=.78?a.block.g:a.nextBlock.g,-130,-24,0,.08,0,.14,pulse(rp,.15,.19,.742,.834));
 }else{
  const wechsel=Math.max(pulse(rp,.02,.092,.19,.218),pulse(rp,.68,.733,.8,.926));
  track(off.g,a.feedDoor,-93,9,4,.06,.15,.16,Math.max(wechsel,probe));
  track(off.g,a.chain,-39,0,0,.016,.09,.93,Math.max(pulse(rp,.18,.208,.254,.275),pulse(rp,.606,.653,.69,.737)));
  track(off.g,rp<.434||rp>=.8?a.case.g:a.nextCase.g,-91,-21,0,.04,.06,.09,pulse(rp,.236,.273,.59,.639));
 }
}
