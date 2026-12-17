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
    "Halte E am Ventil, bis die Presse abkühlt.",
    "Öffne die Schranke mit E. Erreiche Lara in 8 Sekunden.",
    "Starte unten den Funkmast. Aktiviere den zweiten bei Windstille.",
    "Pol den Magneten mit E um. Fang damit zwei Metallteile.",
    "Lade beide Blitzableiter mit je einer Golddose auf."
  ];
  const levels = [];
  // One row per storey, from the street upwards. Rails connect to the row below.
  // A span is [left, right, rise, surface]. Extra devices use [type, row, x, travel].
  const row = (rails,...spans)=>({rails,spans});
  const span = (a,b,rise=0,kind="steel")=>[a,b,rise,kind];
  const belt = (a,b,dir=1)=>span(a,b,0,dir>0?"right":"left");
  const slick = (a,b)=>span(a,b,0,"ice");
  const brittle = (a,b)=>span(a,b,0,"fragile");
  function add(name,hint,start,goal,rows,gold,power,...devices){
    const id=levels.length, world=Math.floor(id/5), boss=id%5===4;
    levels.push({id,name,hint,start,goal,rows:[row([],span(8,752)),...rows],gold,power,devices,
      world,boss,diana:[7,9,12,14,18,21,23,24,26,28,29].includes(id),
      par: Math.round(9+rows.length*3.3+(boss?9:0)), limit: 85+rows.length*5+(boss?25:0)});
  }
  add("Feierabend in Gefahr","Klettere zu Lara. Überspringe Teds Dosen!",62,658,[
    row([224,636],span(98,718,18)),
    row([504,158],span(42,628,-20)),
    row([282,562],span(174,724,12)),
    row([451,245],span(135,716))
  ],[[1,679],[2,86],[3,350]],["shield",1,353],["lift",0,58,150]);
  add("Kran auf Abwegen","Der Lift links spart eine Leiter.",680,102,[
    row([525,203],span(54,607,-22)),
    row([320,580],span(130,388),span(486,733,12)),
    row([185,550],span(66,657,24)),
    row([485,122],span(38,550,-14))
  ],[[1,93],[2,670],[3,599]],["speed",2,260],["lift",0,92,232],["spring",1,494]);
  add("Bitte nicht betreten","Rissige Träger brechen nach kurzem Zittern.",83,595,[
    row([165,598],span(65,290,12),brittle(290,394),span(394,720)),
    row([444,244],span(123,513,-20)),
    row([188,471],span(46,288),span(386,662,19)),
    row([259,582],span(178,736,-18)),
    row([480,330],span(270,688))
  ],[[1,670],[3,617],[4,708]],["hammer",1,250],["slide",2,614,68],["rope",2,334]);
  add("Am seidenen Seil","Mit E ans Seil, mit Sprung wieder ab.",652,164,[
    row([590,260],span(178,691,18)),
    row([352,631],span(40,414,-17),span(540,728)),
    row([98,355],span(60,465,23)),
    row([376,190],span(143,729,-16)),
    row([542,216],span(92,623))
  ],[[1,210],[2,688],[4,665]],["boots",1,486],["rope",1,485],["lift",2,610,215],["spring",3,270]);
  add("Katzen am Kran",bosses[0],59,654,[
    row([268,690],span(112,737,-21)),
    row([561,158],span(55,618,26)),
    row([219,488],span(134,350),brittle(350,444),span(444,683)),
    row([493,192],span(43,590,-24)),
    row([126,527],span(63,716,10))
  ],[[1,711],[3,614],[4,334]],["helmet",2,420],["brake",2,330],["brake",4,285],["lift",1,688,222]);

  add("Doppelt belegt","Lauf gegen das Band oder lass dich tragen.",87,123,[
    row([323,630],belt(148,698)),
    row([580,217],span(56,292,16),belt(292,646,-1)),
    row([153,469],span(73,514,24),span(603,741)),
    row([393,239],belt(60,588))
  ],[[1,643],[2,97],[3,676]],["shield",1,425],["spring",2,560],["steam",1,220]);
  add("Extra Sauce","Auf der Sauce brauchst du mehr Bremsweg.",650,633,[
    row([561,147],slick(55,630)),
    row([216,508],span(134,381,15),slick(381,704)),
    row([621,342],belt(225,717,-1)),
    row([308,527],span(81,400),span(481,690)),
    row([150,620],span(50,709,-20))
  ],[[1,110],[2,462],[4,595]],["boots",2,268],["press",3,440],["rope",3,442]);
  add("Dianas Nachtschicht","Diana dreht die Bänder nach dem Warnsignal um.",60,565,[
    row([138,483],belt(63,532)),
    row([408,219],span(146,620,-20)),
    row([558,303],belt(198,716,-1)),
    row([282,602],span(35,414,12),span(514,670)),
    row([86,356],belt(42,647))
  ],[[1,504],[3,666],[4,550]],["speed",2,495],["steam",2,276],["press",3,419],["spring",1,275]);
  add("Brötchen mit Auftrieb","Die Brötchen schleudern dich zwei Etagen hoch.",700,109,[
    row([607,328],span(217,734,14)),
    row([389,676],belt(88,478,-1),slick(560,719)),
    row([161,419],span(43,293),brittle(293,369),span(369,645)),
    row([531,237],belt(146,715)),
    row([246,455],span(50,510,24))
  ],[[1,295],[2,647],[4,658]],["hammer",3,480],["spring",0,476],["spring",2,228],["steam",4,354]);
  add("Die Patty-Presse",bosses[1],80,651,[
    row([228,547],belt(80,675)),
    row([590,339],span(218,727,-18)),
    row([297,550],slick(55,412),span(412,647)),
    row([154,474],belt(91,559,-1)),
    row([389,204],span(138,736,17))
  ],[[1,125],[2,681],[4,242]],["shield",2,463],["valve",3,380],["press",1,433],["press",4,306],["steam",5,535]);

  add("Ticket verloren","Reifen federn nach der Landung hoch.",681,589,[
    row([498,185],span(106,616,35)),
    row([196,565],span(130,428,-25),span(526,749)),
    row([366,205],span(39,653,32)),
    row([112,517],span(55,714,-24))
  ],[[1,260],[2,663],[3,594]],["helmet",1,398],["car",2,484,62],["gate",3,319]);
  add("Rückwärts einparken","Spring auf das Autodach und fahr mit.",65,118,[
    row([284,615],span(174,708,-32)),
    row([557,216],span(104,630,29)),
    row([386,145],span(48,433,-14),span(625,741)),
    row([159,383],span(92,596,27)),
    row([469,210],span(48,675,-18))
  ],[[1,668],[3,698],[5,613]],["speed",1,520],["car",3,532,72],["gate",2,304],["lift",0,96,224]);
  add("Waschtag","Die Waschdüsen blinken kurz vor dem Wasserstoss.",622,620,[
    row([470,146],slick(47,560)),
    row([226,516],span(119,686,30)),
    row([603,277],span(160,727,-29)),
    row([345,563],slick(53,407),span(475,627)),
    row([92,294],span(30,716))
  ],[[1,83],[3,698],[4,510]],["shield",1,329],["wash",2,382],["wash",3,464],["car",0,286,155]);
  add("Etage minus sechs","Die Hebebühnen verbinden mehrere Parkdecks.",123,114,[
    row([317,570],span(91,645,24)),
    row([542,124],span(54,185),span(273,729,-26)),
    row([419,633],span(128,545,26),span(604,718)),
    row([242,504],span(75,635,-28)),
    row([555,185],span(144,685,22)),
    row([344,623],span(48,714,-19))
  ],[[2,96],[3,682],[5,251]],["hammer",2,397],["lift",1,223,212],["gate",4,374],["lift",3,695,231]);
  add("Schicht an der Schranke",bosses[2],674,626,[
    row([529,251],span(159,716,-21)),
    row([318,639],span(51,465,18),span(562,734)),
    row([124,403],span(74,694,-29)),
    row([578,213],span(129,664,21)),
    row([284,511],span(77,734))
  ],[[1,195],[2,696],[3,626]],["speed",3,335],["reader",4,383],["gate",1,413],["car",2,510,46],["gate",3,280]);


  add("Föhn im Nacken","Achte beim Springen auf den Windsack.",68,621,[
    row([203,481],span(75,574,24)),
    row([401,119],slick(53,611)),
    row([536,212],span(155,729,-32)),
    row([318,645],span(64,695,21))
  ],[[1,506],[2,98],[3,689]],["boots",1,307],["gondola",1,659,42],["rope",2,397]);
  add("Letzte Talfahrt","Die Gondel schwingt über die Gletscherspalte.",670,112,[
    row([615,339],span(202,734,-26)),
    row([277,539],slick(35,353),span(485,681,18)),
    row([126,294],span(64,533,30)),
    row([454,185],slick(118,718)),
    row([347,635],span(55,691,-18))
  ],[[1,464],[2,628],[4,681]],["helmet",3,318],["gondola",2,419,96],["lift",2,706,225]);
  add("Dünnes Eis","Die weissen Risse sind ein schlechtes Zeichen.",78,631,[
    row([174,668],span(50,320),brittle(320,433),slick(433,720)),
    row([527,246],span(151,610,22)),
    row([363,191],slick(46,428),span(578,730,22)),
    row([102,326],span(65,253),brittle(253,350),span(350,679)),
    row([563,155],slick(85,724))
  ],[[1,702],[3,655],[4,488]],["speed",1,237],["gondola",3,504,89],["spring",2,420]);
  add("Schneeballprinzip","Schneebälle zerplatzen nach zwei Landungen.",649,125,[
    row([407,168],slick(74,550)),
    row([134,515],span(63,644,32)),
    row([462,210],span(131,287),span(383,704,-23)),
    row([633,424],span(81,721,18)),
    row([271,567],span(193,635,-19)),
    row([502,213],slick(36,562))
  ],[[1,213],[3,184],[5,589]],["hammer",2,319],["rope",2,335],["gondola",5,108,60],["spring",3,535]);
  add("Sturm am Säntis",bosses[3],79,638,[
    row([237,625],span(150,738,21)),
    row([572,276],slick(79,665)),
    row([187,477],span(45,325,18),span(421,613)),
    row([272,525],span(145,710,-31)),
    row([611,301],slick(180,738))
  ],[[1,694],[3,567],[5,235]],["shield",1,413],["radio",2,380],["radio",4,458],["gondola",3,370,79]);

  add("Dienst nach Dose","Spring über die rot blinkenden Dampfventile.",658,667,[
    row([502,277],belt(179,692,-1)),
    row([355,594],span(63,630,22)),
    row([150,496],belt(73,537)),
    row([398,226],span(139,730,-28))
  ],[[1,238],[2,573],[3,106]],["hammer",1,347],["steam",1,420],["steam",3,319],["lift",1,691,228]);
  add("Alles im Griff","Weiche den ausfahrenden Roboterarmen aus.",64,156,[
    row([128,432],span(55,603,18)),
    row([529,250],belt(189,717)),
    row([381,656],span(33,451,-25),span(562,739)),
    row([113,356],belt(63,637,-1)),
    row([566,188],span(100,719,16))
  ],[[1,493],[2,671],[3,624]],["speed",1,338],["arm",2,460],["arm",4,294],["slide",3,508,47]);
  add("Flug der Konserven","Magnetkräne ziehen Metalldosen nach oben.",104,598,[
    row([331,692],span(133,741,-20)),
    row([623,266],belt(203,688,-1)),
    row([462,241],span(62,584,23)),
    row([183,509],belt(94,270),span(376,724,-20)),
    row([224,679],span(116,704))
  ],[[1,718],[3,116],[4,651]],["shield",2,363],["magnet",2,517],["magnet",4,449],["rope",3,320],["press",1,431]);
  add("Bandarbeit","Mit dem Hammer durch die Engstelle.",683,94,[
    row([599,358],belt(225,726)),
    row([283,655],span(130,708,22)),
    row([503,231],belt(61,605,-1)),
    row([153,404],span(32,270),brittle(270,365),span(365,591)),
    row([528,194],belt(135,737)),
    row([321,654],span(41,709,-27))
  ],[[1,396],[3,102],[5,691]],["hammer",2,420],["arm",1,478],["press",3,316],["steam",5,416],["lift",2,670,330]);
  add("Poltergeist im Blech",bosses[4],67,644,[
    row([142,559],span(76,645,25)),
    row([483,224],belt(168,716,-1)),
    row([298,641],span(87,697,12)),
    row([584,132],belt(57,657)),
    row([216,508],span(98,728,-12))
  ],[[1,610],[3,145],[4,620]],["helmet",2,347],["coil",3,425],["press",2,576],["arm",4,359]);

  add("Über den Dächern","Aussenlifte fahren bis an die Glasfassade.",66,119,[
    row([257,616],span(159,721,-16)),
    row([556,326],span(204,625,24)),
    row([374,582],span(39,462),span(549,694)),
    row([108,414],span(63,602,-19)),
    row([501,234],span(49,671,9))
  ],[[1,676],[3,654],[4,169]],["boots",2,270],["lift",0,87,332],["lift",2,703,329],["swing",3,506,67]);
  add("Glasbruch","Das Glas hält nur einen Augenblick.",661,661,[
    row([423,114],span(46,235),brittle(235,346),span(346,573)),
    row([169,480],span(94,643,19)),
    row([564,228],span(174,691,-21)),
    row([319,602],span(35,394),brittle(394,498),span(498,727)),
    row([118,373],span(69,714,23))
  ],[[1,78],[2,589],[4,679]],["speed",2,324],["rope",3,458],["bolt",3,418],["bolt",5,535]);
  add("Tanz am Haken","Schwingende Stahlträger helfen über die Lücken.",64,158,[
    row([148,568],span(47,687,23)),
    row([407,649],span(111,467),span(579,727)),
    row([211,431],span(49,603,-20)),
    row([537,283],span(147,687,28)),
    row([367,604],span(64,437),span(552,714)),
    row([115,309],span(30,567,-22))
  ],[[2,695],[4,651],[5,646]],["helmet",1,267],["swing",2,520,81],["swing",5,496,86],["bolt",3,330],["spring",4,206]);
  add("Wolkenbruch","Verlasse die markierte Blitzspur rechtzeitig.",679,645,[
    row([633,270],span(173,729,-25)),
    row([347,565],span(68,666,26)),
    row([145,393],span(79,483),span(615,733)),
    row([425,238],span(156,699,-21)),
    row([624,336],span(72,717,26)),
    row([184,555],span(52,734,-15))
  ],[[1,245],[3,661],[5,111]],["shield",2,232],["bolt",1,471],["bolt",4,546],["bolt",6,390],["swing",3,549,66],["lift",3,54,220]);
  add("Der letzte Dosenöffner",bosses[5],61,624,[
    row([231,661],span(90,734,24)),
    row([584,295],span(126,645,-19)),
    row([189,536],span(53,309),brittle(309,418),span(418,716)),
    row([480,248],span(158,691,21)),
    row([617,345],span(56,732,-26)),
    row([136,570],span(78,710,18))
  ],[[1,422],[3,259],[5,466]],["hammer",4,290],["rod",2,402],["rod",5,309],["bolt",3,597],["bolt",6,382],["lift",0,51,224],["swing",4,91,45]);
  return {worlds,powers,bosses,levels};
})();
