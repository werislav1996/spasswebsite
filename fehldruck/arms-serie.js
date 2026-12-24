// Die neue Serie teilt nur Beschläge. Lage, Ladeweg und bewegliche Teile
// sind im lokalen Koordinatensystem der jeweiligen Waffe beschrieben.
import {PI,K,coal,iron,steel,nickel,white,red,brass,wood,leather,group,box,oval,cyl,barrel,rod,ring,bevel,screw,legend,wear,streak} from './arms-mesh.js';
const T=globalThis.THREE;
const huelle=new T.BoxGeometry();
const kunststoff=new T.MeshBasicMaterial({color:0x8af2cf,transparent:true,opacity:.22,depthWrite:false,side:T.DoubleSide});
function klarsicht(g,x,y,z,w,h,d){
 const q=new T.Mesh(huelle,kunststoff);q.name='Klarsichthülle';
 q.position.set(x,y,z);q.scale.set(w,h,d);q.renderOrder=2;g.add(q);
}
// Die gesamte Reihe teilt einen Zeichenbereich. Beide Sichtseiten
// zeigen denselben tatsächlichen Bestand, einschliesslich leerer Hülsen.
function sichtreihe(g,n,h,d,b,oben=false){
 const q=teil(g,'Sichtpatronen');
 for(let i=0;i<n;i++){
  const pos=(i+.5)*h/n,r=.405*h/n;
  if(oben){
   cyl(q,brass,0,1,h*.5-pos,r,b,0,0,PI/2);
   cyl(q,nickel,-b*.5,1,h*.5-pos,r*1.08,2,0,0,PI/2);
   oval(q,wood,b*.5,1,h*.5-pos,4,r*.9,r*.9);
  }else{
   barrel(q,brass,-pos-5,0,r,d-9);barrel(q,nickel,-pos-5,d*.5-4,r*1.06,2);
   oval(q,wood,0,-pos-5,-d*.5+4,r*.91,r*.91,6);
  }
  if(!i)q.userData.indices=q.userData.build.i.length;
 }
 return q;
}
const linksRechts=[-1,1],sand=0xba9866,schiefer=0x364754,olive=0x687051,minze=0x67d1bc,gelb=0xf4ab33;
export function teil(g,name,...ort){const p=group(g,...ort);p.name=name;return p;}
function rohr(g,y,von,bis,r,f=iron){
 barrel(g,f,y,-(von+bis)/2,r,bis-von);
 barrel(g,coal,y,-bis+16,r+3,29);
 for(let i=0;i<3;i++)barrel(g,i===2?steel:K,y,-bis+6+i*8,r+4,3);
 barrel(g,K,y,-bis,r*.79,3);
 ring(g,nickel,0,y,-bis-1,r*.92,1.1);
}
function rippen(g,c,x,y,z,n,abstand,h,d,neigung=0){
 for(const i of linksRechts)for(let j=0;j<n;j++)box(g,c,i*x,y,z-j*abstand,3,h,d,neigung);
}
function stempel(g,name,x,y,z,l,farbe='#f6e5c2'){
 for(const s of linksRechts){
  bevel(g,K,x*s,y,z,3,18,l+9,1);
  legend(g,name,(x+1.85)*s,y,z,l,13,PI*s/2,0,farbe);
  wear(g,(x+.3)*s,y+13,z,l,Math.ceil(x*37));
  for(const k of [-1,1])screw(g,x*s,y,z+k*(l*.5+11),2.7);
 }
}
function schloss(a,x,y,z,d){
 const p=a.slide=teil(a.body,'Schlitten');
 bevel(p,steel,0,y,z,x*2,18,d,4);
 for(const s of linksRechts){
  box(p,coal,s*x,y,z,3,12,d-8);
  box(p,nickel,s*(x+1),y+3,z,2,2,d-17);
 }
 const k=a.charger=teil(a.body,'Spannhebel');
 rod(k,steel,[-x,y,z-12],[-x-21,y+2,z-12],4.5);
 oval(k,coal,-x-22,y+3,z-12,7,9,13);
 a.spannpunkt=[-x-22,y+3,z-12];
}
function laufschiene(g,y,z,n){
 bevel(g,coal,0,y,z-(n-1)*6,31,10,n*12,3);
 for(let i=0;i<n;i++)box(g,i===0?steel:iron,0,y+5,z-i*12,39,6,7);
 // Die vordere Klemme greift über die letzten zwei Stege.
 return {hinten:z-12,vorne:z-(n-1)*12+6,basis:y+3};
}
function schacht(a,y,z,griff){
 a.magHome=[0,y,z];a.magHold=griff;
 a.mag=group(a.body,...a.magHome);
 return a.mag;
}
function kasten(g,a,n,witness,h,d,w,c,glas=false,zweites=false){
 const lippe=teil(g,'Zubringerpatrone',0,4,0);
 barrel(lippe,brass,0,2,5.6,d-9);barrel(lippe,nickel,0,d/2-2,6,2);
 oval(lippe,0xd46639,0,0,-d/2+5,5,5,9);
 if(glas){
  klarsicht(g,0,-h*.49,0,2*w,h,d);
  for(const i of linksRechts)box(g,iron,0,-h*.5,i*d*.5,2*w,2+h,3);
 }else bevel(g,c,0,-h*.49,0,2*w,h,d,4);
 for(const s of linksRechts){
  for(const j of [-1,1])box(g,coal,s*w,-.51*h,j*d*.35,3,h*.85,4);
  for(let j=0;j<3;j++)box(g,K,s*w,-h+13+j*6,0,3,3,d*.86);
 }
 bevel(g,K,0,-h,0,w*2+6,13,d+5,5);
 box(g,zweites?gelb:minze,0,-h+6,0,w*2+7,4,d+7);
 const q=glas?sichtreihe(g,n,h-17,d,2*w):witness(g,n,-a.side*(w+1.9),-6,0,h-17,d*.31);
 if(zweites)q.name='Sichtpatronen · Reserve';
 return [-a.side*(w+5),-h*.64,0];
}
function linear(g,a,n,witness,oben,glas){
 const p=teil(g,oben?'Deckmagazin':'Schneckenspeicher');
 const l=oben?273:n===64?329:278,r=oben?15:27;
 if(oben){
  if(glas)klarsicht(p,0,0,0,48,27,l);
  else bevel(p,schiefer,0,0,0,48,27,l,6);
  for(const s of linksRechts){
   bevel(p,K,0,0,(l/2-8)*s,51,32,19,4);
   for(let j=0;j<7;j++)box(p,iron,25*s,0,108-j*7,3,22,3,.21);
  }
  box(p,coal,0,13,0,19,4,l-14);
  for(let j=0;j<9;j++)box(p,steel,0,16,105-j*28,12,3,4);
 }else{
  barrel(p,schiefer,0,0,r,l);
  for(let j=0;j<12;j++)barrel(p,j===0||j===11?steel:coal,0,l/2-8-j*(l-16)/11,r+2,6);
  for(let j=0;j<8;j++){
   const phi=j*PI/4;
   box(p,iron,(r+1)*Math.sin(phi),(r+1)*Math.cos(phi),0,4,4,l-13,0,0,-phi);
  }
  barrel(p,K,0,-l/2,r-3,5);ring(p,gelb,0,0,-l/2-3,16,2);
  for(const i of linksRechts)box(p,steel,i*14,27,27,9,10,l*.61);
 }
 const fed=teil(g,'Zubringerpatrone',0,oben?-14:25,l*.29);
 barrel(fed,brass,0,0,5,36);
 if(glas)sichtreihe(p,n,l*.82,0,38,true);
 else{
  const sicht=group(p,0,0,l*.41);sicht.rotation.x=PI/2;
  witness(sicht,n,-(oben?25:29),0,0,l*.82,oben?11:18);
 }
 return [-(r+6),oben?11:-12,34];
}
export function serienMagazin(g,a,n,witness,k){
 const id=a.id;
 if(id==='p90'||id==='bizon')return linear(g,a,n,witness,id==='p90',k==='clear');
 if(k==='coupled'){
  const halt=kasten(g,a,n,witness,152,56,17,schiefer);
  const zweier=teil(g,'Koppelmagazin',-49,0,0);
  kasten(zweier,a,n,witness,152,56,17,schiefer,false,true);
  for(const y of [-57,-104]){
   bevel(g,iron,-24,y,0,88,14,61,5);box(g,gelb,-24,y,32,17,8,4);
  }
  return halt;
 }
 if(k==='clear')return kasten(g,a,n,witness,id==='aug'?151:147,61,18,0x557871,true);
 if(id==='m60'||id==='mg42'){
  const tief=n===100?152:113,q=kasten(g,a,n,witness,tief,94,54,id==='m60'?olive:schiefer);
  for(const s of linksRechts){
   for(const y of [-22,13])box(g,coal,y,-tief*.5,s*48,9,tief,6);
   legend(g,''+n,0,-tief*.62,s*49,31,20,s<0?PI:0);
  }
  return q;
 }
 const [h,d,w,c]=({
  g18:[119,36,13,coal],b93:[111,38,14,steel],mp7:[126,41,15,coal],vector:[123,44,16,schiefer],
  scar:[135,65,20,sand],aug:[153,61,18,olive],famas:[144,55,17,iron],g36c:[152,56,17,schiefer],
  vss:[105,58,17,coal],aa12:[142,72,21,iron]
 })[id]||[];
 if(!h)return null;
 return kasten(g,a,n,witness,h+(k==='extra'?77:k==='long'?46:0),d,w,c);
}
function standard(a,witness,n,y,z){
 const magazin=schacht(a,y,z,null);a.magHold=serienMagazin(magazin,a,n,witness,'standard');
}
function pistole(a,{ironSights,witness}){
 const g=a.body,italien=a.id==='b93',front=italien?217:174,p=a.slide=teil(g,'Schlitten');
 bevel(g,italien?schiefer:K,0,-14,30-front*.5,39,28,front+3,6);
 bevel(p,italien?iron:coal,0,10,27-front*.5,42,35,front+3,italien?10:4);
 if(italien){
  for(const i of linksRechts){
   box(p,steel,i*18,18,-89,7,17,172);
  }
  barrel(g,K,23,-115,11,135);barrel(g,steel,23,-125,10,98);
  const h=a.marteau=teil(g,'Hahn',0,9,35);
  box(h,iron,0,6,2,14,19,18,-.32);cyl(h,steel,0,14,8,6,14,0,0,PI/2);
 }else{
  box(p,steel,0,28,-52,29,2,48);box(p,K,0,29,-45,23,2,35);
  for(let j=0;j<4;j++)box(p,K,0,28,-95-12*j,15,3,7);
  for(let i=0;i<6;i++)box(g,iron,0,-28,-84-12*i,32,4,8);
  box(g,red,-22,-13,-33,3,5,15);
 }
 rippen(p,K,21,10,21,italien?10:7,5,24,2,italien?-.26:.05);
 stempel(p,italien?'93 R  /  III':'18  /  AUTO',21,8,-79,64);
 rohr(g,9,front-48,front,11);ironSights(p,14,29-front,42);
 standard(a,witness,italien?15:17,-17,12);
 Object.assign(a,{height:9,front,sight:42,off:[-27,-68,-16]});
}
function schienenvisier(g,ironSights,{hinten,vorne,basis},sicht){
 const visier=ironSights(g,hinten,vorne,sicht);
 const hoehe=sicht-13-basis;
 for(const z of [hinten,vorne]){
  bevel(visier,iron,0,basis+hoehe/2,z,41,hoehe,23,2);
  for(const s of linksRechts)screw(visier,s*20,basis+hoehe/2,z,2);
 }
 bevel(visier,coal,0,sicht-13,vorne,21,5,18,2);
}
function kurz(a,{ironSights,witness}){
 const g=a.body,id=a.id,mp7=id==='mp7',v=id==='vector',p90=id==='p90';
 const front=mp7?289:v?336:p90?316:492,y=p90?1:7;
 let schiene;
 if(p90){
  bevel(g,olive,0,-7,-25,64,65,435,17);
  bevel(g,olive,0,-36,117,65,82,151,19);
  bevel(g,K,0,-28,197,68,110,16,8);
  for(const s of linksRechts){
   rod(g,olive,[s*22,-24,-224],[s*22,-104,-126],13);
   rod(g,olive,[s*22,-104,-126],[s*22,-107,17],12);
   box(g,schiefer,s*33,-48,129,3,39,97);
   screw(g,s*35,-45,157,5);
  }
  // Der Tragegriff liegt vor der Kassette. Der obere Weg bleibt frei.
  bevel(g,coal,0,36,-230,52,57,65,11);
  schiene=laufschiene(g,68,-191,7);standard(a,witness,50,42,-13);
  rippen(g,iron,32,-6,-108,7,14,22,6,-.5);
 }else if(v){
  bevel(g,sand,0,2,-104,61,68,306,11);
  bevel(g,coal,0,-51,-129,58,118,131,8);
  for(const s of linksRechts){
   box(g,sand,26*s,-72,-109,13,123,65,-.30);
   rod(g,iron,[s*22,-19,31],[s*22,-101,-74],8);
   for(let i=0;i<4;i++)box(g,K,33*s,-48-i*14,-119+i*4,3,7,38,-.27);
  }
  schiene=laufschiene(g,37,28,23);standard(a,witness,19,-65,-111);
  a.schlittengewicht=teil(g,'Hubgewicht',0,-34,-148);
  box(a.schlittengewicht,steel,0,0,0,68,20,47);
  rippen(g,iron,31,11,-168,6,13,24,6,.27);
 }else if(mp7){
  bevel(g,schiefer,0,0,-102,54,68,294,10);
  bevel(g,coal,0,-23,-164,57,35,110,9);
  schiene=laufschiene(g,36,28,22);rippen(g,K,28,2,-112,8,13,27,6);
  standard(a,witness,20,-18,12);
 }else{
  bevel(g,schiefer,0,0,-110,54,67,313,10);
  barrel(g,iron,22,-182,16,322);
  bevel(g,wood,0,0,-315,65,58,167,15);
  rippen(g,leather,32,7,-261,7,18,20,8,.2);
  standard(a,witness,48,-60,-238);
  for(const z of [-376,-101])box(g,iron,0,-26,z,41,18,34);
 }
 rohr(a.lauf=group(g),y,front-119,front,13);schloss(a,p90?34:31,10,-58,81);
 stempel(g,({mp7:'MP 7',vector:'V  /  2',p90:'P  90',bizon:'PP  /  19'})[id],p90?34:31,-14,-42,64);
 const sicht=p90?96:mp7?62:v?61:58;
 if(schiene)schienenvisier(g,ironSights,schiene,sicht);
 else{
  // Die Bizon hat vorne nur den festen Lauf. Die Schelle sitzt vor der Schnecke.
  const z=45-front,visier=ironSights(g,14,z,sicht);
  bevel(visier,iron,0,38,14,35,14,24,4);
  barrel(g,coal,y,z,16,22);
  bevel(visier,iron,0,31,z,18,29,17,4);
  bevel(visier,coal,0,44,z,24,6,21,2);
  for(const s of linksRechts)screw(visier,s*9,31,z);
 }
 Object.assign(a,{height:y,front,sight:sicht,off:p90?[-23,-53,-190]:v?[-24,-49,-229]:mp7?[-21,-49,-172]:[-22,-54,-318]});
}

function lang(a,{ironSights,witness,scope}){
 const g=a.body,id=a.id,scar=id==='scar',aug=id==='aug',famas=id==='famas',bull=aug||famas,vss=id==='vss';
 const c=scar?sand:aug?olive:famas?schiefer:vss?wood:coal;
 const [front,mag,z,vorn,sicht]={
  scar:[574,20,-143,430,70],aug:[472,30,137,312,93],famas:[459,25,151,294,103],
  g36c:[502,30,-128,395,82],vss:[569,10,-116,272,58]
 }[id];
 bevel(g,vss?schiefer:c,0,0,-73,62,70,262,12);
 if(bull){
  bevel(g,c,0,-4,146,66,81,237,14);bevel(g,c,0,-27,224,67,112,109,16);
  bevel(g,K,0,-28,279,70,117,19,9);
  bevel(g,coal,0,-38,z,55,19,82,6);
  for(const s of linksRechts){
   streak(g,nickel,s*33,9,130,136,2,.04);
   for(const k of [75,199,254])screw(g,s*34,4,k,4);
   if(aug)rod(g,c,[s*19,-25,-105],[s*20,-107,-8],8);
  }
  if(aug){
   for(const k of [-95,-5])rod(g,olive,[0,29,k+39],[0,79,k],13);
   bevel(g,olive,0,73,-52,36,18,157,6);
   bevel(g,olive,0,1,-206,55,58,113,10);
   rippen(g,K,28,4,-172,6,14,22,5,.22);
  }else{
   for(const s of linksRechts)for(const k of [-246,87])rod(g,c,[s*16,25,k],[s*16,84,k-23],12);
   bevel(g,schiefer,0,83,-101,58,22,378,5);
   rippen(g,iron,29,83,44,15,22,14,7);
   bevel(g,iron,0,-1,-223,66,61,166,12);
   for(let j=0;j<9;j++)bevel(g,coal,0,-5,-153-16*j,69,60,6,12);
  }
 }else if(vss){
  bevel(g,wood,0,-8,-216,57,50,148,11);
  for(let j=0;j<6;j++)streak(g,leather,-29,-20+j*6,-214,113,3,.18);
  const fest=teil(g,'Integrierter Dämpfer');
  barrel(fest,coal,8,-407,24,320);
  for(const k of [258,276,501,549,563])barrel(fest,k===549?steel:iron,8,-k,26,8);
  ring(fest,nickel,0,8,-568,13,2);barrel(fest,K,8,-569,11,2);
  a.scope=teil(g,'Fernrohr');a.knob=scope(a.scope,83,-43,189);
 }else{
  const n=scar?14:11;
  bevel(g,c,0,1,-(vorn+141)/2,67,66,vorn-141,12);
  for(const i of linksRechts){
   box(g,iron,i*33,0,-277,6,22,164);
   for(let j=0;j<n;j++)box(g,scar?coal:iron,i*35,19,-174-17*j,4,11,12,-.08);
   for(let j=0;j<12;j++)box(g,K,i*37,0,-205-13*j,6,24,7);
  }
  if(scar){
   laufschiene(g,38,44,39);
   for(const i of linksRechts)bevel(g,iron,31*i,17,-60,5,11,119,2);
  }else{
   for(const k of [-213,35])box(g,coal,0,48,k,49,37,32,.36);
   laufschiene(g,65,61,27);bevel(g,iron,0,67,-106,51,9,301,4);
   for(const i of linksRechts)screw(g,29*i,53,30,5);
  }
 }
 if(!vss)rohr(a.lauf=group(g),8,vorn-74,front,14);
 if(!bull)bevel(g,coal,0,-36,z,52,29,78,5);
 standard(a,witness,mag,bull?-38:-43,z);
 schloss(a,33,11,bull?98:-103,89);
 stempel(g,({scar:'SC  /  H',aug:'AUG',famas:'F A  /  3',g36c:'36 C',vss:'V S S'})[id],33,-13,-42,63);
 ironSights(g,famas?53:12,vss?-496:aug?-112:famas?-269:51-front,sicht);
 if(!bull)box(g,coal,0,(sicht+10)*.5,51-front,17,sicht-25,19);
 Object.assign(a,{height:8,front,sight:vss?83:sicht,off:[-20,-43,aug?-221:famas?-238:vss?-224:-302]});
}
function schrot(a,{ironSights,witness}){
 const g=a.body,spas=a.id==='spas',front=spas?586:548;
 bevel(g,spas?iron:schiefer,0,1,-92,68,77,293,14);
 schloss(a,36,10,-78,88);
 if(spas){
  const mantel=teil(g,'Lochmantel');
  bevel(mantel,coal,0,13,-324,59,48,315,11);
  for(const y of [5,21])rippen(mantel,K,30,y,-193,14,20,10,12);
  for(let j=0;j<13;j++)box(mantel,K,0,37,-193-21*j,25,3,11);
  barrel(g,iron,-27,-323,16,386);
  a.pump=teil(g,'Handschlitten');
  bevel(a.pump,K,0,-36,-352,66,56,204,13);
  for(let j=0;j<14;j++)bevel(a.pump,j===1?steel:coal,0,-36,-263-j*14,70,61,7,10);
  a.gate=teil(g,'Ladefenster',0,-36,-132);
  bevel(a.gate,steel,0,1,24,35,6,64,3);
  const pegel=group(g,-4,-29,-478);pegel.rotation.x=PI/2;
  a.tubeRounds=witness(pegel,8,-14,44,0,88,19);
  a.shell=teil(g,'Röhrenpatrone');
  barrel(a.shell,red,0,0,11,61);barrel(a.shell,brass,0,29,12,13);
  box(g,gelb,-34,-22,-71,4,9,29);
 }else{
  bevel(g,olive,0,0,-318,72,72,262,16);
  rippen(g,coal,35,0,-212,15,15,38,7,-.21);
  laufschiene(g,43,28,26);
  bevel(g,coal,0,-39,-131,61,28,99,7);
  standard(a,witness,8,-43,-132);
 }
 rohr(a.lauf=group(g),9,433,front,18);ironSights(g,18,48-front,67);
 box(g,iron,0,35,48-front,21,46,24);
 stempel(g,spas?'SPAS  /  12':'AA  /  12',35,-14,-113,91);
 Object.assign(a,{height:9,front,sight:67,off:[-21,-54,spas?-355:-316]});
}
function gurtwaffe(a,{ironSights,witness}){
 const g=a.body,m60=a.id==='m60',front=m60?722:789;
 bevel(g,m60?olive:schiefer,0,3,-127,82,85,344,12);
 bevel(g,coal,0,-27,-121,81,36,249,8);
 const deckel=a.gurtDeckel=teil(g,'Gurtdeckel',0,41,-294);
 bevel(deckel,iron,0,3,142,91,25,290,6);
 bevel(deckel,coal,0,16,137,71,11,117,5);
 for(const k of [15,66,221,271])box(deckel,steel,0,16,k,69,7,9);
 cyl(g,steel,0,44,-293,10,93,0,0,PI/2);
 if(m60){
  bevel(g,olive,0,-8,-391,85,81,256,19);
  rippen(g,coal,42,-7,-295,12,18,40,9,-.14);
  for(const k of [-418,-332])rod(g,iron,[0,9,k],[35,109,k],8);
  barrel(g,coal,109,-375,16,115,35);
  for(let i=0;i<8;i++)barrel(g,iron,109,-340-i*10,17,4,35);
  barrel(g,coal,-23,-553,13,215);
 }else{
  bevel(g,iron,0,11,-471,56,57,411,10);
  rippen(g,K,28,14,-309,15,24,23,15,-.23);
  for(let j=0;j<13;j++)box(g,K,0,40,-312-26*j,25,3,15);
  a.temperatur=teil(g,'Hitzeleiste',-31,18,-402);
  box(a.temperatur,0xff6229,0,0,-110,5,11,221);
 }
 ironSights(g,9,-front+94,84);box(g,iron,0,40,-front+94,19,69,22);
 rohr(g,13,m60?497:646,front,m60?17:21);
 schloss(a,42,3,-74,83);
 standard(a,witness,m60?60:50,-45,-174);
 a.patronen=[];
 for(let i=0;i<13;i++){
  const q=teil(g,'Gurtglied '+(i+1),-21-Math.min(i,6)*13,36-Math.max(i-6,0)*14,-172);
  barrel(q,brass,0,0,6,60);barrel(q,nickel,0,30,6.6,4);oval(q,wood,0,0,-32,6,6,13);
  for(const z of [-16,10])barrel(q,coal,0,z,7,8);
  a.patronen.push(q);
 }
 stempel(g,m60?'M 60':'MG  /  42',43,-17,-73,71);
 Object.assign(a,{height:13,front,sight:84,off:[-24,-52,-395]});
}
function harpoon(a,{ironSights}){
 const g=a.body;
 bevel(g,0x247678,0,0,-92,54,62,262,11);
 barrel(g,schiefer,0,-374,26,452);
 for(let i=0;i<10;i++)barrel(g,i===9?gelb:iron,0,-209-i*42,28,8);
 for(const i of linksRechts){
  rod(g,gelb,[i*21,12,-551],[i*21,24,-66],4);
  rod(g,iron,[i*21,-16,-411],[i*21,-49,-245],8);
  rod(g,iron,[i*21,-49,-245],[i*21,-11,-151],9);
 }
 const p=a.harpune=teil(g,'Harpune');
 barrel(p,nickel,31,-322,4.5,622);oval(p,steel,0,31,-643,8,8,24);
 for(const i of linksRechts)rod(p,iron,[0,31,-651],[16*i,31,-604],3);
 for(let j=0;j<5;j++)barrel(p,j===3?gelb:red,31,-564-j*6,6,4);
 for(const z of [-593,-54])ring(g,iron,0,31,z,9,4);
 const hebel=a.ladehebel=teil(g,'Spannbügel',0,-23,-195);
 for(const s of linksRechts)rod(hebel,steel,[s*26,-4,9],[s*26,-46,-68],5);
 cyl(hebel,schiefer,0,-46,-68,11,59,0,0,PI/2);
 stempel(g,'TIEFSEE',28,-5,-54,77);
 ironSights(g,11,-489,61);
 Object.assign(a,{height:31,front:667,sight:61,off:[-24,-52,-299]});
}
export const serie={
 g18:pistole,b93:pistole,p90:kurz,vector:kurz,mp7:kurz,bizon:kurz,
 scar:lang,aug:lang,famas:lang,g36c:lang,vss:lang,spas:schrot,aa12:schrot,m60:gurtwaffe,mg42:gurtwaffe,harpoon
};
