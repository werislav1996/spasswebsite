import {griff96} from './werkstatt-96.js'
import {griffbau96} from './arms-umbau96.js'
import {belag} from './werkstatt-belag.js'
import {praegung} from './arms-belag.js'
import {holzgriff,hals} from './arms-schafthals.js'
import {griffFarbe} from './arms-lochschaefte.js'
import {eigenerGriff,kurzgriff} from './arms-kurzwaffen.js'
// Griffachse und Handgelenk bleiben beim Schuss und beim Magazinwechsel
// am selben Ort. Der Querschnitt dazwischen bestimmt die Silhouette.
// Alle Facetten eines Griffes werden wie das Gehäuse in einem Zug gebacken.
import {messerGriff,griffkopien} from './arms-messer.js'
import {griffPolymere} from './arms-kunststoff.js'
import {PI,K,coal,iron,steel,brass,white,leather,wood,group,box,barrel,bevel,cyl,rod,screw,facette,bake} from './arms-mesh.js';
const seiten=[-1,1],mint=0x62dac2,gelb=0xf4b440,schiefer=0x35414b;
const farbe={
 pistol:0xda5632,compact:0xc65b48,g18:mint,b93:0xbd9160,revolver:brass,eagle:0xe3b86a,
 mp:mint,mp7:0xce7f36,mp5:0xd95133,uzi:0x9bab76,p90:0x91a769,bizon:0xbf713f,
 vector:gelb,scar:0xd7b578,carbine:0xd8533a,sg550:0x9caf80,akm:0xc08046,
 aug:0x9caf74,g36c:0x80aeb1,famas:0x6b747a,vss:0xba804d,spas:0xba7641,
 mg42:brass,m60:0xc3ad5d,harpoon:mint,taser:gelb,flamer:0xff7128,nail:gelb,
 rivet:0xf97126,bow:mint,shield:0x5cbaae,quad:gelb,rocket:gelb
};
// Tiefe des Griffendes, halbe Breite, halbe Länge, Neigung zum Handgelenk,
// Ausladung des Ballens. Die Magazinlippen in den kurzen Griffen bleiben frei.
const pistole=[106,20.3,24,.204,1],leicht=[103,19,22,.159,1],lang=[116,18,23,.31,4],
 schwer=[121,19.5,25,.255,5],werkzeug=[112,18,22,.11,2],holz=[117,18,23,.37,7];
const formen={
 steinwaechter:schwer,gletscher:werkzeug,metalstorm:lang,alpenblick:leicht,
 murmeltier:leicht,gotthard:lang,
 chronos:[109,21,25,.198,2],gaemse:schwer,javelin:werkzeug,intervention:lang,tomahawk:pistole,billard:lang,hornisse:leicht,m2:werkzeug,
 luchs:lang,nitro:holz,rsh12:schwer,judge:pistole,alien:leicht,axe:holz,af2011:[110,24,25,.22,4],snake:schwer,
 corner:lang,compound:werkzeug,tvrocket:schwer,sticky:schwer,throwing:leicht,blade:leicht,saw:werkzeug,mortar:schwer,
 cop357:[92,18,20,.32,4],lemat:[116,18,22,.38,9],gyrojet:[108,20,25,.185,2],calico:leicht,
 tkb059:schwer,gm94:schwer,piat:schwer,ash12:schwer,f2000:[115,19,24,.185,2],neostead:werkzeug,fg42:holz,martini:holz,
 p08:[107,18,23,.41,4],saa:[113,17,21,.38,10],m1911:pistole,m92:pistole,p210:leicht,vp9:leicht,rhino:schwer,mac10:leicht,vz61:leicht,
 pistol:pistole,compact:leicht,revolver:[118,18,23,.323,10],eagle:[112,24.4,26,.214,2],
 g18:pistole,b93:[112,20.5,23,.206,2],shield:pistole,taser:leicht,flare:leicht,mp:pistole,
 mp9:[109,22,26,.14,1],fmg9:[110,22,26,.14,1],mp7:[106,21,22,.14,1],uzi:[111,21,22,.11,1],p90:[102,19,22,.28,1],vector:werkzeug,
 mp5:[115,18,23,.265,3],sg550:[117,18,24,.27,4],akm:holz,aug:[108,17,22,.19,2],
 famas:[135,18,24,.18,2],g36c:[113,18,22,.21,3],lever:holz,double:holz,vss:holz,
 pump:[119,18,25,.343,3],spas:schwer,aa12:schwer,gl:holz,sechser:schwer,rocket:schwer,
 lmg:schwer,m60:schwer,mg42:holz,m82:schwer,quad:schwer,gatling:schwer,flamer:werkzeug,
 nail:werkzeug,rivet:werkzeug,harpoon:[117,18,23,.144,4]
};
function teil(parent,name,...pos){const p=group(parent,...pos);p.name=name;return p;}
const rand=[[0,-1],[.68,-.937],[1,-.62],[1,.62],[.69,.93],[0,1],[-.69,.93],[-1,.62],[-1,-.62],[-.68,-.937]];
// Umlaufende Schnittlinien statt übereinander gelegter Platten. Vorne liegen
// die Fingermulden, hinten der Ballen. Links und rechts folgen die Schalen.
function form(p,c,lagen){
 let davor;
 for(const [i,[y,z,b,t,h=t]] of lagen.entries()){
  const oben=i===0,unten=i===lagen.length-1;
  const punkte=rand.map(([x,v])=>[b*x,-y,z+v*(v<0?t:h),x,oben?.72:unten?-.72:0,v]);
  for(let j=0;j<rand.length;j++){
   const k=(j+1)%rand.length;
   if(davor)facette(p,c,davor[j],davor[k],punkte[k],punkte[j]);
   if(oben||unten)facette(p,c,[0,-y,z,0,oben?1:-1,0],punkte[oben?k:j],punkte[oben?j:k]);
  }
  davor=punkte;
 }
}
function band(p,c,y,z,b,t,h){
 form(p,c,[[y-h*.5,z,b-1,t-1],[y-h*.28,z,b,t],[y+h*.4,z,b,t],[y+h*.5,z,b-1.5,t-2]]);
}
// Ein polygonales Feld mit abgesetztem Rand. Die Linien folgen der
// Schrägung der Schale und enden vor ihrer Fase. Einheiten relativ zum Feld.
function schale(p,seite,art,material,zier,b,y0,y1,d,z,muster){
 const m=(h,u,r)=>[seite*(b+r),-y0-h*(y1-y0),z(y0+h*(y1-y0))+d*u];
 function feld(c,r,h,k,l,o,v=l,w=o){
  const A=m(h,l,r),B=m(k,v,r),C=m(k,w,r),D=m(h,o,r);
  if(seite<0)facette(p,c,A,B,C,D);else facette(p,c,D,C,B,A);
 }
 function platte(c,r,oben,unten,breite){
  const q=.085,li=-breite,re=breite;
  feld(c,r,oben,oben+q,li*.67,re*.72,li,re);
  feld(c,r,oben+q,unten-q,li,re);
  feld(c,r,unten-q,unten,li,re,li*.55,re*.81);
 }
 function strich(c,r,h,k,l,o,w){
  feld(c,r,h,k,l-w,l+w,o-w,o+w);
 }
 function stift(t,u,farbe){
  const [x,y,z]=m(t,u,1);
  cyl(p,K,x,y,z,3.5,2,0,0,PI/2);
  cyl(p,farbe,x+seite*1.3,y,z,2.6,1.4,0,0,PI/2);
  box(p,K,x+2.1*seite,y,z,.8,3.3,.93,.67);
 }
 platte(K,.26,0,1,1);
 platte(material,.52,.031,.967,.91);
 if(muster){
  praegung(muster,feld,strich)
  if(muster.art==='holz')for(const y of [.113,.887])stift(y,0,steel)
 }else if(art==='wood'){
  // Maserung mit versetzten, durchgehenden Jahresringen und dunklem Kern.
  for(let j=0;j<9;j++){
   const ort=t=>(j-4)*.161+.087*Math.sin(6.7*t+j*.63)+.023*Math.sin(t*20+j);
   for(let k=0;k<7;k++){
    const h=.124+k*.106;
    strich(j%3===0?0xe09451:j%2?0x69321f:0x8a4727,.88,h,h+.106,ort(h),ort(h+.106),j%3?.033:.017);
   }
  }
  stift(.17,.13,brass);stift(.811,-.08,brass);
 }else if(art==='tape'||art==='leather'){
  const leder=art==='leather';
  for(let j=0;j<5;j++){
   const h=.096+j*.155;
   feld(leder?0x5d301b:0x182c2c,.84,h,h+.12,-.87,-.72,-.87,.87);
   feld(leder?0x985535:0x42766e,.89,h+.02,h+.148,-.87,-.73,-.87,.87);
   if(leder)for(let k=0;k<5;k++)feld(0xd9a26a,1.03,h+.119,h+.133,-.72+k*.313,-.55+k*.313);
   else strich(j%2?0x75af9e:0x598e82,.97,h+.018,h+.137,-.78,.87,.02);
  }
 }else if(art==='chrome'){
  for(const [a,x,c] of [[-.77,.29,0x747d86],[-.56,.18,0xfefcf2],[-.14,.23,0x9ca3ae],[.26,.36,0xf8f1dd],[.54,.07,white]]){
   feld(c,.84,.116,.88,a,a+x,a+.18,a+x+.18);
  }
  for(let i=0;i<5;i++)strich(white,.94,.42+i*.034,.48+i*.034,-.7,.7,.024);
  stift(.175,.04,brass);stift(.817,.04,brass);
 }else if(art==='rush'){
  platte(0x183330,.91,.09,.907,.73);
  for(let j=0;j<3;j++){
   const h=.213+.185*j;
   strich(K,1,h,h+.135,.55,-.55,.15);strich(mint,1.1,h,h+.13,.51,-.55,.082);
  }
 }else if(art==='contour'||art==='recess'||art==='wet'){
  for(let j=0;j<4;j++){
   const h=.123+j*.192;
   feld(K,.81,h,h+.129,-.81,.21,-.77,.47);
   feld(art==='wet'?0x237887:0x45505b,.99,h+.018,h+.101,-.82,.16,-.78,.36);
   strich(art==='wet'?mint:steel,1.12,h+.019,h+.061,-.76,.26,.033);
  }
  strich(zier,.96,.124,.869,.58,.6,.055);
 }else if(art==='weight'||art==='wide'){
  platte(art==='wide'?0x3d4549:0x25282b,.97,.086,.877,.72);
  for(let j=-1;j<=1;j++)strich(K,1.2,.25,.696,j*.33,j*.33,.062);
  stift(.157,0,zier);stift(.8,0,zier);
 }else{
  // Steinmuster mit breiter Lichtkante. Besonders im Halbprofil bleiben
  // die einzelnen Reihen auch bei kleinen Abbildungen voneinander getrennt.
  const hell=art==='insulated'?0xbc7419:art==='rubber'?0x536163:0x444b51;
  for(let j=0;j<6;j++)for(let i=0;i<3;i++){
   const h=.189+j*.097,u=(i-1)*.435+(j%2?.061:-.061);
   feld(K,.91,h,h+.071,u-.165,u+.171,u-.08,u+.256);
   feld(hell,1,h+.019,h+.07,u-.139,u+.141,u-.072,u+.208);
  }
  feld(zier,1.02,.8,.866,-.51,.54,-.42,.46);
  if(art!=='rubber')stift(.128,.036,steel);
 }
}
function farben(id,k){
 const akzent=farbe[id]||0xc79355;
 if(k==='factory'&&griffPolymere[id])return [griffPolymere[id],0x404941,akzent];
 const holzgriff=['lemat','cop357','fg42','martini','saa','p08','w1887','w1897','p210','garand','mosin','m1918','thompson','ppsh','akm','mg42','double','lever','gl','vss','revolver','b93'].includes(id);
 const basis=holzgriff?0x764128:id==='scar'?0x776449:['aug','sg550','m60'].includes(id)?0x545a43:0x262a30;
 const varianten={
  factory:[basis,holzgriff?0xa05e36:0x33393c,akzent],wood:[0x6a3821,0xab633a,brass],
  contour:[0x303639,schiefer,akzent],recess:[0x555e50,0x697360,akzent],
  rush:[0x17282b,mint,mint],weight:[0x282a30,0x966835,brass],rubber:[0x1a2023,0x303839,akzent],
  tape:[0x253b37,0x274f49,mint],wide:[0x303439,0x646a6a,akzent],
  insulated:[0x393337,0xf6ae34,0xff8b1e],wet:[0x133440,0x165865,mint],
  chrome:[0x4b525e,0xc8d0cf,0xf3cf85],leather:[0x482417,leather,brass]
 };
 return varianten[k]||varianten.factory;
}
// Die offenen Räume liegen zwischen den beiden Stegen. Auch in der
// Seitenansicht bleiben Hintergrund und Finger durch die Streben sichtbar.
function skelett(p,id){
 const [h,b,d,r]=formen[id]||lang,z=y=>8+(y-66)*r;
 const [c,mat,akzent]=farben(id,'factory');
 form(p,c,[[10,z(10),b,d+3,d+7],[24,z(24),b+1,d+4,d+6],[37,z(37),b,d,d+2]]);
 for(const i of seiten){
  form(p,i<0?coal:mat,[[29,z(29)+i*(d-7),b,9],[49,z(49)+i*(d-5),b-1,5],
   [h-26,z(h-26)+i*d,b-1,6],[h-9,z(h-9)+i*(d-1),b,9]]);
  rod(p,iron,[i*(b-5),-34,z(34)+d-7],[i*(b-5),-h+12,z(h-12)-d+6],4.6);
  rod(p,akzent,[i*(b-1),-37,z(37)+d-8],[i*(b-1),-h+15,z(h-15)-d+7],1.6);
  screw(p,i*(b+1),-28,z(28)+13,4);
  screw(p,i*(b+2),-h+10,z(h)-17,3);
 }
 form(p,c,[[h-17,z(h-17),b,d+2],[h-10,z(h-10),b+2,d+4,d+10],[h,z(h)+3,b,d,d+4]]);
 band(p,akzent,h-4,z(h)+3,b+2,d+5,3);
 for(let j=0;j<5;j++){
  const y=43+j*(h-66)/4;
  box(p,K,0,-y,z(y)-d,24,4,5,-r);
 }
}
function formgriff(p,id){
 const [h,b,d,r]=formen[id]||lang,z=y=>8+(y-66)*r;
 // Gewölbte Daumenauflagen und eine durchlaufende, nach hinten
 // ausladende Handballenauflage. Beide Seiten sind spiegelgleich.
 const lagen=[[11,z(11),b+1,d+1,d+6],[24,z(24),b+3,d+3,d+10],[39,z(39),b,d-4,d+6]];
 for(let j=0;j<3;j++){
  const y=46+j*16;
  lagen.push([y,z(y),b+2,d+4,d+5+j*2],[y+8,z(y+8),b+1,d-2,d+6+j*2]);
 }
 lagen.push([h-8,z(h-8),b+3,d+3,d+11]);
 form(p,0x743f24,lagen);
 for(const i of seiten){
  schale(p,i,'wood',0xb26c38,brass,b+2,34,h-11,d*.76,y=>z(y)+3);
  rod(p,wood,[i*b,-34,z(34)+18],[i*(b+6),-41,z(41)-8],6.4);
 }
 if(['p08','m1911','m92','p210'].includes(id)){
  // Die Formschalen umfassen den beweglichen Magazinboden U-förmig.
  const mitte=id==='m1911'?16:id==='m92'?17:18;
  for(const i of seiten){
   bevel(p,wood,24*i,-h+5,mitte,15,20,57,4);
   box(p,brass,25*i,-h-1,mitte,15,2,52);
   bevel(p,coal,24*i,-h-5,mitte,15,5,51,2);
  }
  bevel(p,wood,0,-h+6,mitte+30,61,21,17,5);
  return;
 }
 form(p,wood,[[h-15,z(h)+7,b+4,d+8,d+12],[h-9,z(h)+9,b+13,d+14,d+19],
  [h+2,z(h)+10,b+14,d+14,d+20],[h+5,z(h)+10,b+11,d+11,d+17]]);
 band(p,coal,h+5,z(h)+13,b+13,d+16,7);
 band(p,brass,h+2,z(h)+13,b+14,d+16,2);
}
function handgriff(p,id,k){
 if(Object.hasOwn(griff96,k))return griffbau96(p,k,form);
 if(k==='factory'&&eigenerGriff(id))return kurzgriff(p,id,form);
 if(k==='target')return formgriff(p,id);
 if(k==='skeleton')return skelett(p,id);
 const [h,w,d,r,ende]=formen[id]||lang;
 const muster=k==='struktur'?belag(id):null;
 const [c,mat,marke]=muster?[muster.basis,muster.flaeche,muster.hell]:farben(id,k);
 const breit=k==='wide',sport=k==='rush',kontur=k==='recess'||k==='contour';
 const b=w+(breit?4.4:k==='rubber'||k==='insulated'?1.6:sport?-1:0);
 const steil=k==='steep',trichter=k==='funnel';
 // MP9 und FMG9 führen das Magazin genau auf der Achse z=0.
 // Unter der Hand läuft die Schale senkrecht bis zum Magazinboden.
 const gerade=id==='mp9'||id==='fmg9',x26=id==='taser'&&k==='factory';
 const z=gerade?y=>Math.max(0,81-y)*(steil?.045:r):y=>8+(y-66)*(steil?.045:r)+(x26?17*(y/h)**2:0);
 const kurz=ende<=2;
 const haken=ende+(breit?1.8:0),nase=kontur?2.5:.1;
 const laden=k==='weight',holzgriff=k==='wood'&&id==='revolver';
 const boden=h-(laden||trichter?18:9),a=holzgriff?1.3:1;
 const schichten=[[11,z(11),b+1,d+2,d+7],[25,z(25),b+1,d+4,d+5],
  [34,z(34),b,d+2,d-2],[42,z(42),b,d-2,d-1]];
 for(let j=0;j<3;j++){
  const y=50+j*17;
  schichten.push([y,z(y),b,d+nase,d+1+j],[y+8,z(y+8),b,d-(kontur?3:1),d+2+j]);
 }
 schichten.push([h-6,z(h-6),b+(breit?2:0),d+1,d+haken*a],[h,z(h)+haken*.29,b-3,d-2,d+haken*.62]);
 // Ein gerades Magazin benötigt am Rücken mehr Raum als der gewölbte
 // Holzgriff. Oberhalb der Ferse überdecken die Schalen den ganzen Schacht.
 const ruecken={gyrojet:36,pistol:39,compact:39,shield:39,eagle:46,b93:36,g18:35,mp7:37,uzi:36}[id];
 if(ruecken)for(const ring of schichten){
  ring[4]=Math.max(ring[4],ruecken-ring[1]);
 }
 if(k==='factory'&&(id==='pistol'||id==='dual'||id==='compact'||id==='taser')){
  for(const ring of schichten){
   const t=ring[0]/h
   if(id==='taser'){
    ring[4]+=7*Math.sin(t*PI)
    ring[3]-=4*Math.sin(t*PI)
   }else{
    ring[4]+=(id==='compact'?5:7)*Math.sin(t*PI)-Math.max(0,5*(1-t*5))
    if(id==='compact')ring[2]-=1.7*t*t
   }
  }
 }
 form(p,c,schichten);
 // Die breite Ferse endet am Magazinschacht. Der bewegliche Magazinboden
 // sitzt darunter und bleibt an seinem eigenen Bauteil.
 const absatz=laden?13:sport?6:kurz?4:7;
 band(p,laden?0x966833:sport?mint:K,h-absatz*.54,z(h)+haken*.33,b+(laden?4:1.8),d+haken*.36,absatz);
 if(laden)band(p,brass,h-5,z(h)+haken*.33,b+4.3,d+haken*.39,3);
 if(trichter){
  const ort=z(h)+1;
  form(p,iron,[[h-17,z(h-17),b+1,d+1],[h-13,ort,b+3,d+3],[h-6,ort,b+10,d+9],[h,ort,b+9,d+8]]);
  band(p,marke,h-5,ort,b+10,d+9,3);
  band(p,K,h-1,ort,b+9,d+9,4);
 }
 if(steil){
  const hinten=Math.max(ruecken||0,z(h)+d+3);
  for(let j=0;j<6;j++)box(p,K,0,-43-j*9,hinten-3,27,5,12);
  bevel(p,iron,0,-h+5,(hinten-d+z(h))*.5,b*2+5,11,hinten+d-z(h)+7,4);
 }
 const typ=steil?'recess':trichter?'wide':k==='factory'&&['revolver','b93'].includes(id)?'wood':k;
 // Ein tief liegendes Gehäuse verdeckt den oberen Teil der Schale.
 const anfang=muster?({rocket:85,s18:50,vector:46,rotation:42,xm25:41}[id]??32):32;
 for(const i of seiten){
  schale(p,i,typ,mat,marke,b,anfang,boden,d*.65,y=>z(y)+(ruecken?Math.max(0,(ruecken-z(y)-d)*.32):0),muster);
  if(!kurz||k==='weight'){
   // Die farbige Unterkante ist auch zwischen den Fingern ablesbar.
   const y=h-5;
   box(p,marke,i*(b+(laden?4.4:1.9)),-y,z(y)+3,1.5,3.5,15);
  }
  if(id!=='eagle'&&(sport||laden||k==='insulated')){
   box(p,marke,(b+1.6)*i,-29,z(29)-1,3,6,29,-.064);
  }
 }
 if(k==='tape'||k==='leather'){
  for(let j=0;j<5;j++){
   const y=43+j*11.3;
   box(p,k==='leather'?0x724025:0x467569,0,-y,z(y)-d,26,10,4,-r);
   box(p,k==='leather'?wood:0x39625a,0,-y-4,Math.max(ruecken||0,z(y)+d+j*.93+2),25,9.6,4,-r);
  }
 }
 if(k==='wet'){
  for(const i of seiten)rod(p,marke,[i*12,-h+1,z(h)+8],[i*9,-h-9,z(h)+12],3);
  rod(p,marke,[-9,-h-9,z(h)+12],[9,-h-9,z(h)+12],3);
 }
}
function traggriff(p){
 const f=teil(p,'Tragegriff',-74,175,-258);
 for(const j of seiten){
  bevel(f,iron,0,-9,j*78,32,18,36,4);
  bevel(f,coal,0,3,j*78,43,14,49,5);
  rod(f,iron,[0,4,j*81],[0,70,j*61],11);
  screw(f,-21,5,j*78,5);
  barrel(f,gelb,70,j*61,16,13);
 }
 barrel(f,coal,70,0,14,122);
 for(let j=0;j<8;j++)barrel(f,schiefer,70,-46+j*13,16,7);
}
function hebel(p,k){
 if(k==='doublegrip'){
  for(const z of [-21,-190]){
   for(const s of seiten){
    barrel(p,steel,-62,z+58*s,29,9)
    barrel(p,iron,-62,z+49*s,27,11)
   }
   for(let i=-4;i<=4;i++)barrel(p,i%2?K:schiefer,-62,z+i*10,22+.8*Math.abs(i),10)
  }
 }else if(k==='weight'){
  barrel(p,coal,-62,-387,26,93);
  for(const z of [-428,-346])barrel(p,brass,-62,z,28,13);
 }else if(k!=='factory'){
  for(const z of [-21,-190])for(let i=0;i<9;i++){
   barrel(p,k==='leather'?(i%2?leather:wood):i===3||k==='rush'&&i%3===0?mint:k==='rubber'?0x303839:K,-62,z-48+i*12,23,10);
  }
 }
}
// Bei Holzschäften ist der Griff ein nach hinten geneigter Hals.
// Die kurze 590 endet ebenfalls in einem durchgehenden gebogenen Griff.
const schafthalsIDs=new Set(['martini','w1887','w1897','garand','mosin','ppsh','dp27','m1918','shockwave'])
function schafthals(p,id,k){
 const frei=id==='shockwave',ende=frei?157:id==='w1887'?111:109
 const muster=k==='struktur'?belag(id):null;
 const kontur=k==='contour'
 const c=muster?muster.basis:kontur||k==='rubber'||frei&&k==='factory'?coal:k==='leather'?leather:k==='wood'?0xb06a3f:wood
 // Der vordere und hintere Querschnitt bleiben bündig mit den Anschlüssen.
 // Die drei Fingermulden sitzen unter dem Hals, der Ballen an den Seiten.
 const teile=kontur?
  [[2,-13,23,27],[19,-17,20,23],[30,-23,19,24],[39,-26,20,21],
   [48,-32,23,25],[57,-34,24,21],[67,-41,25,26],[76,-42,24,22],
   [87,-47,22,27],[ende-8,-46,23,25],[ende,-46,22,22]]:
  frei?
  [[2,-13,23,27],[29,-19,22,28],[55,-30,20,24],[79,-37,21,22],[112,-45,23,24],[138,-48,25,27],[150,-46,24,26],[157,-46,21,22]]:
  [[2,-13,23,27],[29,-19,22,28],[55,-30,20,24],[ende-14,-46,22,24],[ende,-46,22,22]]
 let alt
 for(const [z,y,b,h] of teile){
  const ring=rand.map(([x,v])=>[x*b,y-v*h,z,x,-v,0])
  if(alt)for(let i=0;i<ring.length;i++){
   const j=(i+1)%ring.length
   facette(p,c,alt[i],ring[i],ring[j],alt[j])
  }
  alt=ring
 }
 bevel(p,frei?iron:c,0,-46,ende,44,44,5,8)
 for(const s of seiten){
  if(muster){
   // Hinter dem Gehäuse umfasst die Schale zugleich den runden
   // Schaftansatz. Der gebogene Griff der 590 hat keinen Hinterschaft.
   if(!frei)box(p,muster.basis,s*21.5,-37.6,74,6.6,30,58,.24)
   const feld=(farbe,r,h,k,l,o,v=l,w=o)=>{
    const ort=(t,u)=>{
     if(!frei)return [s*(24.8+r),-31-t*13+u*13,47+t*54]
     const z=19+t*(ende-48),y=z<29?-13-(z-2)*6/27:z<55?-19-(z-29)*11/26:-30-(z-55)*16/(ende-69)
     return [s*(22.9-2.1*Math.min(1,z/55)+r),y+u*13,z]
    }
    const A=ort(h,l),B=ort(k,v),C=ort(k,w),D=ort(h,o)
    if(s<0)facette(p,farbe,A,B,C,D)
    else facette(p,farbe,D,C,B,A)
   }
   feld(muster.dunkel,.41,0,1,-1,1)
   feld(muster.flaeche,.67,.028,.972,-.91,.91)
   praegung(muster,feld,(farbe,r,h,k,l,o,w)=>feld(farbe,r,h,k,l-w,l+w,o-w,o+w))
  }
  if(kontur){
   bevel(p,iron,s*23,-38,64,6,24,42,3)
   for(let j=0;j<5;j++)box(p,coal,s*26,-38,51+6*j,3,18,3,-.31)
   screw(p,s*21,-22,27)
  }
  screw(p,s*(muster&&!frei?25.7:21),-41,ende-19)
  if(k==='leather'||k==='rubber')for(let i=0;i<6;i++)
   box(p,k==='rubber'?iron:0x995534,20*s,-28-i*2,47+i*8,4,29,3,.18)
 }
}
// Bei Lochschäften setzt sich die Griffschale in der Unterkante des
// Kolbens fort. Das PKM hat einen getrennten, steileren Holzgriff.
function lochgriff(q,id){
 const c=griffFarbe[id],mg=id==='pkm',awm=id==='fern'
 const profil=mg?
  [[15,1,21,23,24],[31,3,22,25,26],[46,5,20,21,22],[68,9,19,21,23],
   [92,15,20,22,23],[108,19,22,25,27],[115,21,22,25,27],[118,21,18,21,22]]:
  [[12,1,22,24,33],[26,2,23,25,37],[37,4,21,23,31],[49,5,19,21,25],
   [65,8,18,22,23],[82,14,19,22,24],[96,20,21,23,30],[108,25,22,24,32],
   [115,27,19,21,28],[118,27,16,18,24]]
 form(q,c,profil)
 if(mg)band(q,iron,113,21,22,26,6)
 for(const s of seiten){
  screw(q,s*21,-97,21,3)
  if(awm){
   for(let j=0;j<6;j++)box(q,0x22333a,s*(18.5+Math.abs(2-j)*.56),-47-8*j,4+2.5*j,2,3,24,.04)
  }else{
   for(let j=-1;j<=1;j++){
    const x=mg?19:18,z=j*7
    rod(q,j?0x693320:0xc6814e,[s*(x+1.7),-43,z+4],[s*x,-67,z+7],.7)
    rod(q,j?0x693320:0xc6814e,[s*x,-67,z+7],[s*(x+1),-86,z+14],.7)
   }
  }
 }
}
// Erst beim ersten Anbau erzeugen. Die restlichen Modelle im Arsenal
// brauchen für diese Varianten noch keine Geometriepuffer.
export function waehleGriff(a,k,g){
 for(const key in a.schalen)a.schalen[key].visible=key===k;
 if(a.lochgriff){
  const serie=a.id==='fern'?a.serieSchaft.visible:a.id==='pkm'?g.schaft==='wood':g.schaft==='thumb';
  a.lochgriff.visible=serie&&!a.heck;
  a.wechselgriff.visible=!a.lochgriff.visible;
 }
 if(a.schafthals){
  // Umbauten mit senkrechtem Griff, eigenem Hebelschuh oder abweichendem
  // Gehäuse behalten ihre bisherigen Teile und die passenden Gelenke.
  const kurz=a.id==='axe'||a.id==='w1887';
  const holz=(!g||g.gehaeuse==='none'&&(kurz||['factory','wood','pad','precision','brace','walnut'].includes(g.schaft))
    &&g.extra!=='lever'&&g.zubehoer!=='spin');
  a.schafthals.visible=holz;
  a.wechselgriff.visible=!holz;
  if(a.holzHebel){
   a.holzHebel.visible=k==='factory'&&holz;
   a.wechselHebel.visible=!a.holzHebel.visible;
  }
 }
 const p=a.schalen[k];
 if(p?.userData.aufAbruf){
  if(k==='struktur'&&a.id==='bar'){
   hebel(p,'leather');
   for(const z of [-21,-190])for(let i=0;i<9;i++)barrel(p,0x462719,-62,z-43+i*12,23.5,1.6);
  }else if(k==='struktur'&&schafthalsIDs.has(a.id))schafthals(p,a.id,k);
  else handgriff(p,a.id,k);
  bake(p);
  delete p.userData.aufAbruf;
 }
 if(a.messer&&p)griffkopien(a,p);
}
export function griffreihe(a,liste){
 a.schalen={};
 for(const k of liste){
  const name=({factory:'Seriengriff',rush:'Sportgriff',weight:'Ausgleichsgewicht',rubber:'Gummigriff'})[k]||'Griff · '+k;
  const p=a.schalen[k]=teil(a.body,name);p.visible=k==='factory';p.userData.griff=k;
  if(a.messer)messerGriff(p,a,k);
  else if(k==='factory'&&Object.hasOwn(griffFarbe,a.id)){
   lochgriff(a.lochgriff=teil(p,'Lochschaftgriff'),a.id);
   handgriff(a.wechselgriff=teil(p,'Griff für Wechselschaft'),a.id,k);
   a.wechselgriff.visible=false;
  }
  else if(k==='factory'&&holzgriff.has(a.id)){
   hals(a.schafthals=teil(p,'Schafthals'),a);
   const alt=a.wechselgriff=teil(p,'Griff für Wechselschaft');
   alt.visible=false;
   if(schafthalsIDs.has(a.id))schafthals(alt,a.id,k);
   else handgriff(alt,a.id,k);
  }
  else if(Object.hasOwn(griff96,k)||['skeleton','steep','target','funnel','struktur'].includes(k))p.userData.aufAbruf=true;
  else if(schafthalsIDs.has(a.id))schafthals(p,a.id,k);
  else if(a.id==='bar')hebel(p,k);
  else handgriff(p,a.id,k==='carry'?'factory':k);
  if(k==='carry')traggriff(p);
 }
 a.rush=a.schalen.rush??{visible:false};a.weight=a.schalen.weight??{visible:false};
}
const namen={bridge:'Brückengriff',fold:'Klappgriff',kurz:'Kurzgriff',vertical:'Vordergriff',angled:'Handstopp',schraeg:'Schräggriff',carrier:'Tragegriff',loop:'Vorderbügel'};
export function vordergriff(a,k,y,z){
 const id=a.id,oben=k==='carrier',f=teil(a.body,namen[k],0,oben?28:y,z);
 f.userData.vordergriff=k;
 const [c,mat,marke]=farben(id,id==='akm'?'wood':id==='harpoon'?'wet':'factory');
 if(id==='shockwave'&&k==='loop'){
  f.name='Gepolsterte Handschlaufe'
  const band=a.kitBand=teil(f,'Schlaufenpolster',0,11,0)
  a.hands.loop=teil(band,'Auflage am Bügel',0,-39,0)
  for(const s of seiten){
   rod(band,leather,[0,0,s*59],[0,-50,s*43],6)
   bevel(f,iron,0,8,s*56,33,19,18,4)
  }
  bevel(band,leather,0,-50,0,32,12,91,4)
  for(let j=-2;j<=2;j++)box(band,marke,0,-57,j*16,31,3,5)
  return f
 }
 if(oben||k==='loop'){
  // Beim MG 42 bleiben die Füsse am Laufmantel. Beide Streben
  // führen seitlich an Korn, Reflexrahmen und Rotpunkt vorbei.
  const seitlich=oben&&id==='mg42',x=seitlich?48:0,d=seitlich?48:oben?64:-64;
  if(seitlich)f.userData.buegel=[x,d];
  if(!oben)a.hands.loop=teil(f,'Auflage am Bügel',0,d,0);
  for(const i of seiten){
   rod(f,iron,[0,0,i*56],[x,d,i*48],8);
   barrel(f,marke,d,i*46,15,8,x);
   bevel(f,coal,0,0,i*56,37,18,27,5);
   for(const j of seiten)screw(f,j*19,1,i*56,4);
  }
  barrel(f,oben?wood:c,d,0,14,94,x);
  for(let j=0;j<6;j++)barrel(f,oben?leather:mat,d,-33+13*j,15,4,x);
  return f;
 }
 if(k==='bridge'){
  // Die Hand liegt am hinteren, geneigten Steg. Der vordere bleibt frei.
  bevel(f,coal,0,0,0,43,16,111,4);
  const h=a.hands[k]=teil(f,'Handauflage',0,-5,38);
  h.rotation.x=.34;
  form(h,c,[[0,0,19,18],[14,0,17,15],[64,0,17,14],[79,0,20,17]]);
  for(const i of seiten){
   box(f,iron,21*i,0,0,6,11,101);
   for(const j of seiten)screw(f,24*i,0,40*j,3);
   rod(f,iron,[11*i,-4,-46],[11*i,-74,-8],6);
   rod(f,marke,[16*i,-12,-42],[16*i,-67,-13],2);
   schale(h,i,'contour',mat,marke,17,12,68,9,()=>0);
  }
  bevel(f,coal,0,-78,3,43,16,55,5);
  box(f,marke,0,-84,3,44,3,36);
  return f;
 }
 const lang=k==='schraeg',ang=k==='angled',flach=lang||ang,kipp=k==='fold',kurz=k==='kurz';
 const d=lang?121:ang?113:kipp?43:kurz?53:63;
 const len=lang?104:ang?80:kipp?(id==='aug'?93:78):kurz?54:98;
 const massiv=['lmg','m60','rocket','rivet','sechser'].includes(id);
 const b=massiv?20:kurz?18:kipp?16:17;
 bevel(f,coal,0,0,0,42,15,d,5);
 if(id==='aug'||id==='rocket')bevel(f,iron,0,11,0,26,16,d-11,3);
 for(const i of seiten){
  box(f,iron,20*i,1,0,6,11,d-5);
  for(const j of [-1,1])screw(f,23*i,0,j*(d/2-9),3);
 }
 if(kipp){
  cyl(f,iron,0,-8,0,11,46,0,0,PI/2);
  for(const i of seiten){
   cyl(f,marke,i*24,-8,0,8,3,0,0,PI/2);
   screw(f,i*26,-8,0,4);
  }
 }
 const h=a.hands[k]=teil(f,lang||kurz?'Handauflage':'Stützhand',0,kipp?-8:-7,lang?-44:ang?-33:0);
 h.rotation.x=lang?-1.05:ang?-.92:kurz?.13:kipp?0:-.09;
 if(id==='thompson'&&k==='vertical'){
  // Die hintere Schwellung stützt den Handballen, die Finger greifen
  // in die vordere Kehle. Die Auflage bleibt auf dem alten Handanker.
  form(h,0x884323,[[-2,0,21,39,35],[7,-2,21,34,32],[17,-7,19,26,28],[27,-10,17,20,25],
   [45,-7,18,17,23],[67,1,19,18,23],[84,9,21,21,23],[97,16,21,21,22],
   [106,19,19,19,18],[111,20,14,12,13]]);
  for(const s of seiten){
   for(let j=-1;j<=1;j++){
    const x=s*17.8,z=j*7;
    rod(h,j?leather:0xc6814e,[x,-25,z-9],[x,-47,z-5],.8);
    rod(h,j?leather:0xc6814e,[x,-47,z-5],[s*19.5,-74,z+6],.8);
   }
   screw(h,s*21,-88,15,3);
  }
  return f;
 }
 const zmitte=t=>(t/len-.5)*2;
 const typ=id==='akm'?'wood':flach||id==='aug'?'contour':massiv?'wide':'rubber';
 form(h,c,[[0,0,b+2,22],[9,0,b+1,22],[len*.27,0,b,19],[len*.65,0,b,19],[len-9,1,b+1,22],[len,2,b+2,23]]);
 for(const i of seiten){
  schale(h,i,typ,mat,marke,b+1,kipp?13:9,len-7,12,zmitte);
  if(!flach){
   const n=kurz?3:massiv?7:5;
   for(let j=0;j<n;j++){
    const y=14+j*(len-31)/(n-1);
    box(h,j===0&&kipp?marke:K,0,-y,19.5*i,24,massiv?6:4,4);
   }
  }
 }
 band(h,K,len-3,2,b+4,24,10);
 band(h,marke,len-8,1,b+2,22,3);
 if(massiv)band(h,iron,10,0,b+3,23,11);
 if(flach){
  const v=lang?49:40;
  for(const i of seiten)box(f,marke,i*22,-2,-v+11,3,4,15);
  rod(f,steel,[0,-6,v],[0,-47,v-8],6);
  bevel(f,c,0,-12,-v,41,27,17,5);
 }
 return f;
}
