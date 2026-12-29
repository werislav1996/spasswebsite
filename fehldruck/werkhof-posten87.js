// Die Breite des Baufeldes bleibt für alle Stellungen gleich. Fahrzeuge
// nutzen ihre Position als Heimathafen, nicht als feste Feuerposition.
const sperre=(name,zeichen,preis,vorrat,höhe,info,ab=13)=>({name,zeichen,preis,radius:1.1,ab,vorrat,einheit:'Halt',höhe,info})
const turm=(name,zeichen,preis,ab,radius,vorrat,takt,schaden,info,daten={})=>({
 name,zeichen,preis,ab,radius,vorrat,takt,schaden,limit:3,einheit:'Schuss',strom:true,...daten,
 info:info+(daten.mobil?' Patrouille am Boden. Fahrer erhöhen die Feuerrate.':' Benötigt Strom.')
})
export const posten87={
 graben:sperre('Panzergraben','≡',1650,1100,.29,'Hält Kolonnen am Grabenrand fest. Fussgänger nehmen das Hindernis schneller als Fahrzeuge. Nur am Boden.'),
 panzerigel:sperre('Panzersperre','✕',2050,1550,1.27,'Verzahnte Stahlträger halten Fahrzeuge und Infanterie auf.'),
 schuetzengraben:{...sperre('Schützengraben','∪',1500,890,1.03,'Brustwehr mit geschütztem Schützenstand. Verbündete hinter der Deckung erhalten Nachschub.'),takt:3,radius:4},
 schleuse:{...sperre('Gepanzerte Schleuse','║',3650,2100,2.42,'Doppelt gepanzerter Durchgang. Mit F öffnen und schliessen. Ein belegter Weg bleibt offen.',14),kurz:'Panzerschleuse',limit:5},
 m2paar:turm('M2 Browning Doppellafette','Ⅱ',8400,13,82,640,.108,98,'Wechselfeuer auf Bodenziele. Luftpriorität gibt Flugziele frei.',{serie:26}),
 m134paar:turm('M134 Minigun-Doppellafette','∞',11500,13,68,1250,.043,77,'Zwei rotierende Laufbündel gegen Gruppen. Abkühlung nach 48 Schüssen.',{serie:48}),
 mk30:turm('30-mm-Geschütz','Δ',12800,14,115,180,.29,260,'Sprenggeschosse ab 8 m gegen Panzer und schwere Trupps.',{einheit:'Granaten',serie:9,spreng:3.7}),
 bofors:turm('40-mm-Bofors','Ω',17500,15,129,116,.58,460,'Schwere Granaten ab 8 m. Splitterwirkung im Umkreis von 5 m.',{einheit:'Granaten',serie:6,spreng:5,limit:2}),
 gepard:turm('Gepard-Stellung','Γ',12500,13,108,550,.135,148,'Zwei Flugabwehrkanonen gegen Hubschrauber, Drohnen und Fallschirmjäger.',{luft:true,serie:19}),
 stinger:turm('Stinger-Stellung','Σ',10750,13,130,22,2.1,610,'Lenkraketen verfolgen einzelne Flugziele. Freie Schusslinie nötig.',{luft:true,einheit:'Raketen',lenkung:85}),
 luftradar:{name:'Flugabwehrradar',zeichen:'◎',preis:5900,ab:13,radius:140,vorrat:100,takt:2,einheit:'Impulse',strom:true,limit:2,
  info:'Markiert alle Flugziele, auch in Rauch. Führt die Flugabwehr im Umkreis von 42 m schneller nach.'},
 abfangrampe:turm('Abfangraketenstellung','↑',17800,15,170,28,1.4,960,'Schnelle schwere Abfangraketen mit grossem Splitterradius.',{luft:true,einheit:'Raketen',lenkung:121,limit:2}),
 lazarett:{name:'Feldlazarett',zeichen:'✚',preis:5600,ab:13,radius:18,vorrat:62,takt:1.5,einheit:'Behandlungen',limit:3,
  info:'Rettet Verwundete in Sichtweite und versorgt eigene Soldaten bis zur vollen Gesundheit.'},
 depot:{name:'Munitionslager',zeichen:'▤',preis:5300,ab:13,radius:19,vorrat:48,takt:2,einheit:'Kisten',limit:3,
  info:'Verteilt volle Magazine an Soldaten. Füllt sonst das leerste Geschütz in Reichweite nach.'},
 garage:{name:'Fahrzeugwerkstatt',zeichen:'⚒',preis:7100,ab:13,radius:27,vorrat:45,takt:3,einheit:'Reparaturen',strom:true,limit:2,
  info:'Setzt beschädigte, gestörte oder ausgefallene Einsatzfahrzeuge instand. Benötigt Strom.'},
 kaserne:{name:'Mannschaftsbunker',zeichen:'▰',preis:8200,ab:13,radius:15,vorrat:1600,takt:3.8,höhe:1.87,einheit:'Halt',limit:2,
  info:'Zwei zusätzliche Soldatenplätze und gepanzerte Deckung. Versorgt Trupps mit Verbandstoff.'},
 jeep:turm('Bewaffneter Geländewagen','Λ',9200,13,65,470,.14,90,'Leichtes MG mit Rundumfeuer.',{mobil:2.3,strom:false,serie:24}),
 schuetzenpanzer:turm('Schützenpanzer','Π',19600,14,92,215,.36,290,'Maschinenkanone mit Sprengwirkung ab 8 m.',{mobil:1.2,strom:false,serie:8,spreng:3.4,einheit:'Granaten'}),
 flakmobil:turm('Mobile Flugabwehr','Φ',14300,14,106,630,.122,128,'Radar und Zwillingskanonen gegen Flieger.',{mobil:1.6,strom:false,luft:true,serie:21}),
 funkbus:{name:'Mobiler Kommandowagen',zeichen:'Ψ',preis:14500,ab:15,radius:34,vorrat:120,takt:2.3,einheit:'Funkbefehle',limit:2,mobil:1.7,
  info:'Patrouilliert am Boden und markiert sichtbare Ziele. Koordiniert das Feuer naher Geschütze (+25 % Tempo).'}
}
export const klang87=art=>'hof'+art[0].toUpperCase()+art.slice(1)+'87'
