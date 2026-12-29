// Eintrag je ursprünglichem Platz. Die Startkoordinate und die Etage stehen
// in der entsprechenden Kartenfunktion. Am Ziel folgt eine Blickpause in
// Sekunden, optional mit eigenem Blickpunkt. Der letzte Weg führt nach Hause.
import {trainingsplatz} from './trainingsart.js'
import {streifen} from './trainingshof.js'
import {face,angle,clamp,dist,sound,clear,eyes} from './space.js'
import {allEditions} from './extras.js'
import {deliveryPose} from './world-maps.js'
const dienst={
 story:[
  ['Rampe',19,66,'licht'],['Schlüsselfach',13,52,'funk'],['Rolltor',20,33,'liste'],
  ['Rollenannahme',17.5,28,'liste'],['Wartungsrunde',17.5,28,'bund',[
   [21.4,28],[17.8,29.7,1.5,17.5,28],[15,29.4,1,15,31.7],[15,24.7],[10.4,20],[10.4,12],[13,11.2,2,13,8],[10.4,12],[10.4,20],[15,24.7],[21.4,28]]],
  ['Kranfunk',14,20,'funk'],['Kranbahn',38,18],['Wartungshaken',31,17],['Oberer Steg',61,18],
  ['Nachtdesk',72.95,14.68,'liste',[[76,15.5],[74.2,14.9,3,72.95,14.68],[76,15.5],[76,19.5,2,75.9,20.86]]],
  ['Teeküche',73,7,'funk'],['Archivfenster',89,14],['Leuchttisch',85,26,'liste'],
  ['Bildredaktion',88,18,'bund',[[91.5,19],[87,18.5],[84.4,16.9,2.2,81,14],[88,18.6]]],
  ['Personalsteg',76,35],['Ladeluke',84,57,'funk'],['Falzmeister',84,57,'liste'],['Versandtor',70,54],
  ['Abnahme',54,58,'liste'],['Westlauf',38,46],['Pressenausgang',41,52,'bund',[[42,59],[48.3,59,1.4,50.5,60.43],[48.4,56.4],[46.8,56.3,1.1,44,52]]],
  ['Tour 17',54,58,'funk'],['Galerie',58,49],['Falzwerk',44,52,'liste'],['Maschinenwarte',54.42,32.78]
 ],
 tower:[
  ['Empfang',29,36,'licht'],['Technikeingang',50,24,'bund',[[42,30.4],[46,29],[49,27.4,2,50,24],[46,29],[42,30.4]]],
  ['Ausweisstelle',8,24,'funk'],['Besucherloge',8,24,'liste'],['Technik',50,24],['Seitentreppen',37,12],
  ['Westmagazin',15,15,'liste'],['Jahrgänge',20,28,'funk'],
  ['Rückgabe',29,40,'liste',[[29,37,1.2,29,40],[25,37.5],[20,38.55,3.7,20,40],[25,37.5],[29,37]]],
  ['Negativtisch',35,40,'liste',[[43,42],[46,46],[46,50],[46,52,2.3,46,54],[46,46],[43,42]]],['Ostmagazin',47,14],['Liftknopf',29,7],
  ['Liftschild',29,5],['Rahmen West',29,5],['Rahmen Ost',29,5],['Sitzungsraum',10,17,'liste'],
  ['Vorzimmer',20,42,'funk'],['Personalzugang',50,24,'bund',[[48,23],[51,24,2.1,54,26],[48,23]]],
  ['Studioreserve',49,40,'liste'],['Westlüfter',14,38],['Östlicher Aufgang',54,39,'bund'],
  ['Dachmitte',28,37],['Sendeleitung',29,9,'liste'],['Studiofunk',37,21,'funk'],
  ['Antennenprüfung',29,9,'liste',[[32,8.5],[31,9.1,2,29,9],[32,8.5]]]
 ],
 depot:[
  ['Halleneinfahrt',36,76,'licht'],['Einlauf der Neun',54,70,'liste'],['Werkstatt',8,72,'funk'],
  ['Bremsenprüfung',24,78,'bund'],['Wagenrunde',76,70,'liste',[[77,66],[75,68],[74,72.45,2,72,73],[75,68]]],
  ['Rangierfunk',84,70,'funk',[[90,74],[95,74],[98,74,2,98,80],[95,74],[90,74]]],['Einfahrsignal',54,60],['Grubenrand',10,41],['Gleis 10',10,30],
  ['Hebebühne',32,12,'liste'],['Stellwerk unten',44,34,'funk'],['Hallenkopf',60,12],
  ['Gleis 84',84,43],['Ersatzteillager',85,22,'bund'],['Weststeg',28,45],['Rangiermeister',54,45,'liste'],
  ['Pultzugang',44,34],['Fahrplan',52,39,'funk'],['Grubenaufgang',29,40,'bund',[[34,44],[32,45,1.4,28,45],[34,44]]],
  ['Fahrgestelle',22,54,'liste'],['Grubensignal',36,54],['Gelenkwagen',54,58],
  ['Südrampe',70,68],['Mitfahrt',54,70,'liste'],['Abnahme',24,78,'funk'],['Grubensteg',31,40],['Oststeg',65,40]
 ],
 port:[
  ['Torpapiere',6,62,'liste',[[8,65],[7,63.5,2.8,6,62],[8,65]]],['Zollfunk',22,72,'funk'],['Lieferkante',29,72],
  ['Ladezone',40,57,'bund'],['Westlager',16,40],['Umschlag',35,40,'liste'],['Kaimauer',20,29],
  ['Kranfuss',50,19],['Deckfunk',80,20,'funk'],['Bug',86,34],['Ladeluke',73,54],['Heck',68,73],
  ['Bootswache',89,84,'licht'],['Kaivorsteher',55,24,'liste'],['Nordrampe',54,30],['Lastgeschirr',73,41],
  ['Kranfunk',53,49,'funk'],['Verzurrung',58.95,46,'bund'],['Brücke',70,41],['Containerhof',28,43],
  ['Zollgang',17,43],['Plomben',32,71,'liste'],['Vertäuung',58.95,67,'funk',[[56,74],[57.9,74],[57.9,69],[57.7,67,2.3,58.95,67],[57.9,69],[57.9,74],[56,74]]],
  ['Poller Süd',59,79],['Bootssteg',84,81,'liste']
 ],
 tunnel:[
  ['Nachtverlad',18,63,'licht'],['Sortierung',27,63,'liste'],['Rollbehälter',36,72,'funk',[[38,73],[38,79],[38,84,1.8,36,84.22],[38,79],[38,73]]],['Verladeschwelle',12,50],
  ['Begleitung R17',20.5,50,'zug',[[24,46],[22.2,43],[22.2,37.9,1,20.5,36],[22.2,43],[24,46]]],
  ['Ostbuchten',38,42],['Kreuzung',20.5,35,'liste'],['Postbahn',25,35,'funk'],['Streckenrand',38,32],
  ['Kurvenkontrolle',20.5,15],['Wartungsnische',11,19,'bund'],['Gleiswechsel',32,15],
  ['Überleitung',50,19],['Kontrollgang',68,5,'bund'],['Hebewerk',77,17],['Rampe',97,24,'funk'],
  ['Galerie West',74,32],['Galerie Ost',88,30],['Streckenchef',94,56,'liste'],['Bahnende',105,62],
  ['Leitstelle',65,62,'funk'],['Druckkammer',74,76,'liste',[[57,74],[62,74,1.8,74,76],[57,74]]],
  ['Rohrpost',74,76],['Endhalt',90,76]
 ],
 vault:[
  ['Versandannahme',20,72,'licht'],['Kapselstelle',23,72,'liste'],['Personalfunk',39,71,'funk'],['Mitarbeitertür',11,65],
  ['Prüftisch',23,72],['Kontenarchiv',21,46,'liste'],['Archivfunk',27,52,'funk'],['Ablagen',16,41,'bund'],
  ['Buchschutz',25.5,44,'buch',[[27,32],[27,24],[27,19.25],[31,19.35,1.7,32,20],[31,22],[28,22],[27,24]]],
  ['Seitentor',45,23],['Schleuse',31,40,'liste'],['Tresor',21,20],['Nordtor',31,19],['Buchwagen',45,21],
  ['Umlenkung',56,17],['Saalfunk',80,21,'funk'],['Zugang Nordost',87,19],
  ['Zugang Süd',77,33],['Tresorflur',88,38],['Beratung',59,56,'liste'],['Kundenleitung',77,57,'liste'],
  ['Nummernaufruf',65,64,'funk'],['Kundensaal',84,65,'licht',[[101,66],[104,66,1.9,106,65],[101,66],[95,65],[91,64.5,1.6,82,64],[95,65]]],
  ['Dokumentenkamera',77,69]
 ],
 bahnhof:[
  ['Hallenfunk',22,65,'funk'],['Gepäckdurchgang',34,52,'liste',[[36,52],[34.3,49.3,2,32,47],[33,48],[33,37],[33,25],[33,17.5,2.5,31,15],[33,25],[33,37],[33,48],[36,52]]],
  ['Westschalter',28,52],['Westhalle',11,50,'liste'],['Rolltreppe',14,31],['Galerie Mitte',24,31],
  ['Abholscheine',30,29,'liste'],['Zugabfertigung',44,27,'funk'],
  ['Gleis 2',35,14,'bund',[[37,17],[34.5,17,1.4,31,15],[37,17]]],
  ['Unterführung',15,21],['Perron',34,18],['Gleisende',43,14],['Gepäckausgabe',9.65,6,'liste'],
  ['Perronfunk',30,11,'funk'],['Abholung',12,7,'liste'],['Westkurve',9,20]
 ],
 hotel:[
  ['Réception',17,16,'licht'],['Osttreppe',42,24],['Schlüsselwand',28,28,'funk'],['Gepäcknische',6,7,'liste'],
  ['Zimmerdienst',19,24],['Glasgang',34,25],
  ['Gästeweg',14,30,'bund',[[13,30],[14,30],[14,28,1.8,14,24],[14,30],[13,30]]],
  ['Westbalkon',10,41,'funk'],['Wäscherunde',23,32,'liste',[[23,35],[23,33],[23,30],[20,30],[19,30,1.9,19,26],[20,30],[23,30],[23,33],[23,35]]],
  ['Balkonfront',20,40],['Personalaufgang',42,29],['Nebenzimmer',34,34],['Dachgarten Ost',31,13],
  ['Dachgarten Mitte',21,15],['Nachtportier',7,6,'liste'],['Antennenfunk',7,12,'funk']
 ],
 server:[
  ['Netzersatz',14,42,'licht'],['Technikgang',14,30],['Netzfunk',12,26,'funk'],['Wassereinlass',19,13],
  ['Nordtanks',26,11.74],['Kühlstand',30,20,'liste',[[29,24],[29,18],[26,13,2.4,26,11.74],[29,18],[29,24],[31,28],[31,36],[29.3,40.5],[29.3,49],[30.2,53,2.6,31,55],[29.3,49],[29.3,40.5],[31,36],[31,28]]],
  ['Leckprüfung',30,42],['Südleitung',32,56.74,'funk'],['Archivschott',43,43],
  ['Laufwerk 04',56,42,'liste',[[53.8,41.1],[54.8,42,2.3,56,42],[53.8,41.1]]],
  ['Reservebänder',58,22],['Archivfunk',49,22,'funk'],['Rampe',48,6],['Wartungssteg',42,7],
  ['Netzmeister',12,12,'liste'],['Lastenlift',14,10]
 ],
 zug:[
  ['Postschwelle',2.3,189,'liste'],['Sortiernetz',2,177,'bund',[[2,178],[2,176.9],[3.6,176.8,2.3,1,176],[2,176.9],[2,178]]],
  ['Postbremse',2,159],['Wagenfunk',1,154,'funk'],
  ['Ladungsprüfung',1,134,'liste',[[2.6,135],[2,133],[2,130,1.3,3.4,129],[2,133],[2.6,135]]],
  ['Dachluke',3,150],['Dachkontrolle',2,109,'liste'],['Tunnelwache',2.2,73],
  ['Vorderwagen',2,71],['Luftbremse',3,40],['Zugleitzugang',2,37],['Kupplung West',1,21],
  ['Frachtfunk',1,12,'funk'],['Signalplatz',3,16],['Zugleitung',2.3,2,'liste'],['Pultzugang',3,9]
 ],
 sturm:[
  ['Windschutz',16,51,'licht'],['Kai',11,48,'bund',[[10,46],[11,49],[12,52,1.5,14,54],[11,49],[10,46]]],
  ['Pfähle',21,29],['Zollfunk',12,22,'funk'],['Anleger',26,40],['Drehkran',24,24],
  ['Kranfunk',21,10,'funk'],['Gangway',41,12],['Schott',42,13],['Mannschaftsraum',56,23],
  ['Notgriff',61,35,'funk'],['Aktenvernichter',61,35],['Aufgang',55,43],
  ['Deckrunde',57,52,'bund',[[59,54],[56,53],[55,48,1.8,54,42],[56,53],[56,57],[55,60,1.7,54,66],[56,57],[59,54]]],
  ['Steuerhaus',54,66,'liste'],['Kartenplatz',52,60]
 ],
 villa:[
  ['Gartenrunde',18,48,'licht',[[16,46],[18,49],[21.2,53,2,24,53],[18,49],[16,46]]],
  ['Lieferweg',47,48,'liste',[[46.5,45],[47,47.2,1.9,47,50],[46.5,45]]],
  ['Logenfunk',23,51,'funk'],['Garten Ost',51,52],['Küche',15,29,'liste'],['Flügel',19,21],
  ['Musiksalon',19,12,'liste'],['Bücherwand',28,12,'funk'],['Bibliotheksflügel West',30,14],
  ['Privatarchiv',42,12],['Seiteneingang',49,14],['Bibliotheksflügel Ost',49,25],
  ['Druckereifunk',43,33,'funk'],['Papierzufuhr',48,40],['Privatdruck',39,35.5,'liste'],['Lüftung',42,29]
 ]
}
// Freie Posten der aktuellen Schicht. Der ursprüngliche Dienstplan bleibt für
// vorhandene Partien vollständig erhalten. Ein Platz wird nie nachbesetzt.
const frei={
 bahnhof:[2,5,9,15],hotel:[11,13,15],server:[3,10,12,15],
 zug:[2,5,7,9,11,13,15],sturm:[2,6,11,15],villa:[13,15]
}
// Die alten Plätze bleiben nummerngleich. Beide Dachluken werden schon
// auf Leicht bewacht. Auf höheren Stufen kommen Innenposten dazu.
const freierDienst={
 zug:{easy:[2,11,13,15],normal:[11,13,15],hard:[13,15]},
 sturm:{easy:[2,6,11],normal:[2,6],hard:[2]}
}
export function auftrag(s,e){return s.hof?null:trainingsplatz(s)?streifen[s.probe53?e.id%3:e.id]:dienst[s.op||'story']?.[e.slot??e.id]}
export function schutzplan(s,version=2){
 s.schutzplan=version
 const liste=version===3?freierDienst[s.op]?.[s.difficulty??'normal']:version===2?frei[s.op]:null
 if(liste)s.enemies=s.enemies.filter(e=>!liste.includes(e.id))
 for(const [id,e] of s.enemies.entries()){
  e.slot=e.id;e.id=id
  const [name,x,z]=auftrag(s,e)
  e.posten=(s.op||'story')+'/'+name
  if(!s.practice)e.yaw=face(e,{x,z})
 }
}
// Nur auf den Rastplätzen laufen Handgriffe. Beim Ausrücken gilt sofort
// wieder der Blick zum tatsächlichen Ziel. Die Streife startet danach am Ort.
export function postenDienst(s,e,dt,emit,order){
 const [,x,z,griff,weg]=auftrag(s,e)
 if(e.kehre>s.t){e.walk=0;return}
 const i=e.halt||0,n=e.slot??e.id,t=s.t
 const q=i&&weg?weg[i-1]:null,ort=q?{x:q[0],y:e.home.y,z:q[1]}:e.home
 if(dist(e,ort)>.39||Math.abs(e.y-ort.y)>.5){
  if(e.wartet!=null)delete e.wartet
  order(s,e,ort,1.07+.09*(n%4),dt,emit)
  if(e.stall>1.55){
   // Falls ein Möbel oder ein Fahrzeug den Weg absperrt, nicht gegen
   // die Kante laufen. Nach dem Warten umkehren und neu suchen.
   e.kehre=t+1.2;e.route=[];e.think=0;e.stall=0
   if(weg)e.halt=0
  }
  return
 }
 e.walk=0
 const dauer=q?q[2]??.14:1.71+(n*1.83)%3.31
 if(e.wartet==null){
  e.wartet=t
  if(q&&dauer>1&&dist(e,s.p)<12&&Math.abs(e.y-s.p.y)<2.4)
   sound(emit,griff==='bund'?'latch':griff==='funk'?'radio':'paper',e)
 }
 const age=t-e.wartet
 if(weg&&age>=dauer){
  e.halt=(i+1)%(weg.length+1)
  e.think=0;e.route=[];delete e.wartet
  return
 }
 const blick=q?.length===5?{x:q[3],z:q[4]}:{x,z}
 const fahrzeug=(griff==='zug'||griff==='buch')&&deliveryPose(allEditions[s.op],s)
 const ziel=fahrzeug&&dist(e,fahrzeug)<23&&clear(s,eyes(e),{...fahrzeug,y:1.48},1.5)?fahrzeug:blick
 const dir=face(e,ziel)
 const scan=Math.sin((t+n*.83)*(.49+n%3*.079))*(griff==='licht'?.31:.17)
 e.yaw+=clamp(angle(dir+scan-e.yaw),-dt*2.1,dt*2.1)
}
