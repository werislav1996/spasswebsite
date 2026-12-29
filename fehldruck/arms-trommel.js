import {wickelring89} from './arms-mechanik89.js'
import {wickelrad} from './arms-zufuhr66.js'
// Der Magazinursprung bleibt am Schacht. Auch zwei gekoppelte Rollen
// haben einen gemeinsamen Zubringer und nur eine Anzeige für den Bestand.
import {doppeltrommel} from './ausruestung.js';
import {K,PI,brass,coal,iron,nickel,steel,group,bevel,box,oval,barrel,ring,legend,screw,rod} from './arms-mesh.js';
import {behalten,menge} from './arms-ladung.js';

const beidseits=[-1,1];
// Mitte unter dem Magazinschacht, Radius, Tiefe, Farbe, Akzent.
const form={
 wa2000:[-96,46,73,0x4f433b,0xc3935c],m95:[-116,57,110,0x434e59,0x8b9da7],
 gyrojet:[-67,44,48,0x394b58,0xb6996d],
 intervention:[-108,58,112,0x394b58,0xb79969],m2:[-104,88,148,0x526048,brass],
 chronos:[-71,39,47,0x384655,0x6ceefa],
 p08:[-57,40,46],m1911:[-55,38,45],m92:[-62,43,49],p210:[-53,38,43],
 mac10:[-83,48,56],vz61:[-74,44,48],bren:[-92,58,73],fg42:[-86,52,71],
 mp40:[-89,52,54],fal:[-97,52,72],an94:[-93,53,58],stg44:[-98,54,63],
 g3:[-98,55,74],sg553:[-95,54,58],m1918:[-105,52,73],
 pkm:[-74,65,90,0x394b35,brass],m1919:[-78,65,96,iron,steel],mag58:[-73,64,89,0x4c553c,brass],
 xm25:[-123,75,93,0xb49b71,0xd8b26d],fmg9:[-105,45,54,0x353d47,0x849099],
 svd:[-113,55,75,0x493729,0xbc8951],m14ebr:[-118,63,76,0x394b58,0x88bfc2],
 g28:[-110,58,75,0x76634b,0xd8b26d],sg550sn:[-111,56,74,0x365a4f,0x75bf93],
 stgw57:[-114,62,79,0x4b4f52,0xb4bfc1],mp9:[-106,48,53,0x394b58,0x75bf93],
 g18:[-154,45,51,0x343d46,0x71dfcb],b93:[-149,41,48,0x52565b,0xce9257],
 mp7:[-166,52,56,0x344450,0xe49a47],shield:[-53,36,43,0x27515b,0x67e5c6],
 scar:[-109,62,72,0x81674d,0xf0be70],aug:[-114,65,62,0x566646,0xd4df80],
 famas:[-111,61,66,0x434e59,0xbacfb5],g36c:[-98,49,72,0x344451,0x76ddc8],
 vss:[-95,49,58,0x35393a,0xd49752],rifle:[-88,46,56,0x4f433b,0xdca760],
 fern:[-95,48,61,0x363c46,0x8dbcca],m82:[-118,66,81,0x514f4b,0xe6b663],
 lmg:[0,69,89,0x586343,0xf4ba53],m60:[-63,73,104,0x4c583d,0xe3b65e],
 mg42:[-59,69,96,0x36454f,0xe8a453],
 vector:[-116,57,60,0x363b40,0xd2a064],aa12:[-128,83,93,0x434f4d,0xdc8d43],
 pistol:[-53,39,46,0x474e54,0xdf6754],compact:[-45,33,39,0x303a42,0x66cec1],
 eagle:[-59,45,58,0x555863,0xd49a47],mp:[-106,62,56,0x39434b,0x54ccb7],
 mp5:[-103,57,57,0x373941,0xb55448],uzi:[-154,46,47,0x464952,0xd4b95c],
 carbine:[-91,49,75,0x373b41,0xdf7458],sg550:[-119,69,77,0x464f4a,0x85cfd0],
 akm:[-121,75,81,0x575550,0xcb9c64]
};
// Nur die quer eingebauten Rollen zeigen den Deckel zur freien Hand.
// Alle anderen nutzen die Laufachse und ihren eigenen Greifpunkt am Rand.
const laengsachse=new Set(['wa2000','m95','gyrojet','chronos','fern','intervention','xm25','fmg9','svd','m14ebr','g28','sg550sn','stgw57','mp9']);
const schacht={
 wa2000:[42,75],m95:[56,115],gyrojet:[26,42],
 intervention:[45,116],m2:[0,0],
 chronos:[31,42,4],
 pkm:[0,0],m1919:[0,0],mag58:[0,0],
 xm25:[62,93],fmg9:[30,42],svd:[42,75],m14ebr:[42,75],
 g28:[42,75],sg550sn:[42,75],stgw57:[42,75],mp9:[30,42],
 g18:[25,35],b93:[26,37],mp7:[29,40],shield:[25,34,94],
 scar:[37,58],aug:[34,54],famas:[33,54],vss:[32,47],
 rifle:[31,54],fern:[38,67],m82:[37,97],
 lmg:[],m60:[],mg42:[]
};
function grundplatte(f,r,b,c,rand){
 for(const i of beidseits){
  const z=i*b;
  barrel(f,coal,0,z,r+1.7,5);
  barrel(f,c,0,z+3*i,r-3.6,4);
  ring(f,rand,0,0,z+4.8*i,r-6,1.2);
  barrel(f,K,0,z+5*i,r*.42,4);
  barrel(f,c,0,z+7*i,r*.37,4);
 }
}
// Das LMG verwendet den beweglichen Gurtkasten als Aufhängung. M60
// und MG42 führen zwei getrennte Exemplare am gleichen Übergabepunkt.
export function querrolle(g,a,n){
 const {id,side}=a,[y,r,d,c,akzent]=form[id],b=d/2;
 const [breite,tiefe,anschluss=7]=schacht[id];
 const gurt=!breite,leicht=id==='lmg',hand=['g18','b93','mp7','shield'].includes(id);
 // Die M2 hat bereits einen seitlich versetzten Magazinanker.
 const x=gurt&&!leicht&&id!=='m2'?-58:0;
 const einlauf=id==='m2'?-13:leicht?-8:-95;
 const f=group(g,x,y,0);f.name=(gurt?'Gurttrommel · ':'Trommel · ')+id;
 const laengs=laengsachse.has(id);
 if(!laengs)f.rotation.y=-side*PI/2;
 barrel(f,c,0,0,r,d);
 grundplatte(f,r,b,c,gurt?steel:akzent);
 wickelring89(f,id,r,b,n)
 const noppen=gurt?12:id==='m82'?10:hand?6:8;
 for(let j=0;j<noppen;j++){
  const phi=PI*2*j/noppen,dx=Math.sin(phi),dy=Math.cos(phi);
  box(f,j===noppen/2?akzent:coal,dx*r,dy*r,0,gurt?12:8,5,d-5,0,0,-phi);
  for(const s of beidseits){
   const z=(b+5)*s;
   if(gurt||id==='m82'||id==='scar')box(f,iron,r*.64*dx,r*.64*dy,z,6,r*.39,3,0,0,-phi);
   if(j%2===0)barrel(f,nickel,r*.86*dy,z+1.2*s,1.9,3,r*.86*dx);
  }
 }
 for(const s of beidseits){
  const z=s*(b+10);
  legend(f,String(n),0,0,z,r*.57,r*.31,s<0?PI:0,0,'#ffdfaa');
  for(const i of beidseits)box(f,akzent,i*r*.44,-r*.52,z-s*3,6,12,3,0,0,i*.49);
 }
 const panel=group(f),felder=Math.min(10,n);panel.name='Sichtpatronen';panel.userData.felder=felder;
 // Ein gemeinsamer Zeichenbereich bedient die Schauöffnungen auf beiden
 // Seiten. Der erste Eintrag bleibt bis zur letzten Patrone sichtbar.
 for(let j=0;j<felder;j++){
  const t=(j/(felder-1)-.5)*PI*1.08,xx=r*.629*Math.sin(t),yy=r*.629*Math.cos(t),fach=r*.071;
  for(const s of beidseits){
   barrel(f,K,yy,(b+7.2)*s,fach*1.4,4,xx);
   barrel(panel,brass,yy,(b+9.4)*s,fach,2.2,xx);
   barrel(panel,nickel,yy,(b+11)*s,fach*.46,1.4,xx);
  }
  if(!j)panel.userData.indices=panel.userData.build.i.length;
 }
 if(gurt){
  const oben=y+r;
  if(id==='m2')bevel(g,iron,23,-10,0,72,55,100,7);
  bevel(g,coal,einlauf,oben-6,0,34,26,84,6);
  bevel(g,iron,einlauf,oben+7,0,38,8,89,3);
  bevel(g,K,einlauf,oben+11,0,25,4,77,2);
  // Zwei starre Haltenasen zum Gehäuse. Die Klappe am Behälter
  // bleibt an der Trommel, der grosse Deckel bewegt sich an der Waffe.
  for(const v of [-29,29]){
   box(g,steel,leicht?38:-19,oben-7,v,41,18,13);
   box(g,coal,leicht?52:-7,oben-1,v,18,16,17);
  }
  for(const i of beidseits){
   rod(f,iron,[i*r*.61,-r*.56,b+1],[i*r*.43,-r*.74,b+10],3.2);
  }
  rod(f,coal,[-r*.43,-r*.74,b+10],[r*.43,-r*.74,b+10],5.7);
 }else{
  const unten=y+r*.62,h=anschluss-unten;
  bevel(g,iron,0,anschluss-h/2,0,breite,h,tiefe,4);
  for(const s of beidseits){
   box(g,coal,s*breite*.49,anschluss-h*.53,0,3,h*.84,tiefe*.51);
   box(g,nickel,s*breite*.50,anschluss-5,0,2,9,tiefe*.87);
   screw(g,s*(breite*.5+2),y+r+9,0,2);
  }
  bevel(g,coal,0,y+r,0,breite+8,14,tiefe+7,4);
  bevel(g,akzent,0,y+r+4,0,breite+9,3,tiefe+8,1);
 }
 if(!leicht){
  const mund=group(g,gurt?einlauf:0,gurt?y+r+10:anschluss+1,0);mund.name='Zubringerpatrone';
  const l=id==='m2'?103:gurt?54:tiefe-7;
  const kaliber=id==='xm25'||id==='m2'?10:5.1;
  barrel(mund,brass,0,0,kaliber,l);barrel(mund,nickel,0,l/2,kaliber+.8,2);
  oval(mund,akzent,0,0,-l/2,kaliber,kaliber,8);
 }
 if(laengs){
  g.userData.plakette=[0,y-.48*r,b+9,0];
  g.userData.unten=[0,y-r-7,0];
  return [-side*(r+4),y-8,b*.42];
 }
 g.userData.plakette=[x-side*(b+8),y-.477*r,0,-side*PI/2];
 g.userData.unten=[x,y-r-7,0];
 return [x-side*(b+10),y-8,r*.28];
}
// Zwei Rollen mit gemeinsamem Zubringer. Die Grösse berücksichtigt
// Griff, Magazinsitz und Stützhand des jeweiligen Modells.
const haelften={
 xm25:[-126,59,94],
 fmg9:[-89,37,45],mac10:[-84,41,47],vz61:[-83,37,44],m92:[-75,36,44],
 vss:[-96,43,54],sg550sn:[-107,48,73],rifle:[-83,39,66],fern:[-91,42,71],
 m82:[-109,56,103],intervention:[-115,53,112],
 svd:[-109,48,74],
 mp9:[-114,39,48],b93:[-149,37,44],ash12:[-125,56,88],f2000:[-111,49,70],
 ppsh:[-90,43,53],thompson:[-87,44,53],mp40:[-93,43,52],
 fal:[-95,50,75],an94:[-97,48,58],stg44:[-102,49,64],
 g3:[-95,51,75],sg553:[-98,48,58],m1918:[-106,50,77],
 mp5:[-115,45,54],uzi:[-146,40,46],mp7:[-163,43,52],sg550:[-114,51,73],
 aug:[-113,49,62],famas:[-109,48,61],m14ebr:[-116,50,74],stgw57:[-111,51,73],
 g18:[-145,36,47],mp:[-98,45,54],vector:[-108,43,55],
 akm:[-112,55,75],scar:[-102,52,71],g28:[-98,49,68],aa12:[-111,61,89]
}
export function nagelrolle(g,a,n){
 const schwer=a.id==='rivet',y=schwer?-92:-65,r=schwer?69:57,b=schwer?43:34
 const farbe=schwer?0xe27624:0xf3b32d
 const f=group(g,0,y,0);f.name='Nagelrolle';f.rotation.y=Math.PI/2
 const hals=schwer?99:87
 bevel(g,iron,0,y+hals/2,0,36,hals,schwer?72:55,6)
 for(const i of beidseits)box(g,farbe,i*18,y+hals-14,0,4,21,44)
 barrel(f,coal,0,0,r,2*b)
 grundplatte(f,r,b,farbe,steel)
 for(let j=0;j<12;j++){
  const t=PI*j/6
  box(f,iron,r*Math.sin(t),r*Math.cos(t),0,9,5,2*b-10,0,0,-t)
 }
 wickelrad(f,r,b,n)
 const ringe=group(f);ringe.name='Sichtpatronen'
 for(let j=0;j<n;j++){
  const t=PI*2*j/n,x=Math.sin(t)*r*.72,h=Math.cos(t)*r*.72
  for(const i of beidseits){
   barrel(f,K,h,i*(b+5),schwer?7:3.1,3,x)
   barrel(ringe,nickel,h,i*(b+7),schwer?5:2.2,3,x)
  }
  if(!j)ringe.userData.indices=ringe.userData.build.i.length
 }
 for(const i of beidseits)legend(f,String(n),0,0,i*(b+10),r*.51,r*.29,i<0?PI:0,0,'#fff4cd')
 const nagel=group(g,0,y+hals,0);nagel.name='Zubringerpatrone'
 barrel(nagel,nickel,0,0,4,schwer?68:47)
 barrel(nagel,steel,0,schwer?34:23,7,3)
 g.userData.plakette=[-a.side*(b+11),y-r*.41,0,-a.side*PI/2]
 g.userData.unten=[0,y-r-6,0]
 return [-a.side*(b+12),y,9]
}
export function trommel(g,a,n){
 const {id,side}=a,key=g.userData.magazine;
 if(key==='coil')return nagelrolle(g,a,n);
 if(schacht[id]&&key!=='twin')return querrolle(g,a,n);
 const [y,r,d]=key==='twin'?haelften[id]:form[id];
 if(id==='bren')g.rotation.z=PI;
 if(id==='fg42')g.rotation.z=-PI/2;
 if(id==='an94')g.rotation.z=.11;
 const c=form[id]?.[3]??iron,akzent=form[id]?.[4]??steel;
 const paar=doppeltrommel(id,key),anschluss=['pistol','compact','eagle','shield'].includes(id)?94:7;
 const [hals,tiefe]=id==='xm25'?schacht.xm25:[anschluss>10?25:32,d*.73];
 const h=anschluss-y-(paar?0:.6*r);
 bevel(g,iron,0,anschluss-h/2,0,hals,h,tiefe,4);
 for(const s of beidseits){
  box(g,coal,s*hals*.5,anschluss-h*.55,0,3,h*.77,tiefe*.55);
  box(g,steel,s*hals*.5,anschluss-6,1,3,11,tiefe*.88);
 }
 const mund=group(g,0,anschluss+2,0);mund.name='Zubringerpatrone';
 const kaliber=id==='xm25'?11:5.4;
 barrel(mund,brass,0,2,kaliber,tiefe-6);barrel(mund,nickel,0,tiefe/2-1,kaliber+.6,2);
 oval(mund,akzent,0,0,-tiefe/2+3,kaliber-.4,kaliber-.4,9);
 const panel=group(g);panel.name='Sichtpatronen';panel.userData.felder=10;
 const links=paar?-(r+2):0;
 g.userData.unten=[0,y-r-7,0];
 if(paar)wickelring89(g,id,r,d/2,n,y)
 for(const x of paar?[links,-links]:[0]){
  const f=group(g,x,y,0);f.name=paar?'Doppeltrommel · '+(x<0?'links':'rechts'):'Trommel · '+id;
  const deckel=d*.5;
  barrel(f,c,0,0,r,d);
  for(const s of beidseits){
   const z=s*deckel;
   barrel(f,coal,0,z,r+1.8,6);
   barrel(f,c,0,z+s*3,r-4,3);
   ring(f,id==='akm'?iron:steel,0,0,z+s*5,r-8,1.5);
   barrel(f,coal,0,z+s*5,r*.37,4);
   barrel(f,iron,0,z+s*8,r*.27,3);
  }
  if(id==='eagle'){
   bevel(f,iron,0,0,0,2*r+6,2*r-2,d-6,16);
   for(const s of beidseits)box(f,coal,s*(r+3),0,0,4,42,d-10);
  }
  const rippen=id==='mp5'?21:id==='akm'?12:id==='compact'?5:8;
  for(let j=0;j<rippen;j++){
   const winkel=PI*2*j/rippen,dx=Math.sin(winkel),dy=Math.cos(winkel);
   if(id==='mp5'||id==='akm'){
    for(const s of beidseits)box(f,id==='akm'?steel:iron,dx*r*.61,dy*r*.61,(deckel+5)*s,
      id==='mp5'?3:6,r*.4,4,0,0,-winkel);
   }
   if(id!=='eagle')box(f,j===0?akzent:coal,r*dx,r*dy,0,6,4,d-6,0,0,-winkel);
  }
  if(paar&&x===links){
   box(g,iron,0,y+17,0,50,31,d-13);
   if(id==='g36c'){
    for(const s of beidseits){
     box(g,coal,0,y+34,s*(deckel+2),70,17,8);
     box(g,akzent,0,y+37,s*(deckel+7),39,4,3);
     for(const i of beidseits)barrel(g,steel,y+34,s*(deckel+7),3,4,27*i);
    }
   }
  }
  for(const s of beidseits){
   const wy=id==='mp'||id==='sg550'?r*.85:r*.63;
   box(f,K,s*(r+1),0,0,5,wy,d*.42);
   box(f,akzent,s*(r+3),wy*.5,0,2,5,d*.48);
  }
  // Beide Hälften der Doppeltrommel teilen eine Kapazitätsprägung.
  if(x===links){
   const seite=-side,abstand=(r+4)*seite;
   box(f,iron,seite*(r-5),r*.54,0,20,15,d*.35);
   box(f,coal,abstand,r*.54,0,3,14,d*.80);
   legend(f,(paar?'D':'T')+' • '+n,abstand+seite*1.8,r*.54,0,d*.77,11,seite*PI*.5,0,'#ffdb8b');
   legend(f,String(n),r*.27,-1,deckel+10,r*.86,r*.36,0,0,'#ffe9b6');
  }
  // Bei der Doppeltrommel gibt es eine Anzeige am gemeinsamen Zubringer.
  if(x!==links)continue;
  const rad=r*.66;
  for(let j=0;j<panel.userData.felder;j++){
   const t=(j/9-.5)*PI*1.18,xx=x+Math.sin(t)*rad,yy=y+Math.cos(t)*rad;
   const breite=r*.070;
   barrel(g,K,yy,deckel+7,breite*1.48,4,xx);
   barrel(panel,brass,yy,deckel+9.2,breite,2.5,xx);
   barrel(panel,nickel,yy,deckel+11,breite*.46,1,xx);
   const xRand=x-side*(r+4.3),span=id==='mp'||id==='sg550'?r*.85:r*.63;
   box(panel,akzent,xRand,y+(.45-j*.1)*span,0,2.4,span*.063,d*.34);
   if(j===0)panel.userData.indices=panel.userData.build.i.length;
  }
 }
 if(!paar)box(g,iron,-side*(r-6),y-.5*r,0,20,17,19);
 g.userData.plakette=[paar?0:-side*(r+4),paar?y-12:y-.5*r,paar?d/2+2:0,paar?0:-side*PI/2];
 return [(links-r-7)*side,y-7,9];
}
const clamp=t=>Math.min(1,Math.max(0,t));
const ramp=(t,a,b)=>{const k=clamp((t-a)/(b-a));return k*k*(3-2*k)};
export function trommelWechsel(a,g,r,u,loadedRounds){
 const {mag,spare,side}=a,[x,y,z]=a.magHome,left=side<0;
 const alt=left?r.initialLeft:r.initial,ab=ramp(u,.181,.387),an=1-ramp(u,.409,.69);
 // Zuerst gerade aus dem Schacht. Der Bogen zum Gurt verläuft hinten
 // am Modul vorbei. Während der Übergabe ist immer nur eine Trommel in der Hand.
 function bahn(p,q,weg){
  const b=ramp(q,.22,1),bogen=Math.sin(b*PI);
  p.position.set(x-side*(96*b+35*bogen),y-103*q-384*b,z+88*b+18*bogen);
  p.rotation.set(.093*q+.26*b,side*(weg?-.72:.63)*bogen,-.39*side*b);
 }
 // Eine leere Rotation und ein Schnellwechsel werfen den Behälter
 // bei «out» ab. Die separate Nachrüsttrommel bleibt sonst in der Hand.
 const abwurf=r.fast||!alt&&g.id==='rotation';
 mag.visible=u<(abwurf?.32:.39)||u>=.69;
 spare.visible=u>=.405&&u<.69;
 bahn(mag,u<.69?(abwurf?.37*ramp(u,.181,.32):ab):0,true);bahn(spare,an,false);
 loadedRounds(a.feeder,u<.69?alt:left?g.left:g.mag,g);
 if(spare.visible)loadedRounds(a.spareFeeder,(r.fast?0:behalten(r,left))+menge(g),g);
}
