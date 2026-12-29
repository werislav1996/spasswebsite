// Eigene Einstellungen je Waffe und Träger, von links nach rechts
// Klassisch, Modern und Kit I. Höhen und Koordinaten in Modellmillimetern.
// Die Anker an der Optik, Mündung, Zuführung und den Beschlägen folgen
// den tatsächlich montierten Teilen auch nach einem weiteren Umbau.
const nah=(name,art,hoehe,yaw,pitch,wechsel,tempo=1)=>({name,art,hoehe,yaw,pitch,wechsel,tempo,kamera:'detail'})
const pruefen=(name,z,y,h,yaw=-1.3,pitch=.28)=>({...nah(name,'inspect',h,yaw,pitch),ort:[0,y,z]})
const laden=(name,z,y,h,yaw=-1.21,pitch=.36,wechsel='leer')=>({...nah(name,'reload',h,yaw,pitch,wechsel),ort:[0,y,z]})
const schuss=(name,z,y,h,yaw=1.19,pitch=.34,wechsel='zeitlupe',tempo=.25)=>({...nah(name,'shot',h,yaw,pitch,wechsel,tempo),ort:[0,y,z]})
const magazin=(name,y,h,yaw=-1.24,pitch=-.32,wechsel='taktisch')=>({...nah(name,'reload',h,yaw,pitch,wechsel),ort:[0,y,0],schacht:true})
const spitze=(name,h,yaw=-1.44,pitch=.19,wechsel='zeitlupe')=>({...schuss(name,-18,0,h,yaw,pitch,wechsel,.125),austritt:true})
const teil=(name,anker,h,yaw=-1.24,pitch=.36,art='inspect')=>({...nah(name,art,h,yaw,pitch,art==='shot'?'zeitlupe':undefined,art==='shot'?.25:1),anker})
const schaft=(name,yaw=-1.34,pitch=.89)=>nah(name,'schaft',235,yaw,pitch,undefined,.5)
const hand=(name,art='inspect',wechsel,tempo=.75)=>({name,art,wechsel,tempo,kamera:'hand'})
const zielen=name=>({...nah(name,'aim',141,-1.15,.35,'zielbild',.75),anker:'optic'})
const einbau=(name,anker,h,yaw,pitch)=>teil(name,anker,h,yaw,pitch,'install')
const sicht=(name,h,yaw,pitch)=>teil(name,'optic',h,yaw,pitch,'shot')
export const proben55={
 pistol:[
  pruefen('Blanker Schlitten und Patronenlager',-51,23,106,.81,.71),
  magazin('Magazin unter der Rotpunktbrücke wechseln',-49,196,-.88,-.25),
  sicht('Reflexvisier im Schlittenlauf',93,1.23,.26)],
 compact:[
  magazin('Kurzen Griffschacht leeren',-37,161,-.97,-.49,'leer'),
  schuss('Auswurf neben dem Minivisier',-32,23,111,.73,.82),
  spitze('Kurzlauf vor dem Kompaktschlitten',96,-1.69)],
 revolver:[
  laden('Patronenstern aus der Trommel heben',-56,12,159,-.73,.68),
  spitze('Austritt am schweren Revolverlauf',121,.94,.31),
  teil('Visierbrücke über dem Trommelspalt','optic',119,-1.13,.24)],
 eagle:[
  schuss('Massiver Schlitten im Rücklauf',-33,23,143,1.38,.05),
  pruefen('Verschluss unter dem Rotpunkt',-56,27,113,.98,.79),
  einbau('Reflexplatte auf den Rahmen setzen','optic',158,-1.07,.43)],
 taser:[
  pruefen('Kontaktpaar der Einzelkartusche',-155,16,121,-2.26,.44),
  schuss('Doppelkopf beim Auslösen',-143,13,156,-1.15,.17),
  laden('Doppelkassette aus der Front ziehen',-145,3,187,2.11,-.34)],
 g18:[
  magazin('Überlänge am Pistolenboden',-81,213,-1.53,-.11,'leer'),
  sicht('Rotpunkt beim Schlittenhub',109,.92,.37),
  pruefen('Auswurffenster unter der Reflexplatte',-43,31,106,1.09,.81)],
 b93:[
  magazin('Langen Kasten am Bügel vorbeiführen',-78,194,-1.32,-.3),
  pruefen('Klappgriff unter dem Vorderrahmen',-125,-31,124,-1.62,-.28),
  {...sicht('Visierbewegung im Dreierschuss',126,-1.41,.23),wechsel:'dreifach'}],
 sw500:[
  laden('Leere Hülsen aus der grossen Trommel lösen',-69,14,205,-.49,.59),
  spitze('Mündungsdruck am langen Lauf',158,1.65,.09),
  pruefen('Hahn am verlängerten Rahmen',-14,29,133,-1.13,.2)],
 c96:[
  zielen('Über den Leitervisierbogen zielen'),
  schuss('Auswurf am Holzanschlag',-62,26,129,.41,1.18),
  teil('Holsteranschlag an der Griffnut','schaft',217,-1.39,.19)],
 mp:[
  pruefen('Vordergehäuse und Bedienseite',-109,17,175),
  schaft('Schubstütze hinter dem Rotpunkt',-1.24,.31),
  magazin('Langmagazin hinter der Vorderstütze',-87,213,-1.93,-.29,'leer')],
 mp5:[
  schaft('Holme in die Heckaufnahme schieben',-1.01,.33),
  schuss('Rollenverschluss neben dem Rotpunkt',-119,29,159,1.09,.64),
  spitze('Kurzes Rohr vor dem Handstopper',117,-1.65,.26)],
 uzi:[
  schaft('Drahtstütze im Scharnier drehen',-1.37,1.17),
  magazin('Griffmagazin unter dem Rotpunkt ziehen',-77,198,-1.73,-.26),
  teil('Klarsichtkasten in der Griffschale','magazine',179,-1.43,-.23)],
 p90:[
  laden('Längsmagazin vom Gehäuserücken heben',-107,66,241,-1.4,.75),
  pruefen('Sichtkanal über dem Querzubringer',-117,47,181,-1.79,.92),
  zielen('Prisma über dem Obermagazin')],
 vector:[
  schaft('Gelenk neben dem Hubgehäuse',-.97,1.09),
  spitze('Kurzer Mündungsblock beim Schuss',137,1.74,.29),
  magazin('Langen Kasten am Schräggriff vorbeiwechseln',-99,238,-1.83,-.36,'schnell')],
 mp7:[
  schaft('Doppelholm der Schulterstütze',-1.23,.25),
  schuss('Verschluss über dem Pistolengriff',-16,24,135,1.39,.53),
  magazin('Langer Kasten hinter dem Klappgriff',-92,215,-1.49,-.21)],
 bizon:[
  schaft('Gelenk am Ende der Schnecke',-.91,.99),
  pruefen('Spindel entlang der Laufachse prüfen',-207,-56,203,-1.74,-.24),
  spitze('Mündung oberhalb des Spiralbehälters',168,.98,.14)],
 fmg9:[
  schaft('Hinteren Faltarm anlegen',-1.11,1.21),
  schuss('Auswurf unter dem Tragebügel',-61,27,145,1.31,.31),
  magazin('Faltgehäuse mit Langmagazin bestücken',-82,216,-1.47,-.27,'leer')],
 mp9:[
  schaft('Stütze am kurzen Hinterrahmen',-1.03,1.13),
  schuss('Rücklauf über dem festen Vordergriff',-29,36,129,1.28,.48),
  magazin('Magazin hinter dem Schräggriff fassen',-85,220,-1.14,-.57)],
 carbine:[
  zielen('Verstellglas über dem Handschutz'),
  teil('Seitliches Visier am Schienenrand','optic',154,-.82,.47),
  magazin('Füllstand am klaren Magazin verfolgen',-73,199,-1.51,-.18,'leer')],
 sg550:[
  pruefen('Sichtfenster unter dem Systemkasten',-113,-88,189,-1.51,-.19),
  schaft('Klappstütze unter dem Verstellglas',-1.05,1.09),
  spitze('Präzisionslauf im Einzelfeuer',162,1.72,.15)],
 akm:[
  magazin('Bogenkasten in die vordere Rastung haken',-73,196,-1.22,-.28,'leer'),
  schuss('Mitlaufender Spannhebel auf der rechten Seite',-92,33,188,1.45,.54),
  zielen('Durch die Hybridoptik am Gasrohr')],
 lever:[
  pruefen('Unterhebel und geschlossener Hülsenschacht',-42,-19,157,1.28,-.25),
  zielen('Rotpunkt über dem Hebelverschluss'),
  schuss('Repetierweg hinter dem Schräggriff',-55,-24,212,-1.44,-.09,'repetieren',.5)],
 lmg:[
  pruefen('Zuführdeckel und erster Gurtabschnitt',-157,72,226,-1.12,.58),
  laden('Gurtende an der linken Führung',-132,69,252,-1.42,.81),
  spitze('Feuerstoss aus dem gekürzten Lauf',181,-1.48,.21,'gurtstoss')],
 gatling:[
  pruefen('Rotorlager und Gurtansatz',-216,28,317,-1.16,.61),
  schuss('Laufbündel von schräg vorne',-443,29,329,-2.54,.18,'anlauf',.5),
  laden('Kasten an der unteren Zuführung wechseln',-143,-95,352,-1.15,-.48)],
 scar:[
  schaft('Scharnier hinter der Zielfernrohrbrücke',-1.47,1.01),
  magazin('Kasten unter dem Präzisionsrahmen',-76,197,-1.28,-.31,'schnell'),
  spitze('Kurzes Rohr vor dem Handstopp',135,1.91,.16)],
 aug:[
  zielen('Durch die integrierte Trageoptik'),
  magazin('Magazin hinter der Griffschale entnehmen',-84,217,-1.44,-.21),
  schuss('Auswurf neben dem klaren Heckmagazin',112,25,177,1.32,.4)],
 famas:[
  pruefen('Tragebügel und Heckverschluss',36,48,213,.86,.33),
  schuss('Hülsenweg über der kurzen Schulterauflage',119,23,195,1.38,.51),
  magazin('Klarsichtkasten im rückwärtigen Sitz',-72,206,-.97,-.36,'leer')],
 g36c:[
  schuss('Auswurf über der Magazinkupplung',-116,31,176,1.33,.59),
  magazin('Zweiten Kasten in die Führung schieben',-72,227,-1.36,-.36,'koppeln'),
  zielen('Prisma über dem Koppelmagazin')],
 m60:[
  pruefen('Gurtglieder unter dem langen Deckel',-161,67,242,-1.49,.73),
  schuss('Hülsenflug am Verschlusskasten',-129,18,202,.94,.42),
  laden('Grossen Kasten neben den Vertikalgriff setzen',-147,-79,344,-1.85,-.19)],
 mg42:[
  laden('Deckel schliessen und durchladen',-119,79,247,-.49,.88),
  pruefen('Gurtaufnahme an der linken Gehäuseseite',-151,31,174,-1.45,.38),
  spitze('Laufmantel beim kurzen Feuerstoss',175,-1.55,.33,'gurtstoss')],
 stgw57:[
  magazin('Geraden Kasten mit der Stützhand sichern',-81,201,-1.54,-.28),
  schuss('Verschlussweg vor dem Schulterpolster',-101,26,193,1.33,.41),
  zielen('Holografisches Visier über dem Rollenverschluss')],
 g11:[
  pruefen('Drehkammer unter dem Tragebügel',75,9,166,-1.02,.45),
  laden('Obere Sichtleiste im Längsschacht',-178,76,267,-1.41,.89),
  {...sicht('Kurze Salve unter dem Rotpunkt',181,-1.08,.38),wechsel:'drehkammer'}],
 pkm:[
  laden('Kurzen Kasten unter dem Gurt einhängen',-126,-52,281,-.81,-.36),
  pruefen('Zuführung neben der Deckeloptik',-134,63,213,-1.75,.79),
  sicht('Holografische Platte unter Rückstoss',144,-.75,.41)],
 rifle:[
  pruefen('Kammerstängel unter dem Glas',-54,25,192,1.27,.33),
  zielen('Zielbild über der Präzisionsauflage'),
  schuss('Einzelauswurf unter der Reflexbrücke',-89,38,179,1.18,.67,'repetieren',.5)],
 fern:[
  magazin('Schmalen Präzisionskasten einsetzen',-71,173,-1.12,-.19,'leer'),
  zielen('Sehfeld des langen Präzisionsglases'),
  pruefen('Kammerweg hinter der Holografieplatte',-36,24,187,1.36,.4)],
 m82:[
  pruefen('Gehäuseschulter am schweren Verschluss',-78,26,236,1.21,.47),
  zielen('Zielfernrohr mit gepolstertem Anschlag'),
  magazin('Langmagazin unter dem schweren System',-106,256,-1.61,-.32,'schnell')],
 bow:[
  zielen('Über die Bolzenschiene visieren'),
  schuss('Sehne am kurzen Wurfarm',-347,13,308,-1.31,.57,'sehne',.5),
  laden('Zuführung unmittelbar unter der Sehne',-189,-31,232,1.52,-.24)],
 vss:[
  zielen('Glas über dem Lochschaft'),
  spitze('Geschossaustritt am integrierten Dämpfer',131,-1.13,.36),
  magazin('Langmagazin vor dem Lochschaft',-87,219,-1.55,-.23,'leer')],
 s18:[
  pruefen('Ladefahne an der Seitenaufnahme',-129,17,216,-1.13,.68),
  spitze('Rücklauf der grossen Mündungsbremse',201,1.29,.24),
  zielen('Verstelloptik über dem Seitenschacht')],
 svd:[
  magazin('Gerippten Kasten mit der Stützhand führen',-72,176,-1.25,-.33),
  zielen('Zielfernrohr hinter dem Zweibein'),
  schuss('Durchladegriff im schnellen Rücklauf',-105,31,173,1.55,.33)],
 m14ebr:[
  schaft('Längsverstellung am Präzisionsschaft',-1.29,.32),
  zielen('Prisma am oberen Chassis'),
  magazin('Hohen Kasten am kurzen Griff einsetzen',-98,222,-1.4,-.29,'leer')],
 g28:[
  zielen('Wärmebild im Präzisionsanschlag'),
  schuss('Fenster unter der Zielfernrohrmontage',-121,24,173,1.19,.65),
  schaft('Schubrahmen unter der Hybridoptik',-1.13,.29)],
 sg550sn:[
  pruefen('Klaren Magazinkörper ins Licht drehen',-109,-75,174,-1.55,-.17),
  zielen('Präzisionsglas am Schulterpolster'),
  schuss('Auswurf über der seitlichen Magazinkante',-99,19,166,1.31,.45)],
 sks:[
  laden('Ladestreifen von oben ausrichten',-91,68,181,.49,1.17),
  schuss('Rücklauf vor dem Reflexvisier',-87,29,151,.76,.87),
  pruefen('Langer Kasten am Schräggriff',-113,-71,198,-1.46,-.28)],
 k31:[
  zielen('Diopter über dem Geradezug'),
  pruefen('Vergoldeter Diopter an der Kammer',-59,46,146,-.79,.41),
  schuss('Geradezug unter der Prismenbrücke',-66,27,187,1.12,.51,'repetieren',.5)],
 pump:[
  pruefen('Vorderschaft entlang des Magazinrohrs',-258,-33,198,-1.55,-.16),
  schuss('Seitenauswurf am Pumpenverschluss',-73,27,184,1.33,.59,'repetieren',.5),
  schaft('Schubstütze hinter der Röhrenflinte',-.94,.3)],
 double:[
  laden('Zwei Hülsen aus dem Sportblock heben',-63,13,182,.51,.66),
  spitze('Mündungspaar mit Duplexringen',122,-2.16,.25),
  hand('Doppelrohr aus dem gepolsterten Anschlag','shot',undefined,.5)],
 gl:[
  zielen('Entfernung über die Leiter anlegen'),
  schuss('Kipplauf in der Seitenansicht',-112,28,209,-1.42,.16),
  teil('Reflexhalter vor dem Kipplager','optic',142,.92,.41)],
 rocket:[
  zielen('Durch das Rohrvisier anlegen'),
  spitze('Austritt am vorderen Trichter',234,-1.91,.33),
  laden('Ladung hinter der Leitervisieraufnahme',175,16,291,1.17,-.25)],
 flare:[
  laden('Signalhülse aus dem Kipplauf nehmen',-48,26,141,.72,.87),
  zielen('Leitervisier der Signalpistole'),
  spitze('Signalpatrone am Laufende',101,-1.81,.12)],
 sechser:[
  pruefen('Drehkörper hinter dem Vertikalgriff',-122,4,197,-.94,.19),
  schuss('Kammerwechsel unter der Visierleiter',-149,18,199,1.06,.27),
  laden('Leeren Trommelkranz auffüllen',-151,12,266,1.03,.42)],
 rotation:[
  magazin('Kasten an der langen Aufnahme',-88,237,-1.41,-.12),
  pruefen('Schacht unter dem Rotpunkt prüfen',-112,-43,186,-1.08,-.31),
  magazin('Sichtkasten mit der Bodenplatte führen',-76,195,-1.25,-.49,'leer')],
 quad:[
  pruefen('Rahmenvisier über den oberen Rohren',-234,82,253,-1.19,.54),
  zielen('Vierfachrahmen auf die Sichtlinie bringen'),
  spitze('Vorderseite der vier Startrohre',209,-2.69,.31)],
 spas:[
  schaft('Klapparm der Einsatzflinte',-.82,1.21),
  schuss('Halbautomatik am Auswurffenster',-88,17,178,1.11,.64,'repetieren',.5),
  pruefen('Vorderschaft mit angewinkelter Stütze',-284,-24,208,-1.51,-.22)],
 aa12:[
  magazin('Runde Trommel unter dem Lauf abnehmen',-105,243,-1.41,-.22,'leer'),
  schuss('Auswurf über der runden Trommel',-137,22,202,1.34,.62),
  schaft('Schulterarm am Sichtkasten anlegen',-1.19,1.15)],
 xm25:[
  zielen('Messoptik des Granatgewehrs'),
  magazin('Langen Granatenkasten entriegeln',-79,218,-1.45,-.18,'leer'),
  schuss('Auswurf hinter der Messeinheit',91,25,201,1.25,.37)],
 ksg:[
  pruefen('Beide Röhren hinter dem Vertikalgriff',44,-31,204,-.89,-.64),
  laden('Ladeöffnung zwischen den beiden Röhren',76,-38,168,-.45,-.96),
  schuss('Pumpweg über dem kurzen Griff',-237,-33,193,-1.29,-.23,'repetieren',.5)],
 nail:[
  laden('Schiene unter dem Handschutz bestücken',-204,-71,197,-1.33,-.19),
  pruefen('Sicherungsnase und Nagelführung',-316,2,139,1.61,.32),
  zielen('Rotpunkt über der Nagelschiene')],
 rivet:[
  laden('Setzbolzen am Ladeblock einführen',-151,1,187,-1.08,.46),
  zielen('Rotpunkt über dem Druckrohr'),
  pruefen('Vordergriff am Druckgehäuse',-196,-42,190,-1.44,-.28)],
 flamer:[
  pruefen('Tank und Kupplung am Flammrohr',-162,-42,220,-1.21,-.17),
  laden('Langen Tank senkrecht einkuppeln',-149,-94,284,-1.45,-.18),
  spitze('Zündflamme an der Düse',157,-1.29,.28,'flamme')],
 bar:[
  pruefen('Hebelfuss von der Innenseite',-442,-32,244,-1.44,-.16),
  hand('Schlag aus der Handkamera','shot',undefined,.5),
  teil('Handposition am verstärkten Schaft','grip',173,-1.29,.15)],
 shield:[
  hand('Pistole am Schildrand anlegen','aim'),
  schuss('Schlitten neben dem Schutzfenster',-39,25,241,1.33,.43),
  laden('Magazin aus der geschützten Seite einsetzen',-9,-73,199,1.19,-.24)],
 harpoon:[
  pruefen('Seilrolle vor der Schulterstütze',-151,-32,219,-1.41,-.33),
  zielen('Ringvisier über der Harpune'),
  spitze('Harpunenspitze am Führungsrohr',194,-1.51,.17)],

 w1887:[
  laden('Einzelladung am grossen Hebel',-62,24,183,.89,.79),
  hand('Zwei Unterhebel im Wechsel','shot','wechselpaar',.5),
  schuss('Hebelweg über dem Schräggriff',-41,-31,211,-1.49,-.12,'repetieren',.5)],
 hs10:[
  laden('Patrone in die kurze Heckaufnahme legen',76,-24,166,1.06,-.61),
  hand('Wechselschuss mit zwei Heckladern','shot','wechselpaar',.5),
  zielen('Holografische Visierung am Tragebügel')],
 benelli:[
  schaft('Schaftlänge vor der Schulter verändern',-1.18,.43),
  schuss('Hülse am offenen Ladefenster',-89,21,169,1.18,.49),
  pruefen('Schräggriff unter der Röhrenauflage',-258,-42,195,-1.47,-.36)],
 w1897:[
  laden('Patrone unter dem Holzvorderschaft zuführen',-94,-33,173,.91,-.69),
  schuss('Aussenhahn und Repetierweg',-43,36,187,-1.21,.16,'repetieren',.5),
  spitze('Mündung vor dem gelochten Wärmeschutz',154,-1.72,.2)],
 striker:[
  schaft('Stütze um die Trommel legen',-1.41,1.12),
  pruefen('Trommelstirn unter dem Reflexvisier',-149,15,188,-2.26,.34),
  laden('Leere Kammern an der Ladeseite drehen',-81,3,203,.86,.25)],
 shockwave:[
  laden('Röhre am kurzen Hintergriff bestücken',-76,-29,168,-1.15,-.79),
  pruefen('Pumpstück am gekürzten Gehäuse',-222,-34,176,-1.57,-.14),
  schuss('Repetieren mit Handschlaufe',-199,-39,218,-1.41,-.24,'repetieren',.5)],
 six12:[
  pruefen('Hinteren Kassettenrand freilegen',124,-16,203,-1.12,-.26),
  schuss('Kammerdrehung am kurzen Heck',138,7,157,-1.45,.14),
  laden('Seitlichen Sitz von schräg hinten bestücken',139,-7,238,-.74,.11)],
 p08:[
  pruefen('Glieder des Kniegelenks',-38,28,115,-1.33,.38),
  schuss('Kniegelenk unter dem Reflexglas',-29,29,112,.62,.75),
  zielen('Panoramavisier über dem langen Kasten')],
 saa:[
  laden('Patronen einzeln durch die Ladeklappe führen',-54,7,126,.93,.41),
  schuss('Hahnbewegung vor der Griffschale',-2,27,96,-1.03,.3),
  pruefen('Revolvertrommel am verlängerten Lauf',-41,18,127,1.29,.27)],
 m1911:[
  schuss('Hahn hinter dem Stahlschlitten',-8,27,104,-1.17,.39),
  spitze('Austritt am gedämpften Langlauf',117,-1.55,.15),
  magazin('Langer Kasten am Pistolenfuss',-65,181,-.87,-.43)],
 vp9:[
  spitze('Austritt aus dem integrierten Dämpfer',112,1.74,.1),
  pruefen('Griffstück und gedämpftes Oberteil',-59,4,161,-1.49,.33),
  zielen('Kompaktvisier über dem Dämpfer')],
 m92:[
  magazin('Griffmagazin am offenen Schlitten',-59,154,-1.32,-.21,'leer'),
  schuss('Hülse über dem offenen Lauf',-62,34,129,.48,1.1),
  sicht('Panoramabild beim Schlittenrücklauf',118,-1.08,.21)],
 rhino:[
  pruefen('Tiefliegende Trommelachse',-73,-11,111,-1.52,-.19),
  laden('Schnelllader am unteren Trommelsitz',-83,-1,172,-.79,.36),
  zielen('Panorama über der tiefen Laufachse')],
 p210:[
  magazin('Schmalen Kasten am Magazinboden führen',-53,158,-1.37,-.33),
  spitze('Präzisionslauf vor dem Rotpunkt',121,-1.47,.21),
  pruefen('Schlittenführung unter dem Panoramafenster',-63,25,119,.76,.62)],
 ppsh:[
  magazin('Trommelsitz über der Holzschale',-102,248,-1.54,-.19,'leer'),
  pruefen('Trommelhals unter dem Rotpunkt',-119,-25,177,-.93,-.37),
  spitze('Schuss am gelochten Laufmantel',149,-1.92,.26)],
 thompson:[
  pruefen('Vordergriff und Trommelansatz',-187,-64,227,-1.59,-.25),
  schuss('Auswurffenster über der Trommel',-106,32,167,1.21,.6),
  zielen('Holografieplatte hinter der Trommel')],
 mp40:[
  schuss('Spannschlitz neben dem Rohrgehäuse',-99,14,169,-1.36,.34),
  spitze('Austritt am gedämpften Maschinenlauf',132,1.65,.16),
  schaft('Drahtarme neben den Sichtkasten legen',-1.45,1.02)],
 mac10:[
  schaft('Schubstütze an der Verschlussbox',-1.17,.37),
  spitze('Austritt vor dem dicken Dämpfer',135,-1.76,.16),
  magazin('Klaren Stangenkasten im Griff wechseln',-76,192,-1.09,-.29)],
 vz61:[
  schaft('Drahtbügel über das Heck schwenken',-1.27,1.15),
  schuss('Auswurf am oberen Verschlussfenster',-72,28,129,.3,1.16),
  zielen('Holografisches Fenster über dem kurzen Griff')],
 garand:[
  laden('Laderahmen mit dem Daumen eindrücken',-94,54,176,-.65,.93),
  spitze('Gedämpfter Präzisionslauf vor dem Holz',153,-1.67,.26),
  zielen('Verstelloptik über dem Clipfenster')],
 fal:[
  pruefen('Kastenaufnahme vor dem Holzkolben',-126,-42,196,-1.56,-.22),
  schuss('Verschluss unter der Prismenmontage',-91,32,184,1.31,.55),
  magazin('Klaren Kasten hinter der Brücke wechseln',-79,209,-.94,-.39,'leer')],
 an94:[
  schaft('Gelenkschaft an der Rücklaufeinheit',-1.27,.97),
  magazin('Schräg versetzten Magazinschacht bestücken',-86,219,-.96,-.51),
  pruefen('Bogenkasten und geschlossene Laufgruppe',-168,-31,225,-1.42,-.17)],
 stg44:[
  schuss('Auswurf aus dem gestanzten Gehäuse',-113,22,178,1.17,.51),
  spitze('Bremse am schweren Sturmlauf',148,-1.59,.28),
  zielen('Verstellglas über dem Bogenkasten')],
 wa2000:[
  pruefen('Ladefenster im hinteren Rahmen',121,19,193,1.14,.52),
  schuss('Auswurf direkt vor dem Schulterpolster',94,22,184,1.23,.43),
  zielen('Prisma über der hinteren Zuführung')],
 mosin:[
  schuss('Kammerstängel beim Ausziehen',-43,31,186,1.33,.46,'repetieren',.5),
  zielen('Fernrohr über der geraden Kammer'),
  pruefen('Oberes Ladefenster am Rotpunkt',-83,32,176,-.84,.98)],
 g3:[
  schuss('Hülsenauswurf am Rollenverschluss',-99,28,179,1.36,.43),
  pruefen('Spannhebel vor dem Rotpunkt',-244,32,175,-1.23,.42),
  magazin('Klarsichtkasten mit kurzem Abwurf lösen',-91,221,-1.48,-.28,'schnell')],
 sg553:[
  schaft('Stütze hinter dem Verstellglas klappen',-1.32,1.11),
  zielen('Hybridglas am kurzen System'),
  magazin('Magazin unter der Reflexschiene einsetzen',-88,203,-1.11,-.27,'leer')],
 mg34:[
  pruefen('Deckel über der seitlichen Zufuhr',-157,69,219,-1,.63),
  spitze('Dämpfer am schweren Gurtlauf',179,-1.46,.24),
  laden('Kurzen Gurtkasten unter der Brücke wechseln',-143,-45,293,-1.48,-.21)],
 m1919:[
  laden('Grossen Gurtkasten an den Zuführer setzen',-154,-82,329,-1.19,-.28),
  pruefen('Transportdeckel unter dem Rotpunkt',-134,61,233,-1.12,.69),
  zielen('Prisma über dem Kastenverschluss')],
 lewis:[
  schuss('Rotierender Teller im Feuerstoss',-109,64,248,-1.51,.84,'gurtstoss'),
  pruefen('Aufnahme im Zentrum des Tellers',-103,59,215,-.59,1.08),
  zielen('Prismenblick über dem Rundteller')],
 chauchat:[
  magazin('Halbmondmagazin von unten zuführen',-113,278,-1.54,-.17,'leer'),
  pruefen('Seitenausschnitt im gebogenen Kasten',-138,-105,235,-1.44,-.08),
  spitze('Laufende vor dem leichten Zweibein',156,-1.6,.25)],
 m95:[
  laden('Kasten hinter dem Abzugsgriff einsetzen',128,-61,244,-1.22,-.29),
  zielen('Variables Glas auf dem kurzen Hinterlader'),
  spitze('Bremse beim Schuss aus dem Bullpup',167,1.54,.31)],
 bren:[
  laden('Haken des Obermagazins ausrichten',-139,88,245,-1.29,.59),
  pruefen('Seitlich versetzte Visierlinie am Oberkasten',-105,79,191,-.63,.48),
  zielen('Prisma neben dem kurzen Obermagazin')],
 dp27:[
  schuss('Drehung am oberen Tellerrand',-151,62,263,-.98,.98),
  pruefen('Tellerplatte hinter der Verriegelung',-127,64,223,-1.76,.72),
  zielen('Prisma über der flachen Tellerplatte')],
 m1918:[
  magazin('Kasten vor der Holzauflage sichern',-76,197,-1.35,-.21),
  schuss('Fenster über dem leichten Kasten',-114,16,181,1.24,.51),
  pruefen('Bogenmagazin hinter dem kurzen Griff',-174,-81,218,-1.53,-.17)],
 mag58:[
  laden('Gurtanfang über die Führung ziehen',-154,63,239,-1.11,.77),
  pruefen('Deckelstreben unter dem Rotpunkt',-121,73,213,.87,.79),
  zielen('Reflexglas über der Gurtbahn')],
 rpd:[
  schuss('Bewegung am Trommelgurt',-136,26,221,-1.15,.4),
  pruefen('Rastung über der Gurttrommel',-136,39,207,-1.44,.64),
  laden('Trommel an den Gurtkasten hängen',-151,-84,287,-1.12,-.34)],

 cop357:[
  schuss('Zündung im kurzen Viererblock',-72,15,108,-2.41,.29),
  zielen('Rotpunkt über den vier Kammern'),
  spitze('Vier Mündungen von der Stirnseite',81,-2.85,.23)],
 martini:[
  pruefen('Fallblock im Holzsystem prüfen',-63,13,144,1.21,.38),
  spitze('Austritt vor der Präzisionsbremse',137,1.43,.29),
  zielen('Zielfernrohr auf dem langen Einzellader')],
 tkb059:[
  schuss('Drei Auswürfe hinter dem Griff',127,33,197,.93,.78,'salve',.125),
  spitze('Drei Mündungen am schweren Laufblock',144,-2.69,.31,'salve'),
  zielen('Prisma über dem Dreifachblock')],
 lemat:[
  laden('Patronen am Rand der Neunertrommel',-66,3,145,.85,.24),
  spitze('Aus dem kurzen oberen Lauf feuern',106,1.78,.32),
  pruefen('Umschalter am langen Doppelrohr',-17,38,113,-1.32,.43)],
 gyrojet:[
  pruefen('Innenhahn am Raketenlager',-83,14,147,-1.24,.38),
  zielen('Rotpunkt am kurzen Raketenlauf'),
  magazin('Raketenstapel unter den Innenhahn setzen',-68,185,-.97,-.36,'leer')],
 gm94:[
  schaft('Bügel über dem Röhrenmagazin klappen',-1.31,1.16),
  schuss('Vorwärtshub am kurzen Granatrohr',-159,-18,224,-1.43,-.24,'repetieren',.5),
  zielen('Leiter hinter der oberen Zuführung')],
 fg42:[
  pruefen('Seitenschacht über der Holzauflage',-135,13,193,-1.02,.59),
  spitze('Kurzrohr vor dem Seitenkasten',131,-1.52,.37),
  zielen('Zielfernrohr über dem linken Einlass')],
 ash12:[
  schuss('Auswurf oberhalb des Heckkastens',124,24,191,1.07,.43),
  spitze('Kurze Bremse vor der Heckladung',151,-1.72,.32),
  magazin('Kasten am gedämpften Hinterlader einsetzen',-93,222,-1.47,-.24,'leer')],
 piat:[
  laden('Ladung in die offene Schale legen',-349,34,222,-1.12,.59),
  zielen('Rotpunkt über der verkürzten Federführung'),
  pruefen('Spannkolben unter der Visierleiter',-279,13,218,-1.44,.33)],
 calico:[
  pruefen('Endkappe der Schnecke kontrollieren',53,64,151,-1.21,.51),
  spitze('Austritt vor der oberen Spindel',138,1.36,.29),
  schaft('Drahtstütze unter der Schnecke schwenken',-1.22,1.19)],
 f2000:[
  pruefen('Sichtfenster hinter der Abzugsschale',97,-56,181,-1.38,-.29),
  magazin('Trommel unter das Heck schwenken',-99,251,-1.19,-.36),
  zielen('Hybridoptik über dem Hülsenkanal')],
 neostead:[
  pruefen('Wahlstück zwischen den Röhren',43,56,154,-.66,.95),
  spitze('Bremse vor der kurzen Vorwärtspumpe',141,-1.64,.21),
  laden('Lange Doppelröhre von der Schulterseite laden',65,74,231,.62,1.06)],
 corner:[
  pruefen('Gelenk der abwinkelbaren Vorderpartie',-214,23,224,-1.34,.64),
  spitze('Austritt vor dem Kamerakopf',158,-1.56,.31),
  hand('Über das Eckbild anlegen','aim')],
 compound:[
  pruefen('Auflage des Pfeils am Griffstück',-45,8,184,-1.49,.13),
  zielen('Zielpunkt zwischen den Wurfarmen'),
  hand('Pfeil mit der Zughand auslösen','shot',undefined,.5)],
 tvrocket:[
  laden('Lenkflugkörper am Heck einsetzen',159,26,329,.91,.36),
  zielen('Prisma über dem Lenkrohr'),
  spitze('Start am vorderen Rohrring',219,-1.83,.17)],
 sticky:[
  laden('Haftladungen im unteren Schacht',-113,-61,194,-1.17,-.26),
  spitze('Haftladung am kurzen Auslass',126,-1.54,.21),
  pruefen('Sperrklinke unter dem Rotpunkt',-127,7,171,1.19,.26)],
 throwing:[
  pruefen('Klingensatz in der offenen Hand',-61,7,182,-1.23,.36),
  hand('Messer aus dem langen Satz werfen','shot',undefined,.5),
  laden('Stapel in die linke Hand übernehmen',-83,-61,248,-.91,-.44)],
 blade:[
  pruefen('Führungsnut der gespannten Klinge',-113,7,139,.91,.61),
  hand('Klinge aus der Hand lösen','shot',undefined,.25),
  schuss('Klingenaustritt an der Federführung',-162,13,136,1.91,.24)],
 saw:[
  pruefen('Kettenschwert am Umlenkpunkt prüfen',-421,5,216,-1.51,.12),
  hand('Langes Schwert auf Drehzahl bringen','shot',undefined,.5),
  laden('Motorvorrat am Kettengehäuse einsetzen',-159,-58,225,-1.29,-.41)],
 mortar:[
  laden('Ladung hinter der Leiter einlegen',-166,44,262,1.31,.59),
  zielen('Rotpunkt am abgestützten Mörser'),
  hand('Rohr mit Schulterauflage abfeuern','shot',undefined,.5)],

 luchs:[
  pruefen('Kurze Schiene vor dem Spannhebel',-332,11,223,-1.55,.17),
  magazin('Sichtkasten an der Bolzenschiene lösen',-51,186,-1.19,-.31),
  spitze('Bolzen beim Verlassen der Schiene',172,-1.47,.21)],
 nitro:[
  laden('Beide Hülsen aus dem Doppelblock lösen',-47,26,186,.62,.71),
  zielen('Zielfernrohr über dem langen Laufpaar'),
  spitze('Mündungspaar beim ersten Schuss',151,-2.13,.13)],
 rsh12:[
  pruefen('Tiefen Trommelsitz von vorn prüfen',-93,-5,157,-2.32,.37),
  spitze('Kurzer Lauf unter dem Rotpunkt',116,-1.66,.24),
  schaft('Gelenk an der schweren Revolverschale',-1.34,1.14)],
 judge:[
  schuss('Drehung der langen Trommel',-73,14,133,-1.29,.31),
  spitze('Mündung vor der Fünferkammer',112,-1.76,.33),
  laden('Patronen durch die offene Trommel führen',-53,11,174,-.71,.39)],
 alien:[
  magazin('Griffkasten unter der festen Brücke',-46,167,-1.41,-.23,'leer'),
  spitze('Bremse vor dem tiefen Präzisionslauf',119,1.66,.17),
  pruefen('Feste Schiene und bewegter Unterschlitten',-71,23,126,1.18,.47)],
 axe:[
  schuss('Unterhebel am kurzen Holzgriff',-34,-31,172,-1.14,-.24,'repetieren',.5),
  laden('Lange Röhre hinter dem Skelettgriff laden',-103,-36,178,1.23,-.68),
  pruefen('Verriegelung über dem grossen Hebel',-43,16,149,.94,.45)],
 af2011:[
  schuss('Paralleler Rücklauf beider Schlitten',-49,29,161,-.61,.93),
  magazin('Sichtfenster im Doppelkasten',-65,205,-1.29,-.26,'leer'),
  spitze('Beide gedämpften Austritte',156,-2.35,.27)],
 snake:[
  pruefen('Geschlossene Zuführung der beiden Rohre',-104,-25,214,-1.21,-.31),
  schuss('Auswurf unter dem Doppellauf',-89,-19,177,-.53,-.99),
  zielen('Holografiebrücke über beiden Läufen')],
 murmeltier:[
  pruefen('Fahrwerk in der Trägeraufnahme',-192,12,271,-1.52,.21),
  hand('Kettenplattform aus der Hand starten','shot','raupe',.5),
  laden('Fahrmodul am Gerät einrasten',-146,15,295,.93,.47)],
 gotthard:[
  laden('Kurzen Speicher in den Schacht setzen',-181,-76,213,-1.16,-.34),
  zielen('Prisma auf dem Skelettchassis'),
  spitze('Teilgeladener Impuls am Spulenende',177,-1.6,.23,'teilimpuls')],
 steinwaechter:[null,null,schuss('Sensorträger im Einzelfeuer',-271,27,249,-1.43,.41)],
 gletscher:[null,null,laden('Kupplung und Druckventil beim Einsetzen',-148,-39,165,-1.38,-.26)],
 metalstorm:[null,null,schuss('Drei Zündimpulse unter dem Taktgeber',-564,17,158,-2.41,.29,'salve142',.25)],
 alpenblick:[null,null,schuss('Erfassung am Pegel der Zielhilfe',-7,22,107,-.41,.33,'ziel142',.75)]
}
