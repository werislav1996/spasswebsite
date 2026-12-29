// Lokale Masse in mm. Die Achse des Hauptgriffs ist der Ursprung.
// Bewegliche Gehäuseteile haben ihre eigenen Anschläge und Kontaktpunkte.
import {kasten85} from './arms-magazin85.js'
import {fenster109} from './arms-magazin109.js'
import {PI,K,coal,iron,steel,nickel,red,brass,wood,leather,box,cyl,barrel,rod,ring,bevel,screw,legend} from './arms-mesh.js'
import {ladestreifenGewehr,sturmgewehr57,visier57} from './arms-historisch.js'
import {beschlaege63} from './arms-beschlaege.js'
import {mauser,modell500,sporn,kurzvisier} from './arms-kurzwaffen.js'
import {teil,klarsicht,sichtreihe} from './arms-serie.js'
import {arsenal63,streifen} from './arsenal63-profile.js'
const sand=0xb49b71,oliv=0x66724b,blau=0x394b58,mint=0x75e6c8
// Front, Laufhöhe, Visierhöhe, Handsitz, Aussenradius, Magazinsitz
const masse={
 s18:[1919,17,89,392,24,[-41,11,-125]], xm25:[420,14,90,202,28,[0,-37,132]],
 fmg9:[247,11,64,147,11,[0,-84,0]],svd:[706,12,67,322,14,[0,-25,-119]],
 m14ebr:[614,15,75,301,15,[0,-35,-108]],g28:[637,16,73,308,16,[0,-38,-121]],
 sg550sn:[708,11,74,325,15,[0,-32,-117]],sks:[635,14,58,301,13],
 k31:[681,14,63,314,14],stgw57:[630,14,82,319,17,[0,-32,-130]],
 mp9:[271,13,61,154,12,[0,-83,0]],ksg:[451,27,84,273,17],
 g11:[460,7,87,236,12,[0,45,-25]],sw500:[313,19,57,72,15],
 pkm:[756,15,93,344,17,[0,-43,-149]],c96:[273,15,53,79,10]
}
function patrone(p,y,z,r,l,c=brass){
 barrel(p,c,y,z,r,l)
 barrel(p,nickel,y,z+l*.5,r+1,3)
 barrel(p,c===red?coal:leather,y,z-l*.5,r*.68,7)
}
export function magazin63(p,a,n,witness,k){
 const id=a.id,belt=id==='pkm',oben=id==='g11',seite=id==='s18',mp=id==='mp9'||id==='fmg9'
 const w=belt?106:seite?56:mp?31:id==='xm25'?63:oben?35:43
 const d=belt?175:seite?137:mp?42:id==='xm25'?93:oben?30:75
 const h=belt?86+n*.55:oben?(k==='light'?259:k==='long'?405:348):seite?44+n*15:mp?13+n*3:id==='xm25'?37+n*17:53+n*4.2
 const f=teil(p,belt?'Gurtkasten':oben?'Obermagazin':seite?'Seitenmagazin':'Magazinkörper')
 if(seite)f.rotation.z=-PI/2
 if(oben)f.rotation.x=PI/2
 const lang=oben&&k==='long'
 const glas=(oben||id==='xm25')&&k==='clear'||lang
 const c=belt?oliv:id==='g28'?sand:id==='stgw57'?steel:coal
 const kurve=id==='svd'||id==='stgw57'
 if(glas)klarsicht(f,0,-h/2,0,w,h,d)
 else if(kurve){
  for(let i=0;i<5;i++)bevel(f,c,0,-h*(i+.5)/5,-i*i*1.35,w,h/5+9,d,5)
 }else bevel(f,c,0,-h/2,0,w,h,d,5)
 bevel(f,iron,0,-h,kurve?-23:0,w+5,11,d+4,4)
 for(const s of [-1,1]){
  if(!lang)for(let i=1;i<=3;i++)box(f,k==='clear'?mint:iron,s*w/2,-h*.5,d*(i/4-.5)-(kurve?10:0),3,h*.84,4,kurve?.215:0)
  if(belt)for(const y of [12,h-14])box(f,coal,s*w/2,-y,0,6,9,d)
 }
 if(oben){
  for(const u of [-1,1]){
   box(f,steel,u*13,-h*.5,-15,4,h-9,4)
   for(let j=0;j<5;j++)box(f,coal,u*17,-h+8+j*7,0,4,3,28)
  }
  // Keine Markierungen über das Ende der kurzen Kassette hinaus.
  for(let j=0;26+37*j<h-10;j++)box(f,j%3?nickel:brass,0,-26-37*j,-16,12,4,3)
  if(lang){
   // Die Bodenleiste sitzt in der Nut, beide Fenster liegen über der Schale.
   f.position.y=8
   bevel(f,iron,0,-h/2,20,26,h-12,11,2)
   for(const z of [-14,14])box(f,coal,0,-h/2,z,w+3,h,5)
   for(const t of [.05,.48,.94])bevel(f,iron,0,-h*t,0,w+7,t===.48?26:40,d+3,4)
   for(const s of [-1,1])for(const t of [.48,.94])screw(f,s*22,-h*t,0,3)
  }
 }
 if(id==='xm25'){
  for(const s of [-1,1]){
   for(const z of [-36,36])box(f,iron,32*s,-h*.5,z,4,h-8,6)
   for(let j=0;j<n;j++)box(f,sand,33*s,-13-17*j,29,4,3,7)
  }
  box(f,sand,0,-h+3,0,w+6,4,d+5)
 }
 const obenauf=teil(f,'Zubringerpatrone')
 patrone(obenauf,4,0,mp||oben?4:id==='xm25'?9:7,d*.78)
 if(glas){
  if(id==='xm25'){
   // Beide Kästen haben dieselbe Stirnplatte, Führung und Handauflage.
   // In der klaren Variante ersetzt der Inhalt die seitliche Skala.
   for(const s of [-1,1])bevel(f,iron,0,-h/2,s*(d/2-2),w,h,6,2)
   sichtreihe(f,n,h-13,d,w)
   p.userData.plakette=[-a.side*(w/2+3),-h+16,0,-a.side*PI/2]
   return [-3,-h+6,18]
  }
  // Die Kassette läuft längs über dem Gehäuse. Ihre lokale -Y-Achse
  // zeigt zur Mündung, auch während des Herausziehens.
  sichtreihe(f,n,h-13,d,w)
  return [-16,9+f.position.y,lang?-217:-181]
 }
 if(belt){
  fenster109(f,n,-w/2-2,-18,0,h-38,74)
  p.userData.plakette=[0,-h+22,d/2,0]
  return [-w/2,-h*.58,0]
 }
 const stand=witness(f,n,-w/2-2,-6,kurve?-12:0,h-13,d*.46,oben,id==='xm25'?w+4:0)
 if(kurve)stand.rotation.x=.21
 if(id==='xm25')return [-3,-h+6,18]
 if(['g28','svd','m14ebr','sg550sn'].includes(id))return [-15,-h+8,kurve?-6:14]
 return seite?[-h*.68,-24,0]:oben?[-16,9,-181]:[-w/2,-h*.58,kurve?-13:0]
}
function schiene(b,y,z,n){
 box(b,coal,0,y,z,33,7,n*14)
 for(let j=0;j<n;j++)box(b,j%4?iron:steel,0,y+5,z+(j-(n-1)/2)*14,38,6,8)
}
function mantel(b,c,y,von,bis,w,h,anzahl,loch=false){
 const l=bis-von
 bevel(b,c,0,y,-von-l/2,w,h,l,10)
 for(const i of [-1,1])for(let j=0;j<anzahl;j++){
  const z=-von-l*(j+.5)/anzahl
  if(loch)for(const dy of [-10,10])cyl(b,K,i*w/2,y+dy,z,7,4,0,0,PI/2)
  else box(b,K,i*w/2,y+6,z,4,11,l/anzahl*.61)
 }
}
function streifenBau(a){
 const {id,body:b,neu:f}=a,kurz=id==='c96',k=id==='k31',z=kurz?-82:-118
 if(kurz){
  mauser(b,z)
  f.hahn=teil(b,'Hahn',0,6,40)
  ring(f.hahn,iron,0,27,0,9,4,0,PI/2)
  box(f.hahn,iron,0,13,0,10,21,11)
  barrel(a.slide,nickel,17,-23,13,111)
  rod(a.slide,steel,[0,16,-16],[48,19,-16],7)
  cyl(a.slide,iron,47,16,-16,10,23,PI/2)
 }else ladestreifenGewehr(a)
 const h=kurz?122:k?95:145,w=kurz?39:47,d=kurz?61:79
 const lang=f.kasten=teil(b,'Langer Kasten',0,-26,z)
 bevel(lang,k?iron:coal,0,-h/2,0,w,h,d,6)
 bevel(lang,iron,0,-h,0,w+6,13,d+5,4)
 for(const i of [-1,1]){
  for(const j of [-1,1])bevel(lang,steel,i*w/2,-h*.57,d*j*.31,4,h*.64,5,1)
  box(lang,K,i*w/2,-h*.68,0,4,h*.51,21)
  for(let j=0;j<4;j++)screw(lang,i*(w/2+1),-h*.45-j*h*.12,-d*.4,2)
 }
 const sicht=f.fenster=teil(lang,'Patronen im Kasten')
 const max=arsenal63[id].magazine.long
 for(let j=0;j<max;j++){
  for(const i of [-1,1])box(sicht,brass,i*(w/2+2),-h*(.45+j*.46/max),0,2,h*.29/max,14)
  if(!j)sicht.userData.indices=sicht.userData.build.i.length
 }
 kasten85(a,z)
 f.streifen=teil(b,k?'Ladehilfe':'Ladestreifen',0,43,z)
 f.einzeln=teil(f.streifen,'Führung')
 const n=arsenal63[id].gun.cap
 bevel(f.einzeln,k?leather:iron,0,n*6,kurz?19:33,21,n*12+6,k?15:5,2)
 f.serie=Array.from({length:n},(_,i)=>{
  const q=teil(f.streifen,'Streifenplatz '+(i+1),0,i*12,0)
  patrone(q,0,0,5,kurz?32:57)
  return q
 })
 f.streifen.visible=false
}
function revolver(a){
 const {body:b,neu:f}=a
 f.mantel=teil(b,'Laufmantel')
 modell500(b,f.mantel)
 f.trommel=teil(b,'Fünfertrommel',0,0,-60)
 barrel(f.trommel,iron,0,0,37,78)
 f.stift=teil(f.trommel,'Ausstosser')
 barrel(f.stift,nickel,0,-64,5,82)
 f.hahn=teil(b,'Hahn',0,17,35)
 sporn(f.hahn,iron)
 a.loader=teil(b,'Fünffachlader')
 a.loader.visible=false
 f.plaetze=[]
 for(let j=0;j<5;j++){
  const t=j*2*PI/5,x=Math.sin(t)*20,y=Math.cos(t)*20
  barrel(f.trommel,K,y,40,10,3,x)
  const h=teil(f.trommel,'Hülse '+j,x,y,16),kopf=teil(h,'Geschoss'),neu=teil(a.loader,'Einsatz '+j,x,y,-23)
  barrel(h,brass,0,0,8,49);barrel(h,nickel,0,25,4,3)
  barrel(kopf,leather,0,-28,7,11);patrone(neu,0,0,8,46)
  f.plaetze.push({h,kopf,neu})
 }
}
function maschine(a){
 const {body:b,neu:f}=a
 bevel(b,coal,0,-8,-109,85,78,338,9)
 mantel(b,wood,1,265,467,65,66,7)
 barrel(b,iron,-19,-486,13,310)
 for(let j=0;j<8;j++)barrel(b,steel,15,-485-j*12,23,5)
 f.deckel=teil(b,'Gehäusedeckel',0,39,-265)
 // Das Deckelscharnier trägt auch ohne eingelegten Gurt.
 for(const s of [-1,1]){
  bevel(b,iron,s*32,30,-265,13,23,28,4)
  cyl(f.deckel,steel,s*36,0,0,8,20,0,0,PI/2)
 }
 bevel(f.deckel,oliv,0,11,128,91,27,272,9)
 for(let j=0;j<7;j++)box(f.deckel,iron,0,25,25+j*31,79,5,12)
 f.gurt=teil(b,'Zuführung rechts',0,34,-138)
 f.glieder=Array.from({length:10},(_,j)=>{
  const p=teil(f.gurt,'Gurtglied '+j,10+Math.min(j,4)*16,-Math.max(0,j-4)*16,0)
  patrone(p,0,0,7,64)
  barrel(p,iron,0,-3,8,19)
  return p
 })
}
export function bau63(a,{ironSights,witness,scope}){
 const {body:b,id}=a,p=arsenal63[id],f=a.neu={}
 const [front,y,vis,hand,r,sitz]=masse[id]
 a.front=front;a.height=y;a.off=[-23,id==='mp9'?-78:id==='ksg'?-65:-41,-hand]
 a.sight=f.ironY=vis
 a.slide=teil(b,'Verschluss')
 if(id==='s18')a.returning=teil(b,'Rücklaufgruppe')
 const t=a.returning||b
 a.lauf=teil(t,'Laufgruppe')
 const start=streifen(id)?132:id==='sw500'?114:89
 barrel(a.lauf,id==='sw500'?nickel:iron,y,-(front+start)/2,r,front-start)
 barrel(a.lauf,coal,y,-front+16,r+2,32)
 barrel(a.lauf,K,y,-front,r*.72,4)
 ring(a.lauf,steel,0,y,-front,r*.81,1.4)
 if(id==='s18'){
  bevel(b,coal,0,-17,-89,87,84,362,13)
  bevel(t,blau,0,23,-159,88,62,420,9)
  // Mantel und Stütze stehen fest. Die freiliegende Laufgruppe
  // bewegt sich mit ihrer Bremse und den Abschlussringen im Mantel.
  bevel(b,blau,0,6,-429,88,85,421,9)
  bevel(b,coal,0,-27,-534,80,24,471,6)
  for(const s of [-1,1]){
   box(b,iron,s*44,17,-431,6,19,390)
   for(let j=0;j<7;j++)screw(b,s*47,17,-290-46*j,5)
  }
  barrel(b,iron,y,-713,39,231)
  for(let i=0;i<7;i++)barrel(b,coal,y,-630-i*31,43,11)
  barrel(b,blau,y,-806,46,46)
  barrel(t,coal,y,-996,30,390)
  barrel(t,iron,y,-1193,31,21)
  for(const z of [-838,-874,-1181,-1796])ring(t,steel,0,y,z,z===-1796?25:30,3)
  barrel(t,coal,y,-1814,33,42)
  f.bremse=teil(t,'Feste Doppelkammerbremse',0,y,-front)
  for(const z of [8,54,100])bevel(f.bremse,iron,0,0,z,132,96,16,9)
  for(const dy of [-42,42])box(f.bremse,coal,0,dy,54,124,12,106)
  barrel(f.bremse,steel,0,0,29,5)
  barrel(f.bremse,K,0,-1,17,4)
  bevel(b,iron,-39,11,-125,41,81,154,7)
 }else if(id==='xm25'){
  const rahmen=a.serienRahmen=teil(b,'Seriengehäuse')
  mantel(rahmen,sand,0,-188,341,89,96,11)
  const heck=a.schulterstueck=teil(b,'Schulterstütze')
  bevel(heck,sand,0,0,202,89,96,56,10)
  bevel(heck,coal,0,-24,204,94,108,91,13)
  bevel(b,iron,0,-48,125,85,31,104,6)
  for(const x of [-46,46]){
   bevel(rahmen,iron,x,-3,-176,8,66,149,4)
   for(let j=0;j<6;j++)box(rahmen,coal,x*1.1,-6,-222+18*j,6,47,7)
   for(const z of [-69,54,153])screw(rahmen,x,-22,z,6)
   box(rahmen,coal,x,26,31,4,6,148)
  }
  bevel(rahmen,iron,0,-18,-214,89,79,176,16)
  barrel(b,coal,y,-356,42,77)
  f.display=teil(b,'Entfernungsmesser',0,71,-32)
  bevel(f.display,coal,0,0,0,90,48,197,8)
  for(let j=0;j<5;j++)box(f.display,j===2?mint:steel,-46,0,47-j*15,4,13,10)
  f.led=teil(f.display,'Ladestand',-46,-10,71)
  box(f.led,mint,0,10,0,5,20,6)
 }else if(id==='fmg9'||id==='mp9'){
  const m=id==='mp9'
  mantel(b,m?blau:coal,6,-53,m?213:207,57,m?62:70,m?7:0)
  if(m){
   f.griff=teil(b,'Fester Vordergriff',0,-68,-154)
   bevel(f.griff,coal,0,0,0,37,104,43,9)
   for(let j=0;j<7;j++)box(f.griff,iron,0,26-j*10,0,39,4,44)
   schiene(b,40,-93,13)
  }else{
   for(const i of [-1,1])box(b,steel,29*i,0,-78,3,4,248)
   f.buegel=teil(b,'Faltbügel',0,36,-44)
   for(const z of [0,-106])box(f.buegel,iron,0,10,z,20,22,16)
   bevel(f.buegel,coal,0,20,-53,31,8,132,3)
  }
 }else if(streifen(id))streifenBau(a)
 else if(id==='sw500')revolver(a)
 else if(id==='pkm')maschine(a)
 else if(id==='ksg'){
  mantel(b,blau,13,-228,149,79,93,6)
  for(const s of [-1,1]){
   barrel(b,iron,-10,-191,18,502,s*20)
   barrel(b,K,-10,-442,13,4,s*20)
   bevel(b,K,s*21,-34,75,34,15,83,6)
  }
  bevel(b,coal,0,1,207,85,105,54,8)
  for(const x of [-41,41]){
   box(b,iron,x,-15,66,5,17,98)
   for(let j=0;j<4;j++)screw(b,x,23,73*j-97,5)
  }
  schiene(b,53,-119,28)
  f.pumpe=teil(b,'Pumpenschlitten',0,-33,-273)
  bevel(f.pumpe,coal,0,0,0,88,59,165,15)
  for(let j=0;j<8;j++)bevel(f.pumpe,iron,0,-7,64-j*18,92,50,6,9)
  for(const s of [-1,1]){
   for(const z of [-434,-380])barrel(b,coal,-10,z,20,13,s*20)
   ring(b,steel,s*20,-10,-444,14,1.7)
   bevel(f.pumpe,coal,s*43,-6,0,9,29,136,4)
   for(let j=0;j<7;j++)box(f.pumpe,iron,s*48,-5,-53+j*17,3,19,7,.3)
   rod(b,iron,[36*s,19,86],[36*s,40,189],7)
  }
  bevel(b,blau,0,46,131,74,24,142,10)
  bevel(f.pumpe,coal,0,-35,0,57,11,136,4)
  f.schalter=teil(b,'Röhrenwahl',0,-39,132)
  box(f.schalter,red,0,0,0,23,13,28)
  f.patrone=teil(b,'Ladepatrone')
  patrone(f.patrone,0,0,11,58,red);f.patrone.visible=false
 }else if(id==='g11'){
  mantel(b,oliv,-2,-224,399,78,86,0)
  bevel(b,coal,0,-16,191,82,107,78,9)
  for(const x of [-38,38])box(b,iron,x,9,-255,5,13,226)
  bevel(b,coal,0,-31,-221,86,41,193,9)
  for(const x of [-40,40]){
   box(b,iron,x,14,-40,7,11,170)
   for(let j=0;j<7;j++)box(b,iron,x,-18,-280+18*j,9,29,6)
  }
  f.knopf=teil(b,'Spannrad',-43,0,99)
  cyl(f.knopf,steel,12,0,0,10,19,0,0,PI/2)
  cyl(f.knopf,coal,0,0,0,28,14,0,0,PI/2)
  box(f.knopf,nickel,-8,0,0,9,9,43)
  bevel(b,coal,0,49,62,57,33,129,4)
  for(const z of [8,116])box(b,iron,0,61,z,46,21,17)
 }else{
  const st=id==='stgw57',sv=id==='svd',sg=id==='sg550sn',m=id==='m14ebr'
  const c=st?iron:sg?0x365a4f:m?blau:sv?coal:sand
  bevel(b,c,0,4,-81,64,73,276,8)
  if(sv){
   mantel(b,wood,5,215,505,57,67,9)
   barrel(b,steel,33,-403,11,342)
   for(const z of [229,492,565])barrel(b,coal,14,-z,36,16)
  }else if(st){
   sturmgewehr57(b)
   mantel(b,steel,11,221,549,69,70,13,true)
   barrel(b,K,14,-549,39,22)
   for(const j of [0,1,2])barrel(b,iron,14,-583-j*13,24,6)
  }else if(sg){
   mantel(b,c,2,190,527,61,71,11)
   for(let j=0;j<12;j++)box(b,coal,0,-30,-248-j*21,60,8,7)
   barrel(b,iron,30,-525,12,132)
  }else{
   mantel(b,c,7,188,m?461:486,71,68,m?7:11,!m)
   schiene(b,43,-208,m?29:32)
   if(m)for(const x of [-37,37])rod(b,steel,[x,-13,-174],[x,-13,-466],6)
   else{
    f.fang=teil(b,'Verschlussfang',-35,0,-75)
    bevel(f.fang,iron,0,0,0,9,32,17,3)
   }
  }
 }
 if(!streifen(id)&&!['sw500','g11','ksg'].includes(id)){
  const z=id==='stgw57'?-204:id==='pkm'?-136:-70
  bevel(a.slide,steel,32,14,z,13,18,81,4)
  rod(a.slide,iron,[31,14,z],[60,14,z],7)
  cyl(a.slide,coal,60,14,z,10,23,PI/2)
 }
 beschlaege63(a)
 if(id==='sw500'||id==='c96')a.korn=kurzvisier(a,19,24-front,vis)
 else if(p.visier.includes('iron')){
  const vorn=-front+(id==='stgw57'?73:24)
  a.korn=ironSights(b,19,vorn,vis,a.lauf)
  box(a.korn,iron,0,(vis+y-12)/2,vorn,13,vis-y-12,15)
  const sockel=b.getObjectByName('Offene Visierung')
  const grund=id==='pkm'?27:id==='stgw57'?42:y+11
  bevel(sockel,iron,0,(vis-12+grund)/2,19,27,vis-12-grund,18,3)
  if(id==='stgw57')visier57(a.korn,sockel,vorn,vis)
 }
 if(p.visier.includes('scope')){
  const seitlich=id==='svd'||id==='k31'||id==='sks'
  a.scope=teil(b,'Fernrohr')
  a.sight=id==='xm25'?133:id==='s18'?112:seitlich?98:103
  const z=streifen(id)?12:-59
  scope(a.scope,a.sight,z,id==='s18'?270:id==='xm25'?135:streifen(id)?121:190)
  if(seitlich){
   bevel(a.scope,iron,-36,29,z,13,86,100,4)
   box(a.scope,coal,-17,60,z,47,14,90)
   for(const zz of [-29,29])screw(a.scope,-45,3,z+zz,6)
  }else if(id==='stgw57')bevel(a.scope,iron,0,a.sight-54,z,39,36,135,5)
  else bevel(a.scope,iron,0,a.sight-48,z,39,24,135,5)
 }
 if(sitz){
  a.magHome=sitz
  a.mag=teil(b,'Magazin',...sitz)
  a.magHold=magazin63(a.mag,a,p.gun.cap,witness,'standard')
 }
 if(id==='c96')legend(b,'C96',-20,5,-12,38,9,-PI/2)
 else if(id!=='sw500')legend(b,id.toUpperCase(),id==='s18'?-45:id==='pkm'?-44:id==='xm25'?-46:id==='ksg'||id==='g11'?-41:-33,2,-34,61,12,-PI/2)
}
