/* Teddlings • authored routes. World coordinates are feet, in pixels.
   p(left, top, right), group(x, y, size, spacing, direction, delay).
   Slabs, riders, gates and timers are copied into each new simulation. */
(function (TD) {
  'use strict';
  TD.WORLDS = [
    ['Pfötchenschule', '#f8c888', '#624054', '#392a44'],
    ['Das Wohnzimmer', '#ffbe89', '#844753', '#362946'],
    ['Die Küche', '#b5edbb', '#346462', '#19334a'],
    ['Das Badezimmer', '#88e5ff', '#416c9c', '#232e5b'],
    ['Der Garten', '#e9ef97', '#568973', '#213b4c'],
    ['Der Keller', '#ffa55e', '#4b4961', '#192538'],
    ['Die grosse Futtermission', '#ffdc83', '#804465', '#332449']
  ];
  const p = (x,y,end,kind='shelf',h=28) => ({x,y,w:end-x,h,kind});
  const wall = (x,y,height=95) => p(x,y-height,x+16,'wall',height+20);
  const tree = (x,y,h,w) => p(x,y-h,x+w,'sisal',h);
  const group = (x,y,count,interval=4,dir=1,delay=0) => ({x,y,count,interval,dir,delay});
  const box = (x,y) => ({kind:'box',x,y:y-64,w:60,h:64});
  const pit = (x,y,w,kind='plants') => ({kind,x,y,w,h:65});
  const pad = (kind,x,y,w,options={}) => ({kind,x,y,w,...options});
  const key = (x,y,code) => pad('key',x,y,42,{code});
  const gate = (x,y,code) => pad('gate',x,y-94,26,{h:94,code});
  const trap = (x,y,w,period,on,offset=0,kind='hob') => pad(kind,x,y,w,{period,on,offset});
  const flow = (kind,x,y,w,push) => pad(kind,x,y,w,{push});
  const tide = (x,y,w,rise,period) => pad('water',x,y,w,{rise,period});
  // Dock at (x,y). The moving deck ends flush against the next platform.
  const ferry = (skin,x,y,end,toY,period) => pad('ferry',x,y,90,{skin,end,toY,period});
  const spring = (x,y) => pad('spring',x,y,42);
  const dog = (x,y) => pad('dog',x,y-44,80,{h:44});
  const snack = (x,y) => pad('snack',x,y,42);
  function route(id, world, name, description, hint, groups, goal, target, duration,
                 skills, platforms, obstacles, bonus=null, options={}) {
    const first=groups[0];
    const queue=groups.flatMap((g,groupId)=>Array.from({length:g.count},(_,n)=>({
      at:g.delay+n*g.interval, groupId
    }))).sort((a,b)=>a.at-b.at);
    return {
      id,world,name,description,hint,groups,queue,total:queue.length,target,duration,
      platforms,obstacles,goal:{x:goal[0],y:goal[1],w:90,h:50},
      skills:{bridge:0,stop:0,scratch:0,climb:0,glide:0,dig:0,jump:0,lure:0,...skills},
      bonus:bonus && {x:bonus[0],y:bonus[1],r:22},
      camera:{x:first.x+first.dir*150,y:first.y-65},...options
    };
  }
  TD.LESSONS = [
    route('regal',0,'Regal','Die erste Brücke.','Baue eine Brücke über die Lücke.',
      [group(431,240,3,5)],[695,240],3,90,{bridge:1},
      [p(80,240,480),p(610,240,1230)],[pit(478,302,184)],null,
      {skill:'bridge',view:{x:550,y:260,w:430}}),
    route('nachzuegler',0,'Nachzügler','Umdrehen und wieder freigeben.','Lass die Herde an einem Stopper umdrehen.',
      [group(528,240,3,2,-1)],[675,240],3,90,{stop:1},
      [p(415,240,795),wall(415,240,57)],[],null,
      {skill:'stop',view:{x:550,y:260,w:405}}),
    route('karton',0,'Karton','Die Versandkiste muss weg.','Öffne den Durchgang zum Futternapf.',
      [group(538,480,3,2.5)],[820,480],3,90,{scratch:1},
      [p(445,480,945,'counter'),wall(445,480,57)],[box(620,480)],null,
      {skill:'scratch',view:{x:680,y:500,w:435}})
  ];
  TD.LEVELS = [
    route('sofakante',1,'Über die Sofakante','Vom Polster über den Blumentopf zum Bücherstapel.',
      'Starte die Brücke kurz vor der Naht. Zwölf Bretter reichen 192 Pixel weit.',
      [group(195,480,5,4)],[1130,480],3,65,{bridge:1,stop:1},
      [p(115,480,505,'sofa'),p(615,480,1280),wall(100,480)],[pit(498,571,135)],[640,408]),
    route('paketpost',1,'Paketpost','Zwei Pakete versperren den Weg. Hinter dem ersten beginnt der Abstieg.',
      'Kratze mit dem vordersten Ted. Ein Stopper kann die Warteschlange zurückschicken.',
      [group(190,290,6,3)],[1220,517],4,85,{scratch:2,stop:1},
      [p(95,290,675),wall(80,290),p(335,517,1340,'sofa'),wall(320,517)],
      [box(425,290),box(945,517)],[696,384]),
    route('doppelsteg',1,'Der Doppelsteg','Auf dem schmalen Zwischenregal ist nur Platz für einen Anlauf.',
      'Halte Ted 2 zurück, bis der erste Steg steht. Die nächste Brücke beginnt auf dem Mittelbrett.',
      [group(160,425,7,2)],[1250,425],5,95,{bridge:2,stop:1},
      [p(90,425,399),wall(75,425),p(535,425,785),p(940,425,1360,'sofa')],
      [pit(390,505,154),pit(777,510,175)],[919,360]),
    route('kehrtwende',1,'Der falsche Ausgang','Die rechte Wand ist ein Umweg. Links geht es hinunter hinter das Sofa.',
      'Setze Ted 1 als Stopper ein. Lass ihn zum Schluss an der rechten Wand wenden, bevor er absteigt.',
      [group(740,285,6,4)],[1130,525],4,100,{stop:1,scratch:1,bridge:1},
      [p(470,285,1250),wall(1234,285),p(130,525,680,'sofa'),wall(115,525),p(799,525,1320)],
      [box(520,525),pit(677,608,136),pit(1240,374,120)],[844,459]),
    route('sisal',1,'Die Sisalspitze','Vier Gipfelstürmer, ein Kratzbaum und ein letztes freies Regal.',
      'Neu · Klettern bis 90 Pixel vor der gestreiften Wand. Jeder Ted braucht einen eigenen Auftrag.',
      [group(200,575,4,5)],[1200,380],2,80,{climb:4,bridge:1,stop:1},
      [p(100,575,475,'sofa'),wall(85,575),tree(475,575,195,240),p(840,380,1350)],
      [pit(705,482,152)],[880,309]),

    route('pfannkuchen',2,'Pfannkuchenflug','Die rote Platte glüht im Takt. Der Tisch dahinter ist etwas höher.',
      'Neu · Springen trägt knapp 170 Pixel weit. Spring kurz vor dem Herd. Gelb kündigt Hitze an.',
      [group(210,525,4,4)],[1130,480],2,70,{jump:4,stop:1},
      [p(100,525,580,'counter'),wall(85,525),p(593,480,1315,'counter')],
      [trap(487,525,92,8,4)],[560,425]),
    route('schublade',2,'Schubladenexpress','Eine Schublade pendelt zwischen Arbeitsplatte und Speisekammer.',
      'Öffne den Karton. Am gelben Steg warten Teds automatisch auf die nächste Fahrt.',
      [group(150,430,6,3)],[1240,430],4,90,{scratch:1,stop:1},
      [p(80,430,510,'counter'),wall(65,430),p(885,430,1340,'counter')],
      [box(353,430),ferry('drawer',510,430,885,430,8),pit(525,610,320,'laundry')],[693,405]),
    route('naschdiebe',2,'Die Naschdiebe','Ein verführerischer Happen lockt die Bande in die falsche Richtung.',
      'Neu · Locken legt für 4 s Futter hinter Ted. Lass die vier am Häppchen wenden und rufe sie gemeinsam zurück.',
      [group(380,480,4,1)],[1210,480],2,60,{lure:2,stop:1},
      [p(260,480,1350,'counter')],[snack(660,480),pit(125,580,146,'laundry')],[1070,453]),
    route('bestellung',2,'Zwei Bestellungen','Die obere Gruppe bedient den Türöffner für den Küchentisch.',
      'Kratze oben den Karton auf. Die untere Gruppe braucht am Herd einen sicheren Steg.',
      [group(210,260,3,4),group(160,490,4,4,1,3)],[1260,490],5,105,{scratch:1,bridge:1,stop:2},
      [p(100,260,815),wall(85,260),p(80,490,1360,'counter'),wall(65,490)],
      [box(422,260),key(680,260,'A'),gate(1020,490,'A'),trap(490,490,91,9,5,1)],[603,424]),
    route('wohnung',2,'Martins Kühlschrank','Die ganze Originalwohnung mit Martin, Kühlschrank und Goldfisch.',
      'Baue oben und unten je eine Brücke. Sichere die Baustellen mit STOPP. In der Mitte geht es nach links.',
      [group(130,240,20,2)],[1254,720],16,240,{bridge:4,stop:2,scratch:2},
      [p(80,240,480),p(610,240,1230),p(210,480,1380,'counter'),p(80,720,830,'floor'),p(970,720,1380,'floor'),
       wall(64,240,100),wall(1380,480,110),wall(64,720,110),wall(1380,720,110)],
      [box(620,480),pit(478,302,184),{...pit(818,770,164,'laundry'),h:40}],[950,168],{apartment:true}),

    route('abfluss',3,'Ab durch den Abfluss','Die brüchigen Fliesen führen direkt in das trockene Waschbecken.',
      'Neu · Buddeln öffnet den rissigen Boden für alle. Die glatten Fliesen beschleunigen den Anlauf.',
      [group(160,305,6,3)],[1210,540],4,75,{dig:1,stop:1},
      [p(80,305,485,'tile'),p(485,305,585,'soft'),p(585,305,1090,'tile'),wall(1075,305),
       p(285,540,1340,'tile'),wall(270,540)],
      [flow('ice',255,305,175,35),tide(90,594,176,66,9)],[535,394]),
    route('handtuch',3,'Das Flughandtuch','Vom Handtuchhalter bis zur Wanne sind es über 400 Pixel.',
      'Neu · Gleiten vor dem Absprung oder im Fall aktivieren. Der Schirm hält bis zur Landung.',
      [group(170,215,4,3)],[1200,655],2,70,{glide:4},
      [p(105,215,527),p(710,655,1340,'tile')],
      [tide(388,672,318,100,7),flow('current',834,655,245,38)],[691,449]),
    route('gegenstrom',3,'Gegen den Strom','Das Wasser bremst den Weg zur Insel. Dahinter wartet ein brüchiger Ablauf.',
      'Baue hinter dem Gegenstrom. Öffne den Ablauf mit einem Ted, sobald er auf dem Riss steht.',
      [group(180,310,6,4)],[1235,550],4,100,{bridge:1,dig:1,stop:1},
      [p(80,310,545,'tile'),p(695,310,863,'tile'),p(863,310,969,'soft'),p(969,310,1240,'tile'),
       wall(1225,310),p(608,550,1350,'tile'),wall(592,550)],
      [flow('current',250,310,165,-20),tide(525,470,180,97,8)],[691,247]),
    route('schaumbad',3,'Schaumbad','Ein Schwamm trägt die Bande über das Becken. Am Rand steigt das Wasser.',
      'Auf dem Schwamm mitfahren. Hinter der Anlegestelle schützt eine Brücke vor der Flut.',
      [group(150,495,5,5)],[1240,495],3,100,{bridge:1,stop:1,jump:2},
      [p(80,495,400,'tile'),wall(65,495),p(730,495,1360,'tile')],
      [ferry('sponge',400,495,730,495,9),tide(401,660,328,122,9),tide(960,521,90,36,8)],[1075,429]),
    route('spiegel',3,'Hinter dem Spiegel','Eine Gruppe gleitet zum Bodenventil. Die andere öffnet den Wartungsschacht.',
      'Oben die Schirme verteilen. In der Mitte den Riss öffnen. Ventil B liegt links von der Tür.',
      [group(170,192,3,4),group(1270,425,4,3,-1,2)],[735,650],5,105,{glide:3,dig:1,scratch:1,stop:1},
      [p(95,192,362),p(708,425,779,'tile'),p(779,425,895,'soft'),p(895,425,1350,'tile'),
       wall(1350,425),p(205,650,1320,'tile'),wall(190,650),wall(1320,650)],
      [key(630,650,'B'),gate(795,650,'B'),box(1090,425),tide(82,680,110,100,11)],[846,510]),

    route('wippe',4,'Auf die Gartenwippe','Ein Sprungbrett katapultiert die Teds über den Zaun zur Baumkrone.',
      'Mach den Weg zur Feder frei. Das grüne Brett springt von selbst. Oben wartet noch ein Paket.',
      [group(175,585,6,3)],[1210,485],4,90,{scratch:2,stop:1,jump:2},
      [p(90,585,565,'grass'),wall(75,585),p(675,485,1340,'grass'),wall(659,485,30)],
      [box(320,585),spring(503,585),pit(556,623,152),box(984,485)],[636,411]),
    route('loewenzahn',4,'Wie Löwenzahn','Die Böen über dem Teich tragen kleine Fallschirme weit nach Osten.',
      'Lass jeden Ted gleiten. Der Wind bläst abwechselnd stark und schwach, die Landewiese ist breit.',
      [group(160,214,4,3)],[1245,650],2,75,{glide:4,stop:1,jump:1},
      [p(85,214,385,'grass'),p(835,650,1350,'grass')],
      [flow('wind',372,214,540,56),tide(315,682,515,109,10)],[635,406]),
    route('wuff',4,'Bitte nicht wecken','Bruno schnarcht mitten auf dem Weg. Sein Keks duftet bis zum Zaun.',
      'Rufe die kleine Gruppe vom Keks zurück. Über Bruno hilft ein präziser Sprung kurz vor der Nase.',
      [group(290,505,4,1.25)],[1240,505],2,78,{jump:4,lure:2,stop:1},
      [p(200,505,1350,'grass')],[snack(485,505),dog(864,505),pit(65,580,145)],[920,405]),
    route('ast',4,'Der wandernde Ast','Erst am Stamm hinauf, dann mit dem Ast ins gegenüberliegende Baumhaus.',
      'Klettere an der hellen Rinde hoch. Vom Ast geht es zum Paket am Zaun.',
      [group(145,630,4,4)],[1255,363],2,100,{climb:4,scratch:1,stop:1},
      [p(75,630,414,'grass'),wall(60,630),tree(414,630,200,199),p(935,363,1360,'grass')],
      [ferry('branch',613,430,935,363,8),box(1090,363),pit(575,686,380)],[775,372]),
    route('gartenfest',4,'Gartenfest bei Bruno','Oben führt der Weg über den Schalter zur Feder. Unten versperrt Bruno das Blumenbeet.',
      'Halte die Teds vom Hund fern. Eine Brücke über die Blumen führt zum Sprungbrett. Oben erst kratzen.',
      [group(160,332,3,4),group(150,636,5,4,1,2)],[1250,535],6,110,{bridge:1,scratch:1,jump:2,stop:2},
      [p(70,332,802,'grass'),wall(55,332),p(75,636,397,'grass'),wall(60,636),p(519,636,753,'grass'),
       p(795,535,1350,'grass')],
      [box(375,332),key(637,332,'A'),spring(729,332),pit(390,702,137),spring(607,636),dog(662,636),gate(1130,535,'A')],[715,460]),

    route('post',5,'Rohrpost','Das Band endet an einer Wartungsklappe. Unter ihr laufen die Rohre zurück.',
      'Buddele am gelben Riss, bevor das Band endet. Unten dreht die Wand die Teds zum Karton um.',
      [group(165,280,6,3)],[220,510],4,100,{dig:1,scratch:1,stop:1},
      [p(85,280,883,'pipe'),p(883,280,1010,'soft'),p(1010,280,1340,'pipe'),wall(1340,280),
       p(90,510,1270,'pipe'),wall(1270,510)],
      [flow('belt',280,280,603,48),box(580,510),flow('belt',285,510,215,-35)],[950,408]),
    route('lastenlift',5,'Der Lastenlift','Der Aufzug bringt alle an die Decke. Dort hämmert eine Presse.',
      'Baue nach der Liftfahrt über die Presse. Oder springe direkt beim Aussteigen auf die Federn am oberen Rohr.',
      [group(155,625,7,3)],[1230,310],5,105,{bridge:1,stop:2,jump:7},
      [p(70,625,500,'pipe'),wall(55,625),p(590,310,1350,'pipe'),p(700,249,800,'pipe',14)],
      [ferry('lift',500,625,590,310,8),trap(866,310,78,7,4,2,'press'),spring(708,249),spring(750,249)],[980,245],
      {challenge:'lift'}),
    route('schaltplan',5,'Der Schaltplan','Zwei Sicherungen speisen dieselbe Schleuse. Nur eine Gruppe kann A erreichen.',
      'Oben den Karton aufkratzen, unten über die Lücke bauen. Beide Buchstaben müssen aufleuchten.',
      [group(195,285,4,4),group(140,512,4,4,1,2)],[1255,512],6,100,{scratch:1,bridge:1,stop:2},
      [p(100,285,876,'pipe'),wall(85,285),p(70,512,374,'pipe'),wall(55,512),p(521,512,1350,'pipe')],
      [box(384,285),key(700,285,'A'),key(610,512,'B'),gate(1055,512,'AB'),pit(365,590,164,'laundry')],[490,449]),
    route('umleitung',5,'Nachtschicht','Rückwärts vom Band zum Aufzug, vorbei an der Presse und hinauf zum Schloss.',
      'Locke die Schicht nach rechts und beachte den Takt der Presse. Oder buddle links den Schacht zum zweiten Lift frei.',
      [group(475,610,4,1,-1)],[1240,355],2,95,{lure:2,bridge:1,stop:1,jump:2,dig:1},
      [p(205,610,290,'pipe'),p(290,610,430,'soft'),p(430,610,655,'pipe'),p(745,355,1355,'pipe'),
       p(211,745,432,'pipe'),wall(210,745,65),p(417,210,1050,'pipe',20)],
      [flow('belt',480,610,154,25),ferry('lift',655,610,745,355,9),trap(955,355,86,6,3,2.6,'press'),
       key(1080,355,'C'),gate(1180,355,'C'),ferry('lift',327,745,417,210,8)],[1085,330]),
    route('uhrwerk',5,'Im Uhrwerk','Drei Maschinenräume untereinander. Nur wer beide Hebel erreicht, kommt hinaus.',
      'Öffne nach A den Schacht. In der Mitte nach rechts bis zur Wand laufen lassen. Auf dem Rückweg den Karton und unten die Presse überwinden.',
      [group(185,205,8,3.5)],[1240,675],6,165,{dig:1,scratch:1,bridge:2,stop:2},
      [p(90,205,868,'pipe'),p(868,205,980,'soft'),p(980,205,1280,'pipe'),wall(1280,205),
       p(260,440,1290,'pipe'),wall(1290,440),p(75,675,1360,'pipe'),wall(60,675)],
      [flow('belt',235,205,355,42),key(684,205,'A'),box(615,440),key(405,440,'B'),gate(490,675,'AB'),
       trap(780,675,87,8,5,1,'press')],[887,610],
      {rooms:[{name:'SCHALTZENTRALE',x:340,y:86},{name:'VENTILRAUM',x:1022,y:310},{name:'HEIZRAUM',x:255,y:560}]}),

    route('staffel',6,'Die Frühstücksstaffel','Zwei Wege zur selben Tür. Unten fehlt ein Brett, oben ein Stück Boden.',
      'Der erste Trupp gräbt sich nach A hinunter. Der zweite holt B über dem Wasser. Plane die Brücke und den Schacht getrennt.',
      [group(160,255,4,4),group(175,495,5,4,1,1)],[1260,495],7,100,{dig:1,bridge:1,stop:1,jump:2},
      [p(75,255,725),p(725,255,840,'soft'),p(840,255,1250),wall(1250,255),
       p(90,495,408,'tile'),p(545,495,1350,'tile')],
      [key(550,255,'A'),key(638,495,'B'),tide(400,610,150,70,9),gate(1050,495,'AB')],[520,430],
      {challenge:'construction'}),
    route('picknick',6,'Picknick im Sturm','Die Luftpost nimmt den Wind. Am Boden warten Bruno und die Sprungfeder.',
      'Die Gleiter landen hinter dem Hund. Öffne unten die Kiste, damit die Feder die Bodengruppe zum Schalter bringt.',
      [group(130,180,3,5),group(175,665,4,4,1,2)],[1250,565],5,110,{glide:3,scratch:1,jump:2,stop:1},
      [p(70,180,335),p(85,665,637,'grass'),wall(70,665),p(695,565,1350,'grass')],
      [flow('wind',322,180,505,62),box(340,665),spring(484,665),dog(545,665),key(901,565,'A'),gate(1090,565,'A')],[618,352]),
    route('nachtzug',6,'Der Nachtzug','Die Maschine braucht zwei Schlüssel. Einer liegt auf dem Dach des Lastenlifts.',
      'Links zum Lift locken. Die rechte Gruppe springt nach links über die Presse zu B. Beide Seiten treffen am Napf zusammen.',
      [group(389,656,3,1,-1),group(1290,360,3,4,-1,3)],[835,360],4,120,{lure:1,jump:3,stop:1},
      [p(151,656,481,'pipe'),p(571,360,1360,'pipe'),wall(1360,360)],
      [ferry('lift',481,656,571,360,8),key(622,360,'A'),gate(755,360,'AB'),gate(919,360,'AB'),key(984,360,'B'),
       trap(1085,360,86,4,2.5,1,'press')],[1128,262]),
    route('geheimfach',6,'Das Geheimfach','Zwei Wege zum Geheimfach. Wer über den Herd springt, spart sich den Umweg durch den Schacht.',
      'Klettere links zu A. Rechts den Riss vor dem Herd öffnen. B liegt rechts vom letzten Karton. Beide Schalter öffnen die Tür.',
      [group(160,580,3,4),group(1280,383,4,4,-1,1)],[735,610],5,130,{climb:3,dig:1,scratch:1,bridge:1,jump:2,stop:1},
      [p(70,580,358,'grass'),wall(55,580),tree(358,580,197,239),p(757,383,966,'counter'),p(966,383,1072,'soft'),
       p(1072,383,1350,'counter'),wall(1350,383),p(405,610,1330,'tile'),wall(1330,610)],
      [key(486,383,'A'),key(879,610,'B'),gate(660,610,'AB'),box(800,610),trap(792,383,86,9,5)],[975,482]),
    route('festmahl',6,'Das grosse Festmahl','Drei Startkartons, drei Siegel und die längste Tafel im Haus. Alle sind eingeladen!',
      'Oben über den Spalt zu A und durch den Riss. In der Mitte B freikratzen. Unten zu C locken. Die letzte Brücke schützt vor dem Herd.',
      [group(142,190,4,4),group(1290,422,4,4,-1,2),group(373,661,4,1,-1,3)],[1250,661],9,190,
      {bridge:2,scratch:1,dig:1,lure:1,stop:2,jump:2,glide:1},
      [p(75,190,370),wall(60,190),p(510,190,817),p(817,190,930,'soft'),p(930,190,1300),wall(1300,190),
       p(275,422,1360,'counter'),wall(1360,422),p(90,661,1360,'floor'),wall(75,661)],
      [pit(362,270,155),key(675,190,'A'),box(735,422),key(437,422,'B'),key(494,661,'C'),gate(655,661,'ABC'),
       flow('belt',345,422,297,-32),trap(895,661,88,7,4,1)],[1005,594],{finale:true})
  ];
  // The optional workshop has its own record and no campaign prerequisites.
  const earth = Array.from({length:3},(_,row)=>Array.from({length:24},(_,col)=>{
    const x=240+col*40;
    return p(x,300+row*42,x+40,'soft',42);
  })).flat();
  TD.workshop=route('sandkasten',1,'Sandkasten','Wo soll der Schacht beginnen? Bestimme den Weg durch drei Schichten Streu.',
    'Wähle auf dem gelben Boden Buddeln, Stollen oder Knall. Das Ziel liegt rechts unten.',
    [group(175,300,5,4)],[1160,530],3,85,{dig:2,tunnel:2,burst:1},
    [p(100,300,240),wall(85,300),...earth,wall(1200,300),
     p(100,530,1340,'floor'),wall(85,530),wall(1340,530)],[],[650,480],{workshop:true});
  TD.STAGES=TD.LESSONS.concat(TD.LEVELS);
})(globalThis.TD ||= {});
