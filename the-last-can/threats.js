// Name, Kontertipp, Leben, Tempo, Schaden, Budget, Radius, Reichweite, EP, Schrott.
const units=[
  ['Langsamer Läufer','Geht unbeirrt zur Dose. Sein Ausholen lässt Zeit für einen letzten Schuss.',20,65,6,1,14,5,4,2],
  ['Schneller Sprinter','Wählt die nächste Flanke zum Spieler. Nach dem kurzen Sprint ist er erschöpft.',14,109,6,1.2,12,6,4,2],
  ['Schwarmkrabbler','Schlängelt sich in Wellen vor. Mit Flächenfeuer fängst du mehrere auf einmal.',9,92,3,.7,9,4,2,1],
  ['Panzerläufer','Schwere Platten schlucken einen Teil jedes Treffers. Sein langsamer Tritt ist vermeidbar.',46,48,11,2,19,8,7,3],
  ['Schildträger','Reduziert Frontschaden um 72 %. Wechsle die Seite oder nutze Flächenangriffe.',32,60,8,1.8,17,7,6,3],
  ['Schrottschütze','Hält vor der Basis an und feuert auf die letzte Position. Geh seitwärts.',17,66,7,1.55,13,243,5,2],
  ['Sprengroboter','Zündet sich mit Verzögerung. Weg vom roten Kreis oder vorher ausschalten.',18,94,19,1.75,14,24,5,3],
  ['Flugdrohne','Überfliegt Mauern und schiesst aus der Luft. Decke den Kern direkt ab.',16,102,6,1.6,13,145,5,3],
  ['Belagerer','Wirft über Deckung auf Gebäude. Den markierten Einschlag früh verlassen.',52,47,18,3,22,278,10,5],
  ['Gräber','Untertunnelt die erste Linie. Staub kündigt den Austritt an.',26,83,10,2.2,16,8,7,3],
  ['Feldmechaniker','Repariert den verletzten Nachbarn mit dem grössten Defizit. Früh ausschalten.',18,68,5,2.3,14,8,8,3],
  ['Taktgeber','Sein Puls beschleunigt die Kolonne. Trenne ihn vom Pulk.',23,71,6,2.1,14,8,7,4],
  ['Giftspucker','Hinterlässt Säure am Einschlag. Bleib in Bewegung.',21,68,8,2,14,198,7,3],
  ['Frostwerfer','Seine Eisbolzen bremsen dich. Rolle quer zur Schussbahn.',26,63,9,2.1,15,185,7,3],
  ['Lichtbogen','Springt vom ersten Ziel auf benachbarte Anlagen über. Verteile deine Türme.',25,83,9,2.2,15,105,7,4],
  ['Unsichtbarer Jäger','Tarnt sich bis zum Angriff. Radar zwingt ihn früher aus der Deckung.',20,103,14,2.2,13,15,7,4],
  ['Scharfschütze','Die rote Ziellinie bleibt beim Laden stehen. Weiche rechtzeitig zur Seite aus.',17,54,16,2.4,14,353,8,4],
  ['Rammbock','Stürmt auf eine Anlage zu. Der Lauf endet an der ersten Mauer.',48,67,19,2.7,22,175,9,5],
  ['Schwarmbrüter','Setzt begrenzt Nachwuchs aus. Triff das Nest vor der zweiten Brut.',41,54,7,2.8,19,9,9,5],
  ['Teleporter','Springt nach einer Warnung auf die gegenüberliegende Flanke. Halte die Rückseite frei.',24,75,11,2.25,15,8,8,4],
  ['Kettenroboter','Feuert zwei versetzte Granaten. Am Heck fehlen die Stahlplatten.',73,43,13,3.6,24,224,12,6],
  ['Schildgenerator','Gibt Verbündeten im Umkreis Absorption. Konzentriere das Feuer auf die Quelle.',32,57,6,2.9,18,8,9,4],
  ['Energieentzieher','Sucht strombetriebene Türme und setzt sie kurz ausser Betrieb. Schütze das Netz.',25,74,6,2.6,14,118,8,4],
  ['Elitejäger','Verfolgt den Spieler mit einer Folge von Sprüngen. Weiche erst nach der Markierung aus.',42,119,16,3.2,17,144,11,6]
];
export const enemies=units.map(([name,desc,hp,speed,damage,cost,r,range,xp,scrap])=>({name,desc,hp,speed,damage,cost,r,range,xp,scrap}));
export const bosses=[
  ['Der Schrottkönig','Metallsplitter, eine Ramme und eine Reparaturkolonne. Fange die Mechaniker ab.',1,49,17],
  ['Mutter aller Staubsauger','Entkomme dem Sog vor dem Bürstenkreis und meide die Staubwolken.',.96,61,16],
  ['Der Maulwurf','Bodenrisse markieren seine Bohrstrecke. Nach dem Auftauchen bleibt er verwundbar.',1.1,54,19],
  ['Der Schwarm','Drohnen und Kreuzlaser. Schiesse beide Seitenmodule ab, um die Produktion zu drosseln.',.93,58,15],
  ['Der Eisbrecher','Verlasse die Eisfelder, bevor Schockwelle und Frostfächer eintreffen.',1.04,49,19],
  ['General Rost','Wechsle zwischen den Salven die Seite. Das Heck nimmt doppelten Schaden.',1.14,43,20],
  ['Die Königin','Gift, Brut und bewegliche Schilde. Ihre Platten öffnen sich beim Richtungswechsel.',1,55,18],
  ['Blackout','Bringt das Netz mit Blitzfeldern und Impulsen ins Wanken. Verteile die Verteidigung.',1.01,57,16],
  ['Der Koloss','Seine Beine lassen sich einzeln zerstören. Ohne sie verlieren die Stampfer an Reichweite.',1.08,46,22],
  ['Dosenöffner 9000','Erst die Greifer umgehen, dann die Drohnen abfangen. Beim Überhitzen ist der Kern offen.',1,45,23]
].map(([name,desc,factor,speed,damage])=>({name,desc,factor,speed,damage,hp:Math.round(1250*factor),r:42}));

// Wellenbudget, Angriffsformation, gewichtete Zusammensetzung, Spawndauer.
// Wiederholte Typen bilden Schwerpunkte, keine Kopien mit gleichem Zeitstempel.
const plan=[
  [12,'front',[0],19],[15,'pair',[0,0,2],20],[18,'arc',[0,0,1],21],[19,'rush',[0,2,2,1],20],[22,'pair',[0,1,2,3],22],
  [23,'front',[1,1,0,5],21],[26,'arc',[5,0,0,2,6],22],[29,'rush',[1,1,2,2,6],21],[30,'pair',[3,5,1,0],22],[24,'front',[0,1,5],19],
  [35,'pair',[4,1,0,3],22],[39,'arc',[3,4,5,6],23],[38,'rush',[2,2,4,6,1],21],[43,'cross',[4,5,14,3,1],23],[49,'arc',[14,4,3,6,5],23],
  [48,'pair',[7,7,1,0,2],21],[53,'cross',[7,8,3,4,5],23],[57,'rush',[7,6,2,2,5],22],[64,'arc',[8,3,7,4,9],24],[48,'pair',[7,5,1,8],19],
  [64,'cross',[7,7,2,1,11],22],[71,'arc',[10,3,4,5,8],24],[73,'rush',[9,2,6,1,12],22],[79,'pair',[13,14,4,5,10],23],[85,'cross',[15,11,3,1,7,4],24],
  [89,'arc',[16,8,4,10,3],23],[91,'pair',[17,6,7,14,4],24],[96,'rush',[18,2,2,11,7],23],[103,'cross',[19,9,15,1,16],24],[75,'arc',[16,10,3,7,2],20],
  [102,'rush',[1,1,6,2,7,11],22],[113,'pair',[20,8,10,4,14],24],[114,'arc',[21,3,4,15,6,5],23],[119,'cross',[22,7,13,16,5,12],24],[126,'rush',[23,11,1,7,15,17],23],
  [132,'cross',[18,9,2,21,12,8],24],[138,'arc',[20,17,4,10,3,16],24],[136,'rush',[1,2,7,19,15,22],22],[152,'cross',[23,8,21,20,14,17],24],[115,'pair',[7,10,13,1,22],20],
  [155,'arc',[18,11,21,2,2,12,9],23],[166,'pair',[20,8,10,17,22,4],24],[171,'cross',[23,16,15,7,11,13],24],[124,'front',[3,5,1,14],21],[182,'rush',[19,23,18,11,1,6,2],24],
  [193,'cross',[21,22,8,10,17,20,9],24],[199,'arc',[23,11,15,16,14,19,7],24],[148,'pair',[4,5,13,3,1,7],22],[216,'cross',[23,22,21,20,18,16,11,8,6],25],[130,'arc',[17,7,4,14,2,5],20]
];
export const waves=plan.map(([budget,pattern,types,duration],i)=>({wave:i+1,budget,pattern,types,duration}));
export const rosters=[[0,1,3,8],[1,5,7,3],[2,4,8,5],[0,5,7,8],[2,6,3,4],[3,7,6,8]];
export const difficulty=[
  {budget:.78,hp:.82,damage:.68,reaction:1.45,elite:0},
  {budget:1,hp:1,damage:1,reaction:1,elite:.012},
  {budget:1.13,hp:1.1,damage:1.18,reaction:.95,elite:.055},
  {budget:1.26,hp:1.19,damage:1.29,reaction:.92,elite:.095},
  {budget:1.4,hp:1.3,damage:1.45,reaction:.89,elite:.15}
];
