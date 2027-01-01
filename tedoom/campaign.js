/* TEDOOM · Fünf Felder pro Zeichen. Legende und Wegprüfung in README.md. */
(() => {
  'use strict';
  const episodes=['Der erste Riss','Die besessene Stadt','Die letzte Legion','Die Aschekrone'];
  const levels=[];
  function map(id,name,story,par,light,landmark,places,rewards,plan='',extra={}){
    const episode=Number(id[1]),mission=Number(id[3]);
    const next=mission===9?['E1M4','E2M6','E3M6','E4M5'][episode-1]:
      mission===8?(episode===episodes.length?null:'E'+(episode+1)+'M1'):'E'+episode+'M'+(mission+1);
    levels.push(Object.freeze({id,index:levels.length,name,story,par,light,landmark,episode,mission,
      chapter:episodes[episode-1],theme:['base','factory','inferno','inferno'][episode-1],next,
      places:places.split('|'),rewards:rewards.split(' '),plan:plan.trim().split(/\s+/),...extra}));
  }
  map('E1M1','HANGAR 01','Ein Funkspruch mit Martins Stimme öffnet den Riss im Hangar. Nur Ted entkommt der ersten Welle.',185,.78,'crate','Hangar|Reaktorkern','backpack berserk','',{legacy:0,boss:0,lesson:'fan'});
  map('E1M2','DAS MUNITIONSLAGER','Im Munitionslager tragen die Toten noch ihre Uniformen. Hinter den Paletten wartet die erste Schrotpatrouille.',215,.82,'crate','Palettenlager|Hochregal|Verladekran','shotgun backpack blueArmor',`
    ?##h.%#r..##>
    .m.#-##+h%##R
    +%z-.-.5.#m.l
    -##I###D###-#
    .%h+.^.%m.#.0
    -#%..+..%-h.#
    z#.+.%^.+.#-#
    .$#-###-##g.%
    ###.m#z8--.+.
    .H-+.##-###.&
    h..-z--.z#0##
    ######@..-..#
  `);
  map('E1M3','KOMMUNIKATIONSZENTRALE','Zwei Sendekreise übertragen den Ruf der Legion. Trenne beide Leitungen, bevor weitere Truppen landen.',250,.68,'terminal','Relais West|Leitstelle|Funkmast','scanner plasmaGun mega',`
    #.a.g.#>#..a.&
    $h*+..#A#.d*+#
    #.-##I#-#I##-#
    #z.5--.m.-0.h#
    #I#-#*+.*#D#I#
    .%.m#-##-#^g.*
    .d+#.u.#.+.#.#
    -*.#-###U#--.#
    #I##h-3.z##I-#
    ?..z.#+.@.-8p#
    #H.*-..##.m..#
  `,{secret:'E1M9',circuit:'SENDESCHLEIFE'});
  map('E1M4','DIE KLÄRANLAGE','Blut läuft gegen die Strömung. Öffne die Schleuse und senke den Pegel zum Kühlhaus.',245,.7,'pump','Vorklärung|Pumpensumpf|Wartung','suit berserk mega',`
    ##a..s~~.##0.?
    #.p+#==#.f--.#
    #-##*~~#-##.l#
    #-#~~==#:#I#.#
    #m0~~=.g.#y-.#
    $.+===+###Y###
    #.#~~*~.d-.#>#
    #D#~f~=.##-#A#
    #z--:=.5--m--#
    #.H#-##I#.+d.#
    ##-#h#3..#*#-#
    #&.p.-.@.-.8.#
  `,{circuit:'ABWASSERPUMPE',drain:true});
  map('E1M5','DAS KÜHLHAUS','Hinter den vereisten Schotten kratzt etwas am Stahl. Der Thermostat weckt die Höllenhunde.',260,.45,'ice','Schockfroster|Kältegang|Auftaukammer','visor blueArmor invisible',`
    #&##p..j##.a.#
    .h.-.**.#-.*g#
    .*.#A##.#-#-.#
    .0-..#.3.m#I##
    ##I#-#*##-#*j?
    >R.M.#..D.-.##
    ##*#-##-##.f.#
    #p.A0--g.#+*.#
    #.##I#*#-##-##
    #r.h.#.8.5-..$
    #.l..#-#*##.z#
    ######@.---H.#
  `,{circuit:'ABTAUEN',minor:['FROST-MARTIN','knight'],music:'quiet',cold:true});
  map('E1M6','REAKTORBLOCK 9','Der Reaktor speist Laras Panzerung. Drei Konsolen halten den inneren Ring verschlossen.',290,.74,'reactor','Kühlmantel|Kern 9|Turbinen','invuln bfg backpack',`
    ###a.0.g.4.a###
    #$-.*+--+*h.-.#
    #.l-##I#I##-.f#
    #.+#..d^...#+.#
    #5#.p.###.m.#-#
    #-#.*##>##*.#-#
    .hI.^#*A*#^gIl.
    .+#.d##M##..#+.
    #-#.:.A.A.:.#-#
    #a#-#.6*0.#-#.?
    #.#s##I.I##p#-#
    #f.---hD.m---.#
    #&##+.H3.+##.8#
    #####..@..#####
  `,{circuit:'KERNRIEGEL',minor:['WACHDIENST LARA','lara'],shift:true});
  map('E1M7','DIE STARTRAMPE','Die letzte Rakete soll die Seuche in die Stadt tragen. Hol die Karten aus beiden Türmen.',300,.94,'rocket','Westturm|Startfeld|Ostturm','blueArmor invuln mega',`
    r..g.###>###.f.u
    .+.5.###R###.6+.
    ..^-.--.U.--.:..
    #I#D##.l.M##D#I#
    ..p..^..*..^.h..
    .+...+.###.+..+.
    .m.4..#***#.g.f.
    .^..s..###...^..
    .+.H.+..*..+.0+.
    .f...m.-.-.p...l
    ##I##-##-##-##I#
    $.0-.h..3..h-.8?
    #####.H.@..&####
  `,{outdoor:true,minor:['STARTLEITERIN DIANA','gatling']});
  map('E1M8','CYBER-LARAS FESTUNG','Cyber-Lara bewacht die Startrampe. Geh zwischen ihren Raketensalven hinter den Hubpfeilern in Deckung.',220,.77,'reactor','Bastion|Maschinenhalle|Bunker','mega bfg invuln',`
    #####.>.#####
    ##...#F#...##
    #.6..*.*..4.#
    #.+..:.:..+.#
    ?.0...X...0.&
    ##I.##.##.I##
    #...:...:...#
    #.##..+..##.#
    #.g.4...6.h.#
    #0+..:.:..+H#
    ##.l..3..p.##
    ##$#..@..####
  `,{boss:0,arena:true,counter:'pistol'});
  map('E1M9','MARTINS PAUSENRAUM','Martins Trupp hat den Pausenraum verbarrikadiert. Im Hinterzimmer liegt das Arsenal der Vermissten.',170,.91,'coffee','Kaffeebar|Mittagstisch|Burgerautomat','super mega bfg',`
    ####$.###>###
    #*.*.h.m.A.*#
    #.z.#.##.#+.#
    ?..+..*..+..&
    #.p..k.0..p.#
    #+*.##.##.*+#
    #.5.g.a.m.4.#
    ###I##D##I###
    #*.z.3..z..*#
    #.H.-.@.-.8.#
  `,{music:'break',circuit:'KAFFEEKASSE'});
  map('E2M1','DAS BESESSENE WERK','Die Rakete ist zerstört, doch unter der Stadt pulsiert ein zweiter Riss. Folge Dianas Stimme ins Werk.',215,.76,'press','Lieferhangar|Abfüllreaktor','heavy visor','',{legacy:1,boss:1,lesson:'burst'});
  map('E2M2','DIE ABFÜLLANLAGE','Unter der Presse liegen leere Rüstungen. Hol die Doppelflinte und tritt auf die Stoppplatte.',250,.81,'press','Dosenzufuhr|Stampfwerk|Versand','invuln chainsaw backpack',`
    #.u.g###.b.e#
    #i.+.#$.l.*.#
    #.##-##-#I#-#
    .e/!/x/!//g.#
    .+#-#*#-#*#+#
    #0#.p.#.h.#6&
    #-##I#U##I#-#
    #.m/!//e/!/n.
    ?.+#*#D#*#+..
    ##-##.9.##B##
    #.f--.H.--.>#
    #.5.#.@.#3.0#
  `,{circuit:'NOTSTOPP'});
  map('E2M3','MARTIN CITY BEI NACHT','Die Strassen sind menschenleer. Unter dem Parkdeck sammelt Martin seine verbliebenen Truppen.',295,.59,'neon','Altstadt|Ringstrasse|Parkdeck','bfg heavy invisible',`
    #?.h.#.6.#g.u.#
    #*.D.#.f.#.-+.#
    ##I-##.:.##-I##
    .m...c..*..p..e
    .+##I##-##I##+.
    .#4.5h#.#.g.#.#
    .#^..+#.#.+.#.#
    .#-##I#M#I#D#.#
    .k...*.+.*...n.
    .+##-##.##-##+.
    .#r.i.#.#.h9#.&
    .#H.+.#.#.+0#-#
    .e.---.3.---.j.
    $##>RU.@.##.8##
  `,{outdoor:true,minor:['SPINNENKÖNIGIN','spider']});
  map('E2M4','DIE TIEFGARAGE','Die Warnlampen wechseln auf Rot. Hinter den Garagentoren lauern Dianas Spinnen.',270,.52,'car','Einfahrt|Parkdeck B|Treppenhaus','visor super mega',`
    #.e..*.g.+..y#
    #.+.+.+.+.+..#
    ?.*.k..0.*.n.#
    ##-####I####:#
    #.p*#h.A.i#..#
    #.+.#..#..#e.#
    #.5.#.A#A.#*.$
    #.:##m.#.c##-#
    #...+.9..+..j#
    #g.*.k.*..*..#
    #-##I##D##I#-#
    #a.&##.3.##Y.#
    #.0--..@.##>.#
  `,{circuit:'ALARMLICHT',ramps:true});
  map('E2M5','DAS VERGESSENE LABOR','Versuch 13 trägt Martins Gesicht. Der General weckt in den Inkubatoren eine neue Legion.',305,.64,'tank','Biobank|Isolierstation|Versuch 13','plasmaGun invuln mega',`
    &..w.*##>##*q.a
    ##I##-##R##-#I#
    a..e#-#.M.#-#j.
    .**.-f.#A#.i-*.
    .h.0###-.-###6.
    #-##.n.*.*.g#-#
    #.p-.+#I#I#-e.#
    #*##-#r.w.#-##*
    #.z.9#.*..#.:.c
    #?#-##D####-#$#
    #.d.*-.H.5-.*t#
    #.3..#.@.#..0.#
  `,{secret:'E2M9',circuit:'INKUBATOR',minor:['VERSUCH 13','general']});
  map('E2M6','DIE KANALISATION','Die Stimmen der Toten hallen durch die Rohre. Senke den Ostpegel und öffne die Schleuse.',285,.5,'pump','Siphon|Überlauf|Schieber','suit visor invuln',`
    ###u.h.##.p..b#
    #?##-#-#~=#I#-#
    #.k~~=~=~.x##.#
    #=##=#*#-#=##i.
    #.0#j#f#6#~*#.#
    #=##=#~#U##=#:#
    #t~~=.=e.~~=.g#
    #*#.#I##~#I##-#
    .a#~#q..=~m.#.&
    #-#=#-##=##=#-#
    .l.9-.H.#.5~.n.
    $#I##.3.##B##I#
    .0---.@.--A--.>
  `,{drain:true,circuit:'SCHLEUSE',music:'quiet'});
  map('E2M7','DIE CHEFETAGE','Feuerpriesterin Lara ruft die gefallene Wachmannschaft zurück. Durchsuche die drei Büros vor dem Lift.',315,.72,'desk','Archiv|Empfang|Sitzungssaal','backpack bfg mega',`
    #y.g*.#>##w.*r#
    #.#+..#Y##.*+.#
    #.e#-##R##-#i.#
    $.*#..oM...#*.?
    ##I#:+#U#+:#I##
    #j..n.#.#.h..q#
    #.*#D##I##D#*.#
    #.6#.*.u.*.#.9#
    #g.#t.#+#.x#.e#
    #:#I##-#-##I#:#
    #..h.-.5.-.p..#
    #*.+.0#3#H.+.*#
    #&###..@..###4#
  `,{minor:['HOHEPRIESTERIN LARA','reviver'],tower:true});
  map('E2M8','DIE BARONIN','Zwei grün markierte Akkus halten Dianas Herz am Schlagen. Zerstöre sie, bevor du die Baronin angreifst.',240,.66,'tank','Kondensator|Herzmaschine|Dynamo','mega invuln bfg',`
    ######.>.######
    #$..0.#F#.0..&#
    #..+...X...+..#
    #.*..:...:..*.#
    #.N.#..+..#.N.#
    #.-.g.~~~.i.-.#
    ##I#..~.~..#I##
    #6..:.~~~.:..6#
    #.+..#...#..+.#
    #.4...9H9...4.#
    #?##..5.3..####
    ####...@...####
  `,{boss:1,arena:true,counter:'overload'});
  map('E2M9','DAS SCHWARZE ARCHIV','In den Akten stehen die Namen der Besessenen. Der General bewacht das Siegel im Archiv.',240,.83,'printer','Posteingang|Finanzen|Druckerei','mega bfg invuln',`
    #.a.*.e*-g.*.y#
    #-###########-#
    #.o.*-h.*.k.*.#
    ##I##-#####I#D#
    #.9.*.##$.w.#.#
    #*###-###+#.#*#
    #j..e-.M.*#.#i#
    #-#I##I##-#-#-#
    ?.*.6.k.*-e.*.#
    ####-######I#A#
    #&.h.*.3.*.g#Y#
    #.0.-H.@.-..#.>
  `,{minor:['ARCHIVKOMMANDANT','general'],music:'break',circuit:'FORMULAR A38'});
  map('E3M1','DAS HÖLLENTOR','Dianas Herz steht still. Dahinter liegt das Tor zur Aschewüste. Öffne es mit der roten Karte.',245,.75,'torch','Kesselhaus|Bruchstelle|Höllentor','suit heavy berserk',`
    #r.t..###.>.###
    #.##p.#?#.R.#&#
    #q##-##-##-##.#
    #..*==fs=..*v.#
    #.~=#~.~#~=~:.#
    #.6.#.n.#.4.#g#
    #-#~#-#-#~#-#.#
    #w.=.j+.+.c.=.#
    #.*##I#D#I##*.#
    #.-.m..9..h.-.#
    $..*#.5.3.#*k.#
    ###0-.H@..-.8##
  `,{outdoor:true});
  map('E3M2','DER SEE DER NEUN LEBEN','Über dem See ziehen Seelenwächter ihre Kreise. Das Portal auf der Südinsel führt zum Nordufer.',300,.91,'statue','Westinsel|Neun Leben|Nordufer','suit mega invuln',`
    .Tn.*.###.u..q.
    .+..s.===..*.+.
    ..f*..###.v..6.
    ###############
    .t..~~~.>.~~~..
    .*.q~~~#U#~~i*.
    .0.===.x..===.4
    ~=~~#~.+.v#~~=~
    ~=~~f~*.*~s~~=~
    ?=.~~~=.~~~..=&
    .9.c==.5===.n..
    ..T.~~.3.~~.0*.
    .H*.~~.@.~~.g.$
  `,{outdoor:true,lake:true});
  map('E3M3','KATHEDRALE DER ASCHE','Martins Titan erhebt sich zum ersten Mal im Lavahof. Wecke den Altar in der Krypta.',260,.7,'statue','Gruft|Lavahof|Seitenschiff','invuln backpack','',{legacy:2,boss:2,lesson:'rush'});
  map('E3M4','DIE KATAKOMBEN','Die Stimmen hinter den Urnen verraten den Durchgang. Die Grabplatte löst die Verriegelung.',330,.43,'torch','Urnengang|Beinhaus|Grabsaal','visor mega berserk',`
    #?..j--#a--.#.>
    ###-##s###-w#B#
    .t.-#0---#-##-#
    -*-##I##x--.c.#
    -#---n.#I##-###
    q#I##-##.9#-.*$
    .-.v#-.f.-#-#-#
    #*#-###D###p#-#
    #.6--.M..--.#b#
    ##I#.*+*.#I##-#
    &.p-.h...-.j--#
    ##-#.*+*.#I####
    .H.-.5.3.-.0.*#
    .8.#..@..#.g..#
  `,{music:'quiet',minor:['KRYPTENHÜTER','knight'],circuit:'GRABRIEGEL'});
  map('E3M5','DER GLOCKENTURM','Der Glockenschlag ruft Verstärkung aus der Gruft. Die goldene Karte liegt über der Asche.',340,.68,'statue','Gruft|Glockenwerk|Zinne','mega invuln bfg',`
    &..q.#.>.#a..w.
    ##I#-##Y##-#I#.
    .r.i.:.M.:.t.#.
    .*.+.#*A*#.+.*.
    #D###I#-#I###:#
    #n..f.#R#.*.g.#
    ###-###-###-###
    #.v.*.:.:.o..y#
    #.#+#I###I#+#.#
    #:###.4.6.###:#
    .x9.*..h..*.s.?
    .+##-##D##-##+.
    .c--..H3..0--j.
    $####..@..#####
  `,{secret:'E3M9',minor:['GLÖCKNERIN','mother'],tower:true,circuit:'GLOCKE'});
  map('E3M6','DAS LABYRINTH DER HUNGRIGEN','Zwei Portale verdrehen die Wege. Nutze die steinernen Wächter als Orientierung.',350,.57,'statue','Sonnentor|Katzenkopf|Mondtor','scanner mega invuln',`
    ?.*.t#T..v.#*.a
    ##I#-#-###-#-##
    ..c#-#.#>A.-.n.
    .+.#s#I#U##I#+.
    .q---.g#.#Q-..w
    .#-#*#.#-#I###-
    -#j#.#A.*..-.6-
    -#I#p###I##-#-#
    .5.*--.y.--f#.x
    ##-##I###I##-#-
    .u.w#.9.T#h*..Q
    .+#+#-###-##I##
    .e-Y..H3..-o.0$
    &###..@..##.4##
  `,{shift:true,music:'quiet',circuit:'MONDTOR'});
  map('E3M7','DIE LETZTE LEGION','Zwischen Ted und der Festung steht die letzte Legion. Sammle die schweren Waffen im offenen Hof.',380,.85,'torch','Waffenkammer|Höllenhof|Bluttribüne','invuln mega heavy',`
    #?.v.q.##>##.w.v.#
    #..*.4.##R##.6.*.#
    ##-#.#-##-##-#.#-#
    .n..i...oM...g..t.
    .+.~~.+..*..+.~~+.
    .*.==...~~~...==*.
    .f.~~.t.~r~.q.~~v.
    .+..^.x.===.s.^.+.
    .w..i...*.*...n..c
    ##I##-###+###-##I#
    #.H..9..7..6..4.0#
    #&.8.+..5..+..3.$#
    ######...@...#####
  `,{minor:['LEGIONSKOMMANDANT','general'],outdoor:true});
  map('E3M8','TITAN MARTIN','Drei Siegel speisen die Kanonen des Titanen. Brich die Siegel und halte den Titanen auf.',300,.79,'statue','Flammentor|Eisenthron|Schlund','mega invuln heavy',`
    #######.>.#######
    ##...*..F..*...##
    #.N..+..X..+..N.#
    #..:..~~~~~..:..#
    $.+..*..=..*..+.?
    #..f.#..=..#.q..#
    #.6..:..N..:..6.#
    #..##..=.=..##..#
    #.4..t.~.~.v..4.#
    #.+..:..*..:..+.#
    #.0.#..+.+..#.H.#
    #&..9..7.6..5...#
    ###...H.@.0...###
  `,{boss:2,arena:true,outdoor:true,counter:'ram'});
  map('E3M9','DAS OBERKOMMANDO','Hier gab Martin den ersten Befehl. Vernichte seine letzte Garde und sichere das Kommandosiegel.',330,.84,'sofa','Vorzimmer|Katzenrat|Thronsessel','invuln mega bfg',`
    #&.o.*.##>##.*.o.?
    #.v..t.##A##.w..q#
    #.+##-##.M.##-##+#
    #.*..x...*...i..*#
    #.0##I##.+.##I##6#
    #D#..c.#.-.#.n.#D#
    #.w.*..:.a.:..*.v#
    #.-.+.###+###.+.-#
    #.f...t..j..g...q#
    ##I##D##I#I##D#I##
    #$.4.*.79.6.*.5.0#
    ####..H..@..3.####
  `,{minor:['GENERAL MARTIN','general'],music:'break',circuit:'SIEGEL',reward:'KOMMANDOSIEGEL'});
  map('E4M1','HINTER DEM RISS','Beim Sturz des Titanen zerbrach der Boden des Thronsaals. Hinter dem Riss hört Ted Laras Stimme. Hol die rote Karte aus dem Westturm.',255,.78,'torch','Westturm|Rissbrücke|Wachtor','visor mega berserk',`
    #######.>.#######
    #r.t..##R##..v.?#
    #.+.*.#...#.*.+.#
    #.6..-D.n.D-..0.#
    ##-#I#..*..#I#-##
    .f..^...=...^..i.
    .+.~~=~~=~~=~~.+.
    .0.=.t.===.g.=.4.
    $.+..#..p..#..+.&
    #..d.#I###I#.h..#
    ##-#...9*5...#-##
    #.8.+..H.0..+.3.#
    ######..@..######
  `,{outdoor:true});
  map('E4M2','DIE SCHMELZE','Die Legion giesst hier die Zacken der Aschekrone. Öffne den Ablass am Westbecken, dann überquere den Lavagraben zur blauen Karte.',305,.66,'turbine','Ablass|Gussgraben|Kühlwerk','mega plasmaGun suit',`
    #?#####>#######
    #.##.##U##.#.u#
    #.s.4.+.+.I.i.#
    ##-##-#I###...#
    .a.t#v.0..#-.-#
    .+..#I###I##A##
    .*.q.=.f..=..x.
    .~~=~~~=~~~=~~.
    .n.6..==..t.*.$
    #I##-#D#-###-##
    &..c.#.g.5-..j.
    #.+..-..H.#.+.#
    ###8..9..3..0##
    #####..@..#####
  `,{drain:true,circuit:'ABLASS'});
  map('E4M3','DAS BEINHAUS','Die Feuerpriesterin hat die Toten aus der Wachgruft gerufen. Öffne ihre Kapelle mit der gelben Karte.',335,.43,'ossuary','Totengang|Kapelle|Wachgruft','scanner invuln heavy',`
    ######.>.#######
    ##?.#.*M*.#..t.#
    #.n.I..0..I..+.#
    #-#I###Y###I##-#
    #j.-..4..s..-..$
    #-#-##*+*##-##-#
    #v#..g...f.-.i.#
    #D##I##-##I##-##
    #.0..#...#*.c..#
    #.+.d-.^.-..+..#
    #9#-##...#-###-#
    #6..p#I#I#n...y#
    ##-##h...#######
    &..-..H.3.-.8.0#
    ######.@.#######
  `,{music:'quiet',minor:['GRUFTPRIESTERIN','reviver']});
  map('E4M4','DIE ZWILLINGSTORE','Jedes Portal führt zu einem anderen Siegel. Die beiden Siegel öffnen das Mitteltor. Eine Fuge im Osten birgt einen dritten Weg.',355,.66,'idol','Morgenstern|Siegeltor|Abendstern','suit mega invuln',`
    #a...q..###..w...a#
    #.*.+...###...+.*.#
    #..n.~=.###.=~.v..#
    #I#.#~=.###.=~#.#I#
    ?..+..t.###.i..+..&
    #T..6..0###0..4..Q#
    ###################
    ###..####>####..###
    #T.i..###A###..t.Q#
    #.+...#..n..#...+.#
    #.H.h...+.+...g.0.#
    ##I##I#..9..#I##I##
    $.c...-..3..-..f..#
    #######..@..#######
  `,{secret:'E4M9',circuit:'SIEGEL',outdoor:true});
  map('E4M5','DIE KRIEGSSCHMIEDE','Die Pressen schlagen im Takt der Marschkolonnen. Folge den Bändern zur Freigabeplatte. Am Ausgang versperrt dir die Eisenwache den Weg.',355,.73,'press','Erzschacht|Amboss|Zeughaus','heavy mega bfg',`
    #######M.>#######
    #.t.###.*.###.b.#
    #..+.###B###.+..#
    #.i.-..v...-.o..$
    ##I###-#I#-###I##
    ..!.n.4.*.6.l.!..
    .//.!//.t.//!.//.
    .+..*.+...+.*..+.
    #D##I###-###I##D#
    #p.%.g-..0-^..i.#
    #.+..##I.I##..+.#
    #..h.#.5*8.#.n..#
    ?.9..-..H..-..3.&
    #######.@.#######
  `,{minor:['EISENWACHE','spider']});
  map('E4M6','DIE ZINNEN','Hoch über dem Lavameer hält die Legion zwei Feuertürme. Lösche beide Leuchtfeuer und nimm den Pass zur Kronwacht.',380,.85,'spire','Westzinne|Hochpass|Ostzinne','invuln mega plasmaGun',`
    ##a..q..##>##..i..a##
    #...+..:##A##:..+...#
    #.t...=...M...=...v.#
    ##-###~#I#.#I#~###-##
    #.f..*~=..6..=~*..n.#
    #.+...=.#.+.#.=...+.#
    #.4.9.#..:.:..#.0.7.#
    #D##I###-###-###I##D#
    #..n.+...*.*...+.w..$
    #.*.###I##D##I###.*.#
    #.q..:..#.g.#..:..t.#
    #.+....5..H..8....+.#
    ?.0..h..+...+..p..3.&
    ########..@..########
  `,{minor:['FLAMMENWÄCHTER','knight'],circuit:'FEUER',outdoor:true,tower:true});
  map('E4M7','DIE KRONWACHT','Rot im Westen, Blau im Osten, Gelb im Nordturm. Die drei Karten öffnen den Weg durch das Spalier der Kronwacht.',415,.76,'statue','Kettenhof|Königsweg|Henkersaal','bfg mega invuln',`
    ###..y...###...>..###
    #..v.+.w.###.*.M..+.#
    #.6..*.0.######Y#####
    ###-##-########U#####
    #r..#..#...####R###u#
    #.+.#.t.^.q...+..v..#
    #.g.*..+..*..+..*.i.#
    ?.0...~~~===~~~...4.$
    ##I#-.=..n.n..=.-#I##
    #f..+.=..+.+..=.+..t#
    #.n...=~..7..~=...w.#
    #-#I###-#I#I#-###I#-#
    #.h..5..9.H.6..8..j.#
    #.+..0..+...+..3..+.#
    #&######..@..########
  `,{minor:['KRONWACHE','baron'],outdoor:true});
  map('E4M8','DIE ASCHEKRONE','Lara trägt die Krone. Zerstöre ihre drei Kerne. Triff sie mit der Pistole, sobald sich ihre Rüstung vor der Salve öffnet.',395,.86,'torch','Brandmal|Aschethron|Eidstein','invuln heavy mega',`
    #########>#########
    ####...*.F.*...####
    #.N..+...X...+..N.#
    #....:..*.*..:....#
    #.+.6.~~.=.~~.4.+.#
    ?...*.=..N..=.*...$
    #.:...~..+..~...:.#
    #..t..==...==..n..#
    #.0..+..7.7..+..H.#
    ##.#I#....4..#I#.##
    #..i..:..*..:..q..#
    #.+...6.....9...+.#
    #.5.0..3.H.8..0.4.&
    ########.@.########
  `,{boss:0,bossName:'ASCHE-LARA',arena:true,counter:'pistol',reward:'DIE ASCHEKRONE IST ZERBROCHEN.'});
  map('E4M9','DAS NEGATIV','Das dritte Tor führt in eine gespiegelte Festung. Suche die rote Karte im Licht und den Schalter zum Rückweg im Schatten.',335,.45,'bell','Tagseite|Spiegel|Nachtseite','mega invuln bfg',`
    #r...+..#..+...a#
    #.+..t..#..i..+.#
    #..~=.T.#.Q.=~..#
    ?..=..q.#.w..=..$
    #.n...*.#.*...v.#
    ##-##-#####-##-##
    #.0..6..#..4..0.#
    #.Q..*..#..*..T.#
    #..+..^.#.^..+..#
    ###I###-#-###I###
    #...+.9...3.+...#
    #.t...#I#I#..####
    #&.5..-.@.-.HRA>#
  `,{music:'quiet',circuit:'SPIEGEL'});
  const skills={
    kitten:{label:'Nur mein Nassfutter',damage:.42,pace:.72,stock:1.65},
    easy:{label:'Entspannt',damage:.62,pace:.86,stock:1.32},
    normal:{label:'Normal · Krallen raus',damage:1,pace:1,stock:1},
    ultra:{label:'Ultra-Katzengewalt',damage:1.12,pace:1.18,stock:.93},
    nightmare:{label:'Albtraum beim Tierarzt',damage:1.24,pace:1.34,stock:.86}
  };
  globalThis.TedoomCampaign={levels:Object.freeze(levels),skills,episodes};
})();
