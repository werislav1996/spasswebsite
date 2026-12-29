import {magazin101} from './arms-teile101.js'
import {rohrwahl90} from './arms-rohr90.js'
import {magazin71} from './arms-zufuhr71.js'
import {nietklaue} from './arms-zufuhr66.js'
import {anker41,ausstatten41} from './arms-teile41.js'
import {magazin100} from './arms-arsenal100.js'
import {sonderMagazin} from './arms-magazine.js';
import {magazin63} from './arms-arsenal63.js';
// Beschläge montierter Exemplare. Das Grundmodell und seine Varianten
// teilen die Aufnahme. Die zweite Hand besitzt eigene bewegliche Teile.
import {PI,K,coal,iron,steel,nickel,white,brass,red,leather,group,box,barrel,bevel,ring,oval,rod,cyl,screw,legend} from './arms-mesh.js';
import {serienMagazin,serie} from './arms-serie.js';
import {anlegen,markanteTeile,sonderGriff,spezialteil} from './arms-werkstatt.js';
import {griffreihe,vordergriff} from './arms-griffe.js';
import {tank} from './arms-posten.js';
import {halterVorrat} from './munition.js';
import {stuetze53,zweibein58} from './umbau53.js';
import {baueUnterlauf} from './arms-unterlauf.js';
import {kitIds,kitStufe} from './werkstatt-kits.js';
import {modulForm,kitSitz} from './arms-punkte.js';
import {kontakt} from './arms-front.js';
import {trommel} from './arms-trommel.js';
import {magazine56} from './werkstatt-56.js';
import {drum} from './arms-arsenal.js';
import {istTrommel,groups,capacity} from './ausruestung.js';
const seiten=[-1,1],mint=0x77d6c7,rot=0xdf4032,gummi=0x323a3d;
function teil(parent,name,...point){const g=group(parent,...point);g.name=name;return g;}
// Tiefe, Krümmung, Breite und Wandstärke der längeren Magazine.
// Der obere Anfang der Kurve bleibt am bisherigen Magazinschacht.
const form={
 mp:[227,.107,52,17],mp5:[231,.505,43,17],uzi:[225,-.073,37,17],
 carbine:[204,.36,58,18],sg550:[215,.35,60,18],akm:[249,.851,67,18],
 fern:[136,.021,83,21],m82:[212,.023,112,24],rifle:[128,.014,69,18],rivet:[159,0,82,19],rotation:[153,.041,73,21]
};
function lang(g,a,n,witness){
 const {id,side}=a,pistole=!form[id];
 const [tiefe,arc,d,w]=form[id]||[id==='eagle'?144:id==='compact'?128:149,0,id==='eagle'?46:39,id==='eagle'?16:14];
 const h=id==='rivet'?({3:77,6:159,8:201}[n]||tiefe):tiefe;
 const top=pistole?id==='eagle'?96:91:0;
 const z=t=>arc?-(1-Math.cos(t*arc))*h/arc:0;
 const y=t=>top-(arc?Math.sin(t*arc)*h/arc:t*h);
 for(let j=0;j<8;j++){
  const t=(j+.5)/8;
  box(g,id==='eagle'?steel:iron,0,y(t),z(t),w*2,h/8+3,d,t*arc);
  for(const k of seiten)for(const v of [-.37,.37])box(g,coal,k*w,y(t),z(t)+v*d,3,h/8+3,3.5,t*arc);
 }
 box(g,coal,0,y(1),z(1),w*2+9,14,d+9,arc);
 box(g,id==='rotation'?rot:mint,0,y(1)+8,z(1),w*2+6,6,d+6,arc);
 const lippe=teil(g,'Zubringerpatrone',0,top+5,0);
 barrel(lippe,id==='rotation'?rot:brass,0,0,6,d-9);barrel(lippe,nickel,0,d/2-3,6.8,4);
 oval(lippe,rot,0,0,-d/2+6,6,6,11);
 const slot=group(g,0,y(.5),z(.5));slot.rotation.x=arc*.5;
 witness(slot,n,-side*(w+1.4),h*.375,0,h*.75,Math.min(21,d*.51),id==='rivet');
 for(const k of seiten){
  const plate=group(g,(w+1.1)*k,y(.92),z(.92));plate.rotation.x=arc*.92;
  box(plate,K,0,0,0,3,14,d-8);
  legend(plate,String(n),k*1.7,0,0,Math.min(d-12,27),11,k*PI/2);
 }
 return [-side*(w+2),pistole?y(1):y(.62),z(.62)];
}
function magazine(a,witness,types){
 if(!a.mag)return;
 const base=a.mag;
 const g=a.mag=group(a.body,...a.magHome);
 g.add(base);base.position.set(0,0,0);base.name='Magazin · standard';base.userData.magazine='standard';
 a.holds={standard:a.magHold};
 if(a.id==='rotation')drum(base,capacity({id:a.id}));
 for(const k of types)if(k!=='standard'){
  const part=teil(g,'Magazin · '+k);part.userData.magazine=k;
  const n=capacity({id:a.id,magazine:k});
  const offen=k==='light'&&(a.id==='dp27'||a.id==='lewis')||k==='curve'&&a.id==='bren';
  const griff=k==='rad101'||k==='glas101'?magazin101(part,a,k,n):offen?magazin71(part,a,n):a.neu?.serie128||a.neu?.serie142||a.neu?.serie138?magazin100(part,a,n,witness,k):a.neu?.serie136?null:sonderMagazin(part,a,n,k,witness);
  if(griff)a.holds[k]=griff;
  else if(k==='beltDrum'||k==='compactDrum'||k==='drum'&&(magazine56.drum[a.id]||['intervention','m92','m1911','p08','p210','fg42','mac10','vz61','bren'].includes(a.id)))a.holds[k]=trommel(part,a,n);
  else if(a.neu?.hundert&&k!=='twin')a.holds[k]=magazin100(part,a,n,witness,k);
  else if(istTrommel(k))a.holds[k]=trommel(part,a,n);
  else if(a.id==='rotation'&&k==='long'){
   drum(part,n);a.holds[k]=[-76,-124,11];
  }else if(a.id==='flamer')a.holds[k]=tank(part,n);
  else if(a.neu)a.holds[k]=magazin63(part,a,n,witness,k);
  else if(serie[a.id]||k==='clear'||k==='coupled')a.holds[k]=serienMagazin(part,a,n,witness,k);
  else a.holds[k]=lang(part,a,n,witness);
  part.visible=false;
 }
 if(a.id==='rivet')for(const p of g.children){
  const k=p.userData.magazine;
  if(k!=='clear'&&k!=='coil')nietklaue(p,capacity({id:a.id,magazine:k}));
 }
}
const schiene={steinwaechter:[-28,-364],gletscher:[-27,-273],metalstorm:[-36,-308],gotthard:[-39,-305],gaemse:[-36,-218],javelin:[-28,-257],intervention:[-26,-318],billard:[-22,-237],m2:[-37,-393],luchs:[-24,-309],rsh12:[-19,-171],snake:[-24,-308],martini:[-28,-365],fg42:[-29,-321],tkb059:[-35,-258],ash12:[-36,-237],f2000:[-37,-243],thompson:[-19,-261],sg553:[-25,-259],m14ebr:[-31,-301],g28:[-30,-312],ksg:[-58,-273],nail:[-53,-231],b93:[-27,-137],mp7:[-36,-164],aug:[-30,-198],famas:[-37,-179],vector:[-34,-218],scar:[-36,-344],g36c:[-33,-317],aa12:[-35,-314],harpoon:[-19,-308],sechser:[-31,-352],m60:[-39,-389],lmg:[-36,-362],rocket:[-42,-259],flamer:[-36,-291],mp:[-27,-214],mp5:[-32,-240],uzi:[-38,-148],carbine:[-26,-306],sg550:[-33,-332],
 akm:[-30,-303],rotation:[-42,-343],rivet:[-31,-285]};
// Die Stützhand hängt am bewegten Griff. Dessen Klemmbacken müssen
// die Unterkante der jeweils montierten Auflage berühren.
const unterkante={
 martini:{holz:-37,steg:-32,sport:-43},fg42:{holz:-38,rippen:-36,loch:-36},
 tkb059:{loch:-39,rippen:-38,steg:-41},ash12:{steg:-43,sport:-48,rippen:-40},f2000:{steg:-44,sport:-49,rippen:-41},
 sg553:{steg:-40,sport:-46,rippen:-36},thompson:{holz:-38,fisch79:-39,gurt79:-36}};
const ende={fern:296,m82:299,rifle:257,sechser:260,gl:260,rocket:198,bow:245};
// Letzter nutzbarer Abschnitt der kurzen Schalen, vor der Längenänderung
// des Laufs. Griff, Einbauanimation und Hand benutzen dieselbe Aufnahme.
const kurzSitz={
 aa12:[-33,-239],akm:[-32,-255],carbine:[-33,-257],flamer:[-25,-269],
 g28:[-27,-247],g36c:[-33,-234],lmg:[-37,-256],m14ebr:[-26,-233],
 m60:[-29,-322],mp5:[-24,-206],mp7:[-34,-136],rivet:[-35,-222],
 rotation:[-32,-265],scar:[-34,-268],sg550:[-34,-276],uzi:[-35,-115],vector:[-34,-192]
};
const tiefSitz=[-18,-284];
function griffSitz(id,key){
 if(key==='kurzrahmen')return kurzSitz[id];
 if((key==='frei29b'||key==='modern29b')&&['akm','sg550','carbine'].includes(id))return kurzSitz[id];
 if(key==='modern29b'&&['g36c','g28','m14ebr','lmg','m60','scar'].includes(id))return kurzSitz[id];
 if(id==='rivet'&&(key==='frei29c'||key==='modern29c'))return kurzSitz[id];
 if(key==='ultrakurz'&&['rotation','akm','sg550','uzi','mp5','scar','g36c','aa12','m14ebr'].includes(id))return kurzSitz[id];
 if(id==='g36c'&&(key==='langrahmen'||key==='frei29b'))return tiefSitz;
}
function stuetze(a,k){
 const {id,body}=a,[y,z]=schiene[id]||kitSitz[id]||[-36,-322];
 if(k==='reel'||k==='guard')return sonderGriff(a,k,y,z);
 if(Object.hasOwn(modulForm,k))return baueUnterlauf(a,k);
 if(['bridge','vertical','kurz','fold','angled','schraeg','loop','carrier'].includes(k)){
  const griff=vordergriff(a,k,y,z);
  if(id==='gm94'||id==='neostead'){
   a.neu.pumpe.add(griff);
   griff.position.set(0,-26,0);
   return griff;
  }
  if(kurzSitz[id]&&k!=='carrier'&&k!=='loop'){
   // An der abgeschrägten Unterseite trägt ein Schuh die ganze Klemmplatte.
   // Er ist Teil des Griffs und wird beim Wechsel mit ihm abgenommen.
   const steg=teil(griff,'Griffaufnahme');
   (a.griffaufnahmen??={})[k]=steg;
   const h=-kurzSitz[id][0];
   bevel(steg,iron,0,9,0,33,9,41,3);
   bevel(steg,coal,0,(h+10)/2,0,22,h-6,31,4);
  }
  // Der Griff sitzt auf der bewegten Schale. Pumpbewegung und Kippachse
  // bleiben so in der Aufnahme, im Spiel und beim Laden deckungsgleich.
  const basis=kitSitz[id]&&(a.pump||a.neu?.pumpe||a.break);
  if(basis){
   basis.add(griff);
   griff.position.sub(basis.position);
  }
  return griff;
 }
 if(k==='bipod'){
  const pos=teil(body,'Zweibein');
  if(a.bipod){for(const foot of a.bipod)pos.add(foot);return pos;}
  a.bipod=[];
  for(const i of seiten){
   const y=({martini:-32,fg42:-35,piat:-48})[id]??-17;
   const f=teil(pos,'Stützfuss',26*i,y,id==='m1919'?-563:a.neu?.hundert?a.off[2]-47:a.neu?({s18:-785,svd:-443,m14ebr:-419,g28:-443,sg550sn:-476,stgw57:-505,pkm:-459,k31:-465}[id]):id==='rifle'?-379:id==='fern'?-467:id==='rivet'?-373:-412);
   rod(f,coal,[0,0,0],[6*i,0,-159],8);rod(f,steel,[6*i,0,-120],[8*i,0,-221],5);
   if(y!==-17){
    bevel(f,iron,0,7,0,16,23,32,6)
    cyl(f,steel,0,0,0,12,24,0,0,PI/2)
   }
   if(['m95','wa2000','mag58','s18','m1919'].includes(id)){
    // Lager und Manschette folgen demselben Stützfuss beim Auflegen.
    cyl(f,iron,0,0,0,14,21,0,0,PI/2)
    for(const z of [-26,-114,-145])barrel(f,iron,0,z,11,12,4*i)
    if(id==='m95')for(let j=0;j<8;j++)barrel(f,steel,0,-41-j*7,9,3,3*i)
    bevel(f,K,8*i,-3,-218,26,22,31,6)
   }
   box(f,coal,8*i,0,-220,23,16,24);screw(f,8*i,0,-3,7);a.bipod.push(f);
  }
  // Der Querbolzen bleibt am Mantel, nur die Füsse schwenken um ihn.
  const fuss=a.bipod[0].position;
  const lager=a.zweibeinLager=teil(pos,'Gelenkbrücke',0,fuss.y,fuss.z);
  cyl(lager,iron,0,0,0,9,58,0,0,PI/2);
  const h=Math.max(12,a.height-fuss.y-3);
  bevel(lager,coal,0,h/2,0,27,h+3,23,4);
  return pos;
 }
 const p=teil(body,k==='pad'?'Schulterpolster':k==='light'?'Leichtschaft':'Schaftauflage',0,-32,ende[id]||238);
 if(k==='pad'){
  if(id==='rocket'){
   bevel(p,gummi,0,-30,-75,105,21,143,10);
   for(let j=0;j<9;j++)box(p,j===1?mint:iron,0,-43,-13-j*16,97,6,10);
  }else{
   bevel(p,gummi,0,-6,7,70,126,32,12);
   for(let j=0;j<10;j++)box(p,j===2?mint:coal,0,44-j*11,24,60,6,7);
   bevel(p,leather,0,54,-65,63,21,142,8);
  }
 }else if(k==='light'){
  // Die zwei Streben ersetzen den Holzschaft bis zur hinteren Kappe.
  bevel(p,coal,0,14,-201,62,47,51,8);
  bevel(p,gummi,0,0,-4,68,89,24,8);
  bevel(p,iron,0,27,-71,49,11,105,4);
  for(const j of [-26,-8,10,28])box(p,iron,0,j,9,56,7,5);
  for(const i of seiten){
   rod(p,iron,[i*29,4,-178],[i*29,23,-10],8);
   rod(p,steel,[i*29,4,-178],[i*29,-32,-10],6);
   box(p,mint,i*30,-7,-5,7,81,16);
  }
 }else{
  bevel(p,gummi,0,48,-87,65,32,153,9);
  for(const i of seiten){
   box(p,leather,i*29,28,-97,10,28,98);
   for(const j of [-124,-63])screw(p,34*i,25,j,6);
  }
  bevel(p,iron,0,-44,-52,68,21,104,5);
 }
 return p;
}
function ausbau(a,k){
 const {id,body}=a;
 if(id==='six12'&&k==='clear')return teil(body,'Kassettenwahl');
 const neu=spezialteil(a,k);if(neu)return neu;
 if(k==='fine'){
  const p=teil(a.scope,'Feinabsehen',0,75,-97);ring(p,mint,0,0,0,36,3);ring(p,mint,0,0,8,36,2);
  return p;
 }
 if(k==='guard'||k==='window'){
  const p=teil(a.guard,k==='guard'?'Schildgriff':'Fensterrahmen');
  if(k==='guard'){
   bevel(p,iron,30,-26,47,62,156,36,9);
   for(let j=0;j<10;j++)cyl(p,j===2?mint:coal,30,20-j*11,86,18,9);
  }else for(const i of seiten){
   box(p,mint,i*166,123,20,4,109,6);
   box(p,steel,0,122+i*55,21,341,4,5);
  }
  return p;
 }
 if(k==='lever'){
  const p=teil(a.loop,'Leichthebel');rod(p,mint,[0,-104,67],[0,-100,111],10);
  for(let j=0;j<6;j++)barrel(p,iron,-102,73+j*7,11,3);
  return p;
 }
 if(k==='speedloader'){
  const p=teil(body,'Schnellladerhalter',-26,-48,-69);
  bevel(p,leather,0,0,0,16,31,59,5);box(p,brass,-8,2,0,5,11,39);
  for(const z of [-19,19])screw(p,-10,0,z);
  a.quick=teil(a.loader,'Griff Schnelllader');barrel(a.quick,mint,0,15,22,13);
  for(let j=0;j<4;j++)barrel(a.quick,coal,0,19+j*5,15,3);
  return p;
 }
 const bow=id==='bow',small=id==='taser',double=id==='double';
 const p=teil(body,bow?'Köcher':'Reservehalter',...(bow?[-53,-44,-275]:double?[0,0,0]:small?[-42,1,-74]:[-46,-6,-56]));
 if(double){
  bevel(p,leather,17,-10,17,14,32,75,4);
  for(const z of [-16,50])screw(p,10,-9,z,3);
 }
 const n=bow?3:double?2:1;
 a.rack=[];
 for(let j=0;j<n;j++){
  const round=teil(p,'Reserve '+(j+1),0,0,0);a.rack.push(round);
  if(bow){
   round.position.y=j*14;barrel(round,nickel,0,0,4,350);oval(round,iron,0,0,-174,6,6,16);
   for(let i=0;i<2;i++)box(round,red,0,i?4:-4,148,5,9,36);
   for(const z of [-78,86])box(p,coal,12,9,z,48,61,14);
  }else if(small){
   bevel(round,coal,0,0,0,23,47,49,5);box(round,0xffc933,0,0,11,26,38,19);
   bevel(p,iron,9,-16,2,32,15,60,4);
  }else{
   round.position.z=j*34;round.rotation.x=PI/2;
   barrel(round,red,0,0,12,66);barrel(round,brass,0,34,13,11);barrel(round,white,0,-21,12.5,7);
   cyl(p,coal,0,-10,j*34,15,21);
   box(p,leather,10,-13,j*34,28,26,29);
  }
 }
 return p;
}
export function beschlaege(a,witness){
 const {id,body}=a;
 // Alle freischaltbaren Teile nur einmal pro Modell und Hand bauen.
 const choices=groups(kitIds.includes(id)?{id,gehaeuse:'kittaktik'}:{id},id==='rifle'?'prisma':null);
 const liste=key=>choices.find(g=>g.key===key)?.options.map(o=>o.value)||[];
 magazine(a,witness,liste('magazine'));
 anlegen(a);markanteTeile(a);
 if(a.neu?.serie136)anker41(a);
 a.hands={};a.supports={};a.extras={};
 for(const k of liste('support'))if(k!=='none'&&id!=='tomahawk'){
  const teil=a.supports[k]=stuetze(a,k);
  teil.userData.sitz=teil.position.toArray();
 }
 const ausbauten=liste('extra');
 // Die alte Arbeitsleuchte bleibt für gespeicherte Serienmodelle vorhanden.
 if(id==='nail'||id==='shield')ausbauten.push('light');
 if(!a.neu?.serie136)for(const k of ausbauten)if(k!=='none')a.extras[k]=ausbau(a,k);
 griffreihe(a,liste('grip'));
 if(id==='pump'||id==='spas'||id==='lever'){
  const p=a.tubeEnd=teil(body,'Rohrverlängerung');
  const y=id==='lever'?-15:-28,z=id==='lever'?-597:-540;
  barrel(p,iron,y,z,16,77);
  for(let i=0;i<4;i++)barrel(p,i===2?mint:coal,y,z-34+i*9,17,5);
 }
}
// Die Schlaufen brauchen eine geschlossene Auflage. Auf kurzen oder offenen
// Stützen sitzen sie seitlich am festen Kasten, hinter der Ladeöffnung.
function patronenhalter(a,g){
 const p=a.extras.holder,k=g.schaft;
 const amKasten=k==='none'||k==='light'||k==='stumpf'||k==='telescopic'||k==='draht';
 if(a.id==='double'){
  // Die Kippgabel hat vorn ein offenes Fenster. Beide Schlaufen
  // liegen an der festen Holzwange hinter dem Gelenk.
  if(amKasten&&g.gehaeuse==='skelett61')p.position.set(-54,-3,-54);
  else if(amKasten)p.position.set(-48,-3,-78);
  else p.position.set(-39,-21,145);
 }else if(a.id==='lever'){
  if(amKasten)p.position.set(-40,-4,-22);
  // Die erste Schlaufe liegt noch auf dem tieferen Schafthals.
  // Alle fünf Plätze brauchen auch dort eine durchgehende Auflage.
  else p.position.set(-33,-39,156);
 }
}
export function ausstatten(a,g,w){
 const {id,support='none',extra='none',magazine='standard'}=g;
 if(a.karabinergriff)a.karabinergriff.visible=a.karabinergriff.userData.wechsel61?
  support==='none'||support==='bipod'||support==='guard':support!=='fold';
 if(a.wechselBuegel)a.wechselBuegel.visible=id!=='f2000'&&g.gehaeuse!=='none';
 if(a.serienVordergriff){
  const f=a.serienVordergriff;
  f.visible=support==='none'&&g.gehaeuse==='none'&&g.vorderschaft==='standard';
  f.position.z=kontakt(a,f.userData.sitzZ);
 }
 if(a.holds)a.magHold=a.holds[magazine]||a.holds.standard;
 if(a.holzschaft)a.holzschaft.visible=support!=='light';
 if(a.tubeEnd)a.tubeEnd.visible=magazine==='long';
 rohrwahl90(a,g);
 if(a.quick)a.quick.visible=extra==='speedloader';
 const kurz=griffSitz(id,g.gehaeuse),kit=kitStufe(g)&&kitSitz[id];
 for(const k in a.supports){
  const teil=a.supports[k];
  teil.visible=support===k&&(!g.akimbo||k==='fold');
  if((id==='gm94'||id==='neostead')&&teil.userData.vordergriff){
   teil.position.y=teil.userData.sitz[1]=({holz:-39,sport:-46,rippen:-37})[g.vorderschaft]??-26;
  }else if(schiene[id]&&teil.userData.vordergriff&&k!=='carrier'&&k!=='loop'){
   const [y,z]=kit||kurz||schiene[id];
   if(a.griffaufnahmen?.[k])a.griffaufnahmen[k].visible=!!kurz&&!kit;
   teil.position.y=teil.userData.sitz[1]=kit?y:unterkante[id]?.[g.vorderschaft]??y;
   teil.position.z=teil.userData.sitz[2]=kit||kitSitz[id]&&!kurz?z:kontakt(a,z);
  }
 }
 if(a.neu?.serie136)ausstatten41(a,extra,support);
 for(const k in a.extras)a.extras[k].visible=extra===k;
 if(a.extras.holder)patronenhalter(a,g);
 if(id==='mp9')a.neu.griff.visible=support==='none'&&g.gehaeuse!=='karabinerrahmen';
 if(id==='striker')a.neu.serienStuetze.visible=support==='none';
 if(id==='shockwave'){
  a.serienBand??=a.neu.pumpe.getObjectByName('Handschlaufe')
  a.serienBand.visible=support==='none'
 }
 if(id==='famas')a.supports.bipod.visible=!kitStufe(g)||support==='bipod';
 // Beim Stgw 57 liegen die Beine in der Serienansicht unter dem
 // Lochmantel. Die Kantenauflage nutzt dasselbe Gelenk.
 const stgw=id==='stgw57'&&g.gehaeuse==='none';
 if(stgw&&support==='none')a.supports.bipod.visible=true;
 if(a.rack){
  const n=halterVorrat(g);
  for(const [i,c] of a.rack.entries())c.visible=i<n;
 }
 if(a.zweibeinLager)a.zweibeinLager.position.z=a.bipod[0].position.z;
 if(a.bipod)for(const f of a.bipod){
  const f1=id==='famas',amount=support==='bipod'||zweibein58(g)&&stuetze53(g)?w.brace||0:0;
  f.rotation.x=(f1?1.26:-1.21)*amount+(stgw?(.11-PI)*(1-amount):0);
  // Nur die FAMAS klappt aus der positiven Z-Richtung aus.
  // Beide Füsse schwenken von ihrer Lagerseite nach aussen.
  f.rotation.y=(f1?1:-1)*Math.sign(f.position.x)*.35*amount;
 }
 const z=schiene[id]?.[1]??-316;
 const p=a.points;
 if(a.mag){
  const [x,y,d]=a.magHold;
  p.magazine.position.set(a.magHome[0]+x,a.magHome[1]+y,a.magHome[2]+d);
 }else{
  const ort={striker:[-66,0,-126],quad:[-121,49,148],gatling:[-174,-106,-157],lmg:[-83,-112,-125],pump:[-13,-28,-452],
   lever:[-13,-15,-482],nail:[-23,-112,-167],gm94:[-26,53,-273],neostead:[-36,39,-191]};
  p.magazine.position.set(...(ort[id]||[0,-52,-87]));
 }
 const ladung={gatling:[-121,52,-156],sechser:[-68,-23,-175],bow:[-12,28,-245],double:[-16,21,-133],
  gl:[-28,6,-128],pump:[-24,-31,-161],lever:[-16,-11,-103],revolver:[-37,7,-94]};
 if(ladung[id])p.load.position.set(...ladung[id]);
 else p.load.position.copy(p.magazine.position);
 if(a.rohr90?.p.visible){
  const {position,scale}=a.rohr90.p;
  p.magazine.position.set(-20*scale.x,position.y,position.z);
 }
 if(id==='tomahawk')return;
 const pad=['pad','light','brace'].includes(support)||support==='none'&&ende[id];
 p.support.position.set(-21,pad?-29:support==='bipod'?-32:-65,pad?ende[id]-46:support==='bipod'?a.bipod[0].position.z:z);
 const vorn=a.supports[support];
 if(vorn?.userData.vordergriff){
  const {y,z}=vorn.position;
  const [dx,dy]=vorn.userData.buegel??[0,support==='loop'?-64:support==='kurz'?-32:support==='angled'||support==='schraeg'?-37:-54];
  p.support.position.set(dx-18,y+dy,z);
 }
 const unter=a.module?.[support];
 if(unter){
  const {x,y,z}=unter.g.position;
  p.support.position.set(x-26,y+unter.axis,z-155);
  p.underLoad.position.set(x-26,y+unter.axis-(support==='automatik'?82:5),z-52);
 }else p.underLoad.position.copy(p.support.position);
 if(a.neu?.serie136)return;
 const anchor=a.extras[extra]||Object.values(a.extras)[0];
 if(anchor&&anchor.parent===a.body)p.extra.position.copy(anchor.position);
 else p.extra.position.set(-28,id==='rifle'?110:-45,id==='shield'?-224:id==='rifle'?-154:-6);
}
export function stuetzhand(a,g,hand,track){
 if(a.rahmenAktiv?.griff80){
  track(hand.g,a.rahmenAktiv.griff80,-5,-30,0,-.12,.08,.21);
  hand.thumb.rotation.z-=.23;
  return true;
 }
 if(g.gehaeuse==='karabinerrahmen'&&a.karabinergriff?.visible){
  track(hand.g,a.karabinergriff,-4,-28,-2,-.09,.09,.17);
  hand.thumb.rotation.z-=.27;
  return true;
 }
 if(a.id==='aug'&&a.serienVordergriff.visible){
  track(hand.g,a.serienVordergriff,-4,-49,1,-.09,.09,.08);
  hand.thumb.rotation.z-=.27;
  return true;
 }
 const f=a.hands[g.support];
 if(!f)return false;
 if(g.support==='bridge'){
  track(hand.g,f,-6,-42,-1,-.08,.09,.15);
  hand.thumb.rotation.z-=.23;
  return true;
 }
 if(g.support==='loop'){
  track(hand.g,f,-9,0,0,-1.53,.05,.08);
  hand.thumb.rotation.z-=.21;
  return true;
 }
 const stop=g.support==='angled',schraeg=g.support==='schraeg',kurz=g.support==='kurz';
 track(hand.g,f,schraeg?-7:-4,stop?-38:kurz?-28:-51,-2,schraeg?-.047:-.09,.09,schraeg?.27:stop?.38:kurz?.17:.08);
 hand.thumb.rotation.z-=.27;
 return true;
}
