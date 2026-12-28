import {lieferung} from './swiss-adlerauge-karte.js'
import {sonderformat} from './swiss-inventar.js'
import {stellplan} from './swiss-stellplan.js'
import {wohnmoebel} from './swiss-zuerich-haus.js'
import {rolltor,vorfeldBau} from './swiss-kloten-vorfeld.js'
import {zollFahrt,zollHub} from './swiss-kloten-zoll.js'
import {terminalSchwellen,terminalMoebel} from './swiss-kloten-terminal.js'
import {klotenAblagen} from './swiss-kloten-funde.js'
import {werftAblagen} from './swiss-ablagen-06.js'
// Möblierungsplan in Metern. Die lokale Vorderseite zeigt in den Raum.
// Nord / Ost / Süd / West benennen Wand und Position entlang der Wand.
const format={
 ...sonderformat,
 mischpult:[1.38,1.43,.74,'metal'],einzelbett:[2.05,.84,1.03,'wood'],auto:[2.02,1.59,4.7,'metal'],ausgabe:[2.18,2.55,5.7,'metal'],
 pfeiler:[.56,3.75,.56,'concrete'],wagenzug:[1.05,1.38,2.27,'metal'],tischreihe:[2.57,.94,1.38,'wood'],
 fernseher:[1.66,1.69,.48,'wood'],sofa:[2.12,.94,.9,'wood'],tisch:[1.48,.79,.83,'wood'],
 leseecke:[.88,1.06,.84,'wood'],bett:[1.12,.9,2.01,'wood'],doppelbett:[1.95,.98,2.16,'wood'],
 bad:[1.35,.95,.56,'tile'],waesche:[.46,.53,.46,'wood'],maschine:[.68,.94,.7,'metal'],waschturm:[.68,1.88,.7,'metal'],
 kueche:[2.22,.94,.67,'wood'],mantel:[1.08,1.75,.45,'wood'],uhr:[.7,1.77,.47,'wood'],
 regal:[1.26,1.94,.39,'wood'],spind:[1.38,1.91,.51,'metal'],pflanze:[.51,.89,.51,'wood'],
 blumen:[2.26,.81,.7,'concrete'],stuhl:[.49,.92,.51,'wood'],brief:[2.4,1.59,.35,'metal'],
 wagen:[.67,.98,1.13,'metal'],bank:[1.93,.86,.62,'wood'],velo:[1.73,1.14,.42,'metal'],
 kiosk:[2.45,2.48,1.15,'wood'],brot:[2.12,1.4,.85,'wood'],kiste:[1.13,1.02,.94,'wood'],
 palette:[1.62,1.31,1.26,'wood'],akten:[1.4,1.12,.58,'metal'],pult:[1.92,.85,.82,'wood'],
 presse:[4.8,2.43,1.82,'metal'],rollen:[1.66,1.34,1.34,'paper'],band:[4.8,.88,1.08,'metal'],
 werkbank:[2.51,.95,.83,'metal'],rohr:[2.47,1.65,.62,'metal'],koffer:[1.37,.95,.63,'metal'],
 tresen:[3.31,1.06,.87,'wood'],steuer:[2.26,1.22,.94,'metal'],fern:[2.64,1.38,.95,'metal'],
 buehne:[4.04,2.48,1.4,'wood'],kamera:[.72,1.47,.75,'metal'],kulisse:[2.37,2.19,.79,'wood'],
 stange:[1.79,1.91,.63,'metal'],treibstoff:[.85,1.91,.67,'metal'],fass:[.92,1.16,.92,'metal'],
 turbinen:[4.13,2.26,2.05,'metal'],motor:[1.93,1.51,1.32,'metal'],liege:[.81,.84,1.97,'metal'],
 skistand:[1.53,1.92,.61,'wood'],skibank:[1.83,.56,.64,'wood'],brett:[1.45,1.46,.56,'wood'],
 boot:[10.8,2.45,3.34,'wood'],kabel:[1.7,1.41,1.45,'wood'],reifen:[.92,1.12,.92,'metal'],
 brunnen:[2.6,.91,2.6,'concrete'],telefon:[.91,1.97,.78,'metal'],sand:[2.35,.9,1.18,'concrete'],
 palme:[.7,1.24,.7,'wood'],schrank:[1.81,2.12,.72,'wood'],kasten:[1.26,.76,.77,'metal'],
 container:[6.06,2.59,2.44,'metal'],tanne:[.64,3.52,.64,'wood'],hecke:[3.2,1.34,.74,'wood'],
 schild:[1.38,1.78,.27,'metal'],schreibtisch:[1.65,.84,.84,'wood']
}
// In den Wohnungen folgen die schweren Möbel dem Grundriss. Mitgebrachte Technik
// bleibt in Transportkoffern. N/E/S/W werden immer von links bzw. oben gemessen.
const wohnung={
 Wohnzimmer:'fernseherN50 sofaW55 tischN86 pflanzeS09 regalE23',
 Küche:'kuecheN43 tischE56 stuhlS70',
 Schlafraum:'einzelbettN50 regalE58',Bad:'badN64 waescheW62 maschineE65',Loggia:'pflanzeW25 stuhlW70',
 Diele:'mantelN21 schrankS17',Garderobe:'mantelS50',Stockflur:'pflanzeS82',
 Nachbarwohnung:'sofaN65 tischS45 regalE29',Treppenhaus:'veloW25'
}
const haus={
 Keller:'regalN50 kisteS32',Haustechnik:'rohrN50 steuerS83 motorS32',Doppelgarage:'werkbankS23 reifenW82 kisteN63 stangeS74',
 Waschraum:'waschturmN76 waescheW81 mantelS64',Vorrat:'regalW45 regalE38 kisteS54',
 Vorraum:'bankE30',Entrée:'mantelW55 uhrN50',Speisekammer:'regalE54 regalW50 kisteN63',
 Wohnzimmer:'fernseherW59 sofaE71 tischN56 regalW18 leseeckeS25 pflanzeN13',
 Esszimmer:'tischW60 stuhlW35 stuhlW83 uhrN78',Wohnküche:'kuecheE28 kuehlzeileE63 tischS70 stuhlS52',
 Terrasse:'bankW41 palmeE66',Wintergarten:'palmeN24 pflanzeS54 tischW67 stuhlW22',
 Familienbad:'badN23 maschineE25 waescheW62',Elternzimmer:'doppelbettN39 schrankE58 regalW80',
 Galerie:'pflanzeN19 bankN43 regalS85',Gästezimmer:'bettS26 bettS73 schrankW39 regalE33',
 Bibliothek:'regalS15 regalS28 regalS41 regalS54 regalS67 regalS80 leseeckeW61 schreibtischE23 uhrN78',
 Balkon:'bankE44',Kofferboden:'kofferN34 kofferS24 kisteS72',Schnitt:'fernN49 kofferN17 regalS79',
 Dachflur:'kastenN32',Kostüm:'stangeW32 stangeW72 schrankE61',Regie:'steuerW35 fernN67 kofferW77',
 Aufnahmeraum:'buehneE42 kameraW74 kofferN74 kulisseS26 kameraS85',Requisite:'stangeE52 kofferW42',
 Seitengang:'kastenS21',Dachaufgang:'pflanzeE52',Pförtnerloge:'pultW63 schrankN23',
 Bootshaus:'kisteN21 kabelE36',Gästeplatz:'bankN47 pflanzeW27',Rosengarten:'blumenE42 blumenW26',
 Pergola:'bankN42 blumenS63',Heckenweg:'heckeW45',Waldtor:'heckeW68 tanneE22',Badesteg:'bankE31'
}
const quartier={
 'EG · Briefkästen':'briefN45 wagenW28 veloE67 wagenW76',Briefkästen:'briefN45 wagenW28 veloE67 wagenW76',
 Waschküche:'maschineN25 maschineN42 waescheE43',Gemeinschaftshof:'bankW34 veloN29 blumenS25 bankE74 blumenE18',
 Spielhof:'bankE38 blumenN76',Tiefgarage:'reifenW32 spindS76 kisteE63 kisteE74',Garagenrampe:'fassE31',
 Einkaufshalle:'brotN37 tresenE25 regalS26 regalW24 regalW67',Tramhalt:'bankN35 telefonW17 bankN71',
 Marktplatz:'kioskW20 kioskW64 brunnenS44 brotE28 kioskN76 kisteE78',Café:'tischW22 tischW72 tresenN38 stuhlW41',
 Arkaden:'kioskN66 bankW26',Ladenpassage:'brotS67 regalN33 kisteE22',Backstube:'brotW36 werkbankE49',
 Versand:'bandN31 paletteW19 paletteW46 rollenE73 kisteS80',Papierlager:'rollenW18 rollenW54 rollenN35 paletteE66',
 Drucksaal:'presseN26 presseN71 rollenW74 bandS24 rollenE41 steuerE76',Lieferhof:'paletteW24 paletteW42 kisteN19 rollenE75',
 Lieferbucht:'kisteW20',Sanitätsraum:'liegeN25 badS74'
}
function plan(m,r){
 const name=r.roomName??r.name
 if(m.n===1)return (r.code?wohnung[name]:quartier[name])??quartier[name]??''
 if(m.n===4)return haus[name]??''
 return ortsplan(m.n,name,r.code)
}
export function einrichten(map){
 map.props=[]
 if(map.n===2)flugzeug(map)
 const moeblieren=stellplan(map,format)
 for(const r of map.rooms)moeblieren(r,r.inventar??plan(map,r),gruppen[map.n]?.[r.roomName??r.name])
 if(map.n===1)wohnmoebel(map)
 if(map.n===2)terminalMoebel(map)
 if(map.n===4)map.wohnabschluss()
 if(map.n===6)werftAblagen(map)
}
function ortsplan(n,name){return objekte[n]?.[name]||''}
const objekte={}


// Bedienplätze, Inseln und Deckung im Rauminneren. X und Z als Hundertstel
// des jeweiligen Grundrisses, dann die Seite, zu der man beim Arbeiten blickt.
const gruppen={
 1:{
  Gemeinschaftshof:'blumen 25 25 N;bank 25 30 N;blumen 72 27 N;velo 75 70 E',
  Spielhof:'brunnen 29 32 N;bank 75 36 W',
  Tiefgarage:'auto 12 19 N;auto 21 19 N;auto 35 19 N;auto 64 19 S;auto 71 19 S;auto 84 19 N;auto 91 19 N;auto 12 81 S;auto 29 81 S;auto 67 81 S;auto 83 81 S;pfeiler 26 34 N;pfeiler 74 34 N;pfeiler 26 66 N;pfeiler 74 66 N',
  Tramhalt:'bank 64 21 N;bank 36 21 N',
  Einkaufshalle:'regal 25 27 E;regal 25 36 E;regal 34 27 W;regal 34 36 W;regal 72 66 W;regal 72 76 W;tresen 28 73 S',
  Marktplatz:'kiosk 24 24 E;kiosk 37 24 E;kiosk 63 76 W;kiosk 76 76 W;kiosk 76 30 W;blumen 26 71 N;kiste 26 32 E;brunnen 69 62 N;kiste 74 63 N',
  Café:'tischreihe 24 24 N;tischreihe 76 24 N;tischreihe 25 67 S;tischreihe 76 67 S',
  Arkaden:'pfeiler 22 18 N;pfeiler 74 18 S;pfeiler 22 82 N;pfeiler 74 82 N',
  Ladenpassage:'regal 21 24 W;regal 21 36 W;tisch 68 74 N;tisch 68 82 N',
  Versand:'band 27 27 S;rollen 21 67 W;palette 33 73 N;palette 68 29 W;palette 76 29 W',
  Drucksaal:'presse 24 31 N;presse 76 31 N;presse 24 69 S;presse 76 69 S;band 24 39 N;band 76 21 N;rollen 25 79 E;rollen 31 79 E;steuer 75 59 S;steuer 25 59 S',
  Papierlager:'rollen 26 21 N;rollen 34 21 N;rollen 26 30 N;rollen 34 30 N;palette 65 69 N;palette 75 69 N',
  Lieferhof:'ausgabe 65 58 S;palette 28 66 N;palette 28 72 N;container 78 26 S;container 78 79 S'
 }
}
// Die ausgeschaltete Linie 4 rollt entlang der Haltekante aus. Vor einer
// belegten Gleisfläche bleibt der Bremsweg erhalten. Die Querung südlich der
// Schienen bleibt offen. Stand und Öffnung sind vom Kamerablick unabhängig.
const zeit=u=>Math.max(0,Math.min(1,u))
const haltepunkt=k=>10*k*(2-k)+11.5
function begrenzung(kind,x,y,z,w,h,d){
 return {kind,x,y,z,w,h,d,mat:'metal',left:x-w/2,right:x+w/2,low:y-h/2,high:y+h/2,back:z-d/2,front:z+d/2}
}
// Die Front, Ladung und Achsen benutzen dieselbe Verschiebung wie die
// Trefferkörper. Das Ende jeder Strecke ist ein freier Abstellplatz.
const dienste={
 nacht:{start:-40,ende:87,z:172.5,y:4,zeit:13.5,teile:[[0,4.7,1.59,2]]},
 gepaeck:{start:125,ende:236,z:105,y:0,zeit:24,teile:[[0,2.9,1.86,1.8],[-3.2,2.8,1.57,1.84],[-6.4,2.8,1.57,1.84]]},
 r17:{start:215,ende:249,z:230,y:0,zeit:10,teile:[[0,5.4,3.06,2.06]]}
}
export function verkehrGueltig(q){
 if(q.verkehr===undefined)return true
 const ids=q.n===1?['nacht']:q.n===2?['gepaeck','r17']:[]
 return ids.length>0&&q.verkehr&&Object.keys(q.verkehr).length===ids.length&&
  ids.every(k=>Number.isFinite(q.verkehr[k])&&q.verkehr[k]>=0&&q.verkehr[k]<=1)&&(!q.verkehr.r17||q.evidence)
}
export function dienstort(id,u){
 const {start,ende,y,z}=dienste[id]
 return {x:start+(ende-start)*u*u*(3-2*u),y,z}
}
function ladung(id,u){
 const {x,y,z}=dienstort(id,u)
 return dienste[id].teile.map(([dx,w,h,d])=>begrenzung(id,x+dx,y+h/2,z,w,h,d))
}
function verlegen(s,dt){
 const q=s.sw,f=q.verkehr
 if(!f)return
 for(const id in f){
  if(f[id]>=1||id==='nacht'&&q.phase<4||id==='gepaeck'&&s.p.z<55||id==='r17'&&!q.evidence)continue
  const u=Math.min(1,f[id]+dt/dienste[id].zeit)
  const teile=ladung(id,u)
  const block=p=>teile.some(b=>p.y<b.high&&p.y+1.8>b.low&&Math.abs(p.x-b.x)<b.w/2+.48&&Math.abs(p.z-b.z)<b.d/2+.48)
  if(block(s.p)||s.enemies.some(e=>e.hp>0&&!e.board&&!e.escaped&&block(e)))continue
  f[id]=u
  cache.delete(q)
 }
}
// Die Durchfahrt öffnet erst nach der Sichtkontrolle am Seitenfenster.
// Arm, Bremsweg und Fahrzeug bleiben auch ausserhalb der Sicht simuliert.
function kontrolle(q,u){
 if(q.n===2){
  const h=3.96*(1-zeit(u/.18))
  const w=begrenzung('spkw',-256+8.2*zeit((u-.18)/.82),12.795,-101,4.7,1.59,2)
  return h>.01?[w,begrenzung('sschranke',-252.4,12.97,-103+h/2,.14,.125,h)]:[w]
 }
 return [begrenzung('spruefung',-283+6*u,11.37,-145,6.6,2.74,2.35)]
}
// Durch die Südausfahrt zum gedeckten Zubringer. Die Welt zeigt
// dasselbe Fahrzeug, das den Weg blockiert und Beschuss abfängt.
function limousine(u){
 const {x,z,winkel}=zollFahrt(u),a=Math.cos(winkel),b=Math.sin(winkel)
 return {...begrenzung('sleitung',x,.797,z,2*a+4.7*b,1.59,4.7*a+2*b),winkel}
}
const cache=new WeakMap()
export function bewegteBauten(s){
 if(s.sw?.n===13)return lieferung(s.t)
 if(s.sw?.n===2||s.sw?.n===8){
  const u=s.sw.rollweg||0,frueher=cache.get(s.sw)
  if(frueher?.u===u&&frueher.ab===s.sw.fluchtweg)return frueher.boxen
  const boxen=kontrolle(s.sw,u)
  if(s.sw.n===2){
   const f=s.sw.fluchtweg||0,h=3.96*(1-zollHub(f))
   if(h>.001)boxen.push(begrenzung('szoll',206,3.96-h/2,362,8.08,h,.18))
   if(s.sw.verkehr)boxen.push(...ladung('gepaeck',s.sw.verkehr.gepaeck),...ladung('r17',s.sw.verkehr.r17))
   boxen.push(limousine(f))
  }
  cache.set(s.sw,{u,ab:s.sw.fluchtweg,boxen})
  return boxen
 }
 if(s.sw?.n!==1)return []
 const f=zeit((s.sw.tram||0)),o=zeit((s.sw.rows?.[2]?.t||0)/1.81),h=6.71*(1-o)
 const wagen=begrenzung('stram',haltepunkt(f),5.65,176.52,12,3.3,2.6)
 const arm=begrenzung('sschranke',-66,1.026,123.04+h*.5,.19,.163,Math.max(.015,h))
 return s.sw.verkehr?[wagen,arm,...ladung('nacht',s.sw.verkehr.nacht)]:[wagen,arm]
}
export function verkehr(s,dt){
 const q=s.sw
 if(q?.verkehr)verlegen(s,dt)
 if(q?.n===2||q?.n===8){
  // Auch nach dem Laden alter Abfahrten ist der originale Zeitpunkt
  // massgeblich. Ein Halt des Wagens unterbricht den Torantrieb nicht.
  if(q.n===2&&q.abfahrt!=null&&(!s.flags[rolltor]||s.actionAt?.[rolltor]!==q.abfahrt)){
   s.flags[rolltor]=true
   ;(s.actionAt??={})[rolltor]=q.abfahrt
  }
  if(q.n===2&&q.fluchtweg!=null&&q.fluchtweg<1){
   const f=Math.min(1,q.fluchtweg+dt/10.8),v=limousine(f)
   const imWeg=p=>Math.abs(p.x-v.x)<v.w/2+.5&&Math.abs(p.z-v.z)<v.d/2+.49&&Math.abs(p.y)<1.7
   if(!imWeg(s.p)&&!s.enemies.some(e=>e.hp&&!e.board&&!e.escaped&&imWeg(e)))q.fluchtweg=f
  }
  if(q.freigabe==null||q.rollweg===1)return
  const u=Math.min(1,(q.rollweg||0)+dt/(q.n===2?5.7:4.6))
  const [v]=kontrolle(q,u)
  const frei=p=>p.y>v.high||p.y+1.8<v.low||Math.abs(p.z-v.z)>v.d*.5+.43||Math.abs(p.x-v.x)>v.w*.5+.5
  if(frei(s.p)&&!s.enemies.some(e=>e.hp>0&&!e.board&&!e.escaped&&!frei(e)))q.rollweg=u
  return
 }
 if(q?.n!==1||q.tram>=1||!q.rows[3].t&&q.rows[3].from==null)return
 const fort=zeit((q.tram||0)+dt/5.32),x=haltepunkt(fort)
 const besetzt=p=>p.y>2.7&&p.y<7.35&&Math.abs(p.z-176.52)<1.93&&Math.abs(p.x-x)<6.65
 if(!besetzt(s.p)&&!s.enemies.some(e=>e.hp>0&&!e.escaped&&besetzt(e)))q.tram=fort
}

// Kloten: Check-in, Rücklauf und Frachtabfertigung besitzen getrennte Ladungen.
objekte[2]={
 Parkdeck:'telefonW28 schildN74 reifenS28',Schalter:'tresenN26 tresenN61 tresenN79 spindS32',
 Abflughalle:'pultW34 telefonW76 bankN16 bankN82 bankS37 bankS63',Reisebüro:'pultW56 regalS64 kofferN25',
 Fluggastbrücke:'bankS24 kofferN83',Ankunftshalle:'bandN23 bandN76 tresenS32 bankS76 telefonW39',
 Abgang:'kofferN26 spindS76',Sortierband:'bandN23 bandN48 bandN74 wagenzugE26',
 Bandaufsicht:'pultN36 spindE69 aktenS21',Zwischenlager:'paletteN28 paletteW85 paletteS31 containerS69',
 Werkstatt:'werkbankN40 reifenN75 rohrS37 werkbankS73',Fahrspur:'wagenzugN25 wagenzugS73',
 Rücklauf:'bandS32 bandS72 kofferN17',Gepäckzüge:'wagenzugS32 wagenzugS46 wagenzugS60 kofferN26',
 Wartung:'werkbankE72 kisteN70 spindS29',Gepäcktunnel:'rohrW23 rohrE63 kofferE74',
 Vorfeld:'containerE22 kisteS33 kisteS46',Frachtannahme:'paletteW24 paletteS31 containerE58',
 Hangarwerkstatt:'spindN24 werkbankW28 motorE72 werkbankS30 kisteN77',Standplatz:'wagenzugW26 kofferS30',
 Frachthangar:'kulisseW12 kulisseW51 stangeE67 kofferN39 paletteN71 containerS42',
 Fahrzeughalle:'spindN34 werkbankE68 reifenW45 kofferS27',Schlepperhof:'kisteN28 containerE62'
}
gruppen[2]={
 Parkdeck:'auto 19 21 N;auto 27 21 N;auto 37 21 N;auto 61 21 N;auto 78 21 N;auto 86 21 N;auto 13 78 S;auto 31 78 S;auto 38 78 S;auto 64 78 S;auto 75 78 S;auto 84 78 S',
 Schalter:'tresen 27 32 N;tresen 39 32 N;tresen 66 32 N;tresen 78 32 N;band 31 72 N;band 67 72 N',
 Abflughalle:'bank 16 32 N;bank 20 32 N;bank 24 32 N;bank 16 35 S;bank 20 35 S;bank 24 35 S;bank 72 66 S;bank 76 66 S;bank 80 66 S;bank 72 63 N;bank 76 63 N;bank 80 63 N;kiosk 68 14 W;tresen 36 66 W;koffer 81 29 N;pfeiler 38 36 N;pfeiler 62 36 N;pfeiler 38 72 N;pfeiler 62 72 N',
 Ankunftshalle:'band 24 31 S;band 34 31 S;band 64 31 S;band 74 31 S;bank 68 79 N;bank 73 79 N;koffer 37 81 E;telefon 28 69 E',
 Sortierband:'band 25 73 N;band 74 76 N;koffer 27 24 S',Zwischenlager:'wagenzug 28 68 N;koffer 73 24 W',
 Fahrspur:'wagenzug 23 19 E;wagenzug 23 32 E;wagenzug 73 82 W',Werkstatt:'motor 72 68 W;reifen 74 29 N',
 Rücklauf:'band 26 37 N;band 68 30 N',Gepäckzüge:'wagenzug 21 63 E;wagenzug 34 63 E;wagenzug 68 27 E',
 Vorfeld:'wagenzug 28 24 E;wagenzug 34 24 E;wagenzug 40 24 E;palette 33 72 N',
 Standplatz:'wagenzug 26 23 N;wagenzug 26 34 N;wagenzug 75 74 N;palette 78 74 E',
 Frachtannahme:'palette 31 28 N;palette 38 28 N;palette 31 38 N;kiste 74 75 W',
 Frachthangar:'buehne 58 32 N;kulisse 41 33 W;kulisse 66 33 E;stange 28 68 N;koffer 32 67 S;koffer 36 67 S;container 78 74 E;container 84 74 E;palette 32 26 S;palette 34 35 S;kamera 48 42 N;kamera 54 42 N',
 Fahrzeughalle:'auto 29 71 N;auto 74 27 N;reifen 71 68 N;motor 24 25 N'
}
objekte[3]={
 Parkfelder:'treibstoffN23 treibstoffN72',Windfang:'kisteW76 pflanzeN26',Café:'tresenN32 telefonE73 tischW65',
 WC:'badN50 spindE29',Gastraum:'tischreiheS26 tischreiheS75 tischreiheN25 tischreiheN75',
 Küche:'kuecheE35 kuecheE70 regalS79 kisteN65',Schichtbüro:'pultN24 aktenS39 sofaW23',
 Leergut:'fassS23 kisteS67 kisteN72',Lieferflur:'spindN27',Lieferhof:'paletteE81',
 Halten:'treibstoffS28 treibstoffS39 treibstoffS62 treibstoffS73',Servicehalle:'motorN27 werkbankN73 werkbankS28 rohrE75 reifenS62',
 Werkhof:'spindS37 kisteW78 reifenE24',Waldrand:'tanneS26 tanneS75 tanneN26 tanneN68'
}
gruppen[3]={
 Gastraum:'tischreihe 23 26 S;tischreihe 74 75 N',
 Servicehalle:'auto 24 25 N;motor 37 25 S;auto 72 73 S;werkbank 81 69 W;reifen 33 70 N;reifen 29 72 N;pfeiler 29 36 N;pfeiler 29 64 N;pfeiler 71 36 N;pfeiler 71 64 N',
 Halten:'auto 27 75 N;auto 78 76 S;auto 28 23 N',Werkhof:'reifen 27 29 S;reifen 31 29 S;motor 24 75 N'
}
gruppen[4]={
 Doppelgarage:'auto 72 74 E',Regie:'mischpult 87 09 N;mischpult 14 14 E',Bootshaus:'koffer 77 19 N',
 Gästeplatz:'auto 73 27 S',Poolrand:'blumen 19 27 S;blumen 81 71 N'
}

// Freie Mittelgasse in der Kabine. Die zweite Verbindung vom Standplatz zum
// Vorfeld kreuzt nur die Tragfläche, nicht die Turbinen.
function flugzeug(m){
 terminalSchwellen(m)
 const p=m.nodes.Flieger,x=p.x-17.43,y=p.y,z=p.z
 m.flugzeug={x,y,z}
 vorfeldBau(m)
 klotenAblagen(m)
 function teil(a,b,c,w,h,d,art){
  m.solids.push({kind:'sflug',mat:'metal',x:x+a,y:y+b,z:z+c,w,h,d,art})
 }
 for(const j of [-1,1]){
  teil(0,1.77,j*2.57,32.5,3.67,.181,'kabine')
  teil(1.1,3.89,12.17*j,6.77,.437,23.1,'flügel')
  teil(-.756,2.14,10.25*j,5.62,2.91,2.91,'triebwerk')
  teil(1.13,.34,2.77*j,.982,.68,.97,'fahrwerk')
  teil(1.13,2.04,2.76*j,.27,3.19,.26,'fahrwerk')
 }
 teil(0,3.938,0,32.5,1.78,5.48,'dach')
}

// Altstadt am Reussufer, Schmalseiten für die Lieferzufahrt aussparen.
objekte[5]={
 Bootssteg:'bankW25',Arkaden:'bankN24 brotS73 telefonE21',Bäckergasse:'brotS22 brotS64 kisteE73 bankN75',
 Kornmarkt:'kioskW26 kioskW72 kioskE18 bankS79', 'Alte Markthalle':'kioskW26 kioskE78 tresenN23 kisteS59 paletteS74 regalN71',
 Kühlraum:'regalN45 kisteS71 kisteW37',Kopfsteinplatz:'bankE22 blumenS52',Materialraum:'kisteS33 fassN13',
 Brückenbogen:'sandE25',Ufertreppe:'bankE26',Geländer:'bankS24 bankS74',Kehrplatz:'telefonN20',
 Zollhalle:'aktenN23 aktenN49 steuerS74 fernW25 pultE61',Seehangar:'kofferN34 motorS17 reifenE21 spindW37',
 Kiosk:'brotS55 regalN33 kisteE57'
}
gruppen[5]={
 Kornmarkt:'brunnen 31 31 N;kiosk 31 63 W;kiosk 38 63 W;kiosk 62 22 E;kiosk 71 22 E;kiste 28 71 W;blumen 69 71 S',
 'Alte Markthalle':'kiosk 24 24 N;kiosk 31 24 N;kiosk 38 24 N;kiosk 24 33 S;kiosk 31 33 S;kiosk 38 33 S;kiosk 72 66 W;kiosk 72 76 W;kiosk 72 87 W;kiste 66 68 N;palette 28 73 N;palette 24 73 N',
 Arkaden:'pfeiler 22 19 N;pfeiler 39 19 N;pfeiler 61 19 N;pfeiler 78 19 N',
 Kopfsteinplatz:'blumen 74 31 S;bank 73 36 N;kiste 21 71 E',
 Zollhalle:'pult 23 24 S;pult 34 24 S;pult 26 68 S;akten 69 75 N;akten 74 75 N;fern 74 26 N',
 Seehangar:'motor 26 26 N;container 74 26 S;kiste 31 74 S;palette 73 67 E;palette 73 73 E'
}
objekte[6]={
 Flughalle:'werkbankN76 spindW23 motorE72 reifenS23 kofferS37',Flugstand:'steuerN47 pultW36 fernE56',
 Kaimauer:'kabelW27 kisteE23',Aussentor:'schildS28',Kranstand:'steuerW24 spindS64',
 Werkbank:'werkbankE23 werkbankE65 kisteW75',Umkleide:'spindS17 spindS31 spindS45 spindS59 bankN23 liegeE42',
 Fahrweg:'kisteS31 fassS77',Werkzeugraum:'regalW29 motorN42 werkbankE72 kabelW73',
 Schichtbüro:'pultE24 tischW58 uhrS78',Transporthof:'containerN64 containerS25 reifenE73 paletteN35'
}
gruppen[6]={
 Flughalle:'koffer 22 27 E;werkbank 26 69 N;reifen 61 27 W;motor 73 21 S;palette 73 74 S;palette 78 74 S;pfeiler 19 34 E;pfeiler 19 66 E',
 'Boot auf Böcken':'boot 52 24 N;motor 24 77 N;kiste 79 71 N;kabel 68 75 W;werkbank 31 76 E',
 Werkbank:'werkbank 69 73 E;kabel 31 72 N',Transporthof:'palette 21 73 N;palette 25 73 N;container 68 21 S;kabel 78 74 N'
}
objekte[7]={
 'Unteres Portal':'schildS71 kisteW27',Bauhof:'containerS28 motorE24 paletteN31 kabelS75 werkbankW67',
 Strassengalerie:'kisteS21 telefonS68 sandS87',Materiallager:'regalN31 kisteE67 kabelS65',
 Werkbude:'werkbankN52 kisteW78 spindS29',Felsgang:'kastenS36',Fensternische:'bankN46',
 Steinbrücke:'sandN24 sandS73',Kehre:'schildS37', 'Obere Galerie':'kisteN31 steuerS72',
 Wendeplatz:'fassN32 kisteN74 kabelS27',Bauhütte:'tischN45 werkbankW29 spindE62',
 Pförtnerhaus:'pultW43 aktenS26 regalN73',Festungstor:'sandS29 sandN72'
}
gruppen[7]={
 Bauhof:'kabel 21 29 S;kabel 33 29 S;fass 68 73 W;fass 74 73 W;kiste 68 77 N',
 Strassengalerie:'sand 31 71 W;sand 36 71 W;sand 78 29 E',
 'Obere Galerie':'sand 21 71 W;sand 27 71 W',Festungstor:'sand 21 29 E;sand 81 73 E'
}
objekte[8]={
 Fahrzeughalle:'containerW25 werkbankE31 aktenS72 autoN69 autoN77 spindS25',Prüfstand:'motorN24 werkbankE41 rohrS28',
 Werkstatt:'werkbankN31 werkbankN69 spindE27 rohrW29 reifenS67',
 Materialgang:'regalW29 kisteS29 kisteS39 regalE75',Kantine:'tresenN34 tresenN64 kuecheE21 brotS79',
 Druckschleuse:'spindN27 kastenE28',Grossküche:'kuecheN29 kuecheN44 kuecheN71 kuecheE74 regalS29',
 Fahrdienst:'pultW24 aktenS63 stuhlE74',Schlaftrakt:'spindE39 spindE69 bettN32 bettN42 bettN58 bettN68',
 Unterkunft:'bettW24 bettE24 spindS71',Sanität:'liegeN24 liegeN70 badS72 spindW32',
 Wasserwerk:'steuerN32 rohrW37 pultS22',Pumpenraum:'rohrW29 rohrW71 steuerE72',
 Kabelgang:'kabelN27 kabelS73',Maschinensaal:'steuerS74 werkbankW32',Schaltnische:'steuerE67 aktenN36',
 Montageweg:'kabelS68 motorN22',Schaltgang:'rohrE32',Regie:'fernW32 fernW68 steuerN43 kofferS26',
 Schnittplatz:'fernN71 fernN29 pultW28 kofferE26',Filmarchiv:'regalN18 regalN34 regalN66 regalN82 kofferS72 kisteS21',
 Schichtzimmer:'bettW35 sofaE62 tischN24',Bergportal:'kisteN26 fassS62'
}
gruppen[8]={
 // Die Kaverne steht 30 cm vor der bisherigen Kante. Das Leitschild
 // steht auf eigenen Füssen vor der Nordwand neben dem Schachtzugang.
 Liftvorraum:'schild 76 5 N',
 Fahrzeughalle:'auto 28 26 N;auto 36 26 N;auto 76 28 S;motor 74 69 N;palette 22 74 N;palette 27 74 N;reifen 39 71 N',
 Prüfstand:'auto 31 27 E;motor 76 26 N;werkbank 71 72 N',Werkstatt:'motor 31 32 E;motor 69 72 W;werkbank 34 76 N',
 Kantine:'tischreihe 24 24 N;tischreihe 34 24 N;tischreihe 24 34 N;tischreihe 34 34 N;tischreihe 67 24 N;tischreihe 77 24 N;tischreihe 67 34 N;tischreihe 77 34 N;tischreihe 24 66 S;tischreihe 34 66 S;tischreihe 24 76 S;tischreihe 34 76 S;tischreihe 67 66 S;tischreihe 77 66 S;tischreihe 67 76 S;tischreihe 77 76 S',
 Grossküche:'tresen 24 27 N;tresen 37 27 N;tresen 68 27 N;tresen 81 27 N;kueche 24 72 S;kueche 33 72 S;kueche 68 72 S;kueche 77 72 S',
 Schlaftrakt:'bett 17 29 N;bett 25 29 N;bett 33 29 N;bett 67 29 N;bett 75 29 N;bett 83 29 N;bett 17 71 S;bett 25 71 S;bett 33 71 S;bett 67 71 S;bett 75 71 S;bett 83 71 S',
 Pumpenraum:'motor 21 26 N;motor 74 75 N',Maschinensaal:'turbinen 19 25 S;turbinen 41 25 S;turbinen 66 25 S;turbinen 84 25 S;turbinen 27 74 N;turbinen 75 74 N',
 Regie:'mischpult 35 28 S;fern 67 28 N;steuer 28 71 W;steuer 68 71 E',
 Schnittplatz:'mischpult 27 26 S;fern 69 72 N',Filmarchiv:'regal 26 24 E;regal 26 33 E;regal 37 24 W;regal 37 33 W;regal 65 72 E;regal 65 81 E;regal 76 72 W;regal 76 81 W'
}

// Oberland. Der Schalter trennt Ausgabe und Rückgabe, unter der Bergstation
// bleibt die Zufahrt der Kabine auf der ganzen Länge frei.
objekte[9]={
 Dorfplatz:'brunnenS69 tanneN34 tanneS21 skibankN73 skibankW27 telefonE23',
 Skiverleih:'tresenW26 skistandN24 skistandN32 skistandN69 skistandN77 skistandE68 spindW86 skibankS39 skibankS76',
 Gasthaus:'kuecheN23 tresenN38 regalN73 sofaS32 sofaS71 uhrE24 skistandW72',Buskehre:'bankS23 schildN76',
 Hinterhof:'skistandW23 kisteS78 tanneN37',Talstation:'tresenN32 steuerE23 bankW31 bankS64 skistandS74 skistandS82',
 Pistenwerk:'motorW23 werkbankE74 kabelN73 spindS63 reifenS29 reifenS34',Talperron:'brettN31 schildS30',
 Bergstation:'steuerN18 bankN38 bankN62 kastenS76 kastenS82 skistandS23 skistandS31 skistandS39',
 Betriebsraum:'rohrE42 werkbankN46 steuerW64',Glasgang:'bankN43 pflanzeS76',
 Empfang:'tresenN56 aktenN27 uhrS27 palmeS77',Dachtreppe:'mantelE66',Garderobe:'stangeW21 stangeW61 schrankN65 regalS77',
 Hotelbar:'tresenE33 kuecheE77 regalN63 sofaW78 pflanzeN23',
 Zimmerflur:'uhrE34 sofaN28 pflanzeS76',Frühstück:'tresenW42 brotS32 tischN35 stuhlN64',
 Terrasse:'blumenS23 bankS49 bankS76 palmeE76',Suite:'doppelbettE63 sofaS27 regalS72 schrankN76 badW77',
 Dachgarten:'skibankE36 skibankS74 tanneS29 tanneN69',Kameraplatz:'kofferS74 kameraS34'
}
gruppen[9]={
 Dorfplatz:'tanne 26 62 N;skibank 26 72 N;kiosk 71 24 S;skistand 73 34 S;skistand 78 34 S',
 Gasthaus:'tischreihe 23 32 N;tischreihe 34 32 N;tischreihe 67 32 N;tischreihe 78 32 N;tischreihe 23 68 S;tischreihe 34 68 S;tischreihe 67 68 S;tischreihe 78 68 S',
 Skiverleih:'skistand 23 22 S;skistand 30 22 S;skistand 37 22 S;skibank 31 29 N;skistand 63 76 N;skistand 70 76 N;skistand 77 76 N;skibank 70 68 S;tresen 25 69 N',
 Talstation:'bank 23 69 S;bank 34 69 S;bank 69 26 N;bank 78 26 N;koffer 75 73 N',
 Pistenwerk:'motor 24 29 N;kabel 36 29 N;kabel 73 74 N',Bergstation:'bank 27 23 S;bank 34 23 S;bank 69 74 N;bank 76 74 N',
 Hotelbar:'tisch 23 24 N;stuhl 16 24 W;stuhl 30 24 E',Frühstück:'tischreihe 69 71 S',
 Terrasse:'tisch 74 35 S;stuhl 82 35 W;stuhl 66 35 E',Dachgarten:'tischreihe 76 34 S;tischreihe 22 69 N'
}
objekte[10]={
 Wetterhütte:'pultS33 steuerE76 spindW24',Waldrand:'tanneW19 tanneW39 tanneS76 tanneN81',
 Westhangar:'werkbankN23 werkbankN67 spindE28 reifenS73 kisteS34 motorE67 rohrW79',
 Werkbucht:'spindS23 spindS29 werkbankE78 werkbankN36 kisteW69 reifenN71',Leiterhaus:'kastenN28',
 Ruheraum:'sofaN32 regalN78 uhrE74 tischS75',Waschraum:'badN30 maschineE71 waescheS24',Spinde:'spindW32 spindW61 spindE26',
 Prüfplatz:'werkbankS37 steuerW29',Fernstation:'fernS24 kofferW76 fernS75 kofferE76',Hoftreppe:'spindS39',
 Rollweg:'reifenN23 kisteS64',Südhof:'fassN31 sandS71 sandE34',Tankhof:'treibstoffS71 treibstoffS82 kastenW37 fassN36',
 Begleitgarage:'reifenS73 werkbankW78',Nordhalle:'werkbankW32 reifenN27 spindE18 werkbankS31 kofferS78'
}
gruppen[10]={
 Westhangar:'container 16 24 W;container 21 24 W;motor 32 21 E;werkbank 32 26 W;kabel 67 23 N;kabel 70 23 N;palette 79 27 N;auto 22 71 N;auto 28 71 N;werkbank 35 75 S;motor 71 74 N;werkbank 73 68 W;reifen 69 74 N;palette 82 76 W',
 Werkbucht:'motor 27 71 W;turbinen 72 26 N;werkbank 23 23 N;wagen 65 74 N',
 // Das Säulenpaar steht westlich der Zufahrten von Hofbus und Versorgungshof.
 Tankhof:'fass 21 28 N;fass 24 28 N;fass 21 33 N;fass 24 33 N;treibstoff 30 75 N;treibstoff 36 75 N',
 Nordhalle:'container 21 26 W;container 27 26 W;palette 67 24 N;palette 72 24 N;palette 77 24 N;auto 77 71 N;motor 29 68 N;werkbank 34 68 E;reifen 21 68 W;reifen 23 68 W'
}
objekte[11]={
 Portierloge:'pultW34 aktenN66 uhrS27',Reifentreppe:'reifenW31 reifenW38 reifenW45 spindS73',
 Personalgang:'bankS23 bankS70 spindN38 spindN42 spindN66 spindN70',Prüfstand:'steuerN26 motorN75 werkbankE24',
 Umkleide:'spindN18 spindN27 spindN36 spindN64 spindN73 spindN82 bankS63 bankS32',
 Werkzeug:'regalW23 regalW35 werkbankE26 spindS69',Montage:'werkbankS32 werkbankS72 rohrN77 motorE77',
 Prüfbühne:'steuerS27 kastenE34 rohrE73 kabelN27',Waschplatz:'fassS72 kisteS26',Pausenraum:'sofaW21 tischN74 kuecheS39 uhrE66',
 Kulissenbau:'kulisseN26 kulisseN36 werkbankW78 buehneE27 stangeS31 kofferS76',
 Requisite:'regalN26 stangeS72 kofferS26 kofferE37 kulisseW67',Laderampe:'paletteN29 kisteS76'
}
gruppen[11]={
 Umkleide:'bank 28 28 N;bank 73 28 N;bank 28 73 S;bank 73 73 S',Werkzeug:'werkbank 73 69 N;kabel 26 71 N',
 Prüfstand:'motor 31 27 N;steuer 72 28 W',Montage:'turbinen 26 24 N;motor 72 72 W;werkbank 31 77 N',
 Pausenraum:'tischreihe 24 71 N;tischreihe 74 29 S',Kulissenbau:'buehne 26 26 N;kamera 26 38 S;stange 67 26 N;kulisse 76 26 N;koffer 31 68 E;koffer 36 68 E;kulisse 71 73 W;kulisse 71 84 W;palette 23 72 E',
 Requisite:'stange 29 29 E;stange 29 39 E;koffer 72 73 W;koffer 79 73 E'
}
objekte[12]={
 Aareufer:'bankN28 veloS75',Setzerei:'presseS24 rollenN26 bandN69 regalS76',
 Zeitungsbüro:'regalW31 aktenW69 pultS26 pultS36 pultS69 uhrE24 fernN76',Lauben:'bankS32 bankS68 brotN27 kioskN67',
 Marktgasse:'kioskS19 kioskS26 kioskS70 kioskS78 blumenN72 telefonE32',Passage:'regalW22 kioskE73 brotW72',
 Café:'tresenN26 kuecheW28 brotN72 regalS76',Dachatelier:'kameraS73 pultE72 fernN66 kofferN29 kofferW72',
 Pförtnerraum:'pultN32 schrankW72',Innenhof:'bankS71 veloS27 veloS36 blumenN36 palmeE27',
 Kulissen:'kulisseW34 stangeN71 kameraS73 kofferS26',Bühne:'kulisseS26 kameraN67 kofferE76',
 Seitensteg:'stangeS66 kofferN71',Hofeingang:'bankW32 kofferS72',Bildtechnik:'fernS27 fernS46 steuerW37 kofferE72',
 Projektorgang:'kastenN32 steuerS56',Publikumsfoyer:'tresenW73 fernN73 palmeN24 bankS29 bankS68 bankS78',
 Schaltraum:'steuerW26 steuerW72 fernN73 kabelE32 aktenS76',Fernsehwagen:'kofferS28 kabelS72 kameraE26',
 Dachterrasse:'blumenN23 blumenN68 bankE27 blumenE79 bankS23 kameraS75'
}
gruppen[12]={
 Setzerei:'rollen 24 24 S;rollen 31 24 S;presse 67 26 S;band 67 35 S;palette 73 73 N',
 Zeitungsbüro:'pult 26 23 S;pult 35 23 S;pult 65 23 S;pult 74 23 S;pult 26 69 N;pult 35 69 N;akten 73 67 W',
 Lauben:'pfeiler 16 19 N;pfeiler 28 19 N;pfeiler 40 19 N;pfeiler 60 19 N;pfeiler 72 19 N;pfeiler 84 19 N;pfeiler 16 81 N;pfeiler 28 81 N;pfeiler 40 81 N;pfeiler 60 81 N;pfeiler 72 81 N;pfeiler 84 81 N',
 Marktgasse:'brunnen 31 27 N;kiosk 27 72 N;kiosk 34 72 N;kiosk 64 26 S;kiosk 71 26 S;bank 68 67 N;blumen 68 73 N',
 Café:'tischreihe 26 28 N;tischreihe 74 28 N;tischreihe 26 72 S;tischreihe 74 72 S',
 Dachatelier:'mischpult 23 29 N;kamera 28 34 S;stange 73 74 S;kulisse 73 67 N',Innenhof:'brunnen 73 32 N;bank 21 71 S;blumen 21 76 S',
 Bühne:'buehne 28 22 N;kamera 24 77 S;kamera 36 77 S;kulisse 76 25 N',
 Bildtechnik:'mischpult 27 26 N;mischpult 71 73 S',Publikumsfoyer:'tresen 23 29 N;tresen 34 29 N;bank 74 32 S;bank 74 68 N;palme 69 32 N;palme 69 68 N',
 Schaltraum:'mischpult 31 28 N;mischpult 67 69 S;fern 69 78 S',Dachterrasse:'kamera 64 31 W;koffer 69 31 N'
}
