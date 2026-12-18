"use strict";
const DT = (() => {
  const worlds = [
    ["Die Baustelle", "#fa2856", "#a8043e", "#ff7e7b", ["can","can","big","box","bounce"]],
    ["Martins Burgerfabrik", "#ff6634", "#b21d35", "#ffcc4a", ["burger","bounce","burger","bucket"]],
    ["Das Parkhaus", "#cb66ff", "#7621b2", "#ffafcb", ["tyre","tool","tyre","box"]],
    ["Die Schweizer Bergbaustelle", "#307dff", "#2740b9", "#83dfff", ["snow","yarn","snow","bucket"]],
    ["Die Nassfutterfabrik", "#0ed391", "#00756a", "#7effad", ["big","mint","tool","can"]],
    ["Teds Wolkenkratzer", "#ed358c", "#922585", "#ff95d4", ["mint","bucket","bounce","tool","yarn","big"]]
  ].map(([name,paint,shade,accent,ammo])=>({name,paint,shade,accent,ammo}));
  const powers = {shield:"Martins Burger", hammer:"Baustellenhammer", speed:"Energydrink",
    helmet:"Sicherheitshelm", boots:"Federstiefel", gold:"Goldene Dose"};
  const bosses = [
    "Löse beide Kranbremsen mit E.",
    "Öffne den Zulauf und halte E an beiden Ventilen.",
    "Hole das Ticket. Nach dem Leser bleiben 8 Sekunden.",
    "Starte beide Masten, den zweiten bei Windstille.",
    "Speise die Spule. Pole sie um und fange zwei Metallteile.",
    "Lade beide Ableiter mit je einer Dose. Starte den Dachlift."
  ];
  const levels = [];
  // Heights are in world pixels, indices in item/device tuples count from zero.
  // A rail joins the previous landing unless a different foot is specified.
  const row = (y,rails,...spans)=>({y,rails,spans});
  const span = (a,b,rise=0,kind="steel",extra={})=>({a,b,rise,kind,...extra});
  const belt = (a,b,speed)=>span(a,b,0,speed>0?"right":"left",{speed});
  const slick = (a,b)=>span(a,b,0,"ice");
  const brittle = (a,b,delay)=>span(a,b,0,"fragile",{delay});
  const bridge = (a,b,key)=>span(a,b,0,"bridge",{key});
  const track = (kind,x,range,period,half=41,extra={})=>
    span(x-half,x+half,0,kind,{origin:x,range,period,half,...extra});
  const lift = (x,r,t,extra)=>track("lift",x,r,t,40,extra);
  const cable = (row,x,length,feet=54)=>["rope",row,x,length,feet];
  const gap = (x,skip)=>({x,skip});
  const dial = (row,x,key)=>["dial",row,x,key];
  function add(name,hint,start,goal,rows,gold,power,...devices){
    const id=levels.length, world=Math.floor(id/5), boss=id%5===4;
    const par=[14,19,17,16,18, 15,15,17,15,21, 16,21,18,25,18,
      19,20,22,19,17, 18,17,19,23,21, 20,17,22,26,39][id];
    levels.push({id,name,hint,start,goal,rows,gold,power,devices,world,boss,par,
      limit:par*3+20,diana:boss||[7,12,18,21,23,26,28].includes(id),
      wind:world===3?44:world===5?32:0});
  }

  // Baustelle. A safe practice deck, then gradually less support underneath.
  add("Feierabend in Gefahr","Laufe zur blauen Leiter. Klettere mit ↑ zu Lara.",62,658,[
    row(0,[],span(8,752)),
    row(110,[224],span(98,718,18)),
    row(220,[504],span(42,628,-20)),
    row(330,[282],span(174,724,12)),
    row(440,[451],span(135,716))
  ],[[1,390],[2,357],[3,416]],["shield",1,297],["bonus",1,680,56]);
  add("Kran auf Abwegen","Spring links auf den Lift. Oben nach links abspringen.",689,633,[
    row(0,[],span(487,752),lift(409,211,4.5)),
    row(262,[],span(69,340)),
    row(372,[151],span(51,379),span(466,699)),
    row(482,[532],span(408,738))
  ],[[0,560],[1,243],[2,510]],["speed",2,260]);
  add("Bitte nicht betreten","Auf den Rissbalken springen. E halten, um das Seil zu greifen.",44,349,[
    row(0,[],span(8,115),brittle(185,278,1.05)),
    row(142,[],span(642,751)),
    row(252,[705],span(447,751)),
    row(362,[502],span(249,564))
  ],[[0,220],[1,680],[2,578]],["hammer",2,620],cable(0,429,163));
  add("Am seidenen Seil","Spring mit E zum Ring. Mit ← schwingen, im Aufstieg abspringen.",705,496,[
    row(0,[],span(568,752)),
    row(142,[],span(18,190)),
    row(252,[75],span(12,310)),
    row(362,[244],span(197,571))
  ],[[0,615],[1,132],[3,376]],["boots",2,162],cable(0,420,187));
  add("Katzen am Kran",bosses[0],51,125,[
    row(0,[],span(8,205),lift(283,213,4.2,{phase:-.27})),
    row(272,[],span(351,734)),
    row(382,[661],span(465,738),brittle(335,465,.64),span(105,245)),
    row(492,[178],span(62,314))
  ],[[0,154],[1,510],[2,376]],["helmet",1,581],["brake",0,127],["brake",2,564],["flag",1,410]);

  // Burgerfabrik. Orange sauce is as slippery as alpine ice.
  add("Doppelt belegt","Mit E das Band umdrehen. Nimm Tempo für die Lücke mit.",46,83,[
    row(0,[],span(8,135),belt(135,333,-106),span(555,751)),
    row(110,[687],span(385,737)),
    row(220,[452],span(128,284,10),belt(284,556,-71)),
    row(330,[180],span(35,265))
  ],[[0,230],[1,542],[2,229]],["shield",1,628],["reverse",0,91],["steam",2,345]);
  add("Extra Sauce","Auf Sauce früh bremsen. Hinter der Presse mit E ans Seil.",715,466,[
    row(0,[],slick(556,751)),
    row(160,[],span(10,161)),
    row(270,[75],slick(12,244),span(344,526)),
    row(380,[396],span(319,610))
  ],[[0,621],[1,118],[2,201]],["boots",2,144],["press",0,660],cable(0,406,180,60),["press",1,142]);
  add("Dianas Nachtschicht","Am Hebel E drücken. Die Leiter fährt aus. Diana dreht die Bänder.",55,577,[
    row(0,[],span(10,227),belt(227,415,65)),
    row(144,[{x:347,key:"stairs"}],span(242,432),belt(432,736,-74)),
    row(370,[],span(410,581),span(147,292)),
    row(480,[215],belt(90,396,84),span(396,677))
  ],[[0,293],[1,550],[2,225]],["speed",2,537],dial(0,163,"stairs"),["press",1,495],["spring",1,643,781],["steam",3,357]);
  add("Brötchen mit Auftrieb","Die kurze Leiter hoch, nach links springen und ↑ halten.",704,607,[
    row(0,[],span(421,751)),
    row(226,[],span(128,374)),
    row(380,[gap(195,101)],span(73,323),brittle(323,430,.61),span(537,738)),
    row(490,[687],span(458,750))
  ],[[0,575],[1,281],[2,565]],["hammer",1,240],["spring",0,490,792],["step",1,258,54],["steam",2,284]);
  add("Die Patty-Presse",bosses[1],43,102,[
    row(0,[],span(8,203),belt(203,408,78)),
    row(218,[],span(414,742)),
    row(328,[681],slick(445,743),span(182,346)),
    row(438,[237],span(26,378))
  ],[[0,265],[1,545],[2,487]],["shield",1,471],dial(0,142,"pump"),["spring",0,339,772],
    ["valve",1,614],["valve",2,278],["press",1,523],["press",2,571],["flag",1,448]);

  // Parkhaus. Car roofs are physical supports. The last lift carries a ladder.
  add("Ticket verloren","Über die Schranke aufs Autodach. Spring am linken Ende ab.",704,527,[
    row(0,[],span(617,752)),
    row(49,[],track("car",390,141,4.1,51)),
    row(105,[],span(14,162)),
    row(215,[99],span(22,352,13),span(463,655)),
    row(325,[591],span(416,727))
  ],[[0,653],[2,85],[3,284]],["helmet",3,176],["gate",3,222]);
  add("Rückwärts einparken","Greif mit ↑ die Leiter unter dem fahrenden Parkdeck.",46,111,[
    row(0,[],span(8,211)),
    row(146,[],track("car",370,194,5,53,{ladder:102})),
    row(205,[],span(616,747)),
    row(315,[689],span(428,751,-16),span(186,326)),
    row(425,[248],span(37,378))
  ],[[0,134],[2,648],[3,499]],["speed",3,613],["gate",3,574],["flag",2,690]);
  add("Waschtag","Spring von der nassen Rampe aufs Auto. Achte auf die Waschdüsen.",706,205,[
    row(0,[],slick(556,751)),
    row(51,[],track("car",383,113,3.6,49)),
    row(108,[],span(12,184)),
    row(218,[91],slick(19,254),span(365,581)),
    row(328,[518],span(169,603,-16))
  ],[[0,614],[2,126],[3,442]],["shield",3,161],["wash",0,656],["wash",4,372]);
  add("Etage minus sechs","Zwei Hebebühnen. Beim zweiten Halt über die Schranke.",56,617,[
    row(0,[],span(8,186),lift(276,191,3.6)),
    row(250,[],span(350,589),lift(671,207,4.4)),
    row(518,[],span(228,595)),
    row(628,[291],span(171,388),span(498,746))
  ],[[0,132],[1,478],[2,375]],["hammer",1,400],["flag",1,518],["gate",2,473]);
  add("Schicht an der Schranke",bosses[2],696,639,[
    row(0,[],span(602,750)),
    row(52,[],track("car",394,132,3.55,50)),
    row(112,[],span(22,190)),
    row(222,[78],span(12,308)),
    row(332,[254],span(148,388),span(500,746)),
    row(442,[569],span(510,745))
  ],[[0,647],[2,118],[5,560]],["speed",4,309],dial(2,148,"ticket"),["reader",3,179],
    ["gate",4,335],["gate",4,664],["flag",3,113]);

  // Bergbaustelle. Gaps include wind drift in the launch direction.
  add("Föhn im Nacken","Mit Rückenwind nach rechts schwingen. Auf Eis früh bremsen.",54,274,[
    row(0,[],span(8,197)),
    row(157,[],slick(602,750)),
    row(267,[693],span(532,749),brittle(421,532,.72),span(172,314)),
    row(377,[225],span(86,390))
  ],[[0,148],[1,659],[2,470]],["boots",1,701],cable(0,352,191,58));
  add("Letzte Talfahrt","Wechsle die Gondel, wenn beide zur Mitte schwingen.",705,298,[
    row(0,[],span(643,751)),
    row(40,[],track("gondola",512,84,3.6,42)),
    row(96,[],track("gondola",246,86,3.6,42,{phase:.5})),
    row(154,[],slick(9,127)),
    row(264,[61],span(8,401),span(517,721)),
    row(374,[574],span(201,677))
  ],[[0,671],[3,87],[4,604]],["helmet",4,267],["flag",4,103]);
  add("Dünnes Eis","Über die Eisschollen zur Feder. Der blaue Block stürzt ab.",48,123,[
    row(0,[],slick(8,189),brittle(272,391,.62),span(474,738)),
    row(213,[],span(389,546),span(192,282,0,"drop",{delay:.52}),slick(8,99)),
    row(323,[56],span(10,436)),
    row(433,[369],slick(53,479))
  ],[[0,324],[1,237],[2,287]],["speed",2,165],["spring",0,612,775],["flag",0,525]);
  add("Schneeballprinzip","Feder nach links. Halte E im Flug und schwing zur Gondel.",719,323,[
    row(0,[],span(578,750)),
    row(384,[],track("gondola",239,62,3.4,40)),
    row(459,[],slick(8,121)),
    row(569,[60],span(12,214),span(319,534))
  ],[[0,662],[2,87],[3,171]],["hammer",3,113],["spring",0,612,757],cable(0,466,175,164),["flag",2,42]);
  add("Sturm am Säntis",bosses[3],47,393,[
    row(0,[],span(9,140)),
    row(49,[],track("gondola",235,65,3.45,39)),
    row(225,[],span(669,750)),
    row(335,[707],slick(466,746),span(204,357)),
    row(445,[269],span(105,469))
  ],[[0,110],[2,684],[3,524]],["shield",3,602],["radio",0,76],cable(1,444,177,63),
    ["radio",3,287],["flag",2,723]);

  // Nassfutterfabrik. Controls are wired to individual machines by key.
  add("Dienst nach Dose","Kiste auf die gelbe Platte schieben. Über die Brücke zum Lift.",701,670,[
    row(0,[],span(442,751),bridge(221,442,"weight"),span(148,221),lift(67,210,4.2,{phase:.36})),
    row(264,[],span(136,332),belt(332,608,94)),
    row(374,[544],span(483,738))
  ],[[0,529],[1,252],[2,616]],["hammer",1,195],["crate",0,602,483],["steam",1,433],["arm",0,348]);
  add("Alles im Griff","Spring mit E an den Kranhaken. Weiche der Pendellast aus.",49,172,[
    row(0,[],span(8,174)),
    row(151,[],span(612,752)),
    row(261,[692],belt(418,745,-82),span(151,300)),
    row(371,[217],span(83,404))
  ],[[0,129],[1,671],[2,520]],["speed",2,577],["hook",0,377,146,54],["arm",1,711],["load",2,407,112],["flag",1,623]);
  add("Flug der Konserven","Schwing zwischen den Pressen hindurch und spring auf den Lift.",53,412,[
    row(0,[],span(8,186)),
    row(148,[],lift(610,205,3.85)),
    row(410,[],span(301,536)),
    row(520,[362],belt(156,338,69),span(338,664))
  ],[[0,154],[2,475],[3,244]],["shield",2,418],cable(0,338,190,59),["press",0,101],["press",1,610],
    ["magnet",3,403],["arm",3,305],["flag",2,519]);
  add("Bandarbeit","Beide Schalter speisen das Band und die ausfahrbare Brücke.",710,295,[
    row(0,[],span(565,752),belt(322,565,102),span(9,100)),
    row(110,[63],span(10,267),bridge(267,512,"line"),span(512,743)),
    row(220,[682],span(464,744),brittle(356,464,.49),span(84,245)),
    row(330,[173],span(27,376))
  ],[[0,416],[1,595],[2,412]],["hammer",1,213],["reverse",0,651],dial(1,163,"line"),
    ["press",1,401],["steam",2,577],["flag",1,548]);
  add("Poltergeist im Blech",bosses[4],45,622,[
    row(0,[],span(8,195),lift(275,202,4.15,{key:"feed"})),
    row(263,[],span(350,744)),
    row(373,[685],belt(426,744,-88),span(146,305)),
    row(483,[205],span(74,358),span(462,728))
  ],[[0,139],[1,464],[3,525]],["helmet",1,518],dial(0,101,"feed"),["coil",2,244],
    ["press",1,575],["arm",2,528],["flag",1,399]);

  // Wolkenkratzer. Narrow landings, high transfers and a second route on the roof.
  add("Über den Dächern","Aussenlift, Glas und Gegengewicht. Rechts oben gibt es zwei Wege.",49,176,[
    row(0,[],span(8,150),lift(235,192,3.5)),
    row(248,[],span(304,392),brittle(392,501,.47),span(590,667),track("counter",717,190,3,34)),
    row(496,[],span(434,637),span(184,305)),
    row(615,[gap(240,50),493],span(76,312),span(423,578))
  ],[[0,114],[1,444],[2,542]],["boots",3,536],["bolt",2,569],["flag",1,626]);
  add("Glasbruch","Spring auf das Glas, dann mit E ans Seil. Links oben lauert der Blitz.",710,692,[
    row(0,[],span(661,751),brittle(487,565,.48)),
    row(171,[],span(8,96)),
    row(281,[48],span(8,117),brittle(117,224,.42),span(328,550)),
    row(398,[gap(398,47)],span(308,454),span(547,742))
  ],[[0,532],[2,168],[3,604]],["speed",2,107],cable(0,333,174,67),["bolt",2,386],["flag",2,59]);
  add("Tanz am Haken","Spring im Aufschwung zum zweiten Ring. Danach über den Drehträger.",54,118,[
    row(0,[],span(9,130)),
    row(323,[],span(646,748)),
    row(433,[704],span(551,752),track("rotor",382,61,3.9,50),span(15,210)),
    row(543,[83],span(22,304))
  ],[[0,99],[1,686],[3,204]],["helmet",2,646],cable(0,267,149,48),cable(0,493,167,204),
    ["bolt",2,591],["flag",1,725]);
  add("Wolkenbruch","Über die Wippe zum Seil. Spring vom Ring auf den Aussenlift.",709,354,[
    row(0,[],span(658,750),span(497,583,0,"tilt")),
    row(164,[],lift(103,209,3.4)),
    row(430,[],span(177,337),brittle(337,437,.45),span(551,746)),
    row(554,[gap(668,59)],span(305,734))
  ],[[0,540],[2,397],[3,496]],["shield",2,257],cable(0,342,186,66),["bolt",2,609],["load",3,532,111],["flag",2,206]);
  add("Der letzte Dosenöffner",bosses[5],42,126,[
    row(0,[],span(8,146)),
    row(327,[],span(641,748)),
    row(437,[698],span(499,747),brittle(390,499,.45),span(174,273),lift(85,192,3.8,{key:"roof"})),
    row(687,[],span(152,358),span(467,735)),
    row(797,[550],span(70,683))
  ],[[0,101],[1,664],[3,631]],["hammer",3,247],["rod",0,54],cable(0,277,160,51),cable(0,493,174,211),
    ["rod",1,716],["bolt",2,557],dial(2,226,"roof"),["bolt",3,519],["bolt",4,384],["flag",2,644]);
  return {worlds,powers,bosses,levels};
})();
