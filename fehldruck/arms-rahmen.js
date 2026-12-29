import {heck90} from './werkstatt-90.js'
import {heck80} from './werkstatt-80.js'
// Starre Wechselgehäuse im lokalen Koordinatensystem der Spielmodelle.
// z wächst zur Schulter hin. Alle Formen enden vor der kürzesten Mündung.
import {laufMass} from './arms-punkte.js'
import {heck56} from './werkstatt-56.js'
import {heck61} from './werkstatt-61.js'
import {K,coal,iron,steel,wood,leather,brass,orange,box,bevel,rod,barrel,screw,group,facette} from './arms-mesh.js'

const seiten=[-1,1],blau=0x384854,oliv=0x62704a,sand=0xb49b71,gruen=0x365a4f,rot=0xa63832
const neueHeckschaechte={mp40:135,fal:151,an94:148,stg44:149,g3:153,sg553:148,mp:140,mp5:142,scar:155,g36c:151,aa12:155,m14ebr:155,g28:155}
export const heckschacht={...neueHeckschaechte,...heck56,...heck61,...heck80,...heck90,carbine:151,sg550:154,akm:157,sg550sn:155,rotation:156,snake:156,svd:151}
export const imHeck=(id,key)=>{
 if(heck90[id])return key==='heck90'
 if(heck80[id])return key==='heck80'
 if(heck61[id])return key==='heck61'
 if(heck56[id])return key==='heck56'
 if(key==='heck46')return id==='svd'||id==='m14ebr'
 if(id==='svd')return false
 return id==='snake'?key==='frei112':id==='mp'&&key==='frei29'||(id==='fal'||id==='g3')&&key==='frei29b'||key===(neueHeckschaechte[id]?'bullpup':'langrahmen')&&!!bullpupEnde(id)
}
export const pumpVersatz=262
export const bullpupEnde=id=>id==='chauchat'?330:heckschacht[id]?213:id==='pump'?207:0

// Die schrägen Kanten sind Teil des Profils. Die grossen Fenster zwischen
// den Holmen bleiben in beiden Blickrichtungen tatsächlich durchsichtig.
function keil(g,c,z1,z2,w,y1,y2,h1,h2){
 const e=[]
 for(const [z,y,h] of [[z1,y1,h1],[z2,y2,h2]])
  for(const [x,v] of [[-1,-1],[1,-1],[1,1],[-1,1]])e.push([x*w/2,y+v*h/2,z])
 for(let i=0;i<4;i++){
  const j=(i+1)%4
  facette(g,c,e[i],e[j],e[j+4],e[i+4])
 }
 facette(g,c,e[0],e[3],e[2],e[1])
 facette(g,c,e[4],e[5],e[6],e[7])
}
function huelse(g,c,v,h,y,w,d,r=6){
 bevel(g,c,0,y,(h+v)/2,w,d,h-v,Math.min(r,d*.4,w*.4))
}
function rippen(g,v,h,w,y,hoehe,n,c=K,neigung=.23){
 for(const s of seiten)for(let i=0;i<n;i++){
  box(g,c,s*w/2,y,v+(h-v)*(i+.5)/n,4,hoehe,Math.min(9,(h-v)/n*.51),neigung)
 }
}
function bogen(g,c,v,h,y,tief,w,schraeg=21){
 const z1=v+schraeg,z2=h-schraeg
 huelse(g,c,z1-6,z2+6,y-tief,w,14)
 for(const s of seiten){
  const x=s*(w/2-6)
  rod(g,c,[x,y,v],[x,y-tief,z1],7)
  rod(g,c,[x,y,h],[x,y-tief,z2],7)
  screw(g,s*w/2,y-tief,z1,3)
 }
}
function bruecke(g,c,v,h,y,oben,w,n){
 const l=(h-v)/n
 for(const s of seiten){
  const x=s*(w/2-5)
  bevel(g,c,x,oben,(v+h)/2,12,13,h-v+9,4)
  for(let i=0;i<=n;i++){
   const z=v+l*i
   rod(g,c,[x,y,z],[x,oben,z+(i===n?-1:1)*l*.28],5.5)
   if(!(i%2))screw(g,s*(w/2+1),y,z,3)
  }
 }
}
function schiene(g,v,h,y,w){
 huelse(g,coal,v,h,y,w,7,3)
 for(let z=v+6;z<h-3;z+=14)box(g,iron,0,y+5,z,w+4,5,8)
}
function rumpf(g,c,v,h,w,oben,unten,kurz){
 const mitte=(oben+unten)/2
 huelse(g,c,v,h,mitte,w,oben-unten,kurz?10:7)
 huelse(g,coal,v+4,h-3,unten+1,w-8,10,4)
 const l=Math.min((h-v)*.44,102)
 for(const s of seiten){
  const x=s*(w/2+1)
  bevel(g,iron,x,mitte+6,h-l*.5-13,4,13,l,2)
  box(g,K,x+s*2.3,mitte+6,h-l*.5-13,2,7,l-8)
  box(g,steel,x+s*3,mitte+6,h-24,3,6,9)
  for(const z of [h-11,v+11])screw(g,x,unten+13,z,3.6)
  box(g,kurz?steel:brass,x,unten+13,v+31,3,4,12)
 }
}
function rohr(g,y,v,h,r){
 barrel(g,iron,y,(v+h)*.5,r,h-v)
 for(const z of [v+6,v+18])barrel(g,coal,y,z,r+2,6)
}

// Hintere Gehäusekante, Ende des kompakten und des langen Vorderschafts,
// Breite, Material und Querschnitt der langen Variante.
const langwaffen={
 mp:[45,209,242,55,steel,'steg'],mp5:[53,225,290,53,blau,'rund'],
 uzi:[51,127,174,55,blau,'block'],mp9:[53,151,206,57,blau,'steg'],
 mp7:[45,146,221,54,blau,'tief'],fmg9:[52,136,206,57,iron,'steg'],
 vector:[49,197,265,62,sand,'keil'],bizon:[47,231,384,59,wood,'rund'],
 carbine:[45,267,383,63,blau,'bullpup'],sg550:[62,302,463,61,gruen,'bullpup'],
 akm:[62,248,373,56,wood,'bullpup'],scar:[58,299,461,66,sand,'gitter'],
 g36c:[58,252,401,59,coal,'bogen'],stgw57:[56,304,527,68,steel,'rippen'],
 svd:[56,252,531,58,wood,'loch'],m14ebr:[56,247,455,67,blau,'tief'],
 g28:[56,272,478,70,sand,'gitter'],sg550sn:[56,294,493,61,gruen,'bullpup'],
 sks:[48,298,489,60,wood,'keil'],k31:[52,298,532,58,wood,'gitter'],
 lever:[47,290,441,52,wood,'bogen'],vss:[53,210,282,59,wood,'steg'],
 rifle:[58,249,440,57,wood,'loch'],m82:[56,309,606,77,sand,'gitter'],
 s18:[65,308,544,85,blau,'steg'],aa12:[55,249,454,68,oliv,'bogen'],
 rotation:[38,240,430,73,blau,'bullpup'],lmg:[53,270,458,78,oliv,'tief'],
 pkm:[58,285,536,79,oliv,'gitter'],m60:[86,352,560,85,oliv,'rippen'],
 mg42:[54,331,604,72,steel,'loch']
}
function langwaffe(g,a,kurz,umbau){
 const {id,height:y,ironY}=a,mag=a.magVorn??a.magHome
 const [heck,k,l,w,c,stil]=langwaffen[id],form=umbau??(kurz?'kurz':stil)
 const bull=form==='bullpup',ende=bull?bullpupEnde(id):heck
 // Beim ersten Bau kann gerade eine andere Schale montiert sein.
 const seriengriff=a.grundgriff??a.offSerie??a.off[2]
 if(kurz&&seriengriff<-k&&!['bizon','s18','mp9'].includes(id)){
  a.grundgriff=seriengriff
  a.kurzgriff=-k+22
 }
 const v=kurz?k:l,teilung=Math.min(k-42,Math.max(96,Math.abs(mag?.[2]??-123)+59))
 const farbe=kurz||!['sks','k31','rifle'].includes(id)?c:blau
 const oben=Math.min(ironY-14,y+(w>73?32:24)),unten=id==='bizon'?-22:w>69?-39:-31
 const kern=c===wood?(kurz?leather:blau):c
 rumpf(g,kern,-teilung,ende,w,oben,unten,kurz)
 // Die Aussparung für das Magazin liegt beim Bullpup im hinteren Block.
 if(bull){
  const z=heckschacht[id]
  huelse(g,coal,z-49,z+48,unten,w+5,24)
  huelse(g,kern,42,ende,oben-3,w+4,21)
  rippen(g,67,ende-10,w,unten+19,22,6)
  bogen(g,iron,-teilung+9,-50,unten+4,43,w-17)
  schiene(g,-teilung-53,51,oben+4,38)
 }else if(mag&&mag[2]<-61&&!['bizon','s18','pkm'].includes(id)){
  const z=mag[2]
  huelse(g,coal,z-41,z+39,unten+1,w-1,19)
  // Die Führung greift über den Kastenrand, auch wenn keine
  // Patrone mehr zwischen Magazin und Gehäuse liegt.
  if(id==='aa12'||id==='scar'||id==='vss')huelse(g,iron,z-44,z+44,mag[1],w+2,12,4)
 }
 const h=-teilung+9,breite=w+6,lang=v-teilung
 const y0=id==='bizon'?y+8:y
 // Einige Serienmodelle haben das Innenrohr gemeinsam mit dem Mantel.
 // Die bewegliche Laufgruppe und ihr Mündungsanker bleiben unverändert.
 const bis=id==='m60'||id==='mg42'?a.front:a.front-(laufMass[id]?.[0]||0)-(id==='mp'?63:34)
 if(id!=='mg42')rohr(g,y,-Math.max(bis,v+2),h,w>70?17:12)
 if(id==='m60'){
  barrel(g,K,y,-a.front+17,23,34)
  for(let j=0;j<4;j++)barrel(g,steel,y,-a.front+16+j*13,21,4)
 }
 if(id==='lever')barrel(g,coal,-16,-298,12,366)
 if(id==='vector'){
  huelse(g,sand,-151,-71,-56,57,65)
  rippen(g,-143,-78,57,-60,24,4,iron,-.26)
 }
 if(id==='bizon')for(const z of [-376,-101])box(g,iron,0,-26,z,42,53,26)
 if(id==='vss')huelse(g,iron,-126,35,39,40,23)
 if(['m14ebr','sg550sn','g28'].includes(id))huelse(g,iron,-131,16,41,42,23)
 if(umbau){
  // Spanten und Bünde enden an den beiden tatsächlichen Trennfugen.
  // Die gemeinsame Aufnahme umfasst den Lauf, ohne das Visier anzuheben.
  huelse(g,iron,h-9,h+11,y0-4,breite+3,49)
  huelse(g,coal,-v-3,-v+11,y0,breite-3,44)
  const n=Math.max(2,Math.round(lang/52))
  if(form==='spant'){
   if(id==='g36c')schiene(g,-164,16,oben+4,39)
   huelse(g,kern,-v,h,y0-32,breite,14)
   if(id==='rotation')huelse(g,iron,-v+10,h,y0-42,42,16)
   bruecke(g,farbe,-v+4,h-4,y0-32,y0+14,breite,n)
   for(const z of [-v+8,h-13])rippen(g,z-5,z+5,breite,y0-8,53,2,steel,0)
  }else if(form==='stufe'){
   for(let j=0;j<3;j++){
    const z=-v+(h+v)*j/3,r=w*.34+j*2
    barrel(g,farbe,y0,z+(h+v)/6,r,(h+v)/3+2)
    barrel(g,iron,y0,z+6,r+3,9)
    barrel(g,coal,y0,z+12,r+2,3)
   }
   if(id!=='bizon')huelse(g,coal,-v+12,h,y0-w*.37-6,37,25)
  }else{
   keil(g,farbe,-v,h,breite,y0-12,y0-25,42,79)
   rippen(g,-v+14,h-7,breite,y0-13,26,n*2,coal,-.36)
   huelse(g,iron,-v+11,h+36,y0-32,w-13,13)
   huelse(g,coal,h-39,h+28,y0-57,w+4,16)
  }
  for(const s of seiten)screw(g,s*(breite+3)/2,y0-6,h,4)
 }else if(form==='kurz'){
  const rund=['mp5','bizon','stgw57','vss'].includes(id)
  if(rund)barrel(g,farbe,y0,(-v+h)/2,w*.48,v+h)
  else keil(g,farbe,-v,h,w-3,y0,y0-7,33,Math.min(60,w))
  huelse(g,coal,-v-6,-v+11,y0,w,43)
  rippen(g,-v+14,h,w-4,y0-3,17,Math.max(2,Math.round(lang/19)),iron)
  if(['mp9','mp7','fmg9','uzi'].includes(id))huelse(g,coal,-v+9,-64,-25,36,12)
 }else if(form==='gitter'||form==='steg'){
  const unten=y0-(form==='gitter'?48:33)
  huelse(g,farbe,-v,h,unten,breite,16)
  bruecke(g,farbe,-v+8,h-12,unten,y0+19,breite,Math.max(2,Math.floor(lang/55)))
  huelse(g,iron,-v-6,-v+13,y0-9,breite,68)
  if(form==='gitter')schiene(g,-v+8,h,y0+25,31)
 }else if(form==='loch'||form==='bogen'){
  huelse(g,farbe,-v,h,y0+2,w,39)
  rippen(g,-v+12,h,w,y0+4,19,Math.ceil(lang/27),K,form==='loch'?.31:0)
  if(id==='g36c'){
   bruecke(g,iron,-332,-24,oben-7,ironY-15,46,2)
  }else bogen(g,farbe,-v+8,h+7,y0-7,form==='loch'?56:76,w-8,Math.min(42,lang*.25))
 }else if(form==='rund'){
  barrel(g,farbe,y0,(-v+h)/2,id==='bizon'?24:33,v+h)
  for(let j=0;j<=4;j++)barrel(g,coal,y0,-v+5+(lang-4)*j/4,id==='bizon'?26:35,6)
 }else{
  const tiefe=form==='tief'?87:form==='keil'?91:68
  if(form==='keil'){
   keil(g,farbe,-v,h,breite,y0,y0-21,36,tiefe)
   bogen(g,iron,-v+5,h+30,y0-9,93,w-12,29)
  }else huelse(g,farbe,-v,h,y0+21-tiefe/2,breite,tiefe,11)
  const n=Math.max(3,Math.floor(lang/(form==='rippen'?16:23)))
  rippen(g,-v+6,h,breite,y0-7,form==='keil'?26:38,n,form==='rippen'?iron:K)
  if(form==='tief')huelse(g,coal,-v+10,h-9,y0-65,w,17)
  if(form==='rippen')for(let j=0;j<n;j++)huelse(g,iron,-v+j*16,-v+j*16+5,y0-12,breite+5,73)
  if(form==='bullpup')schiene(g,-v+12,h,y0+24,34)
 }
 if(id==='vss'&&!kurz)bogen(g,wood,-17,52,-9,67,44,13)
 if(id==='m82')huelse(g,kern,41,80,-4,68,69)
 if(id==='s18')huelse(g,coal,-196,-60,-31,95,24)
}
export function rahmenBauen(g,a,kurz,umbau){
 if(langwaffen[a.id])return langwaffe(g,a,kurz,umbau)
 sonderform(g,a,kurz)
}

// Bei Pistolen bleiben Schlitten, Trommel und Kipplauf frei beweglich.
const pistolen={
 p08:[93,143,35,iron],m1911:[110,145,36,iron],m92:[109,154,39,blau],p210:[105,139,35,blau],
 pistol:[119,149,40,blau],compact:[85,117,38,blau],
 b93:[134,171,42,blau],eagle:[151,194,51,steel]
}
function kurzwahl(g,a,kurz){
 const [k,l,w,c]=pistolen[a.id],v=kurz?k:l,b=kurz?w:w+8
 huelse(g,c,-v,kurz?20:29,-14,b,27)
 if(kurz){
  keil(g,iron,-v-17,-v+4,b-5,-10,-14,11,24)
  for(const i of seiten)screw(g,i*b/2,-13,-v+15)
  rippen(g,-v+23,-62,b,-13,12,3)
 }else{
  const tiefe=a.id==='eagle'?55:45
  keil(g,coal,-v,-72,b+3,-18,-tiefe/2,25,tiefe)
  rippen(g,-v+5,-76,b+3,-20,18,a.id==='compact'?3:6,steel,-.31)
  schiene(g,-v,-78,-tiefe+3,b-10)
  for(const s of seiten){
   bevel(g,c,s*(b/2-2),-9,8,9,37,24,3)
   screw(g,s*(b/2+4),-9,8)
  }
 }
}
function handwaffe(g,a,kurz){
 const {id}=a
 if(id==='sw500'||id==='revolver'){
  const gross=id==='sw500',w=gross?61:53
  rumpf(g,gross?iron:steel,-47,31,w,29,-28,kurz)
  huelse(g,iron,-132,-25,-29,w-12,14)
  huelse(g,steel,-135,-31,29,w-17,9)
  if(!kurz){
   const v=gross?-245:-203
   huelse(g,coal,v,-122,-23,w-6,29)
   for(const s of seiten){
    bevel(g,iron,s*w/2,2,(v-122)/2,8,48,-122-v,4)
    screw(g,s*(w/2+4),-12,v+10,3)
   }
   rippen(g,v+19,-126,w+9,6,24,5,K,-.36)
  }
 }else if(id==='c96'){
  rumpf(g,kurz?iron:wood,-146,29,44,13,-34,kurz)
  huelse(g,coal,-128,-68,-51,43,54)
  rippen(g,-127,-71,43,-54,26,4,iron,0)
  if(!kurz){
   huelse(g,wood,-218,-117,-8,49,43,10)
   rippen(g,-215,-143,49,-11,21,4,leather)
  }
 }else if(id==='flare'){
  rumpf(g,rot,-68,44,49,19,-25,kurz)
  if(kurz)barrel(g,coal,-15,-36,21,48)
  else{
   huelse(g,rot,-112,-39,-24,55,19)
   for(const z of [-105,-89,-73])barrel(g,iron,-17,z,21+(z+71)*-.25,10)
  }
 }else{
  rumpf(g,0xe4ad31,-113,35,57,28,-28,kurz)
  rippen(g,-97,-53,57,9,22,3)
  if(!kurz){
   huelse(g,coal,-135,-51,-27,68,32)
   bogen(g,0xe4ad31,-128,-2,-31,64,49,12)
  }
 }
}

// Obermagazin und hintere Zuführung benötigen jeweils einen freien Kanal.
function integriert(g,a,kurz){
 const {id}=a
 if(id==='p90'){
  const h=kurz?172:228
  g.schaftaufnahme=h+6
  rumpf(g,oliv,-245,h,62,35,-25,kurz)
  bogen(g,oliv,-222,-12,-18,89,57,kurz?49:27)
  if(!kurz)bogen(g,oliv,36,205,-15,69,55,34)
  huelse(g,coal,h-13,h+10,-10,65,104)
  huelse(g,iron,-251,-207,38,49,64)
  rippen(g,-203,-86,62,2,19,6)
 }else if(id==='g11'){
  const h=kurz?138:197
  keil(g,oliv,-389,h,kurz?70:65,kurz?1:6,-15,kurz?61:43,kurz?82:113)
  huelse(g,coal,h-7,h+22,-14,80,kurz?83:117)
  huelse(g,iron,-342,-151,-28,62,31)
  rippen(g,-330,-159,67,-24,24,8)
  huelse(g,oliv,-12,137,29,54,43)
  for(const z of [8,116])huelse(g,iron,z-12,z+12,56,42,23)
  if(!kurz)bogen(g,coal,-344,-69,-25,49,50)
 }else if(id==='ksg'){
  rumpf(g,blau,-220,kurz?124:193,76,46,-45,kurz)
  huelse(g,coal,kurz?109:181,kurz?141:214,-17,87,127)
  for(const x of [-19,19])barrel(g,iron,-15,-300,19,292,x)
  if(!kurz){
   huelse(g,blau,-387,-198,20,83,41)
   bruecke(g,iron,-391,-179,-9,43,87,4)
   huelse(g,blau,-397,-376,2,85,71)
  }
  rippen(g,-149,-35,76,10,23,5)
 }else{
  const aug=id==='aug',farbe=aug?oliv:blau,h=kurz?206:265
  g.schaftaufnahme=h+6
  rumpf(g,farbe,aug?-194:-218,h,67,38,-31,kurz)
  huelse(g,coal,h-8,h+11,-16,73,103)
  huelse(g,farbe,71,182,-31,63,22)
  rippen(g,-173,-60,67,5,18,6)
  if(aug){
   rohr(g,8,-262,-182,15)
   bruecke(g,oliv,-114,23,30,73,43,2)
   huelse(g,oliv,-123,38,73,39,15)
   bogen(g,oliv,-168,5,-20,kurz?53:82,57,37)
   if(!kurz)bogen(g,oliv,42,202,18,-43,52,34)
  }else{
   rohr(g,8,-289,-203,13)
   huelse(g,coal,-252,64,kurz?56:74,48,15)
   if(kurz)for(const z of [-237,56])huelse(g,iron,z-10,z+10,69,25,24)
   for(const z of [-237,42])huelse(g,blau,z-9,z+9,50,41,kurz?28:55)
   if(!kurz)bogen(g,coal,-197,3,-21,62,58,16)
  }
 }
}
function flinte(g,a,kurz){
 const {id}=a
 if(id==='double'||id==='gl'){
  const holz=id==='double'
  rumpf(g,holz?wood:blau,holz?-114:-152,53,holz?66:68,27,-35,kurz)
  if(!kurz)bogen(g,holz?wood:oliv,holz?-102:-148,-7,-22,61,55,23)
  if(holz&&!kurz){
   // Mit dem Kipplauf bewegter Vorderschaft, am Gelenk ausgerichtet.
   const p=beilage(a,a.lauf,'Sportvorderschaft')
   huelse(p,wood,-304,-22,-26,72,29,9)
   rippen(p,-268,-36,72,-24,17,11,leather)
  }
  return
 }
 const pump=id==='pump',bull=pump&&!kurz
 rumpf(g,pump?blau:iron,-184,bull?bullpupEnde(id):49,62,32,-31,kurz)
 barrel(g,coal,-28,-318,16,373)
 if(bull){
  huelse(g,coal,94,178,-29,60,17)
  huelse(g,blau,34,bullpupEnde(id),27,67,19)
  rippen(g,62,190,62,0,24,7)
  bogen(g,blau,-163,-14,-23,54,48)
 }
 if(!pump){
  rohr(g,9,-441,-151,18)
  huelse(g,iron,kurz?-291:-505,-154,16,66,42)
  rippen(g,kurz?-283:-493,-177,66,14,22,kurz?5:14,K,-.21)
 }
}
// Die auf einem Scharnier sitzenden Teile werden separat gebacken.
function beilage(a,parent,name){
 const p=group(parent)
 p.name=name
 a.mitnehmer=p
 return p
}
function werfer(g,a,kurz){
 const {id}=a
 if(id==='sechser'){
  rumpf(g,oliv,-91,51,65,39,-31,kurz)
  rohr(g,8,-488,-274,32)
  huelse(g,oliv,-345,-72,49,63,22)
  huelse(g,coal,-337,-290,3,78,107)
  if(!kurz){
   huelse(g,oliv,-443,-321,7,91,92)
   rippen(g,-436,-341,91,8,47,5)
   bogen(g,iron,-425,-290,-29,60,60)
  }
 }else if(id==='rocket'){
  rohr(g,25,-558,284,51)
  const v=kurz?-218:-425
  huelse(g,oliv,v,51,25,kurz?99:125,kurz?106:135,32)
  for(const z of [v,38,-527])barrel(g,iron,25,z,66,14)
  huelse(g,coal,-62,21,-14,53,61)
  if(!kurz)rippen(g,v+8,-107,125,26,67,12,coal,-.23)
 }else if(id==='quad'){
  const w=kurz?185:215
  // Die Kassette fährt quer ein. Die beiden Varianten brauchen einen
  // festen hinteren Anschlag, auch wenn der Block zum Laden abgenommen ist.
  for(const x of [-47,47])for(const y of [27,119])barrel(g,oliv,y,-226,46,563,x)
  huelse(g,oliv,kurz?-319:-452,52,73,w,kurz?173:191,17)
  for(const z of [-308,-135,46])huelse(g,iron,z-7,z+7,73,w+9,190,16)
  huelse(g,iron,28,54,165,151,29,6)
  huelse(g,blau,33,282,181,137,18,5)
  huelse(g,iron,258,296,73,w,204,16)
  huelse(g,coal,292,311,73,w-15,186,14)
  huelse(g,coal,-310,-261,-48,53,105)
  if(!kurz)rippen(g,-439,-47,w,73,109,11)
 }else{
  // Die Trommel der Minigun dreht sich vor dem starren Träger.
  huelse(g,blau,-265,117,22,151,165,24)
  barrel(g,iron,43,-304,103,141)
  for(const z of [-371,-279])barrel(g,coal,43,z,109,23)
  huelse(g,coal,-107,31,97,129,44)
  if(!kurz){
   bruecke(g,steel,-349,79,78,133,147,3)
   bogen(g,blau,-358,15,-36,99,103,58)
  }
  rippen(g,-232,-65,151,49,55,6)
 }
}
function werkzeug(g,a,kurz){
 const {id}=a
 if(id==='bow'||id==='harpoon'){
  const bogenwaffe=id==='bow',v=bogenwaffe?-428:-527,c=bogenwaffe?wood:blau
  huelse(g,iron,v,49,1,56,36)
  huelse(g,c,kurz?-189:-293,55,-16,61,37)
  if(!bogenwaffe)for(const z of [-466,-62])bevel(g,iron,0,19,z,23,18,14,3)
  if(!kurz){
   bogen(g,c,v+12,-39,-9,bogenwaffe?71:62,51,50)
   if(!bogenwaffe)bruecke(g,steel,v+18,-133,-48,-1,59,5)
  }
  rippen(g,-179,-58,61,-16,19,6)
 }else if(id==='flamer'){
  rumpf(g,orange,-214,68,73,39,-35,kurz)
  rohr(g,4,-421,-127,24)
  huelse(g,coal,-153,-99,-29,63,39)
  if(!kurz){
   barrel(g,orange,4,-304,39,212)
   for(let j=0;j<9;j++)barrel(g,iron,4,-228-j*20,42,6)
  }
 }else{
  const gross=id==='rivet',c=gross?orange:0xe7b538
  const v=gross?-238:-193
  rumpf(g,c,v,56,73,38,-32,kurz)
  rohr(g,a.height,gross?-392:-273,v+4,20)
  rippen(g,-112,-21,73,13,22,5)
  if(!kurz){
   huelse(g,iron,gross?-352:-248,v+9,2,81,79)
   if(gross)rippen(g,-342,-235,81,5,43,6)
   else bogen(g,c,-227,13,-29,101,51,13)
  }
 }
}
function sonderform(g,a,kurz){
 const {id}=a
 if(pistolen[id])kurzwahl(g,a,kurz)
 else if(['revolver','sw500','c96','taser','flare'].includes(id))handwaffe(g,a,kurz)
 else if(['aug','famas','p90','g11','ksg'].includes(id))integriert(g,a,kurz)
 else if(['pump','double','spas','gl'].includes(id))flinte(g,a,kurz)
 else if(['sechser','rocket','quad','gatling'].includes(id))werfer(g,a,kurz)
 else werkzeug(g,a,kurz)
}

// Dritte Bauformen. Oberkante, Magazinsitz und Mündung richten sich nach
// den Gelenken des jeweiligen Modells. Die offenen Felder bleiben frei.
function bullpup(g,a){
 const {id,height:y}=a,[,k,l,w,c]=langwaffen[id]
 const hinten=heckschacht[id],v=Math.round(.6*k+.4*l)
 const oben=Math.min(a.ironY-15,y+26),ende=bullpupEnde(id)
 rumpf(g,c,-116,ende,w,oben,-28,false)
 huelse(g,coal,hinten-49,hinten+48,-31,w+6,24)
 huelse(g,iron,58,ende,oben+1,w+5,18)
 rippen(g,74,ende-14,w,-8,22,7,iron,-.34)
 // Durchgehender Unterzug vom Griff zum vorderen Block, ohne alten Schacht.
 const tief=id==='aa12'?54:42
 bogen(g,coal,-171,-33,-17,tief,w-14,29)
 keil(g,c,-v,-92,w+3,y-3,y-8,42,65)
 schiene(g,-v+6,45,oben+1,34)
 huelse(g,iron,-v-8,-v+19,y-4,w+7,58)
 rippen(g,-v+24,-125,w+4,y-5,23,Math.max(3,Math.floor((v-150)/21)))
 rohr(g,y,-a.front+(laufMass[id]?.[0]||0)+14,-v+29,id==='aa12'?18:13)
 if(id==='g36c')bruecke(g,iron,-222,3,oben+2,67,38,3)
 for(const s of seiten){
  rod(g,steel,[s*w/2,-16,-100],[s*w/2,oben-5,-161],4)
  screw(g,s*(w/2+4),-31,hinten-30,4)
 }
}
function kompakt(g,a){
 const {id,height:y}=a,[heck,k,,w,c]=langwaffen[id]
 const grenze=Math.max(id==='mp9'?109:69,-(a.magVorn??a.magHome)[2]+42)
 const v=Math.max(grenze+29,Math.round(k*.78))
 const oben=Math.min(a.ironY-14,y+22)
 rumpf(g,c,-grenze,heck,w,oben,-28,true)
 keil(g,iron,-v,-grenze+8,w-5,y,y-6,34,49)
 huelse(g,coal,-v-7,-v+9,y,w+4,48)
 if(id==='vector')huelse(g,sand,-151,-73,-44,58,51)
 if(id==='mp9'||id==='mp7'||id==='uzi')huelse(g,c,-v,-51,-22,w,16)
 if(id==='rotation')huelse(g,coal,-186,-93,-31,70,23)
 schiene(g,-grenze+3,heck-4,oben,34)
 const ende=-a.front+laufMass[id][0]+12
 rohr(g,y,ende,-v+12,id==='rotation'?18:12)
 // Offene Griffrippe unter dem freigelegten Rohr.
 const spitze=Math.max(ende+14,-k-26)
 huelse(g,coal,spitze,-v+22,-22,33,12)
 huelse(g,iron,spitze-5,spitze+13,y-6,w-6,52)
 for(const s of seiten){
  rod(g,c,[s*15,-22,spitze+6],[s*15,y-4,-v+8],5)
  screw(g,s*w*.5,-8,-v+2,4)
 }
 rippen(g,-grenze+6,-29,w,-7,17,4,steel,-.46)
 a.blockgriff=(spitze-v)*.5
}
export function karabiner(g,a){
 const {id}=a,[,v,w,c]=pistolen[id]??[0,141,44,blau]
 const b=w/2+9,h=id==='eagle'?35:id==='p08'?30:28
 huelse(g,coal,-v,39,-16,w+15,28)
 huelse(g,c,-v,-v+42,-8,w+24,51)
 huelse(g,iron,12,48,-12,w+17,42)
 for(const i of seiten){
  const x=i*b
  // Der Schlitten läuft zwischen den beiden Holmen zurück.
  rod(g,iron,[x,-18,-v+41],[x,h-5,-v+10],6)
  rod(g,c,[x,h-6,-v+8],[x,h-6,35],6)
  rod(g,c,[x,h-6,35],[x,-16,9],7)
  for(let j=0;j<4;j++)box(g,steel,x,-12,-v+9+8*j,5,16,4,-.26)
  for(const z of [-v+11,27])screw(g,x+i*6,h-7,z,3.6)
 }
 // Die Kniegelenkbahn der P08 und die offene Oberseite der Beretta bleiben frei.
 if(id==='p08')bogen(g,iron,-v+37,-22,-24,48,w,21)
 if(id==='m1911')for(const s of seiten)
  rod(g,iron,[s*b,-17,-v+45],[s*b,h-6,-39],5)
 if(id==='m92'){
  huelse(g,c,-v-7,-v+9,5,w+25,51)
  rippen(g,-v+1,-v+43,w+26,4,22,4,coal,.3)
 }
 if(id==='p210')huelse(g,iron,-v+26,-38,-31,w+9,13)
 const griff=a.karabinergriff=group(g,0,-37,-v+24)
 griff.name='Rahmengriff'
 bevel(griff,iron,0,0,0,w+8,17,51,5)
 bevel(griff,coal,0,-27,0,32,51,31,6)
 for(let j=0;j<4;j++)bevel(griff,j===0?c:iron,0,-12-j*11,0,36,5,35,2)
}
function skelett(g,a,schwer){
 const {id,height:y,front}=a
 const [,k,l,w,c]=langwaffen[id]??[0,344,554,64,0x276265]
 const dick=id==='s18'?24:id==='m82'?18:13
 const v=Math.min(l,front-(laufMass[id]?.[0]??0)-30),h=id==='fern'?232:Math.min(k-25,199)
 if(id!=='fern'){
  const oben=Math.min(a.ironY-14,y+(schwer?35:26))
  rumpf(g,c,-h,langwaffen[id][0],w,oben,schwer?-39:-29,true)
  schiene(g,-h+2,25,oben-1,35)
  if(id==='m82')huelse(g,c,42,80,0,w,65)
  if(id==='vss'){
   huelse(g,iron,-108,18,36,36,21)
   const [x,my,mz]=a.magHome
   // Zwei Flanken lassen den Magazinschacht des Skelettbaus offen.
   for(const s of seiten)bevel(g,coal,x+17*s,my+7,mz,9,26,69,4)
  }
 }
 const vorn=-front+(laufMass[id]?.[0]??0)+10
 if(id!=='mg42')rohr(g,y,vorn,-h+15,dick)
 const tief=y-(schwer?56:48),seite=w/2+2
 const n=schwer?6:id==='s18'?5:3
 huelse(g,iron,-v,-h+5,tief,w+7,12)
 huelse(g,c,-v-9,-v+12,y-9,w+6,schwer?85:73)
 huelse(g,coal,-h-16,-h+8,y-11,w+7,75)
 if(schwer){
  bruecke(g,c,-v,-h,tief,y+22,w+10,n)
  for(let j=1;j<n;j++)barrel(g,steel,y,-v+(v-h)*j/n,dick+5,8)
  if(id==='m60')barrel(g,K,y,-front+13,23,26)
 }else{
  // Ganze Dreiecke statt aufgemalter Löcher. Die Oberkante bleibt
  // zwischen den zwei Knoten offen, auch bei der langen AWM.
  for(const i of seiten){
   const x=i*seite
   for(let j=0;j<n;j++){
    const d=(v-h)/n,z=-h-j*d
    rod(g,c,[x,tief,z],[x,y+8,z-d*.58],6)
    rod(g,iron,[x,y+8,z-d*.58],[x,tief,z-d],5)
    screw(g,x+5*i,y+8,z-d*.58,4)
   }
   rod(g,c,[x,y+8,-h],[x,y+8,-v],4)
  }
  huelse(g,coal,-v+22,-h-21,tief-10,42,9)
 }
}
function sonderbau(g,a,key){
 const {height:y,id}=a
 if(key==='stufenrahmen'){
  rumpf(g,sand,-143,189,89,48,-47,true)
  keil(g,iron,-318,-136,81,15,-3,78,82)
  for(let i=0;i<5;i++)huelse(g,sand,-187-i*27,-168-i*27,19+i*2,94,68-i*3)
  bogen(g,coal,-302,-124,-24,56,64,43)
  barrel(g,steel,14,-298,36,79)
  huelse(g,iron,80,182,-45,96,18)
 }else if(key==='lamellen'){
  rumpf(g,orange,-214,68,73,39,-35,true)
  rohr(g,4,-421,-172,24)
  for(let i=0;i<10;i++)barrel(g,i%3===0?orange:iron,4,-225-19*i,57-i*2,9)
  for(const i of seiten)rod(g,coal,[40*i,10,-185],[30*i,10,-397],7)
 }else if(key==='gabel'){
  const gross=id==='rivet',c=gross?orange:0xe7b538,v=gross?-351:-213
  rumpf(g,c,-157,53,75,38,-31,true)
  rohr(g,y,gross?-392:-238,-140,16)
  huelse(g,coal,v-9,v+9,y,66,64)
  for(const i of seiten){
   rod(g,c,[i*32,25,-127],[i*32,y+15,v],9)
   rod(g,iron,[i*32,-23,-132],[i*32,y-16,v],9)
   screw(g,i*40,y+15,v+8,5)
  }
  rippen(g,-112,-21,75,8,22,5)
 }else{
  const b=key==='sehnenrahmen',v=b?-422:-519
  huelse(g,iron,v,54,3,55,27)
  huelse(g,b?wood:blau,-139,55,-12,60,42)
  if(!b)for(const z of [-466,-62])bevel(g,iron,0,19,z,23,18,14,3)
  if(b){
   bruecke(g,wood,v+16,-118,-62,-12,48,4)
   huelse(g,coal,v+11,-118,-62,53,13)
  }else for(const s of seiten){
   rod(g,blau,[21*s,-7,v],[21*s,-93,-168],10)
   rod(g,steel,[21*s,-93,-168],[21*s,-18,-87],7)
   for(let j=0;j<4;j++)rod(g,iron,[21*s,-12,-179-j*55],[21*s,-87+j*14,-175-j*55],5)
  }
 }
}
export function dritterBau(g,a,key){
 if(key==='bullpup')return bullpup(g,a)
 if(key==='ultrakurz')return kompakt(g,a)
 if(key==='karabinerrahmen')return karabiner(g,a)
 if(['skelettbau','fachwerk','laufbruecke'].includes(key))return skelett(g,a,key==='laufbruecke')
 sonderbau(g,a,key)
}

// Gemeinsame Bauformen der starren Schalen.
export {huelse,rippen,bogen,bruecke,keil,schiene,rumpf,rohr}
