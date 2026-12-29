import {heck90} from './werkstatt-90.js'
import {spirale104} from './arms-spirale104.js'
import {fenster109} from './arms-magazin109.js'
import {magazine85} from './werkstatt-85.js'
import {magazin85} from './arms-magazin85.js'
import {magazine80,heck80} from './werkstatt-80.js'
import {magazin80} from './arms-magazin80.js'
import {magazine75} from './werkstatt-75.js'
import {magazin75} from './arms-zufuhr75.js'
import {bau142,schale142,magazin142} from './arms-142.js'
import {bau138,schale138,zellensatz138} from './arms-138.js'
import {bau136,schale136,magazin136} from './arms-136.js'
import {masse136} from './arms-136-daten.js'
import {bau128,schale128,magazin128} from './arms-128.js'
import {masse128} from './arms-128-daten.js'
import {bau120,schale120,magazin120} from './arms-120.js'
import {arsenal120} from './arsenal120.js'
import {arsenal112} from './arsenal112-profile.js'
import {bau112,schale112,magazin112} from './arms-112.js'
import {historischeSchale,langesHolz,ladegriff61,kugelgriff} from './arms-historisch.js'
import {form,bullpup} from './arms-form31.js'
import {unterhebel} from './arms-schafthals.js'
import {singleAction,sporn,kurzvisier} from './arms-kurzwaffen.js'
import {striker,strikerSchale} from './arms-striker.js'
import {rahmen26} from './werkstatt-26.js'
// Gemeinsame Griffachse und Baugruppen für die Handkamera und die Werkbank.
// Nur bewegliche Teile bleiben nach dem Backen getrennte Objekte.
import {PI,K,coal,iron,steel,nickel,wood,leather,brass,red,box,cyl,barrel,ring,rod,bevel,screw,streak,wear,legend,facette} from './arms-mesh.js'
import {teil} from './arms-serie.js'
import {modell100} from './arms-100-daten.js'
import {arsenal100} from './arsenal100-profile.js'
const blau=0x384655,gruen=0x526048,nuss=0x884323,sand=0xab936b
const seiten=[-1,1]
function patrone(q,r=6,d=48,schrot=false){
 barrel(q,schrot?red:brass,0,0,r,d)
 barrel(q,schrot?brass:nickel,0,d/2-1,r+1,schrot?10:3)
 barrel(q,schrot?coal:leather,0,-d/2,r*.7,6)
}
function reihe(n,fn){return Array.from({length:n},(_,i)=>fn(i))}
function rippen(q,c,y,z,w,h,l,n,winkel=.08){
 for(const s of seiten)for(let j=0;j<n;j++)
  box(q,c,s*w/2,y,z+(j+.5-n*.5)*l/n,4,h,Math.min(l/n*.5,9),winkel)
}
function holz(q,y,z,w,l){
 for(const s of seiten)for(let j=0;j<6;j++)
  streak(q,j%2?leather:0xde9a58,s*(w*.5+.35),y+3*j-8,z+5*j-14,l*(.69-.031*j),1.3,.02*j)
}
function schiene(q,y,z,l){
 const n=Math.floor(l/14)
 bevel(q,coal,0,y,z,32,8,l,3)
 for(let i=0;i<n;i++)box(q,iron,0,y+6,z+(i+.5-n*.5)*14,37,5,8)
}
function lochung(q,y,z,r,l,n){
 for(const s of seiten)for(let j=0;j<n;j++)for(const h of [-1,1])
  cyl(q,K,s*(r-2),y+h*9,z+(j+.5-n*.5)*l/n,6.5,5,0,0,PI/2)
}
// Offener Hitzeschutz. Die vordere Kante bleibt hinter dem kürzesten
// wählbaren Lauf, auch wenn das Seriengehäuse im Archiv geklont wird.
function hitzeschutz(q,y,von,bis){
 const punkt=(i,r,z)=>[Math.cos(i*PI/12)*r,y+Math.sin(i*PI/12)*r,-z]
 for(let i=0;i<24;i++){
  const a=punkt(i,21,von),b=punkt(i+1,21,von),c=punkt(i+1,21,bis),d=punkt(i,21,bis)
  const e=punkt(i,18,bis),f=punkt(i+1,18,bis)
  facette(q,iron,a,d,c,b)
  facette(q,steel,d,e,f,c)
  facette(q,coal,e,punkt(i,18,von),punkt(i+1,18,von),f)
 }
 lochung(q,y,-(von+bis)/2,21,bis-von-13,14)
}
function trommel(q,r,d,n,shell=false,offen=false){
 barrel(q,coal,0,0,r,d)
 for(const s of seiten)barrel(q,iron,0,s*(d/2-3),r+2,5)
 if(!offen)barrel(q,steel,0,d/2,6,7)
 for(let j=0;j<n;j++){
  const u=2*PI*j/n,x=Math.sin(u),y=Math.cos(u)
  box(q,iron,x*r,y*r,0,9,3,d-16,0,0,-u)
  if(!offen)barrel(q,K,(r*.69)*y,d/2,shell?12:7,4,(r*.69)*x)
 }
}
// Alle Varianten besitzen dasselbe Füllstandsprotokoll wie die alten Magazine.
// Das Ersatzmagazin bekommt beim Backen einen eigenen Zeichenbereich.
export function magazin100(p,a,n,witness,k){
 if(magazine85[a.id]?.[0]===k)return magazin85(p,a.id,n)
 if(magazine80[a.id]?.[0]===k)return magazin80(p,a.id,n)
 if(magazine75[a.id]?.[0]===k)return magazin75(p,a.id,n)
 if(a.neu?.serie142&&(a.id!=='steinwaechter'||k==='beltDrum'))return magazin142(p,a,n,witness,k)
 if(a.neu?.serie138)return zellensatz138(p,n,witness)
 if(a.neu?.serie136)return magazin136(p,a,n,witness,k)
 if(a.neu?.serie128)return magazin128(p,a,n,witness,k)
 if(arsenal120[a.id])return magazin120(p,a,n,witness)
 if(arsenal112[a.id])return magazin112(p,a,n,witness,k,patrone)
 const {id}=a,{art}=arsenal100[id],kurz=modell100[id].hand<30
 const f=teil(p,'Magazinkörper'),top=teil(f,'Zubringerpatrone')
 const anzeige=(x,y,z,h,d)=>witness(f,n,x,y,z,h,d)
 if(art==='pan'){
  const r=id==='lewis'?119:143,h=n>50?51:31
  cyl(f,coal,0,h/2,0,r,h);cyl(f,iron,0,h-2,0,r+2,5)
  cyl(f,coal,0,h,0,r-8,7)
  for(let i=0;i<22;i++){
   const u=i*PI/11
   box(f,iron,.96*r*Math.sin(u),h+2,.96*r*Math.cos(u),5,5,.07*r,0,u)
  }
  const deckel=teil(f,'Tellerdeckel',0,h,0)
  deckel.rotation.x=-PI/2
  spirale104(deckel,n,r,-3,0,0,false,'teller')
  top.position.y=-4;patrone(top)
  p.userData.plakette=[-r,h*.5,0,-PI/2]
  return [-r+9,h*.5,0]
 }
 if(art==='cassette'){
  trommel(f,51,81,6,true)
  // Griffmulden auf der Wechselkassette, auch am Ersatzmagazin.
  for(let i=0;i<6;i++){
   const u=(i+.5)*PI/3,x=Math.sin(u),y=Math.cos(u)
   box(f,iron,51*x,51*y,0,19,5,71,0,0,-u)
   for(let j=-2;j<=2;j++)box(f,coal,54*x,54*y,j*12,16,3,6,0,0,-u)
  }
  for(const z of [-34,34])barrel(f,blau,0,z,54,5)
  top.position.set(0,35,3);patrone(top,10,78,true)
  for(let i=1;i<n;i++){
   const u=i*PI/3,q=teil(p,'Kontrollloch-'+i,35*Math.sin(u),35*Math.cos(u),3)
   patrone(q,10,78,true)
  }
  anzeige(-51,17,0,34,22)
  return [-51,-16,12]
 }
 if(k==='drum'||id==='rpd'||id==='mg34'&&k==='standard'){
  const r=id==='rpd'?(k==='light'?66:82):id==='ppsh'?73:63
  f.position.y=-r-14
  bevel(f,iron,0,r,0,41,52,50,5)
  trommel(f,r,62,12,false,true)
  spirale104(f,n,r,24)
  top.position.y=r+25;patrone(top,5,30)
  box(f,iron,-r,0,0,6,18,23)
  p.userData.plakette=[-r-3,-r-14,0,-PI/2]
  return [-r,-r-17,15]
 }
 if(art==='belt'){
  const leicht=id==='mg34'&&k==='light'
  const h=leicht?83:95+Math.min(80,n*.49),w=leicht?86:id==='m1919'?122:107
  bevel(f,id==='mg34'&&!leicht?iron:gruen,0,-h/2,0,w,h,147,7)
  if(leicht)for(const s of seiten){
   bevel(f,0x687056,s*(w/2),-h/2,0,5,45,75,2)
   for(const z of [-31,31])screw(f,s*(w/2+3),-h/2,z,4)
  }
  for(const s of seiten){
   for(const z of [-54,54])box(f,coal,s*w/2,-h/2,z,5,h-4,9)
   for(const y of [-9,9-h])box(f,K,s*w/2,y,0,7,6,151)
  }
  top.position.y=6;patrone(top)
  fenster109(f,n,-w/2-(leicht?3:1),-14,0,h-28,leicht?47:82)
  p.userData.plakette=[0,-h+22,73.5,0]
  return [-w/2,-h*.5,0]
 }
 if(art==='curved'){
  // Der bogenförmige Chauchat-Kasten hat eine offene Seitenwand.
  for(let j=0;j<15;j++){
   const u=j*.158
   const y=-108*Math.sin(u),z=-108*(1-Math.cos(u))
   box(f,iron,0,y,z,39,22,83,u)
   box(f,coal,0,y,z,41,19,62,u)
  }
  const q=teil(f,'Sichtpatronen')
  for(let i=0;i<n;i++){
   const u=2.23*(i+.5)/n,y=-108*Math.sin(u),z=-108*(1-Math.cos(u))
   box(q,brass,-21,y,z,2,160/n,48,u)
   box(q,nickel,-21,y-24*Math.sin(u),z+24*Math.cos(u),2.4,175/n,4,u)
   if(!i)q.userData.indices=q.userData.build.i.length
  }
  patrone(top)
  p.userData.plakette=[21,-91,-50,PI/2]
  return [-20,-90,-46]
 }
 const clip=id==='garand',mp=arsenal100[id].klasse==='Maschinenpistolen'
 const w=kurz?26:mp?32:id==='m95'?58:43,d=kurz?33:mp?43:id==='m95'?119:77
 const h=clip?49:kurz?17+(id==='m1911'&&k==='long'?9:Math.max(0,n-8)*2.45):mp?26+4.3*n:51+4.5*n
 const krumm=['an94','stg44','vz61','ppsh','sg553','bren'].includes(id)
 const c=clip?steel:id==='sg553'?0x595a43:id==='g3'?iron:coal
 if(id==='wa2000'&&k==='long')p.userData.plakette=[-w/2-1,-h+11,0,-PI/2]
 if(art==='top')f.rotation.z=PI
 if(id==='an94')f.rotation.z=.11
 if(clip)for(let i=0;i<n;i++){
  const patronen=teil(f,'Clipplatz '+i,(i%2?1:-1)*6,-5-i*6,0)
  patrone(patronen,5,67)
 }
 if(krumm){
  // Durchlaufende Wände und Längssicken statt einer Treppe aus Kästen.
  let vorher
  for(let j=0;j<=8;j++){
   const y=-h*j/8,z=-.22*h*(j/8)**2
   const ecken=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([i,u])=>[i*w/2,y,z+u*d/2])
   if(vorher)for(let i=0;i<4;i++){
    const n=(i+1)%4
    facette(f,c,vorher[i],ecken[i],ecken[n],vorher[n])
   }
   vorher=ecken
  }
  for(const s of seiten)for(let i=0;i<3;i++)for(let j=0;j<6;j++){
   const u=(j+.5)/6,z=d*(i-1)/4-.22*h*u*u
   box(f,iron,s*w/2,-h*u,z,4,h*.186,4,.44*u)
  }
 }else if(!clip)bevel(f,c,0,-h/2,0,w,h,d,5)
 bevel(f,iron,0,-h,krumm?-.22*h:0,w+4,7,d+4,3)
 for(const s of seiten){
  if(clip)box(f,c,s*13,-h*.5,0,3,h,39)
  else if(!krumm)for(let i=0;i<3;i++)box(f,iron,s*w/2,-h*.5,d*(i-1)/4,4,h*.85,4)
 }
 top.position.y=clip?-4:4
 patrone(top,mp||kurz?4.5:6,d*.81)
 anzeige(clip?-16:-w/2-1,-3,krumm?-.07*h:0,krumm?h*.81:h-5,d*.38)
 return [-w/2,(art==='top'?1:-1)*h*.63,krumm?-.08*h:0]
}
function hahn(a,z=33){
 const h=a.neu.hahn=teil(a.body,'Hahn',0,8,z)
 rod(h,iron,[0,0,0],[0,21,8],6)
 box(h,steel,0,19,13,12,7,17,.24)
 for(let i=0;i<4;i++)box(h,K,0,23,6+i*4,11,2,2)
}
function kurzesSystem(a){
 const {body:b,id,slide:s,neu:f}=a,{y,front,w}=modell100[id]
 if(id==='p08'){
  form(b,coal,[[-95,7,13,9],[-81,5,16,10],[-29,3,17,10],[24,3,16,10],[37,6,14,7]])
  bevel(s,iron,0,17,-49,28,15,66,3)
  // Zwei Gelenke mit gemeinsamem Knie. Die vordere Achse folgt dem Verschluss.
  f.knie=teil(b,'Kniegelenk',0,17,26)
  f.gelenk=teil(f.knie,'Vorderes Gelenk',0,0,-34)
  for(const p of [f.knie,f.gelenk]){
   bevel(p,iron,0,0,-17,25,11,35,3)
   for(const i of seiten){
    cyl(p,coal,17*i,0,0,11,9,0,0,PI/2)
    screw(p,22*i,0,0,4)
   }
  }
  for(const i of seiten){
   rod(f.knie,steel,[i*13,0,-5],[i*13,0,-28],2)
   box(f.gelenk,K,i*12,6,-18,5,4,19)
  }
  for(const i of seiten)for(let j=0;j<10;j++)
   box(f.gelenk,steel,21*i,9*Math.cos(j*PI/5),9*Math.sin(j*PI/5),3,2,2)
 }else if(id==='vp9'){
  barrel(b,coal,y,-114,19,274)
  barrel(s,iron,y,35,21,41)
  for(let j=0;j<12;j++){
   const u=j*PI/6
   box(s,coal,21*Math.cos(u),y+21*Math.sin(u),36,3,4,34,0,0,u)
  }
  for(const z of [16,53])barrel(s,steel,y,z,22,3)
  // Integrierte Hülse mit abgestuften Endkappen. Das hintere Griffstück
  // dreht beim manuellen Repetieren zusammen mit der Hand.
  for(const z of [-250,-127])barrel(b,iron,y,z,22,8)
  barrel(b,blau,y,-189,21,118)
  for(const z of [-239,-235,-143,-139])barrel(b,K,y,z,22,2)
  ring(s,coal,0,y,57,16,4)
  barrel(s,coal,y,55,15,7)
  for(const i of seiten){
   bevel(s,blau,i*20,y,33,8,15,31,3)
   for(let j=0;j<5;j++)box(s,K,i*24,y,21+j*6,3,12,3,.23)
   bevel(b,iron,i*16,-13,-28,6,13,94,3)
   screw(b,i*19,-10,-33,4)
  }
 }else{
  const offen=id==='m92',tief=id==='p210',c=tief?blau:id==='m1911'?iron:coal
  if(offen){
   bevel(s,c,0,y,-6,w,29,86)
   // Der Lauf bleibt in der offenen Oberseite sichtbar, die beiden
   // flachen Wangen und der vordere Steg folgen dem Schlitten.
   for(const i of seiten){
    bevel(s,blau,(w/2-4)*i,y-6,-104,8,14,123,3)
    cyl(s,steel,i*w/2,y+6,22,5,4,0,0,PI/2)
    box(s,iron,i*21,y+3,14,4,6,24,.26)
    bevel(b,coal,i*19,-1,-40,6,9,43,2)
    screw(b,i*22,-1,-37,4)
   }
   bevel(s,c,0,y,-161,w,27,20)
   barrel(b,steel,y,-102,11,126)
   barrel(b,iron,y,-65,12,29)
  }else bevel(s,c,0,y-(tief?3:0),-60,w-(tief?5:0),tief?22:29,front+20,6)
  for(const i of seiten){
   for(let j=0;j<7;j++)box(s,K,i*(w/2-(tief?2:0)),y,22-j*5,3,tief?12:19,2,.16)
   const x=i*(w/2-(tief?2:0))
   bevel(s,iron,x,y-6,-73,3,5,offen?108:119,1)
   box(s,steel,x+i,y-5,-74,2,1,offen?101:111)
   for(let j=0;j<(offen?0:tief?4:5);j++)box(s,K,x,y+2,-108+j*6,3,10,3,-.27)
   screw(b,i*w/2,-6,-9)
  }
  hahn(a,40)
 }
}
function walze(a){
 const {id,body:b,neu:f}=a,n=arsenal100[id].gun.cap,r=27
 const z=-65,d=59
 f.walze=teil(b,'Trommel',0,0,z)
 trommel(f.walze,r,d,n)
 // Die Stege auf der Stirnseite drehen um dieselbe Achse wie die Kammern.
 ring(f.walze,steel,0,0,d/2+1,r-1,1.6)
 for(let j=0;j<n;j++){
  const u=(j+.5)*2*PI/n
  rod(f.walze,iron,[0,0,d/2+2],[r*.73*Math.sin(u),r*.73*Math.cos(u),d/2+2],2)
 }
 barrel(f.walze,steel,0,d/2+3,8,5)
 barrel(f.walze,K,0,d/2+6,4,2)
 f.kammern=reihe(n,j=>{
  const u=j*2*PI/n,platz=teil(f.walze,'Kammer '+j,Math.sin(u)*r*.69,Math.cos(u)*r*.69,d*.5+2)
  barrel(platz,brass,0,0,6,4)
  barrel(platz,nickel,0,2,3,2)
  return platz
 })
 if(id==='saa'){
  singleAction(b)
  sporn(f.hahn=teil(b,'Hahn',0,8,30),iron,6)
 }else{
  bevel(b,iron,0,29,-51,31,12,151)
  bevel(b,coal,0,-7,4,38,52,65)
  hahn(a)
  bevel(b,iron,0,-21,-76,26,16,107,6)
 }
 if(id==='rhino'){
  // Sechs abgeflachte Flanken und die tiefe Laufachse der Rhino.
  for(let j=0;j<6;j++){
   const u=(j+.5)*PI/3
   box(f.walze,blau,27*Math.sin(u),27*Math.cos(u),0,29,4,49,0,0,-u)
   box(f.walze,K,29*Math.sin(u),29*Math.cos(u),-4,10,2,27,0,0,-u)
  }
  bevel(b,blau,0,-22,-69,47,21,69,6)
  for(const i of seiten){
   rod(b,iron,[i*17,-24,-91],[i*17,-34,-62],5)
   screw(b,i*24,-21,-34,4)
  }
 }
 f.klappe=teil(b,'Ladeklappe',-r*.59,0,z+d/2+3)
 bevel(f.klappe,iron,0,4,0,13,26,7,2)
}
function röhre(a){
 const {body:b,id,neu:f}=a,{front,hand}=modell100[id],pumpe=id==='w1897'||id==='shockwave'
 const von=id==='hs10'?-111:97,bis=front-(id==='w1887'?127:id==='benelli'?153:id==='hs10'?103:59)
 barrel(b,iron,-17,-(von+bis)*.5,14,bis-von)
 barrel(b,coal,-17,-bis,16,11)
 f.verlaengert=teil(b,'Rohrverlängerung')
 barrel(f.verlaengert,iron,-17,-bis-37,15,77);barrel(f.verlaengert,K,-17,-bis-77,16,9)
 f.klappe=teil(b,'Ladeklappe',0,-36,id==='hs10'?46:-132)
 bevel(f.klappe,steel,0,0,31,26,7,68,3)
 for(const s of seiten){
  bevel(f.klappe,iron,s*11,-3,30,4,4,54,1.5)
  cyl(f.klappe,steel,s*15,0,0,5,8,0,0,PI/2)
 }
 if(id==='w1887'){
  f.hebel=teil(b,'Unterhebel',0,-13,-69)
  unterhebel(a.holzHebel=teil(f.hebel,'Flacher Unterhebel'),id)
  const q=a.wechselHebel=teil(f.hebel,'Hoher Unterhebel')
  for(const [v,z,y,h] of [[0,0,-31,26],[-31,26,-72,35],[-72,35,-116,75],[-116,75,-111,146],[-111,146,-66,155],[-66,155,-39,126],[-39,126,-31,26]]){
   rod(q,iron,[0,v,z],[0,y,h],6)
  }
  for(const s of seiten){
   rod(q,brass,[5*s,-72,35],[5*s,-116,75],2.6)
   screw(q,7*s,-31,26,4)
  }
  hahn(a)
 }
 if(id==='benelli'){
  // Laufringe und Magazinabschluss gehören zum Rohr, die Ladefläche
  // und die eingesetzte Patrone müssen frei bleiben.
  for(const z of [-407,-237])bevel(b,iron,0,-1,z,43,67,13,10)
  for(let i=0;i<5;i++)barrel(b,i===4?steel:coal,-17,-416+i*4,18,2)
  for(const s of seiten){
   bevel(b,coal,s*29,-7,-87,6,28,175,3)
   for(const z of [-145,-49,15])screw(b,s*31,-7,z,4)
   rod(b,iron,[s*17,-24,-203],[s*17,-36,-249],5)
  }
  bevel(a.slide,steel,30,15,-91,5,14,54,2)
 }
 if(pumpe){
  const holzgriff=id==='w1897',p=f.pumpe=teil(b,'Pumpenschlitten',0,-21,-hand)
  bevel(p,holzgriff?wood:coal,0,0,0,55,47,153,15)
  for(let j=0;j<8;j++)bevel(p,holzgriff?nuss:iron,0,0,-55+j*16,59,51,5,12)
  for(const z of [-71,71]){
   bevel(p,iron,0,0,z,58,49,10,14)
   for(const s of seiten)screw(p,29*s,0,z,3)
  }
  if(holzgriff)hahn(a)
  else{
   // Die Handschlaufe bleibt am bewegten Schlitten, auch mit Holzschalen.
   const band=f.schlaufe=teil(p,'Handschlaufe')
   // Ein durchlaufendes Gewebeband mit zwei fest verschraubten Enden.
   for(const s of seiten){
    bevel(p,iron,0,-21,s*62,46,12,24,5)
    for(const x of [-16,16])cyl(p,steel,x,-27,s*62,4,4)
    for(const x of [-13,0,13]){
     const c=x?iron:coal
     rod(band,c,[x,-24,s*62],[x,-56,s*55],x?2.6:7)
     rod(band,c,[x,-56,s*55],[x,-71,s*36],x?2.6:7)
    }
    bevel(band,coal,0,-42,s*59,31,38,6,3)
   }
   bevel(band,K,0,-71,0,31,9,85,4)
   for(let i=-3;i<=3;i++)box(band,iron,0,-76,i*11,24,2,2)
   bevel(b,iron,0,0,-407,41,60,12,9)
   for(const s of seiten)rod(a.slide,steel,[s*20,-12,-259],[s*20,-12,-136],4)
   f.heck=159
  }
 }
}
function schwer(a){
 const {body:b,id,neu:f}=a,{mz,w}=modell100[id]
 f.deckel=teil(b,'Gehäusedeckel',0,39,-256)
 bevel(f.deckel,id==='mag58'?gruen:iron,0,9,133,w+5,22,267,7)
 for(let i=0;i<6;i++)box(f.deckel,coal,0,21,43+i*34,w,6,8)
 for(const s of seiten){
  cyl(f.deckel,coal,s*w*.44,0,0,11,21,0,0,PI/2)
  screw(f.deckel,s*(w*.44+11),0,0,6)
  bevel(f.deckel,steel,s*(w+5)/2,6,131,4,4,218,1.5)
  for(let i=0;i<3;i++)box(f.deckel,K,s*(w+6)/2,12,215+i*9,4,10,4,.24)
 }
 if(id==='mag58'){
  for(const i of seiten){
   bevel(f.deckel,iron,i*43,10,138,8,24,174,3)
   for(const z of [64,120,182])screw(f.deckel,i*47,9,z,4)
   bevel(b,iron,i*38,14,mz,17,12,101,4)
  }
  for(const dz of [-36,36])rod(b,coal,[-39,13,mz+dz],[-77,8,mz+dz],5)
 }
 f.gurt=teil(b,'Gurtzuführung',0,28,mz)
 f.glieder=reihe(11,j=>{
  const q=teil(f.gurt,'Gurtglied '+j,-12-Math.min(4,j)*15,-Math.max(0,j-4)*16,0)
  patrone(q,6,61);barrel(q,iron,0,0,8,17)
  if(id==='mag58'){
   for(const z of [-13,13])barrel(q,coal,0,z,8,5)
   if(j<4)box(q,iron,-7,3,0,14,5,11)
   else if(j<10)box(q,iron,0,-8,0,6,16,11)
  }
  return q
 })
}
// Führungskragen schliessen den Abstand zwischen dem tieferen Boden
// der einzelnen Gehäuse und den festen Sitzen der austauschbaren Magazine.
function schacht(a){
 const {id,body}=a,{my,mz,w}=modell100[id],{art}=arsenal100[id]
 if(my==null||art==='clip')return
 if(art==='cassette'){
  // Die offene Seite bleibt frei, die Verriegelung sitzt an der hinteren Wange.
  for(const z of [61,164]){
   bevel(body,coal,-43,-6,z,6,68,13,3)
   for(const y of [-31,19])screw(body,-46,y,z,4)
  }
  raste(a,body,-47,14,164)
  return
 }
 if(my<-85){
  // Bei Griffmagazinen sitzt der Drücker oberhalb des Griffbodens.
  raste(a,body,-w/2-1,-16,-14)
  return
 }
 const b=(heck90[id]||heck80[id]||rahmen26[id]?.[0]==='bullpup')?(a.schacht26=teil(body,'Magazinschacht')):body
 const oben=my>0,gurt=art==='belt',mp=arsenal100[id].klasse==='Maschinenpistolen'
 const breite=gurt?w+7:Math.min(w,id==='m95'?70:mp?45:53)
 const tiefe=id==='m95'?131:gurt?147:mp?57:87
 const y=oben?my-10:my+6
 bevel(b,iron,0,y,mz,breite,29,tiefe,5)
 bevel(b,coal,0,my,mz,breite+6,8,tiefe+5,3)
 const rand=my+(oben?4:-4)
 for(const s of seiten){
  const x=s*(breite/2+3)
  bevel(b,steel,x,rand,mz,4,4,tiefe-5,1)
  for(const k of [-1,1])screw(b,x,y,mz+k*(tiefe*.5-8),3)
 }
 raste(a,b,-Math.max(breite/2+5,w/2+2),y,mz+tiefe*.19)
}
// Teil des Schachts, damit auch der hintere Sitz den Beschlag mitnimmt.
function raste(a,b,x,y,z){
 const q=a.neu.raste=teil(b,'Magazinraste',x,y,z)
 cyl(b,iron,x+5,y,z,7,15,0,0,PI/2)
 bevel(q,coal,0,0,-9,6,11,30,3)
 for(let i=0;i<3;i++)box(q,steel,-3,0,-10-i*5,2,8,2)
 screw(q,-4,0,0,3)
}
function system(a){
 const {body:b,id,neu:f,slide:s}=a,{w,hand,y}=modell100[id],{art}=arsenal100[id]
 schacht(a)
 if(id==='striker')striker(a)
 else if(art==='cylinder')walze(a)
 else if(art==='manual'||art==='pistol')return kurzesSystem(a)
 if(['lever','tube','pump'].includes(art))röhre(a)
 if(art==='belt')schwer(a)
 if(art==='strip'||art==='clip'){
  langesHolz(a)
  if(id==='mosin'){
   bevel(b,iron,0,-29,-119,42,58,64)
   f.streifen=teil(b,'Ladestreifen',0,44,-111)
   box(f.streifen,iron,0,26,31,19,65,5)
   f.serie=reihe(5,j=>{
    const q=teil(f.streifen,'Streifenplatz '+(j+1),0,j*12,0)
    patrone(q,5,57)
    return q
   })
  }else{
   f.clip=teil(b,'Leerer Garand-Clip')
   for(const i of seiten)box(f.clip,steel,14*i,0,0,3,49,37)
   box(f.clip,iron,0,-24,0,30,3,37)
   for(const s of seiten)box(f.clip,steel,s*15,0,2,3,36,5)
  }
 }
 if(id==='m95'||id==='wa2000'||id==='six12'||id==='hs10'){
  const rear=id==='m95'?256:id==='wa2000'?228:212
  bevel(b,coal,0,-2,rear-16,w+6,113,41,9)
  bevel(b,id==='wa2000'?wood:iron,0,36,109,w,26,188,7)
  f.heck=rear
  if(id!=='hs10')bullpup(a)
 }
 if(art==='clip'||art==='strip'||art==='bolt'){
  const z=id==='m95'?133:-17
  barrel(s,steel,y,z,13,126)
  for(const dz of [43,53])barrel(s,iron,y,z+dz,17,6)
  for(const i of seiten)rod(s,iron,[i*11,y+8,z-47],[i*11,y+8,z+32],2.5)
 }
 if(art==='cylinder'||art==='cassette')return
 const links=['g3','mp40','fal'].includes(id),oben=['mac10','thompson'].includes(id)
 const z=id==='g3'?-281:id==='mosin'?-16:id==='m95'?81:id==='hs10'?63:-71
 const x=(links?-1:1)*(w/2+22)
 f.zug=id==='vz61'?teil(s,'Ladegriff',30,10,-17):teil(s,'Ladegriff',oben?0:x,oben?43:y,z)
 if(id==='g3')f.ruhelage=z
 if(oben){
  cyl(f.zug,iron,0,-8,0,6,31)
  cyl(f.zug,coal,0,5,0,13,9)
 }else if(id==='vz61')ladegriff61(f.zug)
 else if(id==='mosin')kugelgriff(f.zug,x)
 else{
  rod(f.zug,steel,[0,0,0],[x>0?-29:29,0,0],6)
  cyl(f.zug,coal,0,0,0,10,23,PI/2)
 }
 if(id==='mp40'||id==='g3')barrel(b,coal,17,-89,29,269)
 if(id==='g3')barrel(b,iron,32,-282,10,434)
 if(id==='fal'){
  barrel(b,iron,37,-379,9,422)
  bevel(b,iron,0,29,-572,38,74,26)
  for(let i=0;i<5;i++)barrel(a.lauf,iron,15,-651+i*9,19,6)
  rod(b,iron,[-27,31,-166],[-39,50,-234],6)
  rod(b,nuss,[-39,50,-234],[-41,49,-324],11)
 }
 if(id==='g3'){
  for(const i of seiten)bevel(b,iron,i*29,11,-119,6,25,197,3)
 }
 if(id==='thompson'||id==='mg34'||id==='bren'){
  for(let j=0;j<5;j++)barrel(a.lauf,j%2?iron:coal,y,-a.front+17+j*9,modell100[id].r+4,7)
 }
 if(id==='m1919')for(const i of seiten){
  box(b,iron,i*41,2,-141,4,31,198)
  for(let j=0;j<8;j++)screw(b,i*43,2,-59-j*24,3)
 }
 if(id==='sg553'||id==='benelli'||id==='six12'||id==='m95')schiene(b,id==='m95'?51:40,-72,177)
 if(id==='m95'){
  const q=f.bremse=teil(b,'Doppelkammerbremse',0,y,-a.front)
  for(const z of [7,38,71])bevel(q,iron,0,0,z,114,66,12)
  for(const i of seiten){
   box(q,coal,0,i*31,38,80,6,77)
   for(const z of [7,38,71]){
    bevel(q,blau,i*54,0,z,10,62,14,4)
    for(const h of [-21,21])screw(q,i*59,h,z,4)
   }
   rod(q,iron,[i*31,30,69],[i*19,16,101],6)
  }
  barrel(q,coal,0,82,26,23)
  barrel(q,K,0,2,14,6)
  ring(q,steel,0,0,0,15,2)
 }
 if(id==='an94'){
  const q=f.rolle=teil(b,'Rücklaufgruppe')
  bevel(q,iron,0,1,-135,68,53,202,8)
  // Die Walzen laufen mit der Gruppe hinter der feststehenden Führung.
  for(const i of seiten){
   for(const dy of [-22,23])bevel(b,coal,i*35,dy,-132,8,10,207,4)
   bevel(q,blau,i*35,1,-186,6,28,58,3)
   for(let j=0;j<4;j++)box(q,K,i*38,1,-202+11*j,4,23,5,-.34)
   screw(q,i*38,0,-61,5)
  }
  barrel(q,coal,-17,-357,10,288,-12)
  bevel(q,iron,-10,-1,-482,37,56,21,6)
  for(const z of [-a.front+25,-a.front+57])barrel(a.lauf,coal,y,z,23,24)
 }
 if(id==='lewis'||id==='dp27')barrel(b,iron,-19,-hand-111,13,485)
}
// Die Serienteile, Kurzrahmen und längeren Varianten teilen die echten
// Anschlussstellen. Magazin, Schlitten und Griff bleiben eigenständig.
export function schale100(q,a,wahl){
 const {id}=a,{front,y,hand,w,kurz}=modell100[id],{art}=arsenal100[id]
 if(a.neu?.serie142)return schale142(q,a,wahl)
 if(a.neu?.serie138)return schale138(q,a,wahl)
 if(masse136[id])return schale136(q,a,wahl)
 if(masse128[id])return schale128(q,a,wahl)
 if(arsenal120[id])return schale120(q,a,wahl)
 if(arsenal112[id])return schale112(q,a)
 if(id==='striker')return strikerSchale(q,wahl)
 if(id==='saa'&&wahl==='none'){
  barrel(q,iron,y,-120,12,41)
  barrel(q,steel,y,-111,13,7)
  return
 }
 if(wahl==='none'&&historischeSchale(q,a))return
 const k=wahl==='kurzrahmen',l=wahl==='langrahmen',d=k?-1:l?1:0
 if(hand<30){
  if(art==='cylinder'){
   const lang=front-119+(id==='saa'?-kurz:0)+d*7
   bevel(q,id==='saa'?iron:blau,0,id==='saa'?16:3,-101-lang/2,id==='saa'?25:38,id==='saa'?28:53,lang,6)
   if(l)rippen(q,K,y+3,-101-lang/2,id==='saa'?25:39,14,lang-6,7,.28)
   if(id==='rhino'){
    for(let i=0;i<5;i++)box(q,coal,0,31,-110-i*19,37,7,11)
    bevel(q,coal,0,-18,-161,42,31,119,6)
    for(const i of seiten){
     bevel(q,iron,i*20,12,-151,5,20,99,2)
     for(let j=0;j<4;j++)box(q,K,i*23,12,-119-j*21,3,14,13,.23)
     for(let j=0;j<5;j++)box(q,iron,i*17,-33,-116-j*20,6,5,13)
    }
   }
   return
  }
  const bis=(id==='p08'?91:id==='vp9'?122:135)+d*22,breite=w+d*4
  bevel(q,id==='p210'?iron:coal,0,-9,(34-bis)/2,breite,24,34+bis,6)
  if(l)rippen(q,steel,-10,-bis*.57,breite,11,bis*.66,7,.29)
  if(id==='vp9')for(let j=0;j<(l?9:k?0:6);j++)barrel(q,coal,y,-146-10*j,22,5)
  else for(const s of seiten)screw(q,s*breite/2,-9,13)
  return
 }
 const bull=['hs10','six12','wa2000','m95'].includes(id)
 const hinten=bull?id==='m95'?256:id==='wa2000'?228:212:48
 const vorn=bull?104:id==='mac10'?137:id==='vz61'?141:Math.min(hand-32,art==='belt'?280:199)
 const farbe={phosphat:0x536260,bronze:0x906043,modern:0x485443,experimental:0x444952}[wahl]
 const c=farbe??({m1919:iron,sg553:gruen,an94:blau,hs10:0x353539,stg44:iron,benelli:blau,g3:gruen,six12:sand,w1887:iron,w1897:iron,wa2000:nuss,mag58:gruen,ppsh:iron})[id]??coal
 const h=bull?79:art==='belt'?74:id==='mp40'||id==='vz61'?48:62
 bevel(q,c,0,3,(hinten-vorn)/2,w+d*3,h+d*5,vorn+hinten,8)
 for(const s of seiten){
  const x=s*(w+3*d)/2
  box(q,iron,x,-12,5,3,5,53)
  for(const z of [hinten-15,14,33-vorn])screw(q,x,-12,z,3.6)
  wear(q,x,-15,-vorn*.51,vorn*.58,front)
 }
 if(id==='mp40'&&farbe){
  const ende=wahl==='bronze'?282:317
  barrel(q,farbe,y,-(ende+vorn)/2,23,ende-vorn+6)
  for(const z of [vorn+5,ende-7])barrel(q,coal,y,-z,25,13)
  bevel(q,coal,0,-11,-218,45,21,118,6)
  rippen(q,farbe,-12,-216,45,15,96,9,-.18)
  for(const s of seiten)box(q,wahl==='bronze'?brass:nickel,s*24,10,-58,2,3,151)
  return
 }
 if(id==='stg44'&&farbe){
  const frei=wahl==='experimental',ende=frei?476:432
  schiene(q,36,-124,312)
  if(!frei){
   bevel(q,farbe,0,6,-307,62,69,244,12)
   for(const s of seiten)for(let j=0;j<8;j++){
    const z=-224-j*26
    bevel(q,K,31*s,18,z,4,12,19,2)
    box(q,steel,33*s,13,z,1.5,2,14)
   }
   schiene(q,-30,-315,190)
  }else{
   for(const s of seiten){
    for(const dy of [-17,38])bevel(q,steel,25*s,dy,-332,13,12,283,4)
    for(let i=0;i<5;i++){
     const z=-198-i*54
     rod(q,iron,[25*s,-17,z],[25*s,38,z-47],6)
     screw(q,32*s,-17,z,4)
    }
   }
  }
  for(const z of [206,ende-13])bevel(q,coal,0,9,-z,69,72,19,10)
  bevel(q,frei?red:iron,0,9,2-ende,65,68,7,9)
  return
 }
 if(art==='lever'||art==='tube'){
  const holzgriff=id==='w1887'
  const bis=Math.min(front-kurz-31,hand+112+d*62)
  const mitte=-(bis+vorn)/2
  if(id==='benelli'){
   form(q,coal,[[-bis-6,-10,23,22],[-bis+21,-9,30,32],[-vorn-32,-7,32,33],[-vorn+8,-3,26,25]])
   for(const s of seiten){
    for(let i=0;i<12;i++)box(q,iron,s*31,-7,-vorn-26-(bis-vorn-52)*i/11,5,31,6,.29)
    rod(q,blau,[s*24,12,-vorn],[s*23,14,-bis+11],5)
   }
  }else{
   bevel(q,holzgriff?wood:coal,0,-15,mitte,54,54,bis-vorn+18,12)
   if(holzgriff)holz(q,-11,mitte,54,bis-vorn)
   else rippen(q,iron,-15,mitte,55,37,bis-vorn,10,.18)
  }
  if(id==='hs10'&&!k){
   for(const z of [51,-153])bevel(q,iron,0,57,z,20,47,19)
   bevel(q,coal,0,77,-51,l?36:26,14,233)
   if(l)rippen(q,steel,77,-51,36,7,183,8)
  }
  if(id==='benelli'&&l){
   schiene(q,-42,mitte,bis-vorn)
   for(const s of seiten)bevel(q,iron,31*s,1,mitte,9,16,bis-vorn,4)
  }
  return
 }
 if(art==='pump'){
  if(l){
   const kuerzung=arsenal100[id].lauf.includes('K')?kurz:0
   hitzeschutz(q,y,vorn,front-Math.max(48,kuerzung+24))
  }else if(!k)bevel(q,iron,0,-3,-vorn,56,64,23,9)
  return
 }
 if(id==='six12'){
  const ende=k?235:l?337:301
  form(q,sand,[[-ende,8,29,37],[-ende+25,8,34,43],[-139,8,34,43],[-86,5,31,39]])
  for(const s of seiten){
   bevel(q,iron,34*s,4,-(ende+112)/2,7,34,ende-124,3)
   for(let j=0;j<(k?4:7);j++)box(q,K,38*s,6,-139-j*21,3,21,11,-.18)
   rod(q,coal,[s*24,-20,-87],[s*24,-74,-135],7)
   rod(q,coal,[s*24,-74,-135],[s*24,-35,-219],7)
   screw(q,s*37,-16,-118,4)
  }
  schiene(q,51,-(ende+135)/2,ende-135)
  for(const dz of [0,10])barrel(q,coal,24,-ende-dz,27,7)
  return
 }
 const perforiert=['ppsh','mg34','m1919','stg44','dp27'].includes(id)||
  l&&['lewis','chauchat','bren','mag58','rpd'].includes(id)
 const langholz=['garand','mosin','thompson','m1918','rpd','bren','chauchat'].includes(id)
 const kurzlauf=arsenal100[id].lauf.includes('K')?kurz:0
 const max=front-kurzlauf-26
 const extra=['lewis','mg34','m1919','rpd','mag58','dp27'].includes(id)
 const bis=Math.min(max,hand+(k?36:l?extra?435:238:extra?343:perforiert?175:109))
 const span=bis-vorn+11,mitte=(11-vorn-bis)/2
 if(id==='wa2000'||id==='m95'){
  const wa=id==='wa2000'
  // Obere und untere Führung lassen die Laufachse frei. Die kurze
  // Schale reicht bis zum Gelenk des eingeklappten Zweibeins.
  const ende=Math.max(bis,hand+62),laenge=ende-vorn+8,mitte=-(ende+vorn)/2
  bevel(q,wa?iron:blau,0,43,mitte,w-8,l?23:16,laenge)
  bevel(q,wa?nuss:iron,0,-30,mitte,w-8,wa?26:18,laenge)
  for(const z of [vorn+13,ende-12,hand+47])bevel(q,coal,0,6,-z,w,82,19,7)
  if(wa){
   form(q,wood,[[-ende,-28,30,12],[-ende+28,-34,36,19],[-164,-42,38,24],[-116,-26,29,16]])
   holz(q,-38,mitte,74,laenge*.8)
   for(const s of seiten){
    rod(q,iron,[s*31,38,-vorn],[s*31,39,-ende],6)
    for(const z of [134,ende-32])screw(q,s*36,-32,-z,5)
   }
  }else for(const s of seiten){
   const n=k?3:l?7:5
   for(let j=0;j<n;j++){
    const z=-vorn-12-j*(laenge-37)/n
    rod(q,blau,[s*35,-25,z],[s*35,35,z-(laenge-37)/n],7)
    screw(q,s*41,-22,z,4)
   }
   bevel(q,coal,s*39,37,mitte,9,19,laenge-16,4)
  }
 }else if(perforiert||id==='lewis'){
  const r=id==='lewis'?41:id==='m1919'?33:id==='mg34'?22:26
  barrel(q,id==='lewis'?iron:c,y,mitte,r,span)
  if(perforiert&&!k)lochung(q,y,mitte,r,span-13,Math.ceil(span/27))
  for(const z of [-vorn,22-bis,8-bis])barrel(q,coal,y,z,r+3,8)
 }else if(id==='mp40'||id==='mac10'||id==='vz61'){
  barrel(q,iron,y,mitte,k?15:l?23:19,span)
  for(let j=0;j<(k?2:l?7:4);j++)barrel(q,coal,y,mitte+span*.47-j*8,24,5)
  if(id==='mac10'&&wahl!=='modern29'&&wahl!=='frei29')for(const s of seiten)rod(q,leather,[0,-12,-134],[s*9,-88,-147],5)
 }else{
  const mat=langholz?id==='mosin'||id==='thompson'?nuss:wood:id==='fal'?0x352f2a:c
  const w2=langholz?51:id==='fal'?49:60
  bevel(q,mat,0,3,mitte,w2,56,span,12)
  if(langholz)holz(q,0,mitte,w2,span)
  else rippen(q,K,9,mitte,w2,18,span-24,Math.ceil(span/25),.18)
  if(l)rippen(q,iron,-13,mitte,w2,15,span*.78,10)
  for(const z of [vorn+11,bis-19])bevel(q,coal,0,4,-z,w2+3,59,12,9)
  if(['bren','rpd','mag58','m1918','chauchat'].includes(id))barrel(q,iron,-21,-front*.59,12,front*.51)
  if(id==='thompson')for(let j=0;j<13;j++)barrel(q,iron,y,-front+23+j*7,18,4)
 }
 if(['fal','m1918','an94','sg553','stg44','m1919','mag58'].includes(id)){
  const gas=id==='fal'||id==='stg44'?1:-1
  bevel(q,iron,0,y+gas*18,24-bis,39,57,20,7)
  for(let j=0;j<3;j++)barrel(q,iron,y,9-bis-7*j,18,5)
 }
 if(id==='sg553'){
  // Zwei Schalen mit durchlaufender Fuge.
  form(q,gruen,[[-bis-6,4,25,29],[-bis+23,3,33,34],[-vorn,1,33,33]])
  for(const i of seiten){
   for(let j=0;j<6;j++)box(q,K,i*33,19,-vorn-16-j*(span-41)/6,4,12,12,.18)
   for(let j=0;j<9;j++)box(q,coal,i*33,-11,-vorn-14-j*(span-40)/9,4,18,4)
   bevel(q,iron,i*32,4,mitte,6,5,span-22,2)
  }
  barrel(q,iron,34,mitte,12,span+14)
 }
 if(id==='bren'||id==='mag58'){
  const x=id==='bren'?48:55
  rod(q,iron,[x*.46,0,-267],[x,91,-301],6)
  rod(q,wood,[x,91,-301],[x,91,-422],15)
  if(id==='mag58'){
   rod(q,iron,[x,91,-422],[x*.49,7,-453],6)
   for(let j=0;j<7;j++)barrel(q,leather,91,-316-j*15,16,5,x)
   for(const s of seiten){
    bevel(q,wood,s*27,-18,mitte,14,33,span-12,6)
    for(const z of [vorn+25,bis-22])screw(q,s*35,-18,-z,5)
   }
  }
 }
}
export function bau100(a,{ironSights,witness,scope}){
 const {id,body:b}=a,p=arsenal100[id],{front,y,vis,hand,w,r,my,mz}=modell100[id]
 const f=a.neu={hundert:true,ironY:vis}
 a.front=front;a.height=y;a.sight=vis;a.off=hand<30?[-22,-71,-17]:[-23,-39,-hand]
 a.slide=teil(b,'Verschluss')
 a.lauf=teil(b,'Laufgruppe')
 if(['steinwaechter','gletscher','metalstorm','alpenblick'].includes(id)){
  bau142(a)
  if(id==='steinwaechter')schwer(a)
 }else if(id==='gotthard'||id==='murmeltier')bau138(a)
 else if(masse136[id])bau136(a)
 else if(masse128[id])bau128(a)
 else if(arsenal120[id])bau120(a)
 else if(arsenal112[id])bau112(a,patrone)
 else{
  const start=hand<30?67:75
  barrel(a.lauf,iron,y,-(front+start)/2,r,front-start)
  // Beim M95 bildet die feste Doppelkammerbremse selbst die Mündung.
  if(id!=='m95'){
   barrel(a.lauf,coal,y,-front+11,r+1,24)
   barrel(a.lauf,K,y,-front,r*.78,5)
   ring(a.lauf,steel,0,y,-front,r*.8,1.3)
  }
 }
 a.serienRahmen=teil(b,'Seriengehäuse')
 schale100(a.serienRahmen,a,'none')
 if(!f.serie142&&!f.serie138&&!f.serie136&&!f.serie128&&!f.spezial&&!f.neu112)system(a)
 if(['w1887','w1897','garand','mosin','ppsh','dp27','m1918','shockwave'].includes(id))
  rod(b,coal,[0,-57,-22],[0,-26,9],4)
 if(!f.serie142&&!f.serie138&&!f.serie136&&!f.serie128&&!f.spezial&&!f.neu112&&['lever','tube','pump','cylinder'].includes(p.art)){
  f.patrone=teil(b,'Ladepatrone')
  patrone(f.patrone,hand<30?6:11,hand<30?36:59,hand>30)
  f.patrone.visible=false
 }
 if(id==='saa'||id==='lemat'||id==='p08')a.korn=kurzvisier(a,18,25-front,vis)
 else if(p.visier.includes('iron')&&!['saw','blade','throwing'].includes(id)){
  const bedienung=id==='hornisse'||id==='murmeltier'
  const vorn=bedienung?-127:25-front,gleitet=['tomahawk','af2011','m92','p210','m1911'].includes(id)
  const rahmen=gleitet?a.slide:id==='neostead'?f.rohrlager:b
  const hinten=bedienung?-66:id==='calico'?-167:18
  a.korn=ironSights(rahmen,hinten,vorn,vis,gleitet?rahmen:a.lauf)
  if(f.serie142||id==='gotthard'||f.serie136&&!['chronos','tomahawk','hornisse'].includes(id)||f.serie128&&id!=='af2011'){
   const lang=vis-y>50,basis=y+r-3
   rod(a.korn,iron,[0,basis,vorn+(lang?38:19)],[0,vis-15,vorn],lang?5:4)
   bevel(a.korn,coal,0,basis,vorn+7,18,9,31,3)
  }
  if(id==='piat'){
   // Seitliche Gabel auf den beiden Wangen. Die offene Mitte bleibt
   // für den bewegten Wurfkörper frei, auch mit der schweren Wanne.
   for(const s of [-1,1]){
    bevel(a.korn,iron,45*s,y+23,vorn,10,55,18,3)
    rod(a.korn,coal,[45*s,y+46,vorn],[0,vis-20,vorn],5)
   }
  }
  const kimme=rahmen.getObjectByName('Offene Visierung')
  for(const [teil,z,unten] of [[a.korn,vorn,y],[kimme,hinten,hand<30?12:25]]){
   const start=id==='murmeltier'?155:id==='hornisse'?130:id==='piat'&&teil===a.korn?vis-24:unten
   const l=vis-12-start
   bevel(teil,iron,0,start+l/2,z,teil===kimme?25:11,l,16,3)
  }
  if(id==='g3'){
   ring(a.korn,coal,0,vis,vorn,17,5)
   bevel(a.korn,iron,0,37,vorn,23,38,18)
  }
  if(id==='bren'){
   for(const q of [a.korn,kimme]){
    q.position.x=-41
    const z=q===kimme?18:vorn
    rod(q,iron,[41,21,z],[0,vis-17,z],6)
   }
  }
 }
 if(p.visier.includes('scope')){
  a.scope=teil(b,'Fernrohr')
  a.sight=id==='javelin'?191:id==='intervention'?126:id==='m95'?121:105
  const z=id==='mosin'?19:-62
  scope(a.scope,a.sight,z,id==='intervention'?322:id==='m95'?259:182)
  if(id==='javelin')bevel(a.scope,iron,0,141,-61,52,46,157,7)
  else if(id==='intervention')bevel(a.scope,iron,0,78,-61,46,43,158,6)
  else if(id==='m95'||id==='wa2000'){
   const h=id==='m95'?66:54
   bevel(a.scope,coal,0,h-9,z,48,16,174,6)
   for(const dz of [-51,51]){
    bevel(a.scope,iron,0,h+10,z+dz,40,34,25,6)
    ring(a.scope,blau,0,a.sight,z+dz,35,5)
    for(const s of seiten)screw(a.scope,s*21,h+8,z+dz,4)
   }
  }else bevel(a.scope,iron,0,51,z,36,48,153,6)
  if(id==='mosin'||id==='garand'){
   bevel(a.scope,iron,-31,37,z,11,64,115)
   box(a.scope,coal,-21,56,z,39,17,91)
  }
 }
 if(my!=null){
  if(p.art==='pan'||p.art==='cassette')f.rand=teil(b,'Griff am Magazinrand')
  a.magHome=[id==='m2'?-94:id==='fg42'?-44:0,my,mz]
  a.mag=teil(b,'Magazin',...a.magHome)
  a.magHold=magazin100(a.mag,a,p.gun.cap,witness,'standard')
 }
 if(!a.messer&&!["cylinder","manual"].includes(p.art)&&!["piat","martini"].includes(id))
  legend(f.neu112||f.serie142||f.serie138||f.serie136||f.serie128?a.serienRahmen:b,p.gun.name,-w/2-2,hand<30?-8:-4,-47,hand<30?55:79,hand<30?8:12,-PI/2)
}
