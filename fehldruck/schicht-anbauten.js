// Anschlüsse an die Arbeitswege der zweiten Schicht. Abmessungen und
// Raumnutzung bleiben gemeinsam am Körper, auch bei einem Materialwechsel.
const P=Math.PI,R=P/2
export function seitenbau(m){
 const {block,wall,sign,decks,ramps,rails}=m
 const lang=(x,y,a,b,h=4.78)=>wall(x,y,(a+b)/2,.24,b-a,h)
 const quer=(a,b,y,z,h=4.78)=>wall((a+b)/2,y,z,b-a,.24,h)
 function tor(a,b,y,z,x,w=1.26,h=4.78){
  quer(a,x-w/2,y,z,h);quer(x+w/2,b,y,z,h)
  quer(x-w/2,x+w/2,y+2.39,z,h-2.39)
 }
 const glas=(x,y,z,w,h,d)=>block('seefenster',x,y,z,w,h,d,'glass')
 const teil=(typ,x,y,z,w,h,d,mat='metal',extra)=>block('anbau',x,y,z,w,h,d,mat,{typ,...extra})
 const dach=(x,y,z,w,d)=>block('roof',x,y,z,w,.19,d)
 const pfosten=(x,z,h)=>block('pier',x,0,z,.33,h,.33)
 switch(m.id){
 case 'bahnhof':{
  // Die Westseite bleibt stufenfrei. Die zwei Geländerschenkel an der
  // Aussparung stehen neben dem Wagen, der Koffer passiert unter dem Steg.
  rails.push([10.4,24,10.4,32,5])
  block('rim',6.5,5,28,.13,.644,8)
  for(const z of [24,32])rails.push([6.5,z,10.4,z,5])
  // Südhalle mit offenem Rolltor für die Annahme. Ein Teil der Halle
  // liegt unter dem neuen Perron. Dort treffen die beiden Aufgänge zusammen.
  for(const z of [16,26,35,49,65])for(const x of [54,67.7])pfosten(x,z,z<40?10.8:5.3)
  for(const [a,b] of [[17,24],[32,43],[49,56],[62,65]])lang(54,0,a,b)
  lang(68,0,17,65)
  tor(54,68,0,65,60,5.76)
  tor(54,68,0,43,60,3.61)
  tor(54,68,0,35,60,3.43)
  tor(54,62,0,17,60,3.42);quer(62,66,0,17,4.21);quer(66,68,0,17)
  dach(61,5.22,50,14,31)
  teil('annahme',65.5,0,57,2.66,1.02,1.29,'wood')
  teil('band',64.76,0,48.53,2.27,.83,6.11)
  for(const z of [52,60])teil('sack',55.4,0,z,1.57,1.14,1.86,'paper')
  decks.push([50,68,23,33,5],[54,68,33,35,5],[54,62,17,23,5],[66,68,17,23,5],[62,66,18,23,5])
  ramps.push([62,66,5,18,'z',0,5])
  // Der Nordaufgang ist aussen. Als Perronzugang liegt er seitlich
  // neben dem Durchgang, der den Ostteil der Halle unterquert.
  for(const x of [62,66])lang(x,0,5,17,1.08)
  rails.push([50,23,54,23,5],[50,33,54,33,5],[54,17,54,23,5],[54,17,62,17,5],
   [66,17,68,17,5],[68,17,68,35,5],[68,35,54,35,5],[54,35,54,33,5])
  dach(60.9,10.73,25.83,14.54,18.43)
  teil('uhr',65.7,5,28.64,2.29,2.87,.28)
  teil('bank',59,5,21.27,3.17,.85,.57,'wood')
  sign('GEPÄCK   /   ANNAHME',60,3.61,65.21,5.92,.73)
  sign('UNTERFÜHRUNG   ↑',60,3.13,35.21,5.82,.62)
  sign('PERRON   →',60,3.12,16.78,4.18,.61,P)
  sign('GLEIS   2    ←',55.8,7.82,26,3.48,.534,R)
  break
 }
 case 'server':{
  // Der nasse Pumpensumpf bleibt unterhalb der Galerie. Vor dem Archiv
  // geht es durch zwei versetzte Türen im trockenen Schleusenraum.
  for(const [a,b] of [[0,14],[18,24],[28,36],[40,53],[57,63]])lang(64,0,a,b,5)
  for(const [z,t] of [[12,73],[31,67]])tor(64,81,0,z,t,2.63)
  tor(64,70,0,52,67,1.76);tor(74,81,0,52,77,1.76)
  for(const z of [15,21,40,47]){
   teil('pumpe',76.82,0,z,3.12,2.97,3.63)
   block('pier',76.8,2.97,z,.68,4.95,.68)
  }
  for(const x of [73.69,79.74])teil('rohr',x,0,43,.52,.77,11.61)
  teil('rohr',78.82,0,24.48,.57,.84,8.23)
  for(const [x,z] of [[69,4],[69,25],[79,13],[79,36],[79,50],[65,46]])pfosten(x,z,5)
  ramps.push([65,69,18,32,'z',5,0],[70,74,44,57,'z',5,0])
  decks.push([61,69,5,10,5],[65,80,10,18,5],[70,74,18,44,5],[74,80,34,44,5],[65,70,34,44,5])
  for(const x of [65,69])lang(x,0,18,32,1.14)
  for(const x of [70,74])lang(x,0,44,57,1.14)
  rails.push([61,5,69,5,5],[61,10,65,10,5],[65,10,65,18,5],[69,10,80,10,5],[80,10,80,18,5],
   [80,18,74,18,5],[69,18,70,18,5],[70,18,70,34,5],[74,18,74,34,5],[65,34,70,34,5],
   [65,34,65,44,5],[65,44,70,44,5],[74,34,80,34,5],[80,34,80,44,5],[74,44,80,44,5])
  glas(65.08,5.01,39,.16,3.17,9.63)
  glas(79.93,5.01,39,.16,3.17,9.63)
  dach(72.5,8.24,39,15.3,10.22)
  teil('leitstand',67.06,5,39,1.45,1.43,6.09)
  teil('leitstand',78.31,5,39,1.45,1.43,6.09)
  sign('SCHLEUSE    /    TROCKEN',63.77,3.22,44,5.43,.56,-R)
  sign('PUMPENHALLE   ↑',72,3.23,52.23,5.26,.61)
  sign('LEITSTAND   ↑',72,7.54,44.03,4.55,.56)
  sign('VERLAD   ←',68,7.96,9.94,4.02,.56)
  break
 }
 case 'sturm':{
  // Die versetzte Schottöffnung schützt die Messe vor Gischt. Der
  // geschlossene Gang führt direkt zum Notgriff neben dem Einzug.
  lang(44.62,5,25.47,31.58,3.34)
  lang(51.38,5,25.47,31.58,3.34)
  quer(44.61,46.08,5,25.48,3.34);quer(47.94,51.38,5,25.48,3.34)
  quer(46.08,47.94,7.36,25.48,.98)
  glas(46.621,5,28.74,3.92,3.34,.116)
  dach(48,8.23,28.49,7,6.1)
  sign('MESSE    ↑',47,7.759,25.28,2.48,.414,P)
  sign('KOMBÜSE  ←',50,7.765,31.461,1.674,.301,P)
  for(const z of [33.5,38.12])quer(51.44,62.61,5,z,3.36)
  dach(57,8.33,35.81,11.19,4.75)
  // Die Rohre und die vorgezogene Decke fassen den Gang vor dem
  // Vernichter. Die Aussentreppen umgehen ihn an beiden Bordseiten.
  ramps.push([42.6,45.42,41,54,'z',5,10],[64.4,66.8,39,52,'z',5,10])
  decks.push([42.6,66.8,54,67.31,10],[46,66.8,52,54,10],[46,64.4,44,52,10])
  rails.push([42.6,54,42.6,67.31,10],[42.6,67.31,66.8,67.31,10],[66.8,67.31,66.8,52,10],
   [45.42,54,46,54,10],[46,54,46,44,10],[46,44,64.4,44,10],[64.4,44,64.4,52,10])
  for(const x of [42.6,45.42])lang(x,5,41,54,.93)
  for(const x of [64.4,66.8])lang(x,5,39,52,.93)
  for(const x of [47,62])for(const z of [44.26,49.66])block('pier',x,5,z,.238,4.8,.245)
  tor(47,62,10,56,54,2.22,3.98)
  for(const x of [47,62]){
   lang(x,10,56,60.22,3.98)
   glas(x,10,63.56,.128,3.98,6.63)
  }
  glas(54.5,10,66.885,15.16,3.98,.14)
  dach(54.5,13.993,61.43,15.46,11.38)
  sign('STEUERHAUS',54,12.891,55.806,4.59,.633,P)
  sign('↑   BRÜCKE',44,7.496,40.89,2.35,.48,P)
  sign('↑   BRÜCKE',65.55,7.45,38.94,2.09,.44,P)
  teil('karte',49.8,10,63,2.46,1.04,1.28,'wood')
  teil('leitstand',60.87,10,62,1.28,1.15,4.32)
  for(const x of [48.1,59.1])teil('rohr',x,10,48,.61,.96,4.21)
  break
 }
 case 'villa':{
  // Garderobe und Gästebad flankieren den Eingang. Die Rückwand der
  // Bibliothek bleibt bis auf Bücherwand und bedingten Personalweg zu.
  lang(19,0,25,35)
  tor(19,30,0,25,24,1.4)
  lang(25.5,0,28.31,35)
  tor(25.5,30,0,28.31,28)
  teil('wc',28,0,34,1.18,.85,.84,'tile')
  teil('garderobe',20.86,0,33.9,2.8,2.12,.68,'wood')
  teil('tisch',24.61,0,15.56,2.31,.77,1.06,'wood')
  teil('sofa',5.24,0,14.74,2.83,.97,.89,'wood')
  teil('sofa',10.2,0,18.37,2.86,.96,.89,'wood')
  teil('tisch',6.93,0,16.67,1.51,.51,.742,'wood')
  teil('tafel',10.81,0,24,4.34,.83,1.4,'wood')
  sign('SALON',16,3.18,35.32,2.82,.467)
  sign('GARDEROBE',23.85,3,25.18,3.12,.37)
  // Zwei versetzte Läufe, einer aus der Küche in die Speisekammer,
  // einer hinunter an den LKW. Keine Verbindung hinter die Archivpforte.
  ramps.push([2.16,5.83,43,53,'z',0,3.5],[10.15,13.85,62,72,'z',3.5,0])
  decks.push([1,15,53,62,3.5])
  for(const x of [2.16,5.83])lang(x,0,43,53,1.14)
  for(const x of [10.15,13.85])lang(x,0,62,72,1.14)
  for(const x of [1,15])lang(x,0,53,62,7.46)
  quer(1,15,0,53,3.17);quer(1,15,0,62,3.17)
  tor(1,15,3.5,53,4,2.37,3.94);tor(1,15,3.5,62,12,2.35,3.94)
  dach(8,7.46,57.5,14.34,9.31)
  teil('schrank',2.22,3.5,58.16,1.24,2.44,5.73,'wood')
  teil('schrank',13.8,3.5,56.96,1.19,2.44,5.48,'wood')
  teil('tisch',7.92,3.5,57.09,2.96,.78,1.41,'wood')
  sign('VORRAT',4,6.27,52.802,2.506,.446,P)
  sign('ANLIEFERUNG   /   SATZ',12,6.287,62.19,4.028,.473)
  // Der Hof wird von der Stirnseite angefahren. Die Papierlieferung
  // steht vor dem verschlossenen Gitter zur Druckerei.
  for(const x of [2,19])for(const z of [64.4,78])pfosten(x,z,5.16)
  dach(10.57,5.17,71.19,18.19,14.27)
  teil('laster',6.26,0,71,3.25,3.61,8.46,'metal',{damageId:'villaLaster',brand:'tank'})
  teil('sack',17.21,0,70,2.17,1.34,1.69,'paper',{damageId:'villaBallenNord',brand:'papier'})
  teil('sack',17.21,0,72,2.21,1.61,1.69,'paper',{damageId:'villaBallenSued',brand:'papier'})
  for(const [a,b] of [[53,60],[63,79]])lang(30,0,a,b,3.42)
  for(const x of [34,43,57])for(const z of [66,75])block('planter',x,0,z,5.36,1.12,1.84)
  for(const x of [39,52,59])teil('bank',x,0,72,2.49,.88,.6,'wood')
  break
 }
 }
}
