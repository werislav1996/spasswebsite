/* TEDOOM · Fünf Felder pro Zeichen. Legende und Wegprüfung in README.md. */
(() => {
  'use strict';
  const episodes=['Die letzte Lieferung','Verdorbenes Nassfutter','Inferno am Futternapf'];
  const levels=[];
  function map(id,name,story,par,light,landmark,places,rewards,plan='',extra={}){
    const episode=Number(id[1]),mission=Number(id[3]);
    const next=mission===9?['E1M4','E2M6','E3M6'][episode-1]:
      mission===8?(episode===3?null:'E'+(episode+1)+'M1'):'E'+episode+'M'+(mission+1);
    levels.push(Object.freeze({id,index:levels.length,name,story,par,light,landmark,episode,mission,
      chapter:episodes[episode-1],theme:['base','factory','inferno'][episode-1],next,
      places:places.split('|'),rewards:rewards.split(' '),plan:plan.trim().split(/\s+/),...extra}));
  }
  map('E1M1','HANGAR 01','Premium-Futter hat ein Portal geöffnet. Und Ted aus dem Mittagsschlaf gerissen.',185,.78,'crate','Hangar|Reaktorkern','backpack berserk','',{legacy:0,boss:0,lesson:'fan'});
  map('E1M2','DAS MUNITIONSLAGER','Die Inventur stimmt auf die Patrone genau. Bis Ted das erste Fass trifft.',215,.82,'crate','Palettenlager|Hochregal|Verladekran','shotgun backpack blueArmor',`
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
  map('E1M3','KOMMUNIKATIONSZENTRALE','Zwei Sendekreise funken Martins Bestellung ins All. Trenne beide Leitungen.',250,.68,'terminal','Relais West|Leitstelle|Funkmast','scanner plasmaGun mega',`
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
  map('E1M4','DIE KLÄRANLAGE','Der Vorfluter läuft rückwärts. Öffne die Schleuse und senke den Pegel.',245,.7,'pump','Vorklärung|Pumpensumpf|Wartung','suit berserk mega',`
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
  map('E1M5','DAS KÜHLHAUS','Hinter den vereisten Schotten klopft die Nachtschicht. Der Thermostat taut sie auf.',260,.45,'ice','Schockfroster|Kältegang|Auftaukammer','visor blueArmor invisible',`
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
  map('E1M6','REAKTORBLOCK 9','Drei Konsolen halten den Kern in der Schwebe. Öffne den inneren Ring.',290,.74,'reactor','Kühlmantel|Kern 9|Turbinen','invuln bfg backpack',`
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
  map('E1M7','DIE STARTRAMPE','Die letzte Rakete trägt Laras Nachschub. Hole die Karten aus den beiden Türmen.',300,.94,'rocket','Westturm|Startfeld|Ostturm','blueArmor invuln mega',`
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
  map('E1M8','CYBER-LARAS FESTUNG','Lara hat die Rampe verriegelt. Nutze die Hubpfeiler zwischen ihren Salven.',220,.77,'reactor','Bastion|Maschinenhalle|Bunker','mega bfg invuln',`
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
  map('E1M9','MARTINS PAUSENRAUM','Ein doppelter Espresso für Martin. Zwei Läufe für Ted. Niemand stempelt aus.',170,.91,'coffee','Kaffeebar|Mittagstisch|Burgerautomat','super mega bfg',`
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
  map('E2M1','NASSFUTTERWERK','Der Riss verschlingt die Produktion. Starte das Werk, bevor die Dosen Beine bekommen.',215,.76,'press','Lieferhangar|Abfüllreaktor','heavy visor','',{legacy:1,boss:1,lesson:'burst'});
  map('E2M2','DIE ABFÜLLANLAGE','Die Presse läuft im Takt. Schnapp die Doppelflinte und tritt auf die Stoppplatte.',250,.81,'press','Dosenzufuhr|Stampfwerk|Versand','invuln chainsaw backpack',`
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
  map('E2M3','MARTIN CITY BEI NACHT','Die Neonkatze zeigt den Weg. Unter dem Parkdeck bunkert Martin sein Arsenal.',295,.59,'neon','Altstadt|Ringstrasse|Parkdeck','bfg heavy invisible',`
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
  `,{outdoor:true,minor:['PARKHAUS-CHEFIN','spider']});
  map('E2M4','DIE TIEFGARAGE','Drei Parkdecks, ein Ticket. Bei rotem Licht springen die Garagentore auf.',270,.52,'car','Einfahrt|Parkdeck B|Treppenhaus','visor super mega',`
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
  map('E2M5','DAS VERGESSENE LABOR','Im Glas schwimmt ein zweiter Ted. Schalte die Inkubatoren ab, bevor er Befehle gibt.',305,.64,'tank','Biobank|Isolierstation|Versuch 13','plasmaGun invuln mega',`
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
  map('E2M6','DIE KANALISATION','Das Abwasser singt im Chor. Senke den Ostpegel und setze die Schleuse unter Druck.',285,.5,'pump','Siphon|Überlauf|Schieber','suit visor invuln',`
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
  map('E2M7','DIE CHEFETAGE','Diana hat die Unterschrift auf drei Büros verteilt. Der Lift führt ins Archiv.',315,.72,'desk','Archiv|Empfang|Sitzungssaal','backpack bfg mega',`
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
  `,{minor:['PERSONALCHEFIN','reviver'],tower:true});
  map('E2M8','DIE BARONIN','Zerschiesse die beiden grün gestreiften Akkus. Dianas Herz hängt am Werksnetz.',240,.66,'tank','Kondensator|Herzmaschine|Dynamo','mega invuln bfg',`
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
  map('E2M9','BÜROKRATISCHE HÖLLE','Passierschein A38 ist beidseitig zu miauen. Die Drucker sind anderer Meinung.',240,.83,'printer','Posteingang|Finanzen|Druckerei','mega bfg invuln',`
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
  `,{minor:['LEITER FORMULARWESEN','general'],music:'break',circuit:'FORMULAR A38'});
  map('E3M1','DAS HÖLLENTOR','Hinter der letzten Presse beginnt die Wüste. Öffne das Tor mit der roten Karte.',245,.75,'torch','Kesselhaus|Bruchstelle|Höllentor','suit heavy berserk',`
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
  map('E3M2','DER SEE DER NEUN LEBEN','Über dem See hängt ein blauer Funke. Das Portal auf der Südinsel führt zum Nordufer.',300,.91,'statue','Westinsel|Neun Leben|Nordufer','suit mega invuln',`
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
  map('E3M3','KATHEDRALE DER DOSEN','Im Lavahof riecht es nach Weihrauch und Thunfisch. Wecke den Altar in der Krypta.',260,.7,'statue','Gruft|Lavahof|Seitenschiff','invuln backpack','',{legacy:2,boss:2,lesson:'rush'});
  map('E3M4','DIE KATAKOMBEN','Folge den Stimmen hinter den Urnen. Die Grabplatte löst die Verriegelung.',330,.43,'torch','Urnengang|Beinhaus|Grabsaal','visor mega berserk',`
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
  map('E3M5','DER TURM DES TROCKENFUTTERS','Von der Gruft ins Glockenwerk. Die goldene Karte liegt über der Asche.',340,.68,'statue','Gruft|Glockenwerk|Zinne','mega invuln bfg',`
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
  map('E3M6','DAS LABYRINTH DER HUNGRIGEN','Zwei Portale tauschen die Himmelsrichtungen. Die Katzen aus Stein bleiben stehen.',350,.57,'statue','Sonnentor|Katzenkopf|Mondtor','scanner mega invuln',`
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
  map('E3M7','DIE LETZTE DOSE','Die Legion bewacht Martins Vorratskammer. Sammle das Arsenal unter freiem Himmel.',380,.85,'torch','Waffenkammer|Höllenhof|Bluttribüne','invuln mega heavy',`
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
  map('E3M8','TITAN MARTIN','Drei Siegel speisen Martins Kanone. Zerstöre sie und hol Ted die letzte Dose.',300,.79,'statue','Flammentor|Dosenthron|Schlund','mega invuln heavy',`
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
  map('E3M9','DIE GESCHÄFTSLEITUNG','Jeder hier ist Geschäftsführer. Ted verlangt einen Pfotenabdruck als Beweis.',330,.84,'sofa','Vorzimmer|Katzenrat|Thronsessel','invuln mega bfg',`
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
  `,{minor:['VIZE-TED','general'],music:'break',circuit:'PFOTENABDRUCK',reward:'GOLDENE CHEFDOSE'});
  const skills={
    kitten:{label:'Nur mein Nassfutter',damage:.42,pace:.72,stock:1.65},
    easy:{label:'Entspannt',damage:.62,pace:.86,stock:1.32},
    normal:{label:'Normal · Krallen raus',damage:1,pace:1,stock:1},
    ultra:{label:'Ultra-Katzengewalt',damage:1.12,pace:1.18,stock:.93},
    nightmare:{label:'Albtraum beim Tierarzt',damage:1.24,pace:1.34,stock:.86}
  };
  globalThis.TedoomCampaign={levels:Object.freeze(levels),skills,episodes};
})();
