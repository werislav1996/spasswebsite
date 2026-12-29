// Die neue Serie teilt nur Beschläge. Lage, Ladeweg und bewegliche Teile
// sind im lokalen Koordinatensystem der jeweiligen Waffe beschrieben.
import {PI,K,coal,iron,steel,nickel,white,red,brass,wood,leather,group,facette,box,oval,cyl,barrel,rod,ring,bevel,screw,legend,wear,streak} from './arms-mesh.js';
import {p90Schale,mp7Schale,augSchale} from './arms-kunststoff.js'
const T=globalThis.THREE;
const huelle=new T.BoxGeometry();
const kunststoff=new T.MeshBasicMaterial({color:0x8af2cf,transparent:true,opacity:.22,depthWrite:false,side:T.DoubleSide});
const rohrwand=new T.CylinderGeometry(1,1,1,24,1,true)
export function klarsichtRohr(g,x,y,z,r,l){
 const q=new T.Mesh(rohrwand,kunststoff)
 q.name='Klarsichtröhre'
 q.position.set(x,y,z)
 q.rotation.x=PI/2
 q.scale.set(r,l,r)
 q.renderOrder=2
 g.add(q)
}
export function klarsicht(g,x,y,z,w,h,d){
 const q=new T.Mesh(huelle,kunststoff);q.name='Klarsichthülle';
 q.position.set(x,y,z);q.scale.set(w,h,d);q.renderOrder=2;g.add(q);
}
// Die gesamte Reihe teilt einen Zeichenbereich. Beide Sichtseiten
// zeigen denselben tatsächlichen Bestand, einschliesslich leerer Hülsen.
export function sichtreihe(g,n,h,d,b,oben=false){
 const q=teil(g,'Sichtpatronen');
 // Eigener lokaler Schacht für die Mechanik. Damit bewegt sich der
 // Zubringer bei Ober- und Seitenzuführung mit dem ganzen Magazin.
 const schacht=teil(g,'Federführung',0,oben?1:-5,oben?h/2:0)
 if(oben)schacht.rotation.x=PI/2
 const platte=teil(schacht,'Zubringerplatte')
 const feder=teil(schacht,'Magazinfeder')
 const breite=b-3,tiefe=oben?20:d-3
 bevel(platte,iron,0,-2,0,breite,4,tiefe,1.5)
 for(const s of [-1,1]){
  box(platte,nickel,s*(breite/2-1),-1.6,0,2,2,tiefe*.66)
  // Eine zusammenhängende Feder pro Seite, unten an der Bodenplatte
  // abgestützt. Eine gemeinsame Skalierung ändert die Windungsabstände.
  const x=s*breite*.27,z=tiefe*.34
  for(let i=0;i<8;i++)rod(feder,steel,[x,i*h/8,(i%2?z:-z)],[x,(i+1)*h/8,(i%2?-z:z)],1.15)
 }
 feder.position.y=-h-5
 schacht.userData={h,n,oben}
 zubringer62(schacht,n)
 for(let i=0;i<n;i++){
  const pos=(i+.5)*h/n,r=.405*h/n;
  if(oben){
   cyl(q,brass,0,1,h*.5-pos,r,b,0,0,PI/2);
   cyl(q,nickel,-b*.5,1,h*.5-pos,r*1.08,2,0,0,PI/2);
   oval(q,wood,b*.5,1,h*.5-pos,4,r*.9,r*.9);
  }else{
   // Zwei versetzte Reihen, zur Lippe hin zusammengeführt. Hülsen,
   // Bodenränder und Spitzen bleiben im selben Zeichenbereich.
   const doppelt=n>=12&&b>=r*4.5
   const x=doppelt?(i%2?1:-1)*Math.min(b*.21,r*1.04)*Math.min(1,i*.55):0
   const radius=doppelt?r*1.32:r,spitze=Math.min(13,d*.19)
   barrel(q,brass,-pos-5,spitze*.5-1,radius,d-spitze-5,x)
   barrel(q,nickel,-pos-5,d*.5-3,radius*1.06,2,x)
   oval(q,wood,x,-pos-5,-d*.5+spitze*.91,radius*.85,radius*.85,spitze*.83)
  }
  if(!i)q.userData.indices=q.userData.build.i.length;
 }
 return q;
}
export function zubringer62(schacht,rest){
 const {h,n}=schacht.userData
 const y=-h*Math.min(n,Math.max(0,rest))/n
 const [platte,feder]=schacht.children
 platte.position.y=y
 feder.scale.y=(y-4-feder.position.y)/h
 feder.visible=feder.scale.y>.025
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
 // Beim offenen Verschluss sitzt der Mitnehmer in der seitlichen Nut.
 if(a.id==='g36c')bevel(k,iron,-x+3,y,z-12,13,13,22,3);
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
export function klarsichtMagazin(g,a,n,h,d,w){
 return kasten(g,a,n,null,h,d,w,0x557871,true);
}
function kasten(g,a,n,witness,h,d,w,c,glas=false,zweites=false){
 const lippe=teil(g,'Zubringerpatrone',0,4,0);
 barrel(lippe,brass,0,2,5.6,d-9);barrel(lippe,nickel,0,d/2-2,6,2);
 oval(lippe,0xd46639,0,0,-d/2+5,5,5,9);
 if(glas){
  klarsicht(g,0,-h*.49,0,2*w,h,d);
  g.userData.plakette=[-a.side*(w+2),-h+16,0,-a.side*PI/2];
  for(const i of linksRechts)box(g,iron,0,-h*.5,i*d*.5,2*w,2+h,3);
  for(const i of linksRechts)box(g,iron,i*w,-h+9,0,3,8,d);
 }else bevel(g,c,0,-h*.49,0,2*w,h,d,4);
 for(const s of linksRechts){
  for(const j of [-1,1])box(g,coal,s*w,-.51*h,j*d*.35,3,h*.85,4);
  for(let j=0;j<3;j++)box(g,K,s*w,-h+13+j*6,0,3,3,d*.86);
 }
 bevel(g,K,0,-h,0,w*2+6,13,d+5,5);
 const f1=a.id==='famas';
 box(g,f1?iron:zweites?gelb:minze,0,-h+6,0,w*2+7,f1?2:4,d+7);
 // Die Ladekontrolle bleibt am schmalen Fenster der dunklen F1-Kassette ablesbar.
 const q=glas?sichtreihe(g,n,h-17,d,2*w):witness(g,n,-a.side*(w+1.9),-6,0,h-17,d*(f1?.12:.31));
 if(zweites)q.name='Sichtpatronen · Reserve';
 return [-a.side*(w+5),-h*.64,0];
}
function linear(g,a,n,witness,oben,glas){
 const p=teil(g,oben?'Deckmagazin':'Schneckenspeicher');
 const l=oben?(n===35?233:273):n===64?329:n===32?221:278,r=oben?15:27;
 if(oben){
  if(glas){
   klarsicht(p,0,0,0,48,27,l);
   // Untere Führung und seitliche Halteleisten um den klaren Einsatz.
   bevel(p,iron,0,-12,0,31,6,l-12,2);
   for(const s of linksRechts)box(p,coal,s*22,-6,0,4,15,l-22);
  }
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
  scar:[135,65,20,sand],aug:[153,61,18,olive],famas:[78,55,17,0x30353b],g36c:[152,56,17,schiefer],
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
 const rahmen=italien?g:(a.serienRahmen=teil(g,'Seriengehäuse'));
 bevel(rahmen,italien?schiefer:K,0,-14,30-front*.5,39,28,front+3,6);
 if(italien){
  // Offene Mitte zwischen den beiden Schlittenwangen. Das Rohr
  // bleibt bei der Rückwärtsbewegung und bei Kit-Umbauten im Rahmen.
  bevel(p,iron,0,10,-9,42,35,75,8)
  bevel(p,iron,0,10,-180,42,35,20,8)
  for(const i of linksRechts){
   bevel(p,iron,i*17,7,-107,9,28,146,3)
   box(p,steel,i*17,22,-107,8,4,147)
  }
  // Das Innenrohr bleibt auch beim Wechsel der äusseren Schale stehen.
  barrel(teil(g,'93R · Innenrohr'),K,10,-113,12,140)
  const f=a.serienVordergriff=teil(g,'93R · Eingeklappter Griff',0,-34,-110)
  f.userData.sitzZ=-110
  cyl(f,iron,0,0,0,12,39,0,0,PI/2)
  bevel(f,coal,0,-5,-43,32,19,85,7)
  for(const i of linksRechts){
   screw(f,20*i,0,0,6)
   for(let j=0;j<7;j++)box(f,iron,i*16,-5,-21-j*9,3,14,4,-.21)
  }
  bevel(f,iron,0,-8,-82,37,25,12,5)
  const h=a.marteau=teil(g,'Hahn',0,9,35);
  box(h,iron,0,6,2,14,19,18,-.32);cyl(h,steel,0,14,8,6,14,0,0,PI/2);
 }else{
  bevel(p,coal,0,10,27-front*.5,42,35,front+3,4);
  box(p,steel,0,28,-52,29,2,48);box(p,K,0,29,-45,23,2,35);
  for(let j=0;j<4;j++)box(p,K,0,28,-95-12*j,15,3,7);
  for(let i=0;i<6;i++)box(rahmen,iron,0,-28,-84-12*i,32,4,8);
  box(g,red,-22,-13,-33,3,5,15);
 }
 rippen(p,K,21,10,21,italien?10:7,5,24,2,italien?-.26:.05);
 stempel(p,italien?'93 R  /  III':'18  /  AUTO',21,8,-79,64);
 rohr(a.lauf=group(g),9,front-48,front,11);ironSights(p,14,29-front,42);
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
  p90Schale(a);
  schiene=laufschiene(g,68,-171,9);standard(a,witness,50,42,-13);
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
  mp7Schale(a);
  schiene=laufschiene(g,36,28,22);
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

// Geschlossene, gefaste Querschnitte von hinten nach vorne. Die Backen
// des Tragebügels lassen sowohl den Durchgriff als auch die Visiernut frei.
function famasF1(a,{ironSights,witness}){
 const g=a.body,polymer=0x30363c,kappe=0x202328,blech=0x454b52;
 function schale(farbe,mitte,...schnitte){
  let alt;
  for(const [z,u,o,b] of schnitte){
   const r=Math.min(6,b*.46,(o-u)*.32),l=mitte-b,h=mitte+b;
   const q=[[l+r,u,z],[h-r,u,z],[h,u+r,z],[h,o-r,z],[h-r,o,z],[l+r,o,z],[l,o-r,z],[l,u+r,z]];
   for(let i=0;i<8;i++){
    const j=(i+1)%8;
    if(alt)facette(g,farbe,alt[i],q[i],q[j],alt[j]);
    else facette(g,farbe,[mitte,(o+u)/2,z],q[i],q[j]);
    if(z===schnitte.at(-1)[0])facette(g,farbe,[mitte,(o+u)/2,z],q[j],q[i]);
   }
   alt=q;
  }
 }
 schale(polymer,0,[333,-93,41,29],[291,-90,42,32],[192,-51,28,31],[90,-44,29,31],[61,-32,30,28],[36,-19,29,27]);
 schale(kappe,0,[348,-91,39,28],[342,-95,43,32],[329,-94,42,33]);
 schale(0x393f45,0,[322,24,43,30],[249,24,45,33],[227,24,29,30]);
 bevel(g,kappe,0,30,140,61,18,128,7);
 schale(blech,0,[165,-46,-26,28],[150,-49,-26,28],[102,-70,-26,27],[77,-70,-22,27],[67,-52,-22,27]);
 standard(a,witness,25,-39,128);
 schale(polymer,0,[87,-24,26,26],[27,-19,32,26],[-40,-28,32,28],[-81,-29,32,27],
  [-103,-35,32,30],[-228,-33,33,32],[-260,-26,29,29],[-277,-7,19,20]);
 for(let i=0;i<5;i++)bevel(g,kappe,0,-28,-123-26*i,60,18,18,7);
 const schlitten=a.slide=teil(g,'Schlitten');
 for(const i of linksRechts){
  bevel(g,K,i*31,10,133,5,21,109,2);
  bevel(schlitten,blech,i*33,10,133,4,15,97,1.8);
  box(schlitten,iron,i*35,15,133,1,2,83);
  screw(g,i*32,-21,81,5);screw(g,i*33,32,266,3.5);
  rod(g,iron,[i*33,-40,324],[i*33,-6,331],2.6);
  legend(g,'F1',i*31.7,-19,145,21,10,PI*i/2,0,'#a7aaa6');
  for(let j=0;j<5;j++)bevel(g,polymer,i*30,-18,-128-26*j,9,20,14,4);
 }
 // Die gerundeten Enden gehen in die Handschutzschalen über.
 schale(polymer,0,[83,16,63,28],[78,16,79,28],[67,15,86,28],[42,11,86,27],[32,20,65,24]);
 schale(polymer,0,[-223,22,66,25],[-236,12,86,27],[-251,12,83,28],[-260,12,71,28],[-273,8,23,22]);
 schale(kappe,0,[67,60,74,24],[34,56,74,24],[26,60,74,24],[-215,60,74,24],[-231,54,74,24],[-245,59,74,24]);
 for(const i of linksRechts){
  schale(polymer,20*i,[76,57,77,7],[64,55,87,8],[34,56,88,8],[23,60,88,8],[-210,60,88,8],[-229,54,87,8],[-247,58,85,8],[-256,56,76,7]);
  screw(g,i*29,33,51,5);
  cyl(g,blech,i*32,31,-236,11,13,0,0,PI/2);
  const f=teil(g,'Stützfuss',37*i,31,-236);
  (a.bipod??=[]).push(f);
  rod(f,kappe,[0,0,0],[0,0,265],6.5);rod(f,blech,[0,0,14],[0,0,82],8);
  for(const z of [15,76,248])cyl(f,iron,0,0,z,8.5,4,PI/2);
  bevel(f,kappe,0,0,265,15,31,14,4);screw(f,i*7,0,0,5);
 }
 const hebel=a.charger=teil(g,'Spannhebel');
 bevel(hebel,blech,0,39,-82,18,26,11,4);
 bevel(hebel,kappe,0,50,-82,26,7,16,3);a.spannpunkt=[-10,48,-82];
 rohr(a.lauf=group(g),8,267,393,8.5,blech);barrel(g,iron,8,-281,14,10);
 for(let i=0;i<10;i++)barrel(a.lauf,coal,8,-290-i*6.6,10,3);
 ironSights(g,56,-237,93);
 Object.assign(a,{height:8,front:393,sight:93,off:[-21,-41,-179]});
}
function lang(a,{ironSights,witness,scope}){
 const g=a.body,id=a.id,scar=id==='scar',aug=id==='aug',bull=aug,vss=id==='vss';
 const c=scar?sand:aug?olive:vss?wood:coal;
 const [front,mag,z,vorn,sicht]={
  scar:[574,20,-143,430,70],aug:[472,30,137,312,93],
  g36c:[502,30,-128,395,82],vss:[569,10,-116,272,58]
 }[id];
 if(!bull)bevel(g,vss?schiefer:c,0,0,-73,62,70,262,12);
 if(bull){
  augSchale(a);
 }else if(vss){
  bevel(g,wood,0,-8,-216,57,50,148,11);
  for(let j=0;j<6;j++)streak(g,leather,-29,-20+j*6,-214,113,3,.18);
  const fest=teil(g,'Integrierter Dämpfer');
  barrel(fest,coal,8,-407,24,320);
  for(const k of [258,276,501,549,563])barrel(fest,k===549?steel:iron,8,-k,26,8);
  ring(fest,nickel,0,8,-568,13,2);barrel(fest,K,8,-569,11,2);
  a.scope=teil(g,'Fernrohr');a.knob=scope(a.scope,83,-43,189);
  for(const z of [-103,17])bevel(a.scope,iron,0,37,z,25,23,19,4);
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
 stempel(g,({scar:'SC  /  H',aug:'AUG',g36c:'36 C',vss:'V S S'})[id],33,-13,-42,63);
 ironSights(g,12,vss?-496:aug?-112:51-front,sicht);
 if(!bull)box(g,coal,0,(sicht+10)*.5,51-front,17,sicht-25,19);
 Object.assign(a,{height:8,front,sight:vss?83:sicht,off:[-20,-43,aug?-221:vss?-224:-302]});
}
function schrot(a,{ironSights,witness}){
 const g=a.body,spas=a.id==='spas',front=spas?586:548;
 bevel(g,spas?iron:schiefer,0,1,-92,68,77,293,14);
 schloss(a,36,10,-78,88);
 if(spas){
  const mantel=a.lochmantel=teil(g,'Lochmantel');
  bevel(mantel,coal,0,13,-324,59,48,315,11);
  for(const y of [5,21])rippen(mantel,K,30,y,-193,14,20,10,12);
  for(let j=0;j<13;j++)box(mantel,K,0,37,-193-21*j,25,3,11);
  barrel(g,iron,-27,-323,16,386);
  // Der Pumpgriff trägt die beiden Führungsstangen. Die Kimme bekommt
  // denselben festen Sitz wie der hintere Steg der Gehäusevarianten.
  bevel(g,coal,0,44,18,37,24,35,7);
  for(const z of [-466,-216])bevel(mantel,iron,0,4,z,67,70,13,11);
  a.pump=teil(g,'Handschlitten');
  for(const i of linksRechts){
   rod(a.pump,steel,[i*24,-21,-338],[i*24,-21,-168],5);
   bevel(a.pump,coal,i*34,-42,-348,9,26,171,4);
   screw(a.pump,i*38,-44,-412,4);
  }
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
  // Hoher Rücken der AA-12, der Tragebügel bleibt bei offener Visierung frei.
  for(const z of [-242,-41])bevel(g,coal,0,46,z,43,19,24,6);
  bevel(g,schiefer,0,55,-141,41,9,228,4);
  for(const i of linksRechts){
   bevel(g,schiefer,i*35,-23,-319,10,20,207,4);
   for(const z of [-406,-237,-174,-89])screw(g,i*37,-23,z,4);
   rod(g,coal,[i*27,-32,-195],[i*27,-60,-168],6);
  }
  bevel(g,coal,0,6,-441,79,76,19,13);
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
  // Der feste Schaftansatz reicht bis zur Abschlusskappe bei z = 86.
  bevel(g,olive,0,-5,61,73,70,50,8);
  for(const i of linksRechts)screw(g,i*37,-5,60,6);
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
 if(m60)rohr(g,13,497,front,17);
 else{
  a.lauf=teil(g,'Laufgruppe');
  rohr(a.lauf,13,286,front,21);
 }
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
 scar:lang,aug:lang,famas:famasF1,g36c:lang,vss:lang,spas:schrot,aa12:schrot,m60:gurtwaffe,mg42:gurtwaffe,harpoon
};
