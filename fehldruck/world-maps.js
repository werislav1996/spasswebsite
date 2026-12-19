// Laufwege der beiden Folgen. Schweizweit einheitliche Kennung R 17 an
// den Stationen beider Karten. Die Galerie führt über die Rohrpressen.
const P=Math.PI,R=P/2
export function tunnel(plan){
 const m=plan({
  name:'Posttunnel',title:'Unter der Sihl',zone:'Sihlpost · Nachtverlad',width:112,depth:80,
  lead:'Dianas Druckprobe trägt einen Poststempel. Rekonstruiere den Weg der Belege und schick das Original durch die Rohrpost ins Bankgewölbe.',
  result:'Die Kapsel R 17 ist im Gewölbe angekommen. Dort liegt das zweite Buch.',
  spawn:[23,0,76,0],guns:['pump','carbine'],sections:['Nachtverlad','Postbahn','Druckkammer','Rohrpost R 17'],
  steps:[[['bag','postmark'],['routeCard']],[['points','carriage']],[['valveWest','valveEast'],['pressure']],[['capsule','address'],['sendTube']]],
  patrols:[
   [[14,0,66,'guard'],[30,0,63,'guard'],[40,0,70,'radio'],[8,0,51,'melee'],[27,0,47,'shield'],[38,0,50,'guard']],
   [[10,0,32,'guard'],[29,0,35,'radio'],[38,0,27,'shield'],[25,0,17,'guard'],[9,0,12,'melee'],[32,0,5,'sniper']],
   [[57,0,20,'guard'],[67,0,10,'melee'],[77,0,22,'shield'],[98,0,17,'radio'],[69,5,32,'guard'],[93,5,31,'sniper']],
   [[89,0,56,'guard'],[102,0,63,'melee'],[63,0,58,'radio'],[53,0,71,'guard'],[76,0,70,'shield'],[94,0,76,'guard']]
  ]
 })
 const {block,wall,cover,shelf,task,sign,supply,decks,ramps,rails}=m
 m.boundary(0,11)
 wall(7,0,42,14,.54,11);wall(34.5,0,42,25,.54,11)
 wall(47,0,8,.59,16,11);wall(47,0,51,.59,58,11)
 wall(71.5,0,40,49,.59,11);wall(106,0,40,12,.59,11)
 wall(98,0,40,4,.6,3.33);wall(98,8,40,4,.6,3)
 block('gate',18,0,42,8,4.5,.42,'metal',{gate:'routeCard',design:'grille'});wall(18,4.5,42,8,.56,6.5)
 block('gate',47,0,19,.42,4.5,6,'metal',{gate:'carriage',design:'grille'});wall(47,4.5,19,.58,6,6.5)
 block('sorter',23,0,72.6,9,2.55,1.1)
 sign('←   SACKPOST     /     STEMPEL   →',23,1.74,73.26,5.18,.54,0)
 sign('01   /   SIHLPOST     NACHTVERLAD',23,4.43,79.66,14,1.35,P)
 sign('02   ↑   POSTBAHN',18,5.43,42.32,10,1.28,0)
 sign('03   /   MASCHINENRAUM',46.65,5.4,19,10,1.16,-R)
 sign('04   ↓   ROHRPOST',98,8.72,39.63,7,1.1,P)
 for(const x of [12,34]){
  shelf(x,0,58,1.8,11);shelf(x,0,71,1.8,5)
 }
 for(const [x,z,w,d] of [[23,64,6,2],[7,66,3,2],[32,52,4,2],[41,60,4,3],[10,46,5,2],[23,53,3.4,3]])cover(x,0,z,w,d)
 for(const [x,z] of [[5,58],[17,62],[26,56],[38,67],[18,26],[38,32],[57,25],[91,9],[59,64],[85,67],[72,48]])block('mailCart',x,0,z,2.2,1.57,3.4)
 task('bag',5,0,73,'Nachtverlad · Ausgangssack','Versandzettel lösen','SACK 27',R)
 task('postmark',42,0,47,'Briefannahme · Poststempel','Stempelbild abnehmen','STEMPEL',-R)
 task('routeCard',20,0,47,'Pult · Leitkarte R 17','Leitkarte einziehen','LEITKARTE')
 supply('ammo1',29,0,69);supply('med1',16,0,50)
 for(const [x,z] of [[14,13],[33,25]])block('mailVan',x,0,z,4.2,3.26,15)
 for(const [x,z,w,d] of [[9,25,5,2],[22,10,3,4],[24,29,3,3],[38,11,4,2],[38,38,7,1]])cover(x,0,z,w,d)
 task('points',6,0,6,'Gleis 2 · Rangierweiche','Rangierweiche stellen','WEICHE',R)
 task('carriage',41,0,34,'Wagen 17 · Fahrtenbuch','Wagenjournal abgleichen','JOURNAL',P)
 supply('ammo2',27,0,8);supply('med2',42,0,11)
 ramps.push([54,58,10,28,'z',0,5],[96,100,36,53,'z',5,0])
 decks.push([54,100,28,36,5])
 rails.push([54,28,54,36,5],[58,28,100,28,5],[100,28,100,36,5],[54,36,96,36,5])
 for(const x of [63,81,95])for(const z of [28,36])block('pier',x,0,z,.82,4.8,.82)
 for(const [x,z] of [[64,17],[75,9],[87,19],[102,23],[71,31],[85,31]])block('vessel',x,0,z,4.38,z>27?4.7:7.5,4.38)
 cover(74,5,33.5,3,1.6);cover(90,5,30.5,3,1.6)
 sign('↑   ZUR DRUCKPROBE',56,4.09,9,6,.82,P)
 sign('DRUCKKAMMER   /   6 BAR',77,4.24,27.9,15,1.1,P)
 task('valveWest',61,0,7,'Verteiler West · Zuluft','Westventil öffnen','ZULUFT')
 task('valveEast',106,0,12,'Verteiler Ost · Abluft','Ostventil öffnen','ABLUFT',-R)
 task('pressure',83,5,30,'Galerie · Kompressor','Leitung auf Druck prüfen','DRUCK')
 supply('ammo3',66,5,30);supply('med3',68,5,30)
 for(const [x,z,w,d] of [[66,55,7,2],[75,64,3,3],[53,62,5,3],[87,48,5,2],[98,66,4,2],[65,73,3,5]])cover(x,0,z,w,d)
 for(const [x,z] of [[58,50],[81,57],[90,71]])block('sorter',x,0,z,3,3.81,8.6)
 task('capsule',52,0,46,'Packstelle · Kapsel 17','Original in die Kapsel legen','ORIGINAL')
 task('address',104,0,73,'Zielverteiler · Bank','Empfänger R 17 einstellen','BANK 17',P)
 task('sendTube',74,0,76,'Nordleitung · Rohrpost','Rohrpost abschicken','SENDEN',P)
 return m
}

export function vault(plan){
 const m=plan({
  name:'Banktresor',title:'Das zweite Buch',zone:'Rentenbank · Hauptsitz',width:104,depth:86,
  lead:'Die Rohrpost ist angekommen. Gleiche die Pensionskonten mit den gestempelten Belegen ab, sichere das Doppelbuch und zeig die Umleitung im Kundensaal.',
  result:'Der Kundensaal kennt die Wahrheit. Das zweite Buch ist versiegelt. Die Renten lassen sich zurückfordern.',
  spawn:[23,0,82,0],guns:['rifle','revolver'],sections:['Kapselstelle','Kontenarchiv','Banktresor','Kundensaal'],
  steps:[[['receipt'],['sealBook']],[['ledger','duplicate'],['compare']],[['witness','copy'],['secure']],[['relay','screen'],['publish']]],
  patrols:[
   [[12,0,74,'guard'],[33,0,75,'guard'],[43,0,71,'radio'],[7,0,64,'melee'],[24,0,66,'shield']],
   [[17,0,51,'guard'],[34,0,54,'radio'],[9,0,39,'melee'],[26,0,36,'shield'],[43,0,31,'sniper'],[37,0,41,'guard']],
   [[16,0,17,'guard'],[31,0,12,'shield'],[47,0,19,'melee'],[60,0,8,'guard'],[79,0,17,'radio'],[93,0,12,'sniper']],
   [[73,0,33,'shield'],[95,0,36,'guard'],[64,0,48,'melee'],[82,0,56,'guard'],[60,0,69,'radio'],[97,0,66,'guard'],[77,0,77,'sniper']]
  ]
 })
 const {block,task,wall,desk,cover,supply,sign}=m
 m.boundary(0,12)
 wall(51,0,55,.65,62,12)
 for(const [z,x1,x2] of [[60,0,21],[60,29,51],[24,0,20],[24,28,76],[24,84,104]])wall((x1+x2)/2,0,z,x2-x1,.62,12)
 for(const [x,z,gate,text] of [[25,60,'sealBook','02   /   KONTENARCHIV'],[24,24,'compare','03   /   TRESOR'],[80,24,'secure','04   /   KUNDENSAAL']]){
  block('gate',x,0,z,8,6.7,.72,'metal',{gate,design:'vaultGate'})
  wall(x,6.7,z,8,.79,5.3)
  for(const i of [-1,1])sign(text,x,8.55,z+i*.44,12,1.26,i===1?0:P)
 }
 for(const [x,z] of [[15,67],[33,67],[15,79],[33,79],[8,16],[38,7],[56,16],[74,8],[93,18],[62,36],[92,36],[62,59],[92,59],[62,76],[92,76]])block('column',x,0,z,1.95,12,1.95)
 block('deposit',23,0,78.8,9.6,2.85,1)
 sign('←   EINGANG R 17    /    LOGE   →',23,1.87,79.43,4.96,.54,0)
 desk(23,0,72,9,2);desk(40,0,79,6,1.8)
 block('deposit',7,0,70,2.1,3.36,8)
 sign('KAPSELSTELLE   /   R 17',24,5.23,85.62,12,1.4,P)
 task('receipt',5,0,79,'R 17 · Eingang','Kapsel entnehmen','KAPSEL',R)
 task('sealBook',45,0,64,'Loge · Siegelbuch','Siegelnummer prüfen','SIEGEL',-R)
 supply('ammo1',38,0,66);supply('med1',12,0,66)
 for(const x of [13,30,40])for(const z of [34,48])block('deposit',x,0,z,2.92,3.4,9.6)
 for(const [x,z] of [[21,46],[21,31],[6,47],[46,38]])desk(x,0,z,5,1.8)
 task('ledger',6,0,29,'Rentenregister · Soll','Kontostand ablesen','REGISTER')
 task('duplicate',46,0,54,'Doppelbuch · Ist','Gegenbuchung markieren','DOPPELBUCH',P)
 task('compare',24,0,28,'Prüfpult · Soll und Ist','Belege nebeneinanderlegen','ABGLEICH')
 supply('ammo2',7,0,55);supply('med2',34,0,29)
 for(const x of [13,42,64,88])block('deposit',x,0,12,3.5,4.3,11.6)
 for(const [x,z] of [[25,9],[51,15],[68,6],[79,11],[97,19]])block('strongbox',x,0,z,4.1,1.18,2.6)
 task('witness',5,0,7,'Notariat · Quittung','Quittung gegenzeichnen','QUITTUNG',R)
 task('copy',98,0,5,'Mikrofilm · Sicherung','Doppelbuch ablichten','MIKROFILM')
 task('secure',77,0,21,'Urkundensafe · Beweissicherung','Original und Kopie versiegeln','SICHERN',P)
 supply('ammo3',54,0,7);supply('med3',57,0,7)
 for(const z of [43,53,66])for(const x of [66,88])block('banquette',x,0,z,9,1.28,1.68,'wood')
 for(const x of [72,82])block('teller',x,0,72,8,1.58,3,'wood')
 desk(95,0,48,7,1.8);desk(59,0,56,7,1.8)
 task('relay',56,0,30,'Hausanlage · Saalleitung','Saalleitung freigeben','LEITUNG')
 task('screen',98,0,79,'Infotafel · Anzeige','Tafel ausfahren','TAFEL',P)
 task('publish',77,0,69,'Kundensaal · Offenlegung','Soll und Ist offenlegen','BELEGE',P)
 return m
}
