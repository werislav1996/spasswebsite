// Zürcher Werkhof. Tore, Rampenbelag und Markierungen folgen den örtlichen
// Achsen. Alle festen Teile nutzen die räumlichen Chargen des Druckbogens.
import {black,charcoal,slate,steel,light,paper,red} from './world-ink.js'
import {ausgabe} from './swiss-zuerich-ausgabe.js'

const P=Math.PI,R=P/2,werk=0x20655f,warm=0xffdb85,gelb=0xe8b759,kalt=0xc7e6df
const fuss=0x608582,beton=0x9d9585
// Kurze, ebene Abschnitte. Die schmalen Randstriche laufen um die Ecken
// weiter, ohne über das benachbarte Gleis oder einen Sockel zu schneiden.
function linie(k,punkte,breite,farbe,y,stil=0){
 for(let i=1;i<punkte.length;i++){
  const [x,z]=punkte[i-1],[u,v]=punkte[i],a=Math.atan2(z-v,u-x)
  k.flat((x+u)/2,y,(z+v)/2,Math.hypot(u-x,v-z)+Math.min(.38,breite*.44),breite,farbe,stil,a)
 }
}
function rinne(k,x,z,w){
 const {flat:F}=k
 F(x,4.035,z,w,.268,charcoal)
 for(const a of [-1,1])F(x,4.039,z+a*.125,w,.025,steel)
 F(x,4.038,z,w-.04,.19,steel,7)
}

function werkplatz(k){
 const {box:B,flat:F,sign:S,wire:W}=k
 // Der Ausleger hängt an der Traufe, links der Abzweig zur Instandhaltung.
 B(49.1,8.08,240.93,8.35,.09,.32,steel,6)
 W(45.09,8.12,240.93,53.15,8.426,240.93,.076,steel,'box')
 S('←   WERKSTATT',48.32,7.788,240.828,4.86,.393,P,paper,werk)
 S('↑   FAHRGASSE',48.32,7.317,240.828,4.86,.389,P,charcoal,gelb)
 S('PFÖRTNER',48.32,7.56,241.031,4.096,.539,0,paper,werk)
 for(const x of [51.54,52.37])B(x,7.57,240.824,.191,.89,.064,gelb,11)
 // Der mit Kies gefüllte Gleisrost bleibt an beiden Kreuzungen sichtbar.
 const weg=[[48.07,226.5],[48.07,235.65],[48.92,237.25],[51.37,238.85],[114,238.85],[118.68,242.39],[122,243.6],[128.9,243.61],[134.1,240.85],[140.34,243.63],[150,243.63]]
 linie(k,weg,1.82,fuss,4.024,3)
 for(const a of [-1,1]){
  const h=a*.839
  linie(k,[[48.07-h,226.5],[48.07-h,235.65+h*.28],[48.92-h*.73,237.25+h*.7],[51.37-h*.39,238.85+h],[114-h*.33,238.85+h],
   [118.68-h*.47,242.39+h*.87],[122-h*.18,243.6+h],[128.9+h*.2,243.61+h],[134.1,240.85+h*1.1],[140.34-h*.19,243.63+h],[150,243.63+h]],.092,gelb,4.036)
 }
 // Die offene, abgeriebene Kurve führt rechts um den Ladewagen A.
 const spur=[[46,240.9],[46,244.05],[47.58,247.63],[51,249.88],[81.07,249.88],[87.66,248.62],[97,248.56],[116.5,248.56]]
 linie(k,spur,4.43,0x494d4b,4.019,4)
 for(const s of [-1,1]){
  const u=s*.86
  linie(k,[[46-u,242],[46-u,244.05+u*.32],[47.58-u*.75,247.63+u*.75],[51-u*.25,249.88+u],[81,249.88+u],[87.66,248.62+u],[92,248.54+u]],.265,0x393c3e,4.021)
 }
 for(const x of [53.04,62.37,77.9,87.4])for(const a of [-1,1])
  F(x,4.034,249.83+a*.557,1.46,.198,gelb,0,a*.621)
 rinne(k,61.4,252.28,17.54)
 for(const x of [58.04,71.63,88.28,106.47,116.97])F(x,4.048,238.78,5.94,5.54,kalt,13)
}
function rollenwechsel(k,b){
 const {box:B,sign:S,cyl:C,flat:F}=k,{x,z,w,d}=b
 // Ein echter Zähltisch vor der Stirnwand. Abgetastete Rollen verlassen
 // die Wiege quer zum Fussweg. Der Durchgang bleibt südlich frei.
 B(x,5.074,z,w+.04,.048,d+.04,light,6)
 for(const a of [-1,1]){
  B(x,5.198,z+a*.624,1.22,.197,.119,werk)
  C(x,5.569,z+a*.03,.166,1.27,.166,steel,0,0,0,R)
 }
 C(x,5.57,z,.946,1.096,.946,paper,14,0,0,R)
 C(x-.571,5.57,z,.285,.113,.285,charcoal,0,0,0,R)
 B(x+.43,6.553,z,.173,.8,d-.201,werk,6)
 S('584   kg',x+.333,6.547,z,2.14,.477,-R,0xbff7bb,black)
 B(x+.064,7.068,z,.961,.11,d,steel)
 B(x-.331,6.989,z,.136,.06,d-.161,warm,12)
 F(x-1.041,4.046,z,4.957,5.371,warm,13)
 B(121.362,5.584,240.669,.158,2.757,1.134,werk,6)
 for(let j=0;j<3;j++)for(const s of [-1,1])
  B(121.272,4.773+j*.762+s*.153,240.648,.044,.119,.482,gelb,12,s*.686)
}
function waage(k,b){
 const {box:B,flat:F,sign:S}=k,{x,z,w,d}=b
 B(x,4.107,z,w,.214,d,slate,7)
 for(const a of [-1,1]){
  B(x+a*1.98,4.761,z,.131,1.102,d,werk,6)
  B(x+a*1.98,5.337,z,.15,.086,d,gelb)
  const u=x+a*.93
  B(u,4.731,z,1.8,1.028,1.727,0xb89f77,14)
  for(const i of [-1,1])B(u+i*.564,4.735,z,.054,1.046,1.746,black)
  for(let i=0;i<4;i++)B(u+.1*i-.16,4.398+i*.223,z+.869,1.074-i*.134,.065,.027,i%2?0x786f59:paper,14)
 }
 B(x,4.539,z+d*.5-.025,.854,.462,.152,steel)
 S('ALTPAPIER',x,4.547,z+d*.5+.061,.758,.144,0,werk,paper)
 // Zwei Rückwandriegel verbinden die Waage mit dem Stützenpaar.
 for(const y of [5.91,7.32])B(x,y,235.093,6.04,.147,.145,steel)
 B(x,6.63,235.116,5.821,1.227,.154,werk,6)
 S('ALTPAPIER',x,6.628,235.21,4.87,.689,0,paper,werk)
 B(x,7.506,237.605,4.673,.147,.527,slate)
 B(x,7.399,237.605,4.361,.075,.372,warm,12)
 F(x,4.029,237.21,6.191,5.25,0x7e7662,7)
 F(x,4.051,238.193,7.671,6.611,warm,13)
 for(const i of [-1,1])F(x+i*2.951,4.034,237.92,.102,3.721,gelb)
 rinne(k,x,239.694,5.51)
}
function altpapier(k,b){
 const {box:B,cyl:C}=k,{x,z,w,d}=b
 k.shade(x,4,z,w+.42,d+.48)
 B(x,4.251,z,w,.153,d,werk,6)
 for(const i of [-1,1]){
  B(x,5.514,z+i*.735,w,.082,.062,steel)
  for(const a of [-1,1]){
   C(x+i*.361,4.099,z+a*.592,.198,.083,.198,charcoal,0,0,0,R)
   B(x+i*.486,4.888,z+a*.731,.063,1.221,.059,werk)
   B(x+i*.489,4.777+a*.236,z,.061,.044,1.457,steel)
  }
  // Die alte Auflage liegt lose und versetzt auf den gepressten Ballen.
  for(let j=0;j<3;j++){
   B(x,4.489+j*.317,z+i*.347,.897,.314,.673,j%2?0xb4aa95:0xcfbe9f,14)
   B(x,4.49+j*.317,z+i*.347,.914,.318,.047,0x595854)
  }
  ausgabe(k,x,5.281,z+i*.347,.796,.529,i*.094,.164)
 }
}

// Dieselben niedrigen Gewerbebauten schliessen den Werkgleis-Horizont und
// die seitlichen Dachkanten neben den beiden geschlossenen Ausfahrten.
function remise(k,x,z,w,d,h,fassade){
 const {box:B}=k,oben=4+h
 B(x,oben/2-.18,z,w,oben+.36,d,fassade,17)
 B(x,oben+.061,z,w+.382,.169,d+.377,slate,6)
 B(x-w*.191,oben+.477,z-.41,w*.304,.667,d*.49,steel,6)
 for(const s of [-1,1]){
  const Z=z+s*(d/2+.096)
  B(x,4.47,Z,w,.942,.202,0x696661,17)
  B(x,oben-.48,Z,w,.153,.218,werk)
  const n=Math.floor(w/3.864)
  for(let j=0;j<n;j++){
   const X=x+w*((j+.5)/n-.5)
   B(X,oben-1.784,Z,3.144,1.496,.202,slate)
   B(X,oben-1.776,Z+s*.115,2.891,1.21,.052,(j+Math.floor(x))%5?0x3e555b:0xe5ba76,12)
   B(X,oben-1.746,Z+s*.152,.096,1.267,.057,werk)
  }
 }
 for(const s of [-1,1]){
  const X=x+s*(w/2+.089)
  B(X,4.461,z,.19,.924,d,0x696661,17)
  B(X,oben-.481,z,.191,.15,d,werk)
  B(X,oben*.5+1.939,z-d*.381,.165,h,.155,steel,6)
 }
}
function werkgleis(k){
 const {box:B,flat:F}=k
 remise(k,109.46,277.2,18.82,18,7.24,0x877967)
 remise(k,124.92,286.86,13.08,11,9.51,0x98735a)
 remise(k,162.58,279.1,15.91,16.8,6.94,0x958476)
 // Geschlossene Hofabgrenzung vor dem Knick. Der Strassenstreifen
 // ausserhalb der Spielplatte schliesst den Blick bis zur nächsten Halle.
 B(115.74,3.716,273,31.49,.55,23,0x514f47,4)
 F(125.14,4.014,271.385,9.71,19.575,0x484746,4)
 F(115.02,4.016,277.079,24.025,6.288,0x484746,4)
 for(const x of [120.2,130.12])B(x,5.221,261.912,.44,2.659,.616,beton,17)
 B(125.16,5.778,261.83,9.412,1.395,.082,slate,10)
 for(const x of [120.48,125.16,129.84])B(x,5.748,261.876,.093,1.481,.093,werk)
 B(125.16,6.486,261.812,9.431,.083,.091,werk)
 for(const x of [121.13,129.22])F(x,4.036,267.2,.111,10.837,gelb)
 B(163.14,3.753,266.15,17.28,.48,9.363,0x65625b,4)
}
function personal(k,m){
 const {box:B,flat:F,sign:S}=k,{x,z}=m.nodes.Personaltür
 const X=x-.187
 for(const i of [-1,1]){
  B(X,5.264,z+i*.909,.111,2.528,.218,werk,6)
  B(X-.076,5.389,z+i*.932,.061,1.654,.082,kalt,12)
  B(X,6.966,z+i*.942,.143,.838,.122,slate)
 }
 B(X,6.93,z,.166,.593,2.694,werk)
 S('PERSONAL',X-.098,6.931,z,2.368,.382,-R,paper,werk)
 B(X,8.76,248,.168,.749,8.281,slate)
 S('VERSAND   /   01',X-.101,8.754,248,6.31,.514,-R,paper,slate)
 F(244.399,4.024,z,2.196,1.478,steel,7)
 for(const i of [-1,1])F(243.061,4.03,z+i*.752,4.763,.077,gelb)
 F(244.225,4.038,z,3.778,2.734,kalt,13)
}
function schranke(k,b){
 const {box:B,sign:S,flat:F}=k,{x,z,w}=b
 // Geschlossene Klappschranke mit Hängegitter. Unter dem Arm ist die
 // Fahrspur bündig abgesenkt, rot und weiss bleiben der Sperre vorbehalten.
 for(const a of [-1,1]){
  const X=x+a*(w/2-.235)
  B(X,4.638,z,.457,1.276,.216,werk,6)
  B(X,5.309,z,.466,.082,.236,warm,12)
  B(X,7.113,z-.092,.46,3.541,.434,beton,17)
  B(X,6.582,z+.144,.253,.577,.081,black)
  B(X,6.719,z+.216,.151,.155,.106,red,12)
  B(X,4.054,z-11.05,.395,.163,21.87,beton)
 }
 B(x,8.872,z-.091,w,.392,.464,slate,6)
 B(x,5.221,z,w-.396,.214,.18,paper)
 B(x,4.148,z,w-.72,.085,.102,steel)
 for(let j=-5;j<=5;j++){
  B(x+j*.618,5.221,z+.002,.291,.219,.185,red)
  B(x+j*.618,4.636,z,.051,.953,.051,steel)
 }
 B(x,4.729,z+.062,2.489,.711,.109,werk)
 S('NUR LKW',x,4.729,z+.132,2.104,.435,0,paper,werk)
 B(x,3.77,z-11,w,.454,22.14,0x514f47,4)
 F(x,4.022,z+6.803,6.38,57.991,0x4a5051,4)
 for(const i of [-1,1]){
  F(x+i*3.08,4.027,z+6.803,.126,57.991,0xc6b997)
  F(x+i*.834,4.026,z+6.803,.279,57.991,0x383b3a)
 }
 for(let i=0;i<4;i++)F(x,4.034,229.1+i*6.38,.136,2.441,paper)
 for(const i of [-1,1])F(x+i*.589,4.037,234.86,.17,1.834,paper,0,i*.731)
 rinne(k,x,225.73,6.884)
 B(286.24,3.643,199.72,29.117,.714,9.66,0x4a5051,4)
 remise(k,291.22,188.06,35.83,13.6,9.18,0x8d7765)
}
function rangierhof(k){
 const {box:B,sign:S,flat:F}=k
 // Abzweig zur Ausgabe VOR der Loge. Das kräftige Petrol und die helle
 // Kante setzen die Personenroute vom dunklen Asphalt der LKW ab.
 const weg=[[246,255.8],[256,255.8],[263,252.64],[272,252.64],[283.15,256.48],[293,263],[297.47,278.3],[300,286],[301.93,291.48]]
 linie(k,weg,1.792,werk,4.026,5)
 linie(k,[[253,248],[259,248],[263,251.96]],1.792,werk,4.026,5)
 linie(k,weg.map(([x,z],i)=>i<5?[x,z+.781]:[x-.744,z+.252]),.115,kalt,4.042)
 linie(k,weg.map(([x,z],i)=>i<5?[x,z-.781]:[x+.744,z-.252]),.115,kalt,4.042)
 for(const [x,z] of [[267,252.64],[278.11,254.76],[286.16,258.51],[295.4,271.25],[298.47,281.4]]){
  const a=x<275?0:x<281?.33:x<290?.566:1.279
  for(const i of [-1,1])F(x-Math.sin(a)*i*.262,4.047,z+Math.cos(a)*i*.262,.86,.138,paper,0,-a+i*.698)
 }
 B(280.988,7.04,240.153,4.415,.517,.115,slate)
 S('LKW   ↗',280.988,7.04,240.228,3.998,.405,0,paper,slate)
 B(296.003,7.847,258.316,.171,.728,8.464,werk)
 S('AUSGABE   →',295.899,7.847,258.316,7.687,.578,-R,paper,werk)
 for(const z of [254.341,262.292])B(296.003,8.181,z,.111,.781,.076,steel)
 // Geschlossenes Tor in der Fuge zwischen Hofmauer und Westfassade.
 const z=316.67
 B(271.756,6.725,z,13.481,2.636,.245,beton,17)
 B(271.756,8.073,z,13.607,.144,.511,slate,6)
 for(const x of [265.34,269.34,273.98,278.13]){
  B(x,6.035,z-.049,.512,4.312,.464,beton,17)
  B(x,8.265,z-.049,.613,.148,.551,slate)
 }
 for(const x of [267.34,271.664,276.054]){
  B(x,5.797,z-.174,3.557,3.562,.153,werk,6)
  B(x,6.552,z-.277,3.234,.632,.091,0x3f5258,12)
  for(const i of [-1,1])B(x+i*.593,6.552,z-.343,.117,.692,.077,slate)
  B(x,7.719,z-.437,3.473,.156,.75,slate)
  B(x,7.607,z-.506,2.357,.084,.205,warm,12)
 }
 B(264.828,6.119,315.633,.341,4.299,2.277,beton,17)
 B(278.329,6.119,318.983,.334,4.299,4.695,beton,17)
 rinne(k,271.756,315.45,12.871)
 remise(k,254.7,324.298,19.76,18.36,7.34,0x796854)
 remise(k,256.106,342.14,21.92,17.327,11.169,0x8a765e)
 B(268.137,3.673,320.76,20.842,.65,9.17,0x6c6b5f,4)
}
export function werkhof(k,m){
 werkplatz(k)
 werkgleis(k)
 personal(k,m)
 rangierhof(k)
 for(const b of m.solids){
  if(b.id==='Rollenzähler')rollenwechsel(k,b)
  if(b.id==='Rücknahmewaage')waage(k,b)
  if(b.id==='Altpapierwagen')altpapier(k,b)
  if(b.id==='Ausfahrtsschranke')schranke(k,b)
 }
}
