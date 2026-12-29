import {lauf106,vorderteile106} from './werkstatt-106.js'
import {lauf101,vorderteile101} from './werkstatt-101.js'
import {freistellen98} from './werkstatt-98.js'
import {rahmen90} from './werkstatt-90.js'
import {rahmen84} from './werkstatt-84.js'
import {sdLauf,sdProfile} from './werkstatt-sd.js'
import {laenge50} from './teile50.js'
import {lauf79,wechsel79,vorderteile79} from './werkstatt-79.js'
import {lauf74,wechsel74} from './werkstatt-74.js'
import {lauf70} from './werkstatt-70.js'
import {kurz61} from './werkstatt-61.js'
import {kitStufe} from './werkstatt-kits.js'
import {modell100} from './arms-100-daten.js'
import {afLaser} from './arms-128-daten.js'
import {aufnahmen} from './vorderschaft.js';
import {gedaempft,festerLauf,festeMündung} from './werkstatt-teile.js';
// Gemeinsame Beschläge der Seiten- und Unterbauschienen in Millimetern.
// Der Abstand bezieht sich auf die Frontfläche des unveränderten Laufes.
const schienen={
 steinwaechter:[-58,-8,431],gletscher:[-53,-10,221],metalstorm:[-68,-11,244],alpenblick:[55,-11,78],
 // Seitlich ausserhalb der Raupen, auch beim Absetzen der Drohne.
 murmeltier:[-104,-74,117],gotthard:[-56,-20,463],
 chronos:[0,-42,47],gaemse:[53,-16,128],javelin:[-98,-6,258],intervention:[-48,-4,398],tomahawk:[0,-42,39],billard:[-49,-11,150],hornisse:[-63,-57,146],m2:[-71,-5,1133],
 luchs:[-52,-29,236],nitro:[-47,-22,284],rsh12:[-39,-10,69],judge:[0,-42,57],alien:[0,-38,34],axe:[-40,-23,156],af2011:[0,-42,45],snake:[-62,-11,185],
 corner:[-49,-8,145],tvrocket:[-69,-6,226],sticky:[-56,6,118],mortar:[-62,-4,124],blade:[0,-41,205],
 // Die Lichtaustritte bleiben vor dem Hubbereich bzw. seitlich ausserhalb
 // der Vorwärtspumpen. Die Höhen beziehen sich jeweils auf die Laufachse.
 cop357:[-44,-7,28],lemat:[-40,-12,71],gyrojet:[0,-52,67],calico:[-49,-10,78],
 martini:[-49,-8,318],fg42:[-54,-9,205],tkb059:[-66,-7,157],ash12:[-57,-5,153],
 gm94:[-63,40,142],neostead:[-63,39,130],piat:[-71,-10,312],f2000:[-62,-7,165],
 gl:[-49,-4,122],sechser:[-55,1,92],flare:[-35,-8,57],taser:[36,-4,41],
 rivet:[-45,-9,144],xm25:[-52,-10,135],bow:[-37,-54,167],
 rifle:[-40,-10,283],fern:[-48,-13,351],m82:[-52,-11,456],m95:[-55,-9,383],
 wa2000:[-48,-9,291],sg550sn:[-43,-12,292],s18:[-75,-9,1449],g11:[-51,-10,145],
 striker:[-47,-9,112],sw500:[-36,-7,107],vp9:[0,-50,107],
 stgw57:[-50,-11,226],sks:[-46,-9,239],k31:[-46,-10,245],mosin:[-43,-10,388],
 m1919:[-56,-6,391],m1918:[-47,-9,331],dp27:[-52,-7,370],bren:[-50,-9,345],
 lewis:[-54,-8,357],rpd:[-54,-8,271],pkm:[-56,-10,336],chauchat:[-51,-8,372],
 p08:[0,-37,79],saa:[-31,-6,99],c96:[-35,-4,149],p210:[0,-40,52],
 ppsh:[-46,-7,154],thompson:[-46,-8,119],mac10:[-38,-5,68],vz61:[-35,-6,78],
 double:[-53,-14,216],w1887:[-49,-13,206],hs10:[-48,0,176],
 mp40:[-40,-6,201],stg44:[-46,-5,275],garand:[-41,-11,372],mg34:[-46,-7,442],
 m1911:[0,-42,41],m92:[0,-43,48],fal:[-40,-10,287],g3:[-40,-10,264],mag58:[-51,-9,396],
 // Die Leuchte der Shockwave sitzt vor dem längsten Pumpenschlitten.
 svd:[-36,-13,303],w1897:[-36,-28,288],shockwave:[0,-57,48],benelli:[-34,-15,193],six12:[-39,-6,144],rhino:[0,-32,68],an94:[-37,-8,239],sg553:[-36,-8,154],
 fmg9:[-35,-8,81],m14ebr:[-42,-8,166],g28:[-42,-8,156],mp9:[-35,-6,68],ksg:[-43,5,102],
 eagle:[0,-45,38],rotation:[-41,-12,128],nail:[-34,-11,78],
 pistol:[0,-45,31],compact:[0,-45,23],revolver:[0,-41,38],
 mp:[-35,-8,75],mp5:[-36,-7,88],uzi:[-33,-5,54],
 carbine:[-36,-10,129],sg550:[-38,-6,154],akm:[-38,-8,167],
 g18:[0,-45,33],b93:[0,-43,35],mp7:[-33,-12,72],p90:[-36,-8,69],vector:[-39,-9,84],bizon:[-36,-5,92],
 scar:[-41,-8,135],aug:[-37,-4,92],famas:[-42,-7,105],g36c:[-39,-8,121],vss:[-38,-9,182],spas:[-39,-16,104],aa12:[-41,-8,143],m60:[-48,-9,144],mg42:[-41,-5,174],harpoon:[-32,-6,128],
 pump:[-35,-20,90],lmg:[-40,-7,185],lever:[-33,-19,147]
};
// Gleicher 45°-Sitz für die kombinierte Optik und das Feldvisier.
// Beide Achsen müssen an Mündungsbremse, Deckel und Teller vorbeiführen.
const sitz45={s18:95,m2:78,lewis:122,dp27:119};
export const seitenSitz=id=>sitz45[id]??57;
// Mitte und lichte Weite des Schildfensters in Metern im Anschlag.
export function shieldWindow(g,aim=0){
 const gross=g.extra==='window';
 return {right:-.143-.139*aim,up:-.009+.068*aim,width:gross?.336:.308,height:gross?.110:.074};
}
// Pro Modell gibt es genau einen Aufsatz. Die Spalten nennen Länge und
// Aussenbreite. Bei abgeflachten Gehäusen folgen die freie Höhe über
// der Laufachse und die Tiefe darunter. Visierlinie und Laser bleiben frei.
const muendungen={
 steinwaechter:[211,63],gletscher:[76,47],metalstorm:[96,98],alpenblick:[68,36],
 murmeltier:[71,32],gotthard:[198,65],
 chronos:[117,37],gaemse:[113,59],javelin:[156,161],intervention:[202,58,21,38],tomahawk:[93,34],billard:[137,68],hornisse:[71,32],m2:[214,67,32,40],
 nitro:[173,81,21,25],rsh12:[145,54,22,33],judge:[117,42],alien:[105,32],axe:[133,44],af2011:[124,55,16,20],snake:[159,83,20,22],
 g11:[144,39],rhino:[154,42,19,23],saa:[155,36,15,21],bren:[198,48],dp27:[196,48],
 m1919:[199,52],lewis:[179,54],chauchat:[183,42],cop357:[84,52,25,27],tkb059:[135,85,18,22],
 corner:[133,35],
 martini:[212,46],fg42:[205,48],ash12:[218,63],calico:[154,41],f2000:[187,52],neostead:[176,57],
 k31:[192,44],wa2000:[189,54,16,38],mosin:[229,45],m1918:[214,48],rpd:[210,54,20,30],
 w1897:[198,50],striker:[162,59],shockwave:[128,57],six12:[154,58],
 p08:[136,32],p210:[144,35],c96:[155,36],ppsh:[183,49],thompson:[179,51,19,26],
 w1887:[176,57,19,24],hs10:[148,72,23,27],mp40:[160,42],stg44:[188,47],
 garand:[214,46,20,24],mg34:[228,58,24,30],
 vz61:[149,36],
 benelli:[180,52],m1911:[141,37],m92:[144,37],mac10:[187,47],fal:[218,46],an94:[211,46],g3:[210,46],sg553:[184,44],mag58:[211,51],
 fmg9:[127,38],svd:[218,47],m14ebr:[212,46],g28:[230,48],sg550sn:[218,46],mp9:[126,36],
 sks:[179,45],stgw57:[190,48],ksg:[179,54],sw500:[232,58,17,41],pkm:[235,56],
 pistol:[147,42],compact:[114,36],g18:[132,36],b93:[116,34],shield:[108,34],
 revolver:[204,52,16,36],eagle:[209,58,16.5,39],
 mp:[143,40],mp5:[161,42],uzi:[121,38],p90:[122,40],vector:[134,42,18,24],
 mp7:[145,36],bizon:[163,42],carbine:[163,42],sg550:[188,44],akm:[181,48,21,27],
 lever:[192,46,20,26],scar:[210,54,22,32],aug:[172,40],famas:[139,38],g36c:[155,40],
 lmg:[245,58,24,34],m60:[253,62,26,36],mg42:[238,58,25,33],
 rifle:[219,46],fern:[244,60,19,34],m82:[268,88,28,52],
 pump:[198,62,19.5,31.5],double:[182,78,19,27],rotation:[211,66,20.5,34.5],
 spas:[166,60,20,31],aa12:[194,64,21,34]
};
// Abstand von der Mittelschiene zu jeder der MP-43-Mündungen in mm.
// Standardlauf und beide Aufsätze verwenden die gleichen Achsen.
export const mp43Abstand=barrel=>sdLauf(barrel)?17:16
export const suppressorLength=id=>muendungen[id]?.[0]??0;
export function suppressorSize(id){
 if(id==='vss')return {width:52,height:52,offsetY:0,faceted:false};
 const [,width,oben,unten]=muendungen[id];
 return oben==null?{width,height:width,offsetY:0,faceted:false}:
  {width,height:oben+unten,offsetY:(oben-unten)/2,faceted:true};
}
// Kürzung, Verlängerung, Rohrradius und Länge der freien Laufpartie (mm).
// Diese Tabelle gehört auch zur Schussberechnung und braucht kein Three.js.
export const laufMass={
 ...Object.fromEntries(Object.entries(modell100).map(([id,m])=>[id,[m.kurz,m.lang,m.r,m.kurz+24]])),
 vss:[0,0,24,254],s18:[0,0,24,168],xm25:[54,83,28,71],svd:[84,114,14,149],m14ebr:[78,96,15,134],g28:[91,0,16,135],sg550sn:[0,105,15,154],
 sks:[0,96,13,134],k31:[0,0,14,105],stgw57:[0,0,17,88],mp9:[25,57,12,48],sw500:[42,68,15,128],
 pkm:[0,0,17,125],c96:[0,55,10,83],
 pistol:[23,44,10,9],compact:[16,32,9,8],shield:[20,41,9,7],b93:[26,43,9,10],g18:[22,42,9,10],
 eagle:[32,64,13,14],revolver:[53,71,13,85],mp:[38,81,13,47],mp5:[38,95,13,53],
 uzi:[29,66,13,40],vector:[37,76,13,47],mp7:[23,61,13,33],p90:[0,72,13,23],bizon:[27,97,13,37],
 carbine:[56,113,16,66],sg550:[101,121,12,116],akm:[35,95,12,45],lever:[94,120,14,113],
 lmg:[88,0,16,101],rifle:[0,135,15,125],fern:[0,147,16,93],m82:[0,0,18,109],
 pump:[34,99,18,50],double:[98,122,14,89],rotation:[49,99,18,62],
 scar:[31,117,14,44],aug:[91,105,14,110],famas:[77,108,14,92],g36c:[30,102,14,36],
 spas:[31,87,18,35],aa12:[32,98,18,42],m60:[0,0,17,93],mg42:[0,0,17,105],
 nail:[46,0,16,54],rivet:[0,81,14,85]
};
export const festerVorsprung=variant=>({kurier:126,kurz:-49,prisma:55,match:37,sturm:52})[variant]??0;
export function laufDelta(g,variant=g.variant){
 if(g.id==='luchs')return 0;
 if(sdLauf(g.barrel)&&!festerLauf(g.id,variant)&&!festeMündung(g.id,variant))
  return Math.round(suppressorLength(g.id)*sdProfile[g.barrel].anteil);
 if(lauf106[g.id]?.[g.barrel])return lauf106[g.id][g.barrel][0]
 if(lauf101[g.id]?.[g.barrel])return lauf101[g.id][g.barrel][0]
 if(wechsel79(g.barrel))return lauf79[g.id]?.[g.barrel]?.[0]??0;
 const m=laufMass[g.id];
 if(!m||festerLauf(g.id,variant))return 0;
 if(wechsel74(g.barrel))return lauf74[g.id]?.[g.barrel]?.[0]??0;
 if(g.barrel==='rippe70'||g.barrel==='band70')return lauf70[g.id]?.[g.barrel][0]??0;
 if(g.barrel==='compact61')return -(kurz61[g.id]??0);
 if(g.id==='gletscher')return (g.barrel==='short'?-m[0]:g.barrel==='long'?m[1]:0)+laenge50(g.zubehoer);
 // Für verlängerte und schwere Läufe gilt deren eigene Aussenkontur.
 if(g.gehaeuse==='ultrakurz'&&(!g.barrel||g.barrel==='standard'||g.barrel==='short'))
  return -Math.round(m[0]*(g.barrel==='short'?1.12:.78));
 if(g.gehaeuse==='block46'&&(!g.barrel||g.barrel==='standard'||g.barrel==='short'))
  return g.id==='billard'?(g.barrel==='short'?-73:-48):(g.barrel==='short'?-154:-112);
 return g.barrel==='sleeve'?Math.round(m[2]*3.8):g.barrel==='short'?-m[0]:g.barrel==='long'?m[1]:g.barrel==='heavy'?12:g.barrel==='precision'?24:0;
}
export function aufsatzLaenge(g,variant=g.variant){
 if(sdLauf(g.barrel)||festeMündung(g.id,variant))return 0;
 const l=suppressorLength(g.id);
 if(g.muzzle==='flash')return Math.round(l*.31);
 if(g.muzzle==='linear')return Math.round(l*.57);
 return g.muzzle==='brake'?Math.round(l*.38):(g.muzzle?gedaempft(g.muzzle):g.silencer)?l:0;
}
export function brueckenSitz93({id,gehaeuse,barrel}){
 // Der verlängerte Lauf legt die Frontbänder vor die Lichtaustritte.
 // Seitlich genug Platz für den ganzen Reflektor am Kombimodul lassen.
 if(barrel==='long'){
  if(id==='mp9'&&(gehaeuse==='langrahmen'||gehaeuse==='frei29'))return 49
  if(gehaeuse==='kitmodern'&&(id==='aa12'||id==='rotation'))return 64
  // Beim Kastenwechsel des G36C reicht die Kante bis zur Lasermitte.
  if(gehaeuse==='kitmodern'&&id==='g36c')return 61
 }
 return 0
}
// Lichte Weite bis zur optischen Achse des Seitenmoduls. Der freie
// Dämpfermantel der 870 steht über die serienmässige Schiene hinaus.
function schienenabstand({id,gehaeuse,muzzle,detail,support,barrel}){
 // Die äussere Kante des Mantels liegt beim Minimi vor beiden Linsen.
 if(id==='lmg'&&(barrel==='sleeve'||barrel==='heavy')){
  if(gehaeuse==='laufbruecke'||gehaeuse==='langrahmen')return 51
  if(gehaeuse==='kittaktik')return 56
 }
 if(id==='g36c'&&gehaeuse==='none'&&barrel==='long')return 48
 // Die seitlichen Holme und die breite Trommelhaube reichen vor die Diode.
 if(id==='carbine'&&['langrahmen','spant'].includes(gehaeuse))return 46
 if(id==='rotation'&&['langrahmen','spant','kittaktik'].includes(gehaeuse))return 57
 if(id==='pump'&&gehaeuse==='frei29c'&&muzzle==='suppressor')return 48
 if(id==='benelli'&&gehaeuse==='frei29c'&&muzzle==='suppressor')return 46
 if(id==='mp5'&&gehaeuse==='frei29')return 49
 if(gehaeuse==='modern29'&&['mp','mp5','mp9'].includes(id))return 43
 if(id==='svd'&&(gehaeuse==='skelettbau'||gehaeuse==='frei29b'))return 49
 if(id==='sg553'&&gehaeuse==='bullpup')return 48
 if(id==='ksg'&&gehaeuse==='langrahmen')return 56
 // Kofferverriegelungen und Kühlhauben ragen über die Grundschale.
 if(id==='fmg9'&&detail==='plus')return 59
 if(id==='fmg9'&&['frei29','kittaktik','langrahmen'].includes(gehaeuse))return 55
 if(id==='vss'&&detail==='plus')return gehaeuse==='kittaktik'?55:52
 // Die vordere Rippe des Gurtzählers steht über die Diode hinaus.
 if(id==='lmg'&&gehaeuse==='frei29b')return 49
 // Der zusammengelegte Stützfuss liegt vor der unteren Kombileuchte.
 if(support==='bipod'){
  if(id==='mag58'||id==='fal'||id==='g3')return 52
  if(id==='m14ebr'||id==='g28')return 55
 }
 return 0
}
// Am kurzen G28 endet die Modulschiene vor der normalen Aufnahme.
export const g28Sitz=g=>g.gehaeuse==='block46'?325:schienen.g28[2];
export function laserOffset(g,hand='R',variant=g.variant,zweit=false){
 const sitz=grundsitz(g,hand,variant,zweit)
 return zweit?sitz:freistellen98(g,sitz)
}
function grundsitz(g,hand,variant,zweit){
 const [x,y,z]=schienen[g.id]||[0,-42,65];
 const end=festerVorsprung(variant)+laufDelta(g,variant)+aufsatzLaenge(g,variant);
 // Am Karabiner sitzt die Leuchte neben dem Vordergriff. Die
 // Gegenseite bleibt für die Finger der Stützhand frei.
 if(rahmen84[g.id]&&(g.gehaeuse==='wiege80'||rahmen84[g.id][0]===g.gehaeuse)||
  (g.id==='compact'||g.id==='p08')&&rahmen90[g.id][0]===g.gehaeuse)
  return {right:hand==='L'?-.043:.043,up:y/1000,back:(z+end)/1000}
 if(zweit&&g.id==='af2011'){
  const mass=modell100[g.id]
  return {right:(hand==='L'?-1:1)*afLaser.x/1000,up:(afLaser.y-mass.y)/1000,back:(mass.front+afLaser.z+end)/1000}
 }
 // Bei breiterer Griffschale liegt die Diode ausserhalb des neuen Profils.
 const schale=g.vorderschaft&&g.vorderschaft!=='standard'&&aufnahmen[g.id];
 const kit=kitStufe(g);
 const zusatz=kit?(g.id==='benelli'?17:['m14ebr','p90'].includes(g.id)?14:8):0;
 // Der 93R-Klappgriff belegt unter der Front den gesamten Schwenkweg.
 // In der Paarhaltung liegt der Klappgriff an. Die Seitenlasche
 // lässt den Weg für Griff und Diode auch beim Handwechsel frei.
 if(g.id==='b93'&&g.gehaeuse==='none'&&g.support==='none'&&g.vorderschaft==='standard')
  return {right:0,up:-.068,back:(z+end)/1000};
 if(g.id==='b93'&&(g.akimbo||g.detail==='plus')&&g.support==='fold')
  return {right:hand==='L'?.043:-.043,up:-.021,back:(z+end)/1000};
 // Die neuen Schalen haben bis zu 15 mm hohe Bänder bzw. Griffwangen.
 const rand=schale?schale[2]+(Object.hasOwn(vorderteile106,g.vorderschaft)||Object.hasOwn(vorderteile101,g.vorderschaft)||Object.hasOwn(vorderteile79,g.vorderschaft)?17:11):0;
 const tulpe=g.id==='w1887'&&g.vorderschaft==='tulpe85'?52:0;
 const seite=Math.sign(x)*Math.max(Math.abs(x)+zusatz,rand,tulpe,schienenabstand(g),brueckenSitz93(g));
 const unten=g.id==='pistol'&&g.gehaeuse==='langrahmen'&&g.barrel==='long'?11:kit&&['m1911','p210'].includes(g.id)?13:kit&&g.id==='p08'?8:0;
 const abstand=g.id==='g28'?g28Sitz(g):z;
 return {right:seite*(hand==='L'?-1:1)/1000,up:(y-unten)/1000,back:(abstand+end)/1000};
}

// Zentren der Unterlaufschienen liegen relativ zum Gewehrgriff. Alle beweglichen
// Teile folgen derselben lokalen Z-Achse. Ballistik und Modell teilen die Lippe.
export const schienenSitz={
 an94:{y:-44,z:-210,front:591,axis:15},m14ebr:{y:-40,z:-211,front:614,axis:15},
 ash12:{y:-49,z:-147,front:489,axis:15},f2000:{y:-44,z:-153,front:492,axis:15},
 aug:{y:-48,z:-139,front:472,axis:8},famas:{y:-48,z:-125,front:393,axis:8},
 stg44:{y:-43,z:-231,front:589,axis:15},garand:{y:-43,z:-242,front:729,axis:15},
 fal:{y:-45,z:-246,front:665,axis:15},g3:{y:-45,z:-237,front:643,axis:16},
 stgw57:{y:-50,z:-255,front:630,axis:14},sks:{y:-49,z:-231,front:635,axis:14},
 sg553:{y:-38,z:-186,front:464,axis:15},
 carbine:{y:-26,z:-211,front:524,axis:6},
 sg550:{y:-32,z:-232,front:623,axis:7},
 akm:{y:-35,z:-224,front:567,axis:7},
 scar:{y:-36,z:-238,front:574,axis:8},g36c:{y:-35,z:-218,front:502,axis:8}
};
// Montagepunkte in Körperkoordinaten. Die Kit-Unterlaufträger benutzen
// dieselbe Schiene für Handgriffe und Waffenmodule.
export const kitSitz={
 steinwaechter:[-31,-362],gletscher:[-26,-273],metalstorm:[-34,-308],alpenblick:[-29,-136],
 murmeltier:[-26,-203],gotthard:[-38,-336],
 chronos:[-15,-137],gaemse:[-38,-220],javelin:[-29,-266],intervention:[-26,-310],tomahawk:[-15,-134],billard:[-24,-248],hornisse:[-27,-163],m2:[-38,-397],
 luchs:[-26,-305],nitro:[-24,-290],rsh12:[-20,-168],judge:[-12,-163],alien:[-15,-138],axe:[-26,-223],af2011:[-15,-158],snake:[-29,-304],
 mp9:[-37,-154],svd:[-43,-327],mag58:[-52,-379],bizon:[-63,-288],
 rifle:[-46,-314],fern:[-54,-374],m82:[-54,-412],m95:[-53,-320],
 vss:[-47,-224],wa2000:[-51,-276],sg550sn:[-46,-354],s18:[-53,-405],
 an94:[-44,-300],g11:[-56,-243],benelli:[-57,-316],spas:[-74,-354],
 striker:[-42,-270],shockwave:[-54,-289],
 k31:[-48,-334],mosin:[-42,-338],lever:[-51,-281],
 mp40:[-36,-244],ppsh:[-36,-277],thompson:[-40,-257],mac10:[-37,-129],vz61:[-36,-166],
 double:[-43,-248],w1887:[-54,-283],hs10:[-53,-181],w1897:[-54,-349],pump:[-63,-314],
 mg34:[-45,-372],mg42:[-45,-397],m1919:[-45,-371],m1918:[-45,-348],dp27:[-45,-391],
 bren:[-45,-353],lewis:[-45,-361],rpd:[-45,-333],pkm:[-54,-344],chauchat:[-45,-370]
};
for(const [id,{y,z}] of Object.entries(schienenSitz))kitSitz[id]=[y,z-90];
export const modulForm={
 werfer:{axis:-46,length:251},
 repetier:{axis:-36,length:268},
 automatik:{axis:-39,length:239},
 flamme:{axis:-45,length:249}
};
export function unterlaufPunkt(g){
 const s=schienenSitz[g.id],m=modulForm[g.support];
 return s&&m?{down:(s.axis-s.y-m.axis)/1000,back:(s.front+s.z-m.length)/1000}:{down:0,back:0};
}
