import {bestOf} from './swiss-arsenal112.js'
import {nachtrag} from './swiss-arsenal100.js'
import {reserveschraenke} from './swiss-reserven.js'
// Interne Kapitelnummer, Raum, Waffe, x/z, Vierteldrehung und Unterlage.
// Nur die beleuchteten Spinde enthalten Sonderausrüstung. Alle Punkte
// liegen an einer Wand, mit Griffseite zum begehbaren Raum.
const plan={
 1:[['Waschküche','compact',-17.59,20.93,1,'kiste'],
     ['Schichtbüro','nail',187.29,224.11,0,'spind']],
 2:[['Abflughalle','mp',-113.04,-43.76,2,'kiste'],
     ['Wartung','pump',53.24,27.01,3,'werkbank'],
     ['Pausenraum Crew','taser',-124.76,-30.06,3,'spind']],
 3:[['Gastraum','uzi',2739.86,11.99,2,'kiste'],
     ['Servicehalle','akm',2838.91,0.76,0,'werkbank'],
     ['Ersatzteillager','rivet',2880.99,8.26,0,'spind']],
 // Neben dem Velobrett bleibt der Gang am Wagen auch mit der Kiste frei.
 4:[['Doppelgarage','double',10.77,10.18,3,'kiste'],
     ['Bibliothek','revolver',13.68,14.77,2,'werkbank'],
     ['Gartenhaus','bow',-31.76,-13.68,3,'spind']],
 5:[['Arkaden','lever',-144.26,-108.94,3,'kiste'],
     ['Zollhalle','lmg',106.74,16.07,3,'werkbank'],
     ['Kühlraum','flare',-20.76,-187.07,3,'spind']],
 6:[['Flughalle','carbine',-108.97,-15.24,0,'kiste'],
     ['Werkbank','pump',2957.72,8.26,0,'werkbank'],
     ['Segelmacherei','gl',3018.73,19.26,0,'spind']],
 7:[['Strassengalerie','rifle',-176.1,-104.24,0,'kiste'],
     ['Obere Galerie','akm',241.24,-25.02,3,'werkbank'],
     ['Werkbude','rocket',1.8,18.19,1,'spind']],
 8:[['Prüfstand','mp',-211.88,-152.24,0,'kiste'],
     ['Fahrdienst','flamer',-138.76,-34.91,3,'spind']],
 9:[['Pistenwerk','pump',-57.24,-27.02,1,'kiste'],
     ['Bergstation','lever',434.92,8.24,2,'werkbank'],
     ['Trockenraum','m82',418.72,-21.76,2,'spind']],
 10:[['Westhangar','rifle',-134.9,-4.26,2,'kiste'],
     ['Verbindungsgang','uzi',11.24,-7.92,3,'werkbank'],
     ['Spinde','sechser',11.24,-11.61,3,'spind']],
 11:[['Personalgang','akm',29.56,14.24,2,'kiste'],
     ['Malersaal','gatling',1248.76,40.94,1,'spind']],
 12:[['Passage','double',-98.24,76.07,1,'kiste'],
     ['Bildtechnik','lmg',24.61,20.01,0,'werkbank'],
     ['Pförtnerraum','quad',-27.76,27.74,3,'spind']],
 13:[['Werkzeugausgabe','pump',-67.55,95.24,2,'kiste'],
     ['Prüfgalerie','lmg',57.76,50.92,1,'werkbank'],
     ['Werkzeuglager','fern',-78.23,88.76,0,'spind']]
}
// Orange Kisten folgen den bisherigen Fächern. Die Nummern und Raum-IDs
// aus früheren Kontrollpunkten behalten damit ihre Bedeutung.
const arsenal=[
 [1,'Tiefgarage','bar',-57.13,111.86,0],
 [1,'Zeitungsverkauf','pistol',188.66,283.64,2],
 [2,'Bandaufsicht','mp5',53.14,5.29,3],
 [2,'Geräteausgabe','shield',133.73,138.86,0],
 [3,'Schichtbüro','g18',2726.36,18,1],
 [3,'Reifenmontage','spas',2914.36,37.12,1],
 [4,'Pförtnerloge','b93',67.14,-18.82,3],
 [4,'Badehaus','eagle',-26.2,38.36,0],
 [5,'Alte Markthalle','vector',-23.8,-136.36,2],
 [5,'Seehangar','mp7',186.19,97.86,0],
 [6,'Tauwerk','harpoon',2975.36,58.97,1],
 [6,'Kranstand','bizon',2897.86,15.03,1],
 [7,'Pförtnerhaus','sg550',408.14,-110.81,3],
 [7,'Streckenposten','vss',-174.97,-64.36,2],
 [13,'Wartungsraum','g36c',-36.19,34.86,0],
 [13,'Kabelverteiler','m60',-41.14,57.2,1],
 [8,'Schichtausgabe','p90',-188.64,-116.47,1],
 [8,'Werkstatt','mg42',-287,-56.86,2],
 [9,'Skikeller','aug',-74.17,18.64,2],
 [10,'Nordhalle','scar',105.63,11.64,2],
 [10,'Reprografie','famas',104.19,-48.64,0],
 [11,'Prüfstand','aa12',60.95,-2.14,0],
 [12,'Maske','rotation',132.14,-19.77,3]
]
const grau=0x44505a,band=0x28353f,stahl=0x91a3ae,holz=0xab7a4d,messing=0xe7b457
// Die Ausgabe gehört zum Fundort, auch falls dieselbe Waffe mehrfach vorkommt.
const kisten=(n,liste,ausgabe)=>liste.filter(([karte])=>karte===n)
 .map(([,raum,id,x,z,r])=>[raum,id,x,z,r,'arsenal',ausgabe])
// Ausgabe 6 hängt die Fächer an, damit frühere Fundnummern bleiben.
const spezial=[
 [2,'Gepäckzüge','corner',19.61,32.8,1],
 [4,'Keller','throwing',6.61,2.5,1],
 [5,'Kiosk','blade',107.61,72,1],
 [6,'Schichtbüro','sticky',2880,109.11,0],
 [13,'Verteiler West','mortar',-51.49,59.39,2],
 [8,'Maschinensaal','saw',10.61,17.15,1],
 [9,'Talstation','compound',-41.2,2.61,0],
 [11,'Vorführpanzer','tvrocket',36,15.61,0]
]
// Ausgabe 7 · Freie Wandabschnitte mit begehbarer Vorderseite. Die
// Bezeichnungen der Räume entsprechen den Knoten der jeweiligen Mission.
const doppelspiel=[
 [4,'Bootshaus','luchs',23,60.11,0],
 [4,'Elternzimmer','nitro',15.5,4.39,2],
 [2,'Schleusengang','rsh12',-222,27.61,0],
 [1,'Arkaden','judge',141.6,138.61,0],
 [2,'Fahrzeughalle','alien',186.61,257,1],
 [9,'Garderobe','axe',472.75,4.36,0],
 [8,'Schlaftrakt','af2011',-46.39,-61.2,1],
 [11,'Prüfspur','snake',63,15.61,0]
]
// Ausgabe 8. Jedes Fach hat einen eigenen, vor dem Tausch stabilen Raumschlüssel.
const einsatz8=[
 [1,'Ladenpassage','chronos',147.3,182.61,0],
 [7,'Alte Strasse','gaemse',2.98,.61,0],
 [11,'Werkzeug','javelin',10.5,33.61,0],
 [13,'Westfenster','intervention',-15.71,-1.89,0],
 [4,'Haustechnik','tomahawk',12.61,2.5,1],
 [2,'Gepäcktunnel','billard',39.73,87,1],
 [10,'Prüfplatz','hornisse',-7.61,-3,3],
 [8,'Materialgang','m2',-209.6,-74.89,0]
]
const prototypen=[[11,'Prüfhalle','murmeltier',21,15.94,0],[13,'Lieferhof','gotthard',-61,97.94,0]]
// Feste, nachträgliche Fächer haben eigene Raumschlüssel.
const feld142=[
 [2,'Motorenprüfung','gletscher',174.58,236.92,3],
 [7,'Bauhof','steinwaechter',-217.58,55.92,0],
 [13,'Werkstattfenster','alpenblick',62.58,29.92,3],
 [11,'Kulissenbau','metalstorm',1268.08,11.58,2]
]
// Die Raumschlüssel und Fachnummern aus älteren Spielständen bleiben
// erhalten. Freie Griffseite an der Wand, ausserhalb der Durchgangsachse.
const rand54={
 1:{Einkaufshalle:[2.64,123.79,1],Versand:[188.1,188.64,0],Papierlager:[182.28,252.86,2]},
 2:{Hangarwerkstatt:[290.07,111.14,0],Frachthangar:[283.3,174.64,0]},
 4:{Keller:[7.12,4.36,2],Haustechnik:[13.12,4.36,2],Wintergarten:[17.71,16.61,2],Elternzimmer:[17.49,4.36,2],Galerie:[1.81,7.52,2]},
 5:{Mehllager:[-58.86,-75.73,1],Materialraum:[-15.36,-64.85,1],Kiosk:[108.12,74.86,2]},
 6:{Werkzeugraum:[2973.64,21.88,1],Schichtbüro:[2877.12,109.14,0]},
 13:{Garderobe:[-11.13,10.64,0],'Verteiler West':[-51.07,56.73,0],'Gerätebucht Ost':[5.35,1.38,1]},
 9:{Garderobe:[475.86,4.87,3],Gasthaus:[-104.55,76.14,0]},
 10:{Prüfplatz:[-7.64,-4.65,3],Druckvorstufe:[150.64,-43.85,1]},
 11:{Prüfspur:[65.7,15.64,0],Werkzeug:[7.8,33.64,0],Fundus:[1281.14,38.14,1]}
}
const tausch54={
 2:{Wartung:'gletscher',Motorenprüfung:'pump',Personalkontrolle:'shield',Geräteausgabe:'mp9'},
 4:{Pförtnerloge:'luchs',Bootshaus:'b93'},
 13:{Garderobe:'alpenblick',Werkstattfenster:'ppsh'}
}
const feld54=[
 [1,'Backstube','saw',142.19,228.86,2],
 [2,'Ankunftshalle','hornisse',-171.38,42.64,0],
 [3,'Café','murmeltier',2749.06,3.11,2],
 [5,'Kornmarkt','steinwaechter',-121.38,-109.36,0],
 [5,'Brückenkopf','sticky',.88,10.64,0],
 [6,'Landefeld','hornisse',2783.62,-13.86,0],
 [8,'Kantine','luchs',-160.38,-128.86,0],
 [9,'Empfang','gaemse',479.12,3.11,2],
 [12,'Zeitungsbüro','hornisse',-179.38,70.14,0],
 [12,'Publikumsfoyer','steinwaechter',87.63,1.14,0],
 [12,'Café','gletscher',-101.38,23.64,0]
]
export const bestueckung=n=>[...plan[n],...reserveschraenke(n),...kisten(n,arsenal,3),...kisten(n,nachtrag,4),...kisten(n,bestOf,5),...kisten(n,spezial,6),...kisten(n,doppelspiel,7),...kisten(n,einsatz8,8),...kisten(n,prototypen,9),...kisten(n,feld142,10),...kisten(n,feld54,11)]
 .map(([raum,id,x,z,r,...info])=>[raum,tausch54[n]?.[raum]??id,...(rand54[n]?.[raum]??[x,z,r]),...info])
export function auslagen(m){
 m.waffenorte??={}
 m.auslagen=[]
 for(const [raum,waffe,x,z,dreh,traeger,ausgabe=traeger==='reserve'?2:1] of bestueckung(m.n)){
  const {y:boden,phase}=m.nodes[raum],winkel=dreh*Math.PI/2
  const c=Math.round(Math.cos(winkel)),s=Math.round(Math.sin(winkel))
  const fund=traeger==='arsenal',reserve=traeger==='reserve',selten=traeger==='spind',tisch=traeger==='werkbank'
  const id=m.id+'/'+raum+'/auslage',h=selten||reserve?.83:tisch?.91:.68
  function teil(u,v,t,w,H,d,farbe,stil=6){
   const b={kind:'sbau',bau:true,auslage:id,room:raum,id,mat:stil===19?'wood':'metal',farbe,stil,
    x:x+c*u+s*t,y:boden+v,z:z+c*t-s*u,w:s?d:w,h:H,d:s?w:d}
   m.solids.push(b)
   return b
  }
  const deck=teil(0,h-.038,0,1.84,.076,.93,fund?0xffa444:tisch?holz:grau,tisch?19:6)
  if(tisch){
   for(const j of [-1,1]){
    teil(j*.801,(h-.076)/2,0,.139,h-.076,.83,grau)
    teil(j*.805,.052,0,.176,.104,.869,band)
   }
   teil(0,.175,-.34,1.46,.143,.095,stahl)
   teil(0,h+.149,-.429,1.84,.298,.061,grau)
  }else{
   teil(0,(h-.076)/2,0,1.79,h-.076,.906,reserve?0x213c51:selten?0x264748:fund?0x243b3c:0x735435,selten||reserve||fund?6:19)
   for(const j of [-1,1]){
    teil(.721*j,(h-.076)/2,.455,.055,h-.076,.021,fund?0xffa444:band,fund?12:6)
    teil(.473*j,h-.216,.472,.271,.044,.044,stahl)
   }
  }
  if(selten||reserve){
   // Offene Vorderseite, Einlage auf dem Deck, kaltes Arbeitslicht.
   // Die Rückwand sperrt Sicht- und Griffstrahl auch im Nebenraum.
   teil(0,1.41,-.49,1.84,1.16,.056,reserve?0x15293c:0x214345)
   for(const j of [-1,1]){
    teil(j*.892,1.41,0,.056,1.16,.93,reserve?0x315571:0x326164)
    teil(j*.892,1.85,.47,.056,.164,.018,messing,12)
   }
   teil(0,2.017,-.026,1.84,.054,.982,band)
   teil(0,1.964,.333,1.51,.052,.143,0xc4fff6,12)
   teil(0,1.764,-.453,1.49,.039,.021,0x63dfcf,12)
   for(const u of [-.71,-.62,-.53])teil(u,1.632,-.452,.05,.132,.023,reserve?0x60e7ff:messing)
   if(reserve)teil(0,1.925,.483,1.71,.062,.019,0x60e7ff,12)
  }
  const f={id,versetzt54:!!rand54[m.n]?.[raum],ausgabe,art:id,nr:String(m.auslagen.length+1).padStart(2,'0'),raum,waffe,x,y:deck.y+deck.h/2,z,winkel,boden,phase,traeger,selten,typ:'waffe'}
  m.spots[id]=[x,f.y+.106,z]
  m.waffenorte[id]=f
  m.auslagen.push(f)
 }
}
