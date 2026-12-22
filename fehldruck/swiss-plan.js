import {sonnrain} from './swiss-adlerauge-karte.js'
import {talPlan} from './swiss-adlerauge-talplan.js'
import {oberalpPlan} from './swiss-oberalp.js'
import {schattenriedBau} from './swiss-schattenried-bau.js'
import {schattenriedAblagen} from './swiss-schattenried-funde.js'
import {mietshaus,strassenzug} from './swiss-zuerich.js'
import {uferplan} from './swiss-luzern.js'
import {reduitAblagen} from './swiss-reduit-funde.js'
import {festungswege} from './swiss-reduit-wege.js'
import {villa} from './swiss-villa.js'
import {kloten} from './swiss-kloten.js'
import {mittelland} from './swiss-mittelland.js'
// Handgesetzte Ortspläne. P(Name, Ost, Süd, Höhe, Abschnitt, Breite, Tiefe, innen).
// Die Achsen der Hallen schneiden ihre eigenen Tore. K setzt einen Atlas-Grundriss ein.
export function entwurf(m,b){
 const {P,K,W,L,A,R,Z,N,solid}=b
 m.konvoi={}
 // Die bisherige Stützpunktfolge bleibt für laufende Kontrollpunkte
 // unverändert erhalten, einschliesslich ihrer Ortsnamen und Kartengrenzen.
 const tiefflug=(kurve,ab)=>{
  const alt=m.altflug=m.routes.heli
  m.routes.heli=[alt[0],...kurve.map(([x,y,z],j)=>({x,y,z,phase:alt[0].phase+Number(j>=ab)})),alt.at(-1)]
 }
 const f=(id,names,w=10,kind='road')=>m.konvoi[id]=L(names,w,kind)
 const gang=(names,w=6)=>L(names,w,'walk'),stiege=(names,w=3.4)=>L(names,w,'stairs')
 const haus=(name,x,z,y,ph,w,d,h=4.2)=>P(name,x,z,y,ph,w,d,true,null,h)
 const hof=(name,x,z,y,ph,w=16,d=14)=>P(name,x,z,y,ph,w,d)
 const loge=(name,x,z,y,ph,via)=>{
  const r=haus(name,x,z,y,ph,8,7)
  W(name,via,3.4)
  r.entry=1.84
  return r
 }
 switch(m.n){
 case 1:{
  mietshaus(m,b)
  haus('Tiefgarage',-57,128,0,3,50,34,5)
  P('Parkfelder',-24,128,0,3);P('Einfahrt',-99,128,0,3);hof('Seitenstrasse',-137,128,0,3,21,12)
  P('Garagenrampe',-57,172,4,3);P('Vorplatz',-23,172,4,3)
  P('Hofeinfahrt',-24,95,0,2)
  gang('Gemeinschaftshof|Hofeinfahrt|Parkfelder|Tiefgarage',8)
  P('Rampenkopf',-57,171.4,4,3)
  L('Seitenstrasse|Einfahrt|Tiefgarage|Rampenkopf|Garagenrampe|Vorplatz',11,'road')
  haus('Einkaufshalle',18,127,0,4,32,22,5);hof('Tramhalt',22,172,4,4,31,19)
  hof('Marktplatz',93,145,4,4,43,36);haus('Café',92,110,4,4,18,15);P('Marktgasse',58,127,4,4)
  P('Durchfahrt',18,160.5,4,4);P('Haltekante',32,164,4,4)
  P('Gleisbogen',59,166,4,4);P('Marktecke',76,151,4,4)
  gang('Parkfelder|Einkaufshalle|Marktgasse|Marktplatz',8)
  gang('Einkaufshalle|Durchfahrt',11)
  gang('Durchfahrt|Haltekante',4)
  gang('Vorplatz|Tramhalt',10)
  gang('Marktplatz|Café',7)
  haus('Arkaden',143,145,4,4,39,14,5);haus('Ladenpassage',143,199,4,4,21,34)
  loge('Backstube',143,226,4,4,'Ladenpassage')
  haus('Versand',184,199,4,5,29,22,6);haus('Papierlager',184,244,4,5,25,19,6)
  hof('Lieferbucht',184,157,4,5,26,20);P('Ladebüro',184,130,4,5)
  haus('Sanitätsraum',184,222,4,5,16,16)
  gang('Marktplatz|Arkaden|Ladenpassage|Versand|Sanitätsraum|Papierlager',8)
  f('R2','Ladebüro|Lieferbucht');gang('Lieferbucht|Versand',7)
  haus('Drucksaal',225,248,4,5,41,32,8);P('Rollenbahn',225,199,4,5)
  P('Tramquerung',32,172,4,4);P('Südtrottoir',32,183.5,4,4)
  P('Hofdurchfahrt',43,195,4,5);P('Hallentor',46,211,4,5)
  P('Werkplatz',46,245,4,5);P('Gewerbehof',93,245,4,5)
  P('Anlieferung',147,245,4,5);P('Torstütze',164,242.5,4,5);P('Seiteneingang',171.5,244,4,5)
  gang('Haltekante|Tramquerung|Gleisbogen|Marktecke|Marktplatz',5)
  gang('Tramhalt|Tramquerung|Südtrottoir|Hofdurchfahrt|Hallentor|Werkplatz|Gewerbehof|Anlieferung|Torstütze|Seiteneingang|Papierlager',4)
  gang('Versand|Rollenbahn|Drucksaal|Papierlager',8)
  P('Hofausgang',273,248,4,6);hof('Lieferhof',302,300,4,6,47,33)
  P('Laderampe',254,248,4,6);P('Personaltür',245.5,255.8,4,6)
  L('Drucksaal|Laderampe|Hofausgang|Lieferhof',8,'road')
  P('Maschinengang',239.5,248,4,5);P('Personalausgang',241,255.8,4,5)
  gang('Drucksaal|Maschinengang|Personalausgang|Personaltür|Laderampe',1.6)
  strassenzug(m,b)
  Z('Wohnküche','Lieferhof','Wohnküche|Diele|Stockflur|Treppe 3. OG|Briefkästen|Gemeinschaftshof|Tiefgarage|Garagenrampe|Tramhalt|Marktplatz|Arkaden|Ladenpassage|Versand|Rollenbahn|Drucksaal|Lieferhof',
   'Wohnküche|Garderobe|Hoftreppe|Spielhof|Gemeinschaftshof|Parkfelder|Einkaufshalle|Marktgasse|Marktplatz|Tramhalt|Tramquerung|Hofdurchfahrt|Hallentor|Gewerbehof|Seiteneingang|Papierlager|Drucksaal|Lieferhof')
  Object.assign(m.start,{x:2.46,z:3.37,yaw:.43,pitch:-.12})
  break
 }
 case 2:{
  const c=K(3,0,0,0,[['Gepäckabgang','a','W',4],['Tunnelmund','i','S',4],['Lagerzugang','d','W',4]],{h:6.6})
  A('Bandkurve',c.b);A('Sortierhalle',c.e)
  hof('Parkdeck',-268,-96,12,1,46,33);P('Aufzugskern',-211,-104,12,1)
  haus('Schalter',-174,-62,6,2,32,24,6);haus('Abflughalle',-113,-62,6,2,57,38,10)
  // Zwei Zuschauertribünen innerhalb der Hülle. Keine zusätzliche Fassadentür.
  for(const [seite,j] of [['Nord',-1],['Süd',1]]){
   const a=P('Galerie '+seite,-113,-62+14.91*j,9.62,2,53,6.8)
   const f=P('Antritt '+seite,-134,-62+9.54*j,6,2)
   const t=P('Podest '+seite,-120,-62+9.54*j,9.62,2)
   f.innenweg=true
   const westEnde=P('Treppenaustritt '+seite,-121.44,-62+9.54*j,9.62,2)
   const west=P('Schalterseite '+seite,-134,-62+4.96*j,6,2)
   west.innenweg=westEnde.innenweg=true
   W(west,f,3,'indoor');W(f,westEnde,2.88,'stairs');W(westEnde,t,2.88,'indoor')
   const e=P('Durchlass '+seite,-120,-62+14.91*j,9.62,2)
   W(t,e,2.89,'indoor');W(e,a,3,'indoor')
   // Zweiter Abgang zur Brückenseite. Die obere Plattform überbrückt
   // den Abstand zwischen der letzten Stufe und dem Glasgeländer.
   const ost=P('Osttreppe '+seite,-92,-62+9.54*j,6,2)
   const oben=P('Ostpodest '+seite,-106,-62+9.54*j,9.62,2)
   const tor=P('Ostzugang '+seite,-106,-62+14.91*j,9.62,2)
   const kurve=P('Brückenseite '+seite,-92,-62+5.1*j,6,2)
   const ostEnde=P('Ostaustritt '+seite,-104.56,-62+9.54*j,9.62,2)
   for(const v of [ost,oben,tor,kurve,ostEnde])v.innenweg=true
   W(a,tor,3,'indoor');W(tor,oben,2.89,'indoor');W(oben,ostEnde,2.88,'indoor');W(ostEnde,ost,2.88,'stairs')
   W(ost,kurve,2.89,'indoor')
   for(const u of [oben,t]){
    const r={name:u.name,phase:u.phase,x:u.x,y:u.y,z:-62+9.83*j,w:2.88,d:3.5}
    ;(m.podeste??=[]).push(r)
   }
  }
  loge('Reisebüro',-113,-93,6,2,'Abflughalle')
  haus('Fluggastbrücke',-64,-62,6,2,32,10,5);P('Bandzufuhr',-64,5.625,0,3,5,5)
  gang('Parkdeck|Aufzugskern',9);gang('Schalter|Abflughalle|Fluggastbrücke',10)
  P('Parktreppe',-268,22,0,1);haus('Ankunftshalle',-147,54,0,2,51,24,7)
  P('Zubringer',-180,-145,6,2);hof('Vorfahrt',-180,-93,6,2,18,17)
  f('R1','Zubringer|Vorfahrt');gang('Vorfahrt|Schalter')
  haus('Gepäcktunnel',46.125,87,0,3,14,50);P('Aussentreppe',91,87,0,3)
  hof('Standplatz',135,87,0,4,62,43);hof('Vorfeld',225,107,0,4,48,41)
  P('Flieger',180,87,0,4);P('Flügel',180,108,0,4);hof('Frachtannahme',225,157,0,4,30,19)
  gang('Tunnelmund|Gepäcktunnel|Aussentreppe|Standplatz',8);gang('Standplatz|Flieger|Vorfeld');gang('Flügel|Vorfeld')
  hof('Busgarage',240,54,0,4,31,22);f('R3','Busgarage|Vorfeld',13)
  P('Busausgang',249,63,0,4);P('Serviceweg',286,54,0,5);gang('Vorfeld|Busausgang|Serviceweg',6);haus('Hangarwerkstatt',286,125,0,5,24,29)
  haus('Frachthangar',286,197,0,5,61,46,12);hof('Schlepperhof',343,197,0,5,30,21)
  P('Seitentor',323,197,0,5);f('R2','Schlepperhof|Seitentor');gang('Seitentor|Frachthangar',7)
  haus('Fahrzeughalle',206,257,0,6,40,34,7)
  P('Ausfahrt R17',206,302,0,6)
  P('Zollschleuse',206,358,0,6)
  L('Fahrzeughalle|Ausfahrt R17|Zollschleuse',7,'road')
  P('Werkzeuggang',135,213,0,5);P('Kulisse',248,220,0,5)
  gang('Vorfeld|Frachtannahme',9);gang('Frachthangar|Kulisse',9)
  gang('Busgarage|Serviceweg|Hangarwerkstatt|Frachthangar');haus('Geräteausgabe',135,150,0,5,14,24,3.6)
  haus('Motorenprüfung',166,237,0,5,19,15,4.8)
  P('Vorfeldbogen',144,128,0,4)
  gang('Standplatz|Vorfeldbogen|Geräteausgabe|Werkzeuggang',5)
  gang('Flügel|Vorfeldbogen',4.4)
  haus('Schleusengang',-222,33,0,2,27,12)
  gang('Parktreppe|Schleusengang|Ankunftshalle',5)
  kloten(m,b)
  Z('Parkdeck','Fahrzeughalle','Parkdeck|Aufzugskern|Schalter|Abflughalle|Fluggastbrücke|Service B14|Bandzufuhr|Gepäckabgang|Abgang|Sortierband|Fahrspur|Gepäckzüge|Wartung|Gepäcktunnel|Standplatz|Flieger|Vorfeld|Busausgang|Serviceweg|Hangarwerkstatt|Frachthangar|Kulisse|Fahrzeughalle',
   'Parkdeck|Parktreppe|Ankunftshalle|Annahme West|Zwischenlager|Rücklauf|Gepäckzüge|Wartung|Gepäcktunnel|Standplatz|Vorfeldbogen|Geräteausgabe|Werkzeuggang|Motorenprüfung|Fahrzeughalle')
  break
 }
 case 3:{
  const c=K(3,2725.5,-3.75,0,[['Einfahrtsbogen','a','W',6],['Tor Werkstatt','k','E',4]],{outside:'aek',h:5})
  A('Rasthof',c.b);A('Reisebus',c.e);A('Tankstelle',c.a)
  for(const [name,x,z,y,ph] of [
   ['Parkrampe',0,0,0,1],['Vorsortierung',140,0,0,1],['Zubringer',380,-53,4,1],['Westkurve',592,-118,9,1],
   ['Viadukt',880,-95,12,1],['Tunnelportal',1200,42,10,2],['Röhre',1550,191,9,2],['Galerie',1890,178,7,2],
   ['Ausfahrt',2130,82,2,2],['Uferstrasse',2340,12,0,2],['Leuchttafel',2570,0,0,2],['Halten',2716,0,0,3],
   ['Uferkehre',830,138,1,2],['Uferkurve',1385,364,0,2],['Seemauer',2000,220,0,2],['Querstrasse',1168,-26,10.26,2],
   ['Werkhof',3000,0,0,5],['Ausfahrt Süd',3180,0,0,6],['Landstrasse',3450,-130,5,6],['Milchhof',3770,-190,8,6],
   ['Dorfplatz',4100,-110,6,6],['Feldkurve',4460,60,4,6],['Obstgarten',3820,84,6,6],['Waldrand',4730,60,4,6]]){
   const park=['Halten','Werkhof','Waldrand'].includes(name)
   P(name,x,z,y,ph,park?26:0,park?28:0)
  }
  R('car1','Parkrampe|Vorsortierung|Zubringer|Westkurve|Viadukt|Tunnelportal|Röhre|Galerie|Ausfahrt|Uferstrasse|Leuchttafel|Halten',21)
  for(const w of m.ways)if(['Tunnelportal','Röhre'].includes(w.a.name))w.kind='tunnel'
  L('Zubringer|Uferkehre|Uferkurve|Seemauer|Uferstrasse',18,'road')
  P('Vorfahrt',1158,12,10.28,2)
  P('Einfädelspur',1168,23,10.21,2)
  f('R1','Querstrasse|Vorfahrt|Einfädelspur',12)
  // Die letzten 37 m von R1 liegen vollständig auf der Viaduktdecke.
  // Nur Graphverbindung wie bei anderen Wegen auf einer bestehenden Platte,
  // sonst stehen zusätzliche Leitpfosten mitten auf der Durchfahrt.
  W('Einfädelspur','Tunnelportal',7,'indoor')
  m.konvoi.R1.push({x:1201,y:10,z:36.5},{x:1308,y:9.69,z:82})
  gang('Halten|Einfahrtsbogen',7)
  P('Hebebühnen',2787,16.5,0,4);haus('Servicehalle',2839,16.5,0,4,47,33,8)
  P('Waschplatz',2839,88,0,4);P('Werkgrube',2787,87,0,4)
  P('Anlieferung',2932,88,0,5);P('Tor',2990,52,0,5)
  gang('Tor Werkstatt|Hebebühnen|Servicehalle|Waschplatz|Anlieferung|Tor|Werkhof',10)
  haus('Reifendienst',2787,56,0,4,16,20,5.6)
  gang('Hebebühnen|Reifendienst|Werkgrube|Waschplatz',5)
  // Zu Fuss führt auch die Umfahrung erst am Betrieb vorbei und dann zum Werkhof.
  P('Aussenring',2730,-67,0,3);P('Nordtor',3000,-67,0,4)
  L('Halten|Aussenring|Nordtor|Werkhof',13,'road')
  R('car2','Werkhof|Ausfahrt Süd|Landstrasse|Milchhof|Dorfplatz|Feldkurve|Waldrand',22)
  // Zwischen den Baumreihen verengt sich der Weg an der Mosterei.
  // Die Höhen schliessen an die beiden bisherigen Steigungen an.
  P('Mosterei',3789,76,5.71,6);P('Obstreihe',3851,79,5.903,6)
  L('Ausfahrt Süd|Mosterei',16,'road')
  L('Mosterei|Obstgarten|Obstreihe',13,'road')
  L('Obstreihe|Feldkurve',16,'road')
  const spur=p=>({x:p.x,y:p.y,z:p.z+4,phase:p.phase})
  // Der zweite Wagen nimmt am Zubringer die Seeseite. Erst hinter der
  // Seemauer trifft seine Spur wieder auf diejenige des schwarzen Wagens.
  m.konvoi.verfolger=['Zubringer','Uferkehre','Uferkurve','Seemauer','Uferstrasse','Leuchttafel'].map(k=>({...N[k],z:N[k].z-4.2}))
  m.konvoi.verfolger.push({x:2658,y:0,z:-5.6})
  // Der schwarze Wagen bleibt auf der Umfahrung des Rasthofs. Am zweiten
  // Anschluss sieht Martin denselben Wagen wieder, sofern er ihn nicht aufhielt.
  m.konvoi.kolonne=[...m.routes.car1.slice(4,-1).map(spur),{x:2711.9,y:0,z:-3.52},{x:2716,y:0,z:-5.82},
   {x:2719,y:0,z:-15},N.Aussenring,N.Nordtor,{x:3001,y:0,z:-27},
   {x:3005,y:0,z:4},{x:3179,y:0,z:4},{x:3286,y:1.94,z:-46}]
  m.konvoi.vorhut=[spur(N.Landstrasse),{x:3710,y:7.4375,z:-174.75},
   {x:3761,y:7.916,z:-192.4},{x:3770,y:8,z:-194.2},{x:4081,y:6.116,z:-118.8},
   {x:4100,y:6,z:-113.7},{x:4117,y:5.906,z:-105.9},{x:4460,y:4,z:55.7},
   {x:4711,y:4,z:55.7},{x:4723,y:4,z:51.9}]
  Z('Parkrampe','Waldrand','Parkrampe|Halten|Parkfelder|Windfang|Gastraum|Lieferflur|Lieferhof|Servicehalle|Waschplatz|Werkhof|Waldrand',
   'Parkrampe|Halten|Parkfelder|Busbucht|Gastraum|Küche|Lieferhof|Werkgrube|Waschplatz|Werkhof|Waldrand')
  m.routes.ufer=['Parkrampe','Vorsortierung','Zubringer','Uferkehre','Uferkurve','Seemauer','Uferstrasse','Leuchttafel','Halten'].map(k=>N[k])
  m.mittelland=mittelland
  m.routes.obst=['Werkhof','Ausfahrt Süd','Mosterei','Obstgarten','Obstreihe','Feldkurve','Waldrand'].map(k=>N[k])
  break
 }
 case 4:{
  const ug=K(2,0,0,0,[['Garagentor','e','W',4.8],['Kellertreppe','d','N',3.9],['Kellerstiege','a','N',4.8],['Garten unten','i','E',2.8]],{h:3.85})
  const eg=K(3,0,0,4,[['Entréestiege','a','N',4.8],['Küchenstiege','d','N',3.9],['Garten oben','j','E',3.4],['Terrassentür','h','S']],{h:3.85,outside:'h'})
  const og=K(4,0,0,8,[['Familienstiege','a','N',4.8],['Dachstiege','d','N',3.9]],{h:3.85})
  const dg=K(5,0,0,12,[['Studioaufgang','d','N',3.9],['Dachausgang','j','E']],{h:3.9})
  A('Haupttreppe',eg.a);A('Diensttreppe',eg.d);A('Gartenstiege',eg.j);A('OG · Galerie',og.e);A('Schnittplatz',dg.b);A('Aufnahmestudio',dg.g)
  function wende(a,b,x,y,n){
   const p=P('Antritt '+n,x-1.12,-2,y,N[a].phase),q=P('Podest '+n,x-1.12,-9.4,y+2,N[a].phase)
   const r=P('Kehre '+n,x+1.12,-9.4,y+2,N[b].phase),u=P('Austritt '+n,x+1.12,-2,y+4,N[b].phase)
   stiege([a,p,q,r,u,b],1.96)
  }
  wende('Kellerstiege','Entréestiege',3,0,1);wende('Entréestiege','Familienstiege',3,4,2)
  wende('Kellertreppe','Küchenstiege',21.5,0,3);wende('Küchenstiege','Dachstiege',21.5,4,4);wende('Dachstiege','Studioaufgang',21.5,8,5)
  hof('Waldtor',-56,-41,4,1,11,10);P('Garagenrampe',-21,-32,4,1);P('Kieskurve',-21,10.5,0,1)
  L('Waldtor|Garagenrampe|Kieskurve|Garagentor',6,'road')
  P('Heckenweg',-17,-61,4,1);P('Seitentor',34,-61,4,1);hof('Gästeplatz',47,-18,0,1)
  hof('Rosengarten',-48,-4,4,1);hof('Pergola',-48,40,4,1)
  loge('Pförtnerloge',64,-18,0,1,'Gästeplatz')
  gang('Waldtor|Heckenweg|Seitentor|Gästeplatz',4);gang('Waldtor|Rosengarten|Pergola',5)
  P('Gartenweg',47,13.5,0,2);P('Gartenkehre',32,13.5,0,2);P('Gartenabsatz',32,26,4,3)
  gang('Gästeplatz|Gartenweg|Gartenkehre|Garten unten',4);stiege('Gartenkehre|Gartenabsatz|Garten oben',2.5)
  P('Aussenpodest',40,14,12,6);P('Seeabsatz',40,40,4,6);hof('Poolrand',2,40,4,6,21,12)
  P('Seeweg',6,63,0,6);loge('Bootshaus',23,63,0,6,'Seeweg')
  hof('Badesteg',-11,86,0,6,10,21)
  gang('Terrassentür|Poolrand|Pergola',5);gang('Dachausgang|Aussenpodest',3)
  stiege('Aussenpodest|Seeabsatz|Seeweg',3);gang('Poolrand|Seeweg|Badesteg',5)
  Z('Waldtor','Badesteg','Waldtor|Garagenrampe|Doppelgarage|Waschraum|Kellertreppe|Wohnküche|Esszimmer|Entrée|Haupttreppe|Galerie|Bibliothek|Dachflur|Aufnahmeraum|Dachflur|Studioaufgang|Dachstiege|Galerie|Haupttreppe|Wohnzimmer|Terrasse|Poolrand|Seeweg|Badesteg',
    'Waldtor|Heckenweg|Gästeplatz|Garten unten|Garten oben|Wintergarten|Diensttreppe|Dachflur|Schnitt|Regie|Seitengang|Aussentreppe|Badesteg')
  villa(m,b)
  break
 }
 case 5:{
  const r=K(4,0,0,4,[['Marktstiege','a','N',5],['Zollweg','f','E',8],['Kaistiege','i','S',6],['Torbogen','g','W',8]],{outside:'abcdefghi'})
  // Der untere Kai folgt dem Fluss. Von der Bäckergasse sieht man die zweite Zufahrt.
  hof('Bootssteg',-236,-120,0,1,10,21);P('Anleger',-229,-109,0,1);P('Flussufer',-200,-109,4,1)
  haus('Arkaden',-164,-109,4,1,41,17,5);haus('Bäckergasse',-150,-46,4,1,39,14)
  hof('Kornmarkt',-100,-94,4,2,45,32);P('Laubengang',-100,-154,4,2)
  haus('Alte Markthalle',-24,-154,4,3,51,37,7);loge('Kühlraum',-24,-187,4,3,'Alte Markthalle')
  P('Laderampe',38,-154,4,3);P('Ufergang',38,-81,0,3);hof('Kopfsteinplatz',7,-42,4,3,34,24)
  gang('Bootssteg|Anleger')
  gang('Flussufer|Arkaden|Kornmarkt|Laubengang|Alte Markthalle|Laderampe',8)
  gang('Flussufer|Bäckergasse|Kornmarkt');hof('Backhof',-114,-34,4,2,16,11)
  haus('Gewölbe',-87,-40,4,2,22,8,3.55)
  hof('Kleinmarkt',-51,-44,4,3,20,17)
  gang('Bäckergasse|Backhof|Gewölbe|Kleinmarkt|Kopfsteinplatz',4)
  gang('Backhof|Kornmarkt',3.6)
  loge('Materialraum',-12,-65,4,3,'Kopfsteinplatz')
  P('Busrondell',-197,-150,4,1);P('Haltekante',-164,-150,4,1)
  f('R1','Busrondell|Haltekante');gang('Haltekante|Arkaden')
  hof('Abschlepphof',-65,27,4,4,35,16);P('Rangierfeld',7,27,4,4)
  f('R3','Abschlepphof|Torbogen|Rangierfeld|Brückenkopf',9)
  haus('Zollhalle',89,16,4,5,37,24,5.6);P('Perrondach',89,72,4,5)
  P('Schiffskai',41,79,0,5);P('Promenade',89,116,4,6)
  hof('Hangarrampe',139,116,4,6);haus('Seehangar',186,116,4,6,45,38,9)
  gang('Zollweg|Zollhalle|Perrondach|Promenade|Hangarrampe|Seehangar',9)
  uferplan(m,b)
  loge('Kiosk',111,72,4,6,'Perrondach')
  A('Ufertreppe Brücke',r.c);A('Ufertreppe','Anleger')
  Z('Bootssteg','Seehangar','Bootssteg|Arkaden|Kornmarkt|Laubengang|Alte Markthalle|Laderampe|Ufergang|Kopfsteinplatz|Brückenbogen|Bildwagen|Kehrplatz|Zollhalle|Perrondach|Promenade|Hangarrampe|Seehangar',
   'Bootssteg|Bäckergasse|Kornmarkt|Backhof|Gewölbe|Kleinmarkt|Kopfsteinplatz|Hallenstiege|Bildwagen|Brückenkopf|Kaiweg|Schiffskai|Hangarrampe|Seehangar')
  break
 }
 case 6:{
  const r=K(5,2900,-7.5,0,[['Werkportal','a','W',5],['Hofauslass','i','E',6]],{h:9.5})
  A('Werfthalle',r.e)
  haus('Flughalle',-104,0,0,1,44,32,12.2);haus('Flugstand',-61,-44,6,1,20,13)
  hof('Startfeld',-22,0,0,1,26,35);hof('Seeausflug',0,0,0,2,19,21)
  gang('Flughalle|Startfeld|Seeausflug',10);stiege('Flughalle|Flugstand|Startfeld',4)
  for(const [name,x,z,y,ph] of [
   ['Steigflug',50,-6,22,2],['Stadtseite',316,-160,77,2],['Querkurs Nord',754,-402,103,2],['Felsnase',1286,-366,116,2],
   ['Kap',1650,-134,147,2],['Felswand',1740,280,130,3],['Bucht',2180,512,93,3],['Querkurs',2770,460,78,3],
   ['Hafenkurve',3140,176,93,3],['Landekurve',3080,-164,70,3],['Anflug',2815,-75,24,3]])P(name,x,z,y,ph)
  hof('Landefeld',2800,0,0,4,35,29)
  R('heli','Seeausflug|Steigflug|Stadtseite|Querkurs Nord|Felsnase|Kap|Felswand|Bucht|Querkurs|Hafenkurve|Landekurve|Anflug|Landefeld',2,'air')
  tiefflug([[52,13,-2],[242,19,-1],[471,14,22],[709,14,28],[998,14,11],[1224,18,-11],
   [1397,36,-63],[1535,32,-56],[1656,21,27],[1834,15,141],[2010,16,159],[2230,14,120],
   [2480,17,57],[2630,19,6],[2756,10,5]],8)
  P('Bootshaus',230,103,0,2);P('Schilfufer',482,30,0,2);P('Bootsbucht',685,-382,0,2);P('Seearm',1190,160,0,2)
  P('Steilufer',1860,-100,0,3);P('Hafenbecken',2470,253,0,3);P('See',1090,-38,0,2)
  P('Fährrampe',2580,32,0,3);hof('Kaimauer',2783,32,0,4,29,18)
  f('R1','Bootshaus|Schilfufer|Seearm|See',10,'water')
  f('R2','Fährrampe|Kaimauer',9,'water')
  // Die Konvoirouten brauchen keine zusätzlichen Wasserstreifen über dem See.
  for(const w of m.ways)if(w.kind==='water')w.nurWeg=true
  // Ein fahrender Kutter im ersten Schwenkbereich, ein zweiter Bug hinter
  // dem Kap und die Einfahrt zwischen den beiden Pollerreihen am Slip.
  const boje=(x,z)=>({x,y:0,z})
  P('Fahrwassertonne',2160,660,0,3)
  m.konvoi.boot1=[N.Bootsbucht,boje(670,-121),boje(688,51),boje(822,56),boje(898,136),N.Seearm]
  m.konvoi.boot2=[N.Schilfufer,boje(773,73),boje(1046,33),boje(1208,28),boje(1290,59),boje(1260,157)]
  m.konvoi.boot3=[N.Hafenbecken,boje(2160,232),boje(1760,136),boje(1662,117),boje(1802,160),
   boje(2015,183),boje(2230,146),boje(2460,92),boje(2613,56),boje(2720,42.52),boje(2775,42.52)]
  // Die drei bisherigen massiven Kerne der Felsnase bleiben erhalten.
  solid('sflug',1440,44,75,136,110,90)
  solid('sflug',1462,33,189,116,82,98)
  solid('sflug',1506,11,310,96,39,153)
  // Dünne Querschnitte verbinden die drei alten Kerne mit dem Ufer.
  // Zeichner und Schussabfrage benutzen dieselbe abgebrochene Vorderkante.
  m.kap=[[1336,134,3],[1345,103,18],[1352,92,33],[1358,56,61],[1367,47,80],
   [1372,27,101],[1385,26,105],[1390,22,110],[1403,19,109],[1417,23,121],
   [1427,23,113],[1439,14,132],[1456,11,128],[1467,18,116],[1478,20,122],
   [1489,27,112],[1508,29,100],[1515,53,80],[1519,81,46],[1532,105,28],[1541,141,4]]
  for(let j=1;j<m.kap.length;j++){
   const [a,z,h]=m.kap[j-1],[b,Z,H]=m.kap[j]
   const n=Math.ceil(Math.max(b-a,Math.abs(Z-z),Math.abs(H-h))/1.6)
   for(let i=0;i<n;i++){
    const u=(i+.5)/n,v=z+(Z-z)*u,y=h+(H-h)*u
    solid('sflug',a+(b-a)*u,y/2,(v+168)/2,(b-a)/n,y,168-v,'concrete',{kap:true})
   }
  }
  hof('Aussentor',2842,0,0,4);P('Unterführung',2880,84,0,6);P('Werkstrasse',2978,84,0,6)
  loge('Schichtbüro',2880,112,0,6,'Unterführung')
  haus('Werkzeugraum',2983,27.5,0,5,20,19)
  hof('Transporthof',3054,84,0,6,50,29)
  gang('Kaimauer|Landefeld|Aussentor|Werkportal',8)
  haus('Tauwerk',2983,59,0,5,17,14,5.3)
  gang('Hofauslass|Werkzeugraum|Tauwerk|Werkstrasse|Transporthof',7)
  P('Verladeplatz',3043,97,0,6)
  // Der gedeckte Zulauf zählt zur Werft. Der Posten am selben Knoten
  // behält Phase 6 und damit seine Identität in bestehenden Spielständen.
  W('Aussentor',{...N.Unterführung,phase:5},12,'road')
  W('Unterführung','Werkstrasse',12,'road')
  // Der Fussweg in den Hof kreuzt die Fahrspur zum Verladeplatz ohne Leitpfosten.
  W('Werkstrasse','Transporthof',12,'walk')
  f('ufer','Aussentor|Unterführung|Werkstrasse|Verladeplatz',10)
  Z('Flughalle','Transporthof','Flughalle|Startfeld|Seeausflug|Aussentor|Stegaufgang|Hallensteg|Abstieg|Werkbank|Hoftor|Werkzeugraum|Transporthof',
    'Flughalle|Flugstand|Startfeld|Seeausflug|Aussentor|Unterführung|Transporthof')
  break
 }
 case 7:{
  const c=K(3,0,0,27,[['Talfenster','a','W',4],['Brüstung','i','E',5]],{h:8.7})
  A('Treppenturm',c.e);A('an der Werkbude vorbei',c.g)
  hof('Unteres Portal',-264,-24,1,1,22,18);hof('Bauhof',-207,67,6,1,29,24)
  P('Stollen',-115,67,12,2);haus('Strassengalerie',-176,-96,12,2,67,18,7)
  P('Gischt',-111,-96,15,2);P('Uferpfad',-71,3.75,20,2);P('Treppe',-24,3.75,27,3)
  L('Unteres Portal|Strassengalerie|Gischt|Uferpfad',11,'road')
  gang('Unteres Portal|Bauhof',7);L('Bauhof|Stollen|Uferpfad',5,'tunnel')
  stiege('Uferpfad|Treppe|Talfenster',4)
  P('Felsbank',60,16.875,36,4);hof('Steinbrücke',124,16.875,36,4,20,15)
  P('Kanzel',161,-25,42,4);hof('Kehre',154,61,42,4,23,16)
  P('Kurvenauslauf',148,52.5,42,4);hof('Parktasche',221,61,48,4,20,14)
  P('Talfahrt',210,61,48,4);P('Bremsstreifen',166,61,42,4)
  f('R2','Parktasche|Talfahrt|Bremsstreifen|Kehre',11)
  stiege('Brüstung|Felsbank',4);L('Felsbank|Steinbrücke',9,'bridge')
  haus('Obere Galerie',222,-25,51,5,40,15,6);P('Steig',253,-108,59,5);P('Felsweg',168,-92,47,5)
  P('Grat',277,-135,65,5);hof('Wendeplatz',340,-135,65,6,36,26)
  loge('Bauhütte',340,-157,65,6,'Wendeplatz');loge('Pförtnerhaus',405,-110,65,6,'Wendeplatz')
  hof('Festungstor',411,-135,65,6,25,22);gang('Pförtnerhaus|Festungstor')
  gang('Steinbrücke|Kanzel|Obere Galerie|Steig',7);hof('Messkanzel',222,-96,53,5,11,8)
  stiege('Kanzel|Felsweg|Messkanzel|Steig|Grat')
  stiege('Messkanzel|Obere Galerie',3.2)
  L('Steinbrücke|Kurvenauslauf|Kehre|Obere Galerie|Wendeplatz|Festungstor',12,'road');gang('Grat|Wendeplatz')
  P('Reuss',90,104,0,4);P('Fallbecken',90,-54,0,4);W('Reuss','Fallbecken',14,'water')
  Z('Unteres Portal','Festungstor','Unteres Portal|Strassengalerie|Gischt|Alte Strasse|Unterer Lauf|Treppenturm|Oberer Lauf|Brückenansatz|Steinbrücke|Kanzel|Obere Galerie|Steig|Grat|Wendeplatz|Festungstor',
    'Unteres Portal|Bauhof|Stollen|Alte Strasse|Materiallager|Mittelpodest|Felsgang|Brückenansatz|Steinbrücke|Kehre|Obere Galerie|Wendeplatz|Festungstor')
  break
 }
 case 8:{
  const r=K(4,0,0,0,[['Kabelschacht','g','W',4],['Schaltwarte','i','E',4]],{h:8.5})
  A('Maschinenhalle',r.e)
  haus('Fahrzeughalle',-287,-140,10,1,48,36,5.6);haus('Prüfstand',-212,-140,10,1,32,26,7)
  haus('Werkstatt',-287,-69,10,1,28,26,5);haus('Materialgang',-211,-69,10,2,28,13)
  haus('Kantine',-142,-115,10,2,39,29);haus('Druckschleuse',-142,-64,10,2,22,16)
  haus('Grossküche',-92,-64,10,2,28,26);loge('Fahrdienst',-142,-37,10,2,'Druckschleuse')
  haus('Schlaftrakt',-32,-64,10,3,30,23);loge('Unterkunft',-32,-86,10,3,'Schlaftrakt')
  haus('Sanität',6,-64,10,3,18,14);hof('Liftvorraum',6,-24,10,3,22,12)
  P('Servicetreppe',-82,27,4,4);P('Schachtende',-26,27,0,4)
  haus('Schichtausgabe',-181,-117,10,2,17,16,3.45)
  haus('Spülküche',-123,-88,10,2,13,14,3.4)
  haus('Wäscheausgabe',-62,-64,10,3,15,10,3.1)
  gang('Fahrzeughalle|Prüfstand|Schichtausgabe|Kantine|Druckschleuse|Grossküche|Wäscheausgabe|Schlaftrakt|Sanität|Liftvorraum',5)
  P('Geschirrrücklauf',-142,-105,10,2).innenweg=true
  ;(N.Kantine.sides??={}).S=[[-139,-134.9]]
  W('Kantine','Geschirrrücklauf',3,'indoor')
  ;(N.Spülküche.sides??={}).W=[[-95,-91.2]]
  gang('Geschirrrücklauf|Spülküche|Grossküche',3)
  gang('Fahrzeughalle|Werkstatt|Materialgang|Kantine')
  haus('Filterkammer',-194,-22,10,3,21,14,3.35)
  haus('Rückkühler',-162,-22,10,3,19,13,5)
  haus('Rohrschacht',-126,24,6,4,20,16,4.6)
  gang('Materialgang|Filterkammer|Rückkühler',4.4)
  gang('Fahrdienst|Rückkühler',2.8)
  gang('Schichtausgabe|Materialgang',4)
  haus('Regie',109,27,0,5,25,21);haus('Schnittplatz',109,-16,0,5,27,16)
  P('Nottreppe',65,-16,0,5);haus('Filmarchiv',151,-16,0,5,22,17)
  loge('Schichtzimmer',65,-38,0,5,'Nottreppe');P('Archivschwelle',166,-16,0,5);P('Abluft',188,-16,6,6)
  hof('Lastenlift',160,27,0,5,22,19);hof('Lift oben',160,27,12,6,21,17)
  hof('Bergportal',237,27,12,6,26,23)
  festungswege(m,b)
  reduitAblagen(m)
  gang('Regie|Lastenlift',7);gang('Schnittplatz|Filmarchiv')
  gang('Regie|Schnittplatz')
  R('lift','Lastenlift|Lift oben',3.5,'cable')
  gang('Lift oben|Bergportal',10)
  Z('Fahrzeughalle','Bergportal','Fahrzeughalle|Prüfstand|Kantine|Druckschleuse|Grossküche|Schlaftrakt|Sanität|Liftvorraum|Kabelgang|Montageweg|Maschinensaal|Schaltnische|Schaltgang|Regie|Lastenlift|Bergportal',
   'Fahrzeughalle|Werkstatt|Materialgang|Filterkammer|Rückkühler|Rohrschacht|Servicetreppe|Schachtende|Kabelgang|Pumpenraum|Wasserwerk|Wartungsbrücke|Abgang|Schaltgang|Nottreppe|Schnittplatz|Filmarchiv|Bergportal')
  break
 }
 case 9:{
  const r=K(4,469,-3.75,136,[['Hoteleingang','a','W',4],['Aufgang','c','N',4],['Terrassentür','h','S',4]],{h:6,outside:'h'})
  hof('Dorfplatz',-164,60,0,1,46,28);haus('Skiverleih',-106,13,0,1,27,19);haus('Gasthaus',-93,84,0,1,35,17)
  hof('Buskehre',-163,113,0,1);P('Skibus',-233,113,0,1)
  hof('Hinterhof',-164,-4,0,1);gang('Dorfplatz|Hinterhof|Skiverleih')
  f('R1','Skibus|Buskehre',10);gang('Buskehre|Gasthaus')
  haus('Talstation',-44,13,0,2,26,22,6);haus('Pistenwerk',-44,-27,0,2,28,16)
  hof('Talperron',0,0,0,2,20,13);hof('Bergperron',402,0,136,3,16,14)
  haus('Bergstation',435,0,136,3,31,18,6)
  loge('Betriebsraum',402,-23,136,3,'Bergperron')
  haus('Skikeller',-74,13,0,2,12,13,3.3)
  gang('Skiverleih|Skikeller|Talstation|Pistenwerk');hof('Posthalt',-128,77,0,1,15,10)
  gang('Dorfplatz|Posthalt|Gasthaus|Talstation|Talperron')
  R('gondel','Talperron|Bergperron',3,'cable')
  gang('Bergperron|Bergstation');L('Bergstation|Hoteleingang',6,'bridge')
  A('Hoteltreppe',r.c);A('Hotelsuite',r.i)
  P('Dachabsatz',499,-33,144,4);hof('Dachgarten',545,35,144,4,24,21)
  P('Terrassenstieg',485.5,48,144,4);hof('Helideck',560,-10,144,5,41,35)
  hof('Kameraplatz',579,-10,144,5,20,19)
  gang('Dachabsatz|Helideck|Kameraplatz',8)
  gang('Terrassenstieg|Dachgarten|Helideck',8)
  for(const [id,x,y,z,ph] of [
   ['Startkurve',610,177,-34,5],['Gipfel',731,257,-198,5],['Hotelkehre',974,280,-444,5],
   ['Sattel',1310,268,-331,5],['Gebirgskamm',1500,242,-74,6],['Talflug',1718,182,328,6],
   ['Talschleife',1980,175,550,6],['Waldkante',2440,106,289,6],['Seitenwind',2730,99,-198,6],
   ['Platzrunde',3000,84,-220,6],['Endanflug',2950,30,-42,6]])P(id,x,z,y,ph)
  hof('Flugplatzrand',2880,0,0,6,32,30);P('Pistenrand',1700,192,93,6);P('Schneefeld',1802,600,78,6)
  P('Raupenhalle',1450,45,91,6);hof('Landepiste',2150,60,21,6,76,24)
  R('heli','Kameraplatz|Startkurve|Gipfel|Hotelkehre|Sattel|Gebirgskamm|Talflug|Talschleife|Waldkante|Seitenwind|Platzrunde|Endanflug|Flugplatzrand',2,'air')
  tiefflug([[612,177,-50],[732,216,-211],[849,238,-362],[965,252,-419],[1084,232,-365],
   [1192,208,-212],[1314,184,-111],[1540,127,5],[1716,111,170],[1718,102,401],[1827,95,528],
   [2068,90,623],[2330,63,524],[2652,35,304],[2772,24,108],[2840,12,32]],7)
  // Der südliche Pistenbogen bleibt vom Seitensitz erreichbar. Die Raupe
  // fährt die ganze Strecke bis zur Abzweigung unterhalb der Landepiste.
  for(const [name,x,z,y] of [['Schneeband',1825,528,85],['Schussfahrt',2076,662,69],['Waldweg Ost',2350,546,48],
    ['Schneise',2668,325,19],['Räumspur',2796,120,5],['Wendebucht',2840,6,0]])P(name,x,z,y,6)
  f('raupe1','Pistenrand|Schneeband|Schussfahrt|Waldweg Ost|Schneise|Räumspur|Wendebucht',15,'piste')
  P('Sprungschanze',1680,337,91,6);P('Skikurve',1720,505,83,6)
  f('raupe2','Raupenhalle|Pistenrand|Sprungschanze|Skikurve|Schneefeld',13,'piste')
  W('Wendebucht','Flugplatzrand',12,'piste')
  // Die abgelegene Startfläche der Luftreserve hat eine Verbindung
  // zur Räumspur. Der Helikopter bleibt auf seinem eigenen Flugauftrag.
  P('Pistenkontrolle',2234,391,37,6);P('Rettungskehre',2263,208,28,6)
  L('Waldweg Ost|Pistenkontrolle|Rettungskehre|Landepiste',8,'piste')
  const luft=(x,y,z)=>({x,y,z})
  m.konvoi.leitung=[N.Helideck,luft(647,177,-50),luft(746,221,-204),luft(842,222,-213),
   luft(960,222,-172),luft(1091,212,-187),luft(1232,199,-128),luft(1452,148,-12),luft(1631,152,190),
   luft(1804,154,354),luft(2065,134,367),luft(2470,142,270),luft(2692,82,61)]
  m.konvoi.R3=[N.Landepiste,luft(2150,119,60),luft(1950,146,272),luft(1705,113,384),
   luft(1788,101,538),luft(2035,88,663),luft(2360,68,545),luft(2680,39,319),luft(2851,25,83)]
  // Der Felssporn liegt zwischen den Flugbahnen. Auf beiden Seiten des
  // Grates bleibt die Linie zum jeweils anderen Helikopter wieder frei.
  solid('sflug',965,127,-292,118,330,61)
  solid('sflug',1279,70,103,160,163,136)
  solid('sflug',1452,49,373,171,126,133)
  solid('sflug',1860,24,67,174,68,101)
  oberalpPlan(m,b)
  Z('Dorfplatz','Flugplatzrand','Dorfplatz|Skiverleih|Talstation|Talperron|Bergstation|Glasgang|Empfang|Hotelbar|Terrasse|Dachgarten|Helideck|Kameraplatz|Flugplatzrand',
   'Dorfplatz|Gasthaus|Talstation|Talperron|Bergstation|Empfang|Hoteltreppe|Dachabsatz|Helideck|Kameraplatz|Flugplatzrand')
  Object.assign(m.start,{z:69,yaw:1.24,pitch:.075})
  break
 }
 case 10:{
  const c=K(3,-12,-16,8,[['Wendeltreppe','a','W'],['Treppenhaus','h','E']],{h:4.4})
  A('Verbindung',c.e);A('Luftbild West über dem Rollweg','Verbindung')
  hof('Waldrand',-218,-114,0,1,29,22);loge('Wetterhütte',-218,-135,0,1,'Waldrand')
  P('Entwässerung',-218,-27,0,1);P('Zaunweg',-135,-114,0,1);P('Feldrand',-246,-19,0,1)
  haus('Westhangar',-135,-27,0,2,67,47,12);haus('Werkbucht',-67,-27,0,2,32,21,7)
  P('Wehrsteg',-206,-57,0,1)
  haus('Rolltor West',-184,-27,0,2,15,10,5.6)
  gang('Waldrand|Wehrsteg|Entwässerung|Rolltor West|Westhangar|Werkbucht',7)
  gang('Waldrand|Zaunweg|Westhangar',6);gang('Feldrand|Entwässerung',4)
  P('Werkstiege',-40,-27,0,2);P('Podest West',-40,-13,4,2)
  gang('Werkbucht|Werkstiege',5);stiege('Werkstiege|Podest West|Wendeltreppe')
  hof('Rollweg',-67,60,0,4,56,32);hof('Südhof',26,60,0,5,43,32)
  hof('Tankhof',-130,104,0,4,46,30);hof('Hofbus',-82,104,0,4)
  hof('Flugfeldbus',-44,-132,0,2);P('Abstellfläche',-44,-51,0,2)
  f('R1','Flugfeldbus|Abstellfläche',13);gang('Abstellfläche|Werkbucht',6)
  P('Helibucht',-243,162,0,4);P('Transporter',26,157,0,5)
  P('Ausweichspur',314,60,0,5);hof('Begleitgarage',91,185,0,5,26,18)
  hof('Talstrasse',161,185,0,5);P('Hallengasse',161,123,0,6)
  P('Luftbild Süd',331,123,0,5);P('Luftbild West',-132,52,0,4)
  P('Vorfeldtreppe',38,-3,0,3);P('Fahrzeugausgang',242,123,0,6)
  haus('Nordhalle',104,-3,0,6,53,31,8);P('Hofgasse',161,-3,0,6)
  stiege('Treppenhaus|Vorfeldtreppe',4);gang('Vorfeldtreppe|Nordhalle|Hofgasse|Hallengasse|Fahrzeugausgang',8)
  gang('Südhof|Vorfeldtreppe',7)
  L('Werkbucht|Rollweg|Südhof|Ausweichspur',15,'road')
  L('Tankhof|Hofbus|Rollweg|Luftbild West',11,'road')
  // Die Stopplinie liegt vor der Kreuzung. Hinter der zweiten Betonwand
  // verläuft die schmalere Betriebsstrasse bis zur Einfahrt der Werkbucht.
  P('Vorfeld',-31,108,0,4);P('Stopplinie',-31,60,0,4)
  P('Schutzspur',-31,28,0,4);P('Werkzufahrt',-67,28,0,4)
  L('Vorfeld|Stopplinie|Schutzspur|Werkzufahrt',10,'road')
  W('Stopplinie','Rollweg',9,'road');W('Werkzufahrt','Rollweg',10,'road')
  W('Werkzufahrt','Werkbucht',10,'road')
  P('Tankdeckung',-80,64,0,4);P('Süddeckung',-10,57,0,5)
  W('Tankdeckung','Rollweg',4);W('Süddeckung','Stopplinie',4);W('Süddeckung','Südhof',4)
  for(const [x,z,w,d,h] of [[-36,75,.46,9,2.6],[-26,75,.46,9,2.6],[-49,33,25,.44,3.4],
   [-36,42,.44,14,3.4],[-26,42,.44,14,3.4],[-81,66,6,.45,1.3],[-10,55.5,6,.45,1.3]]){
   solid('swall',x,h/2,z,w,h,d,'concrete')
  }
  solid('sroof',-31,3.56,42,10.5,.3,14.2,'metal')
  // Hinter der H1-Tafel schliesst der Torsturz die Öffnung bis zum Dach.
  solid('swall',-67,5.89,-16.5,7.4,2.22,.15,'metal')
  f('R3','Begleitgarage|Talstrasse|Hallengasse|Luftbild Süd',12)
  // Zwei überdachte Bereitschaftsbuchten. Die Rückseiten bleiben für
  // die Anlieferung frei. Die Dächer decken Wärmebild und Geschosse.
  for(const name of ['Südhof','Begleitgarage']){
   const q=N[name]
   solid('sroof',q.x,5.04,q.z,19.2,.36,15.4,'metal')
   for(const x of [-8,8])for(const z of [-6,6])solid('swall',q.x+x,2.46,q.z+z,.36,4.92,.36,'metal')
  }
  P('Talabfahrt',422,60,0,5);P('Südkehre',403,7,0,5)
  P('Abfahrtstunnel',510,60,0,5);P('Südtunnel',480,-22,0,5)
  m.konvoi.R3.push(...L('Luftbild Süd|Ausweichspur|Südkehre|Südtunnel',12,'road').slice(1))
  m.konvoi.escort=[N.Südhof,...L('Ausweichspur|Talabfahrt|Abfahrtstunnel',14,'road')]
  for(const w of m.ways)if(w.b===N.Südtunnel||w.b===N.Abfahrtstunnel)w.kind='tunnel'
  m.konvoi.hofbus=[N.Hofbus,{x:-71.5,y:0,z:73}]
  f('ausladen','Transporter|Südhof',10)
  m.konvoi.ausladen=[N.Transporter,{x:26,y:0,z:74},{x:23,y:0,z:70},{x:14,y:0,z:66},{x:-6,y:0,z:63}]
  const orbit=[]
  for(let j=0;j<=24;j++){
   const a=j*Math.PI/12
   orbit.push(P('Flugkurve '+j,-235*Math.sin(a)+22,60-201*Math.cos(a),204+24*Math.cos(a),j<13?4:5))
  }
  R('ac',orbit,1,'air')
  schattenriedBau(m,solid)
  schattenriedAblagen(m)
  Z('Waldrand','Fahrzeugausgang','Waldrand|Entwässerung|Westhangar|Werkbucht|Leiterhaus|Verbindung|Fernstation|Hoftreppe|Nordhalle|Hallengasse|Fahrzeugausgang',
   'Waldrand|Zaunweg|Westhangar|Werkbucht|Rollweg|Südhof|Vorfeldtreppe|Hoftreppe|Verbindung|Prüfplatz|Fernstation|Hoftreppe|Nordhalle|Hallengasse|Fahrzeugausgang')
  break
 }
 case 11:{
  const r=K(2,0,0,6,[['Personaltor','a','W',4],['Kleiderausgabe','d','W',4],['Hallentor','f','E',14]],{h:9.5})
  A('Prüfhalle',r.e)
  hof('Uferweg',-123,60,0,1,26,16);P('Uferseite',-43,60,0,1);P('Eingang',-43,7.5,6,1)
  loge('Portierloge',-43,-14,6,1,'Eingang');P('Kohlenkai',-84,63,0,1)
  gang('Uferweg|Kohlenkai|Uferseite')
  stiege('Uferseite|Eingang',5);gang('Eingang|Personaltor')
  P('Spindreihe',-43,24,6,1);gang('Uferweg|Spindreihe|Kleiderausgabe')
  for(const [name,x,z,ph,breite,tiefe] of [
   ['Messstrecke',173,24,3,76,32],['Werkring',356,-51,3,55,51],['Bahnquerung',518,-43,3,45,54],['Gegentor',518,-128,3,29,48],
   ['Unterführung',692,25,4,52,34],['Innenhof',838,113,4,79,66],['Westtor',782,168,4,31,47],['Fahrzeuglift',782,219,4,41,52],
   ['Werkallee',1020,122,5,74,38],['Glasdach',1190,0,5,59,43],['Ostring am Containerweg',580,-252,4,65,53],['Brückenkurve',887,-230,4,52,49],
   ['Liefergasse',1090,-128,5,63,33],['Nebenstrasse',1190,-140,5,32,46],['Waschplatz',371,192,4,51,62]]){
   hof(name,x,z,6,ph,breite,tiefe)
  }
  A('Ostring','Ostring am Containerweg');A('breite Liefergasse neben der Requisite','Liefergasse')
  R('tank','Vorführpanzer|Prüfspur|Hallentor|Messstrecke|Werkring|Bahnquerung|Unterführung|Innenhof|Werkallee|Glasdach',25)
  for(const w of m.ways){
   if(w.a===N.Bahnquerung||w.a===N.Unterführung){w.kind='tunnel';w.w=w.a===N.Bahnquerung?22:24}
   if(w.a===N.Messstrecke)w.w=21
   if(w.a===N.Innenhof)w.w=29
  }
  const ost=L('Werkring|Ostring|Brückenkurve|Liefergasse|Glasdach',27,'road')
  m.routes.ostring=[...m.routes.tank.slice(0,4),...ost]
  L('Messstrecke|Waschplatz|Innenhof',22,'road');f('R2','Gegentor|Bahnquerung',14)
  m.konvoi.R2[1]={x:518,y:6,z:-60.5}
  f('R3','Fahrzeuglift|Westtor',15);L('Westtor|Innenhof',15,'road')
  L('Nebenstrasse|Glasdach',13,'road')
  m.konvoi.ausweich=ost.slice(1)
  hof('Deckung Ost',508,-58,6,3,24,18)
  W('Bahnquerung','Deckung Ost',4.75,'indoor')
  P('Weststellung',819,132,6,4)
  m.konvoi.schuetze=[{x:341,y:6,z:-57},{x:368,y:6,z:-56},{x:426,y:6,z:-53.2},
   {x:496,y:6,z:-50.2},N['Deckung Ost']]
  m.konvoi.gegenpanzer=[N.Westtor,N.Weststellung]
  haus('Pausenraum',1237,-30,6,6,21,16);haus('Kulissenbau',1268,0,6,6,33,25,6)
  haus('Requisite',1237,18,6,6,22,19);hof('Laderampe',1308,0,6,6);hof('Ausfalltor',1345,0,6,6)
  gang('Glasdach|Requisite|Kulissenbau|Laderampe|Ausfalltor',7)
  gang('Glasdach|Pausenraum|Kulissenbau',5)
  Z('Uferweg','Ausfalltor','Uferweg|Uferseite|Eingang|Reifentreppe|Personalgang|Vorführpanzer|Requisite|Kulissenbau|Laderampe|Ausfalltor',
   'Uferweg|Spindreihe|Umkleide|Werkzeug|Montage|Vorführpanzer|Pausenraum|Kulissenbau|Laderampe|Ausfalltor')
  break
 }
 case 12:{
  const r=K(4,0,0,12,[['Brückenfenster','a','W',5],['Hofzugang','g','S',4],['Foyertür','f','E',4],['Projektortür','i','E',3.6]],{h:9.3})
  A('Sendehalle',r.e);r.e.window='S'
  hof('Aareufer',-251,142,0,1,24,20);hof('Uferlift',-222,142,0,1,18,15)
  hof('Laubenausgang',-222,142,12,1,21,17);P('Ufertreppe',-251,80,12,1)
  haus('Setzerei',-206,80,12,1,27,18);haus('Zeitungsbüro',-167,80,12,1,27,21)
  haus('Lauben',-150,142,12,1,59,18);hof('Marktgasse',-90,142,12,2,51,26)
  haus('Passage',-90,80,12,2,18,26);haus('Café',-90,34,12,2,25,22)
  P('Hoftreppe',-90,-13,12,2);haus('Dachatelier',-90,-71,24,3,27,26)
  P('Laubengang',-31,-71,24,3);P('Drucksaal',-31,4.375,12,3)
  loge('Pförtnerraum',-31,27,12,3,'Drucksaal')
  hof('Innenhof',5.25,80,12,3,32,33);P('Hofgasse',-47,80,12,3)
  P('Tramwendestelle',-150,203,12,2);P('Endhalt',-150,166,12,2)
  f('R1','Tramwendestelle|Endhalt',12);gang('Endhalt|Lauben')
  gang('Aareufer|Uferlift',5);stiege('Aareufer|Ufertreppe',5)
  R('lift','Uferlift|Laubenausgang',3.4,'cable')
  P('Zytbogen',-196,137,12,1)
  hof('Läuferbrunnen',-115,145,12,2,12,14)
  gang('Laubenausgang|Zytbogen|Lauben|Läuferbrunnen|Marktgasse|Passage|Café|Hoftreppe',6)
  gang('Ufertreppe|Setzerei|Zeitungsbüro|Passage|Hofgasse|Innenhof|Hofzugang',7)
  stiege('Hoftreppe|Dachatelier',5);L('Dachatelier|Laubengang|Drucksaal|Brückenfenster',5,'bridge')
  haus('Publikumsfoyer',95,14,12,5,34,27,7);haus('Schaltraum',62,50,12,5,19,19)
  P('Projektortrakt',62,23.625,12,5);P('Auslage',62,87,12,5);hof('Fernsehwagen',108,87,12,5,25,19)
  hof('Dachterrasse',167,14,24,6,39,28);P('Terrassentreppe',126,14,12,6);P('Seitenausgang',167,79,12,6)
  gang('Foyertür|Publikumsfoyer|Terrassentreppe',7)
  gang('Fernsehwagen|Auslage|Schaltraum|Projektortrakt|Projektortür',6)
  gang('Projektortrakt|Publikumsfoyer',5);gang('Schaltraum|Seitenausgang',5)
  stiege('Terrassentreppe|Dachterrasse|Seitenausgang',5)
  P('Blick auf die Druckerei',184,16,24,6)
  W('Dachterrasse','Blick auf die Druckerei',4,'indoor')
  Z('Aareufer','Blick auf die Druckerei','Aareufer|Uferlift|Lauben|Marktgasse|Passage|Café|Hoftreppe|Dachatelier|Laubengang|Glasbrücke|Rang|Seitentreppe|Bühne|Bildtechnik|Seitensteg|Publikumsfoyer|Dachterrasse|Blick auf die Druckerei',
    'Aareufer|Ufertreppe|Setzerei|Zeitungsbüro|Passage|Marktgasse|Passage|Innenhof|Hofeingang|Bildtechnik|Projektorgang|Schaltraum|Seitenausgang|Dachterrasse|Blick auf die Druckerei')
  break
 }
 case 13:
  sonnrain(m,b)
  talPlan(m,b)
  break
 default:throw Error('Unbekannter Einsatz '+m.id)
 }
}
