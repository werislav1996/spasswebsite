// Nur zusätzliche Gehäuse. Die sechs gespeicherten Vorlagen behalten
// ihren jeweiligen Film. Orte und Fahrwege sind im lokalen Modellraum
// angegeben. Bewegliche Bauteile werden erst beim Zeichnen ausgewertet.
import {rahmen56} from './werkstatt-56.js'
import {rahmen61} from './werkstatt-61.js'
export const proben60={}
function film(id,gehaeuse,probe){
 const formen=proben60[id]??={}
 if(probe.art==='reload'||rahmen56[id]?.[0]===gehaeuse||rahmen61[id]?.[0]===gehaeuse)probe.haende60=true
 formen[gehaeuse]=probe
}
const nah=(name,art,ort,hoehe,yaw,pitch,wechsel,tempo)=>({name,art,ort,hoehe,yaw,pitch,wechsel,tempo,kamera:'detail'})
// Von der ersten Auflage zum zweiten Prüfpunkt und wieder zurück.
const blick=(name,von,bis,h,yaw=-1.18,pitch=.24)=>({
 ...nah(name,'inspect',von,h,yaw,pitch,undefined,.75),fahrt60:bis
})
const schuss=(name,z,y,h,yaw=1.22,pitch=.35,wechsel='zeitlupe',tempo=.25)=>
 nah(name,'shot',[0,y,z],h,yaw,pitch,wechsel,tempo)
const laden=(name,z,y,h,yaw=-1.18,pitch=-.28,wechsel='leer')=>
 nah(name,'reload',[0,y,z],h,yaw,pitch,wechsel,.75)
const kasten=(name,h,yaw,pitch,wechsel='taktisch')=>({
 ...laden(name,0,-46,h,yaw,pitch,wechsel),schacht:true,schacht60:true
})
const kurz=(id,probe)=>film(id,'kurzrahmen',probe)
const lang=(id,probe)=>film(id,'langrahmen',probe)

// 5.6 und 6.1. Aufnahmen der Fronten und der neuen Griffpunkte vor
// den normalen Rahmen eintragen. Die Handkamera bleibt frei anwählbar.
const kompakt=(id,probe)=>film(id,'ultrakurz',probe)
const karabiner=(id,probe)=>film(id,'karabinerrahmen',probe)
kompakt('mp',blick('Handstopp unter der kurzen Laufrippe',[-18,-11,-104],[-21,-29,-219],112,-1.26,-.38))
kompakt('mp5',laden('Spannhebel in der kurzen Rohrführung',-196,26,132,-1.26,.47))
kompakt('scar',schuss('Rücklauf am abgesetzten CQC-Block',-184,7,174,1.23,.41))
kompakt('g36c',blick('Tragebrücke über den verkürzten Stegen',[0,36,4],[-16,41,-178],123,-.98,.61))
kompakt('aa12',kasten('Ersatzmagazin am kurzen Laufbund vorbeiführen',246,-1.04,-.44,'leer'))
kompakt('m14ebr',blick('Von den Seitenholmen zur geteilten Schelle',[-26,-12,-133],[-26,2,-413],133,-1.22,.21))
film('stgw57','heck56',kasten('Heckmagazin unter der Schulterbrücke einsetzen',238,-.84,-.36,'leer'))
film('vss','heck56',kasten('Magazin hinter der Holzbrücke wechseln',204,-1.14,-.48))
karabiner('revolver',laden('Trommel zwischen den Karabinerstegen ausschwenken',-73,9,155,-.67,.34))
karabiner('sw500',schuss('Schwere Laufwiege am Vordergriff abfangen',-154,-12,185,-1.09,-.18))
karabiner('c96',laden('Von der Kastenauflage zur oberen Ladeöffnung',-103,47,192,-1.06,.78))

film('m82','heck61',kasten('Schweren Heckkasten unter der Laufachse ansetzen',272,-1.33,-.44,'leer'))
film('rifle','heck61',kasten('Präzisionsmagazin im hinteren Schacht sichern',205,-.89,-.6))
karabiner('nail',schuss('Nagelaustritt über dem vorderen Haltegriff',-265,5,154,-1.34,-.12,'zeitlupe',.125))
karabiner('rivet',blick('Vom Nietengriff zur vorderen Führung',[-20,-27,-142],[-17,6,-307],135,-1.09,-.19))
karabiner('mp9',blick('Karabinergriff unter dem Frontsteg',[-14,13,-57],[-20,-43,-196],123,-1.15,-.45))
karabiner('mp7',schuss('Laufachse und Stützgriff im Rückstoss',-117,-17,167,-1.36,.12))
film('xm25','skelett61',blick('Rohrlager im offenen XM-Träger',[-29,22,-82],[-18,12,-324],174,-1.45,.4))
film('double','skelett61',{...laden('Kippachse und offener Laufträger',-112,13,194,-1.13,.48),knick60:true})
film('striker','skelett61',schuss('Kammerdrehung hinter den offenen Streben',-121,5,177,.99,.16,'zeitlupe',.125))
film('metalstorm','skelett61',schuss('Dreiersalve im offenen Vierrohrträger',-384,14,258,-1.03,.48,'salve142',.25))

// Trommeln, Kippläufe und die vier XM-25-Rahmen.
kurz('double',{...laden('Doppellauf über dem kurzen Holz abkippen',-48,14,154,-.73,.58),knick60:true})
kurz('striker',laden('Patronen über den kurzen Handschutz nachführen',-125,-3,206,1.09,.18))
film('striker','radbogen',schuss('Kammerschritt unter dem Radbogen',-125,23,148,-.91,.54))
film('striker','freilauf46',schuss('Rippen des offenen Käfigs in Zeitlupe',-145,-9,129,.71,-.32,'zeitlupe',.125))
film('striker','panzer46',laden('Ladeklappe zwischen den Spannbändern',-65,4,132,.54,.21))
kurz('xm25',schuss('Aufwärtsbewegung der gerundeten XM-Front',-224,5,198,-1.36,.12))
lang('xm25',blick('Unterseite des tiefen Griffbogens',[-23,-35,4],[-17,-38,-254],164,-1.06,-.58))
film('xm25','stufenrahmen',kasten('Hinteren Schacht über den Unterzug erreichen',236,-.75,-.39,'leer'))
film('xm25','gitter46',schuss('Rohr zwischen den XM-Seitenträgern',-235,19,165,-1.47,.3))
kurz('sechser',schuss('Kammerwechsel vor dem verkürzten Heck',-102,6,175,-.58,.11))
lang('sechser',laden('Granaten in der breiten Trommeleinfassung',-15,24,254,-.94,.51))
film('sechser','kranrahmen',laden('Trommel unter der offenen Kranbrücke',-76,4,234,-1.16,.84))
kurz('gl',laden('Lauf über dem kantigen Griffstück kippen',-56,27,171,-.88,.48))
lang('gl',blick('Vom Ovalbügel zum Granatlager',[-16,-55,13],[-17,24,-104],129,-1.13,.29))
film('gl','kippsteg',laden('Steg mit dem Granatrohr öffnen',-127,11,195,-1.42,.06))
kurz('flare',schuss('Lichtstoss vor dem kurzen Griffstück',-89,19,131,1.45,.08))
lang('flare',laden('Signalpatrone hinter dem Laufmantel',-19,27,128,-.61,.56))
film('flare','kippsteg',laden('Kippsteg der Signalpistole von oben',-63,16,119,-1.21,1.08))

// Faustfeuerwaffen, Revolver und Karabinerhülsen.
kurz('pistol',schuss('Schlittenlauf über dem Flachrahmen',-31,16,86,1.27,.59))
lang('pistol',kasten('Freien Griff des Blockrahmens bestücken',168,-1.1,-.21))
karabiner('pistol',blick('Vom Schulteranschluss zum Rahmenbügel',[0,8,78],[-24,-19,-141],144,-1.34,-.14))
kurz('compact',kasten('Bündige Bodenplatte am Kurzrahmen lösen',144,-.97,-.47,'leer'))
lang('compact',schuss('Tiefer Vorderblock unter dem kurzen Schlitten',-68,4,88,-1.28,.11))
karabiner('compact',blick('Kompaktpistole im umlaufenden Bügel',[-18,-38,-92],[-15,33,5],96,-.86,.34))
kurz('eagle',schuss('Stoss auf den kurzen Kastenrahmen',-84,18,119,1.07,.24))
lang('eagle',blick('Übergang vom Verschluss zum Massivmantel',[0,23,-23],[-16,17,-176],107,-1.14,.63))
karabiner('eagle',kasten('Magazin unter der schweren Karabinerfront',194,-1.17,-.48,'leer'))
kurz('g18',schuss('Freie Oberseite des Stufenrahmens',-45,23,95,1.16,.8))
film('g18','karabiner',blick('Ausschnitte der breiten Karabinerfront',[-23,-17,23],[-21,1,-139],107,-1.05,.21))
karabiner('g18',schuss('Schlitten im offenen Karabinerbügel',-28,18,136,.77,.68))
kurz('b93',schuss('Drei Impulse über der freien Front',-51,19,114,1.02,.55,'dreifach',.25))
lang('b93',blick('Vom Laufverschluss zur Keilspitze',[0,24,-9],[-19,-7,-162],117,-1.08,.29))
karabiner('b93',kasten('Dreischusspistole am Vordergriff nachladen',191,-.93,-.4))
kurz('c96',laden('Ladung über dem freistehenden Magazinkasten',-93,46,164,-.95,.73))
lang('c96',blick('Holzauflage vor dem Magazinsitz',[-21,-16,-82],[-17,-22,-216],134,-1.33,-.25))
film('c96','schulterbogen',schuss('Kurzer Verschlussweg im Schulterbogen',-6,20,146,.82,.36))
kurz('revolver',laden('Hülsenstern am Rundrahmen',-38,15,125,-.57,.46))
kurz('sw500',schuss('Trommelspalt am Blockrahmen',-95,19,138,1.22,.18))
kurz('saa',laden('Einzelpatronen am glatten Laufmantel',-47,4,127,.77,.23))
lang('saa',blick('Vom Hahn zu den Kanneluren',[0,21,13],[0,14,-162],112,1.09,.42))
kurz('rhino',schuss('Tiefer Lauf am glatten Mantel',-102,-6,108,-1.21,.06))
lang('rhino',laden('Trommelschwenk hinter der gerillten Front',-48,18,143,-.71,.44))
for(const [id,name,z,y,h,yaw,pitch] of [
 ['revolver','Trommel vor den Fensterausschnitten',-78,18,103,-1.41,.39],
 ['sw500','Bremsöffnung am gefensterten Mantel',-178,24,162,1.34,.55],
 ['saa','Hahn und Rastung hinter der Laufrippe',-26,13,124,.73,.45],
 ['rhino','Untere Kammer an der offenen Laufbrücke',-67,-10,92,1.09,-.27]
])film(id,'fensterlauf',schuss(name,z,y,h,yaw,pitch))
kurz('p08',schuss('Gelenk über den schmalen Griffwangen',-9,39,118,.78,.61))
lang('p08',kasten('Breite Griffflächen am Magazinwechsel',171,-1.15,-.38,'leer'))
karabiner('p08',schuss('Gelenkweg durch das obere Karabinerfenster',-22,42,148,-1.14,.71))
kurz('vp9',schuss('Repetieren an der schmalen Hülse',-6,14,116,.84,.31,'repetieren',.5))
film('vp9','ringlauf',blick('Laufringe vor dem Handverschluss',[-15,11,5],[-11,14,-149],97,-1.33,.47))
lang('m1911',schuss('Auswurf am gerillten Griffstück',-36,28,107,.93,.54))
lang('m92',blick('Verriegelung zwischen den breiten Wangen',[-18,-36,6],[-17,22,-75],96,-.96,.38))
lang('p210',kasten('Magazin an der gefrästen Griffseite lösen',172,-.84,-.42))
karabiner('m1911',blick('Schlittenführung unter der Karabinerhaube',[0,29,26],[-25,25,-126],121,-1.19,.57))
karabiner('m92',schuss('Auswurf zwischen den Karabinerholmen',-55,27,118,1.02,.71))
karabiner('p210',blick('Vordergriff und Laufauflage des Karabiners',[-17,-46,-93],[-13,19,-157],114,-1.04,-.24))
kurz('taser',laden('Kartusche aus dem Flachgehäuse ziehen',-125,7,138,-1.34,.32))
lang('taser',blick('Griff unter dem tiefen Kartuschenbügel',[-16,-19,4],[-21,9,-118],111,-1.29,-.21))
film('taser','kontur',schuss('Konturgriff beim Kartuschenimpuls',-79,-8,147,1.27,.18))

// Maschinenpistolen. Beim Obermagazin bleibt der ganze Kanal sichtbar,
// beim Schneckenmagazin der Weg entlang der unteren Führung.
kurz('mp',kasten('Kurzen UMP-Schacht seitlich leeren',182,-1.31,-.28,'leer'))
lang('mp',blick('Hohe Brücke bis zum vorderen Steg',[-17,35,13],[0,33,-235],127,-1.34,.43))
kurz('mp5',schuss('Auswurf hinter der kurzen Rundhülse',-78,13,127,1.02,.49))
lang('mp5',blick('Vom Rohrmantel zur Laufmutter',[-15,11,-146],[-11,16,-304],118,-1.42,.39))
kurz('uzi',schuss('Rücklauf im bündigen Verschlusskasten',-53,22,119,1.12,.69))
lang('uzi',kasten('Griffschacht im breiten Uzi-Rahmen',177,-.82,-.49))
kurz('p90',schuss('Unterer Auswurf am offenen Kurzheck',64,-23,146,-1.09,-1.08))
lang('p90',blick('Beide Griffbögen unter dem P90-Magazin',[-27,-32,74],[-17,-36,-181],154,-1.3,-.46))
film('p90','oberkanal',laden('Deckmagazin in den freien Kanal setzen',-31,64,259,-1.32,.91))
kurz('vector',schuss('Verschlussweg am kurzen Vector-Heck',-32,-16,159,1.03,-.31,'doppelstoss'))
lang('vector',kasten('Tiefen Magazintunnel von unten füllen',231,-.91,-.61,'leer'))
kurz('mp7',kasten('Magazin aus der flachen Griffschale ziehen',166,-1.25,-.29))
lang('mp7',blick('Tiefe Karabinerauflage unter der MP7',[-19,-26,-49],[-24,-41,-188],127,-1.05,-.27))
kurz('bizon',laden('Schnecke vor dem kurzen Handschutz lösen',-181,-72,215,-1.21,-.48))
lang('bizon',schuss('Rückstoss über der langen Magazinröhre',-147,-28,211,1.3,.08))
film('bizon','schneckenrahmen',laden('Zylinder in die offene Gabel führen',-265,-76,207,-1.64,-.27,'taktisch'))
kurz('fmg9',kasten('Griffstück im schmalen Faltkörper',182,-1.11,-.46))
lang('fmg9',blick('Offenen Obersteg über dem Gelenk prüfen',[-14,28,48],[0,35,-171],128,-.91,.6))
film('fmg9','gelenkrahmen',blick('Faltbügel hinter der gerippten Nase',[-19,-6,-164],[-21,-11,72],158,-1.27,.06))
kurz('mp9',schuss('Kurze MP9-Front im Einzelfeuer',-109,12,123,1.25,.27))
lang('mp9',blick('Rückenfenster über dem MP9-Verschluss',[-16,36,2],[-9,21,-165],117,-1.38,.72))
kurz('ppsh',kasten('Freie Zuführung am kurzen PPSch-Mantel',236,-1.19,-.27,'leer'))
lang('ppsh',schuss('Rohr im langen PPSch-Lochmantel',-271,13,195,-1.47,.42))
kurz('thompson',schuss('Rückstoss über der kurzen Holzauflage',-151,3,187,1.27,.26))
lang('thompson',blick('Thompson-Holz bis zum Laufansatz',[-18,-29,-152],[-21,-27,-334],132,-1.39,-.25))
kurz('mp40',kasten('Magazin an der kurzen MP40-Hülse lösen',212,-.84,-.31))
lang('mp40',blick('Rippen am langen MP40-Handschutz',[-22,-16,-107],[-18,-21,-294],113,-1.18,-.19))
film('mp40','bronze',schuss('Verschluss im bronzenen Gehäuse',-95,18,163,.91,.28))
kurz('mac10',schuss('Kurzer Verschlusskasten der MAC',-42,17,115,.96,.46))
lang('mac10',kasten('Magazin unter der gerippten MAC-Front',188,-1.06,-.43,'leer'))
kurz('vz61',kasten('Kasten an der kurzen Skorpion-Front wechseln',185,-1.4,-.21))
lang('vz61',schuss('Oberer Auswurf am Rippengehäuse',-67,26,125,.62,1.17))

// Jede Bullpup-Aufnahme orientiert sich am versetzten Magazinsitz.
// Die freie Hand und das Einführen von schräg unten bleiben im Bild.
for(const [id,name,h,yaw,pitch,wechsel] of [
 ['mp','Heckschacht hinter dem UMP-Griff',204,-.84,-.49],
 ['mp5','Magazin unter dem versetzten Spannrohr',213,-1.23,-.27,'leer'],
 ['scar','Kasten unter dem langen SCAR-Rücken',228,-1.12,-.55],
 ['g36c','Hinteren Schacht unter der Tragelinie füllen',234,-.65,-.37,'leer'],
 ['m14ebr','Hintere EBR-Aufnahme von unten bestücken',223,-1.32,-.71],
 ['g28','Seitliches Einsetzen am G28-Heck',226,-1.51,-.21,'leer'],
 ['aa12','Breite Zuführung hinter dem Flintenabzug',263,-1.17,-.38],
 ['mp40','Heckmagazin an der Schulterseite halten',224,-.98,-.28],
 ['fal','FAL-Kasten von hinten schräg ansetzen',214,-.78,-.62,'leer'],
 ['an94','Schräg sitzendes Magazin am AN-Heck',221,-1.28,-.43],
 ['stg44','Bogenkasten unter dem neuen Heck lösen',229,-1.37,-.28],
 ['g3','Heckmagazin nach dem Spannen einrasten',219,-.92,-.46,'leer'],
 ['sg553','Schacht hinter dem kurzen SIG-Griff',207,-1.25,-.57]
])film(id,'bullpup',kasten(name,h,yaw,pitch,wechsel))
film('m14ebr','heck46',kasten('EBR-Magazin zwischen den Seitenholmen',214,-.72,-.54,'leer'))
film('svd','heck46',kasten('Heckkasten hinter dem offenen Lochschaft',217,-.87,-.28))

// Freiliegende kurze Fronten. Die Kamera schaut jeweils entlang der
// anderen Flanke auf das zurückgesetzte Laufende.
for(const [id,name,h,yaw,pitch] of [
 ['uzi','Uzi-Lauf vor dem Kurzblock',119,-1.31,.41],
 ['vector','Kurze Vector-Mündung beim Doppelstoss',132,1.26,.17],
 ['mp7','Mündung über dem gekürzten MP7-Handschutz',114,-1.16,-.18],
 ['mp9','Kurze MP9-Front über dem Griffsockel',108,1.37,.23],
 ['carbine','Laufrippe vor der kompakten Karabinerfront',133,-1.45,.28],
 ['sg550','Kurzer SIG-Abschluss aus Laufhöhe',139,1.19,.04],
 ['akm','Freies Rohr vor dem kurzen Holzblock',141,-1.32,-.23],
 ['rotation','Kurzer Flintenlauf vor der Rollenzuführung',167,-1.21,.41],
 ['ppsh','Kurzer Mantel um die PPSch-Mündung',121,1.29,.56],
 ['thompson','Laufkante am kompakten Holzträger',135,-1.68,.21],
 ['mac10','Kurzmündung vor dem MAC-Block',98,1.09,.31],
 ['vz61','Lippen der kurzen Skorpion-Front',104,-1.19,.52]
])kompakt(id,{...schuss(name,39,0,h,yaw,pitch,id==='vector'?'doppelstoss':'zeitlupe',.125),austritt:true})

kurz('carbine',schuss('Hülsenauswurf am offenen Karabinerrahmen',-113,15,163,.99,.42))
lang('carbine',kasten('Hinteren Karabinerschacht unter dem Flachrücken laden',216,-.91,-.4))
kurz('sg550',blick('Offenen SIG-Vorderschaft abtasten',[-24,-18,-152],[-18,-3,-365],155,-1.32,.21))
lang('sg550',kasten('SIG-Magazin unter dem langen Visiersteg',222,-.71,-.52,'leer'))
kurz('akm',schuss('Auswurf hinter der kurzen Holzfront',-134,14,171,.94,.28))
lang('akm',kasten('Heckmagazin hinter dem Holzvorderteil wechseln',224,-1.38,-.33))
kurz('scar',kasten('Magazinhals unter dem verkürzten SCAR-Kasten',226,-1.13,-.34,'leer'))
kurz('aug',schuss('Auswurf am integrierten AUG-Kurzheck',94,18,160,1.16,.47))
lang('aug',blick('Ovalöffnungen vor dem hinteren Magazinsitz',[-22,-17,105],[-24,-25,-203],179,-1.4,-.27))
film('aug','gabelrahmen',blick('Vom Visierträger zu den hinteren AUG-Streben',[0,62,-99],[-28,4,178],177,-.98,.54))
kurz('famas',kasten('FAMAS-Magazin am gekürzten Schulterteil',212,-1.12,-.32))
film('famas','doppelbogen',blick('Spannweg unter beiden Bögen',[-26,49,-134],[-17,54,82],136,-1.43,.24))
kurz('g36c',schuss('Auswurf unter der abgesenkten G36-Oberkante',-88,22,148,1.18,.38))
lang('g36c',blick('Vom Laufbett zum hohen Tragebogen',[-21,-3,-231],[0,59,-52],141,-1.38,.31))
kurz('stgw57',schuss('Kurzmantel und Verschluss des Stgw 57',-159,17,191,1.34,.29))
lang('stgw57',blick('Unter den offenen Rippen des Stgw 57',[-23,-22,-129],[-21,-16,-425],157,-1.23,-.33))
kurz('g11',schuss('Drehkammer im flachen G11-Block',28,19,174,-1.25,.46,'drehkammer'))
lang('g11',blick('Magazinlinie über der G11-Keilform',[0,57,54],[0,41,-312],171,-1.28,.68))
film('g11','oberkanal',laden('Längsmagazin im offenen G11-Kanal',-145,52,304,-1.31,.89))
kurz('fal',kasten('Kasten am kurzen FAL-Handschutz wechseln',222,-1.39,-.36))
lang('fal',blick('Lange Rippen vor dem FAL-Schacht',[-21,-18,-138],[-23,7,-416],158,-1.1,.19))
kurz('an94',schuss('Doppelimpuls am kurzen AN-Handschutz',-102,22,168,1.31,.34,'doppelstoss',.125))
lang('an94',blick('Führung entlang des gerippten AN-Gehäuses',[-18,8,-99],[-16,9,-347],156,-1.26,.48))
kurz('stg44',kasten('Bogenmagazin vor dem freien StG-Lauf',222,-1.31,-.29,'leer'))
lang('stg44',blick('Öffnungen im langen StG-Mantel',[-24,11,-148],[-17,14,-354],149,-1.28,.34))
film('stg44','experimental',schuss('Laufabschluss zwischen den Versuchsverstrebungen',-294,14,196,-1.23,-.11))
kurz('g3',schuss('Rücklauf hinter dem kurzen G3-Handschutz',-125,20,181,1.13,.47))
lang('g3',laden('Spannhebel über den langen G3-Rippen',-221,39,201,-1.17,.53))
kurz('sg553',kasten('Magazin an der kompakten SIG-Aufnahme',218,-1.39,-.16,'leer'))
lang('sg553',blick('Vordere Rippen unter dem SIG-Korn',[-17,-12,-122],[-13,18,-302],132,-1.09,.27))
kurz('garand',schuss('Clipauswurf über dem kurzen Holzschaft',-96,32,163,.81,.95,'letzte',.25))
lang('garand',laden('Clip am langen Holzschaft einlegen',-101,56,184,-1.21,.8))

// Vorderschäfte. Die Schwenkweite folgt der jeweiligen Lage der
// Streben und Schellen, nicht der Gesamtlänge eines montierten Dämpfers.
function traeger(key,zeilen){
 for(const [id,name,von,bis,y,h,yaw,pitch] of zeilen)
  film(id,key,blick(name,[-20,y,von],[-19,y,bis],h,yaw,pitch))
}
traeger('stufe',[
 ['mp','Drei Hülsen der UMP am Griffbund',-121,-272,-7,128,-1.05,.14],
 ['mp5','Stufenmantel unter dem MP5-Spannrohr',-127,-265,8,113,-1.31,.38],
 ['mp7','Kurze Stufen der MP7 aus Griffhöhe',-86,-198,-10,108,-1.36,-.17],
 ['bizon','Griffbund über der Magazinschnecke',-129,-307,7,132,-1.14,.53],
 ['akm','Übergang vom Holz zur vorderen Hülse',-183,-381,1,161,-1.32,.11],
 ['aa12','Abschluss vor dem breiten Flintenbund',-173,-338,-7,156,-1.07,-.28]
])
traeger('spant',[
 ['vector','Schrägspant am tiefen Vector-Rumpf',-42,-195,-26,138,-1.26,-.32],
 ['carbine','Streben zwischen den Karabinerspanten',-148,-334,-14,156,-1.33,.13],
 ['sg550','SIG-Träger vom Magazin bis zum vorderen Spant',-122,-396,2,179,-1.09,.39],
 ['scar','Freie Flanke unter der SCAR-Schiene',-146,-349,11,143,-1.42,.22],
 ['g36c','G36-Streben vor dem Griffstück',-124,-261,-4,132,-1.13,-.14],
 ['rotation','Spanten vor dem USAS-Magazinsitz',-119,-319,-11,148,-1.28,-.27]
])
traeger('mulde',[
 ['rifle','Laufbett unter dem Repetiergehäuse',-142,-362,-19,166,-1.08,-.28],
 ['m82','Tiefer Unterzug unter dem schweren Lauf',-208,-516,-27,193,-1.32,-.39],
 ['svd','Ansteigende SVD-Bettung',-173,-391,-16,154,-1.41,.16],
 ['m14ebr','EBR-Auflage vom Boden bis zur Schiene',-151,-304,-21,151,-1.23,-.49],
 ['g28','G28-Laufbett über dem durchgehenden Kiel',-162,-352,-17,173,-1.17,-.34],
 ['sg550sn','Präzisionsbettung am langen SIG-Lauf',-137,-406,-11,172,-1.34,.12]
])
traeger('skelettbau',[
 ['stgw57','Rundmantel über den offenen Stgw-Holmen',-155,-417,8,172,-1.25,.36],
 ['rifle','Freier Repetierlauf zwischen zwei Streben',-134,-385,3,156,-1.41,.21],
 ['fern','Schmale Auflage unter dem Präzisionslauf',-146,-413,-24,166,-1.22,-.31],
 ['m82','Rohrbett des offenen Rücklaufchassis',-187,-538,13,202,-1.34,.42],
 ['vss','Skelettstreben am integrierten Dämpfer',-94,-254,4,139,-1.26,.35],
 ['svd','SVD-Seitenholme unter dem Lauf',-156,-416,-14,158,-1.19,-.17],
 ['sg550sn','Schmale SIG-Stütze zwischen den Holmen',-168,-438,-25,177,-1.12,-.43],
 ['sks','Offene Diagonalen vor dem SKS-Schacht',-107,-388,2,177,-1.27,.14],
 ['k31','Getrennte Auflage vor dem K31-System',-133,-417,-19,167,-1.23,-.28],
 ['wa2000','Streben vor dem hinteren Präzisionsschacht',58,-236,-12,173,-1.31,-.37],
 ['mosin','Seitenstreben am langen Repetierlauf',-137,-453,6,189,-1.14,.23],
 ['m95','Freie Diagonalen vor dem M95-Griff',6,-261,1,181,-1.37,.16],
 ['m1918','Offene Laufwiege am BAR-Handschutz',-159,-419,-13,175,-1.42,-.18]
])

// Präzisionswaffen. Den längeren Repetierweg bis zum Verriegeln zeigen.
const repetieren=(name,z,h,yaw,pitch)=>schuss(name,z,23,h,yaw,pitch,'repetieren',.5)
kurz('rifle',repetieren('Kammerstängel über dem kurzen Chassis',-18,169,.96,.58))
lang('rifle',kasten('Magazin im Ausschnitt des Sportchassis',219,-1.37,-.47))
kurz('fern',repetieren('Repetierweg hinter der kurzen Auflage',-32,176,1.16,.47))
film('fern','sportchassis',kasten('Zuführung unter dem offenen Sportchassis',226,-.91,-.28,'leer'))
film('fern','freisteg46',blick('Vom Laufbett zu den offenen Spangen',[-18,-12,-177],[-26,19,-401],164,-1.29,.33))
film('intervention','leiter46',blick('Querstreben unter dem freiliegenden Lauf',[-25,-31,-167],[-23,-12,-399],175,-1.38,-.32))
kurz('m82',kasten('Magazin in den massiven Kurzblock setzen',253,-1.33,-.31,'leer'))
lang('m82',schuss('Laufrücklauf in der offenen M82-Brücke',-229,29,242,-1.25,.28))
kurz('vss',schuss('Auswurf über dem kurzen VSS-Heck',-76,13,152,1.06,.34))
lang('vss',blick('Langer Rahmen unter dem Dämpferansatz',[-18,-36,88],[-17,-12,-229],178,-1.38,-.17))
kurz('s18',laden('Seitenschacht am kantigen Unterbau',-142,8,244,-.91,.65))
lang('s18',schuss('Rücklauf über dem offenen S18-Unterbau',-211,17,228,1.31,.34))
film('s18','fachwerk',blick('Seitlicher Einlass und offene S18-Träger',[-78,1,-113],[-23,16,-409],177,-1.17,.55))
kurz('svd',kasten('SVD-Kasten vor dem freien Griff wechseln',218,-1.03,-.25))
lang('svd',blick('Vom SVD-Lochrahmen zum Verschluss',[-23,-26,127],[0,26,-91],151,-1.32,.23))
kurz('m14ebr',schuss('Verschluss am vorn offenen Kurzchassis',-94,16,163,.83,.41))
lang('m14ebr',kasten('Kasten am tiefen EBR-Unterbau ansetzen',231,-1.16,-.63))
kurz('g28',schuss('Auswurf am kurzen G28-Rahmen',-114,18,152,.91,.51))
lang('g28',kasten('Präzisionskasten im langen G28-Unterbau',221,-1.17,-.32,'leer'))
film('g28','block46',blick('Laufansatz am kompakten G28-Block',[-21,3,-101],[-16,18,-272],135,-1.19,.48))
film('billard','block46',laden('Kippachse der kurzen Billard-Wiege',-111,21,184,-1.17,.39))
kurz('sg550sn',schuss('Auswurf am flachen SIG-Präzisionsrahmen',-94,11,155,1.33,.44))
lang('sg550sn',kasten('Heckmagazin unter dem langen Präzisionssteg',223,-.96,-.49))
kurz('sks',laden('Ladeöffnung über dem kurzen SKS-Holz',-98,46,182,-1.04,.89))
lang('sks',schuss('Verschluss im geteilten SKS-Sportchassis',-72,23,176,.98,.62))
kurz('k31',repetieren('Geradzug über dem kurzen Jagdschaft',-16,165,.86,.49))
lang('k31',laden('K31-Ladeöffnung im freien Sportchassis',-76,24,217,-.91,.68))
kurz('wa2000',kasten('WA-Magazin hinter der schmalen Schale',223,-.88,-.36))
lang('wa2000',schuss('Heckauswurf am massiven WA-Rahmen',104,9,166,.98,.52))
kurz('mosin',repetieren('Kammergriff am kurzen Mosin-Holz',-22,172,1.21,.41))
lang('mosin',laden('Patronen über der langen Holzauflage',-77,45,189,-1.26,.83))
kurz('m95',repetieren('Hinterer Kammergriff an der M95-Schmalschale',111,186,.87,.49))
lang('m95',kasten('Schweres Magazin im massiven M95-Heck',249,-1.16,-.51,'leer'))

// Flinten und Unterhebel. Für die bewegten Schlitten ist der ganze
// Repetierweg statt der kurzen Schusszeitlupe nötig.
kurz('lever',repetieren('Unterhebel am kurzen Griffrahmen',3,178,-1.29,-.41))
film('lever','sattelrahmen',blick('Nussbaum vor den Messingwangen',[-22,-19,-58],[-19,-16,-329],163,-1.26,.16))
kurz('w1887',repetieren('Hebelbogen am kurzen Flintenholz',-21,168,-1.16,-.46))
kurz('hs10',schuss('Auswurf unter dem flachen HS-Rücken',86,19,149,1.07,.38))
kurz('pump',repetieren('Schlitten vor dem kurzen Pistolengriff',-242,164,-1.31,-.27))
lang('pump',laden('Hintere Ladeöffnung der Bullpup-Flinte',112,-29,167,-.83,-.71))
film('pump','schlittenbett',repetieren('Stahlschuh am bewegten Pumpenholz',-244,157,-1.13,-.43))
kurz('rotation',kasten('USAS-Magazin am offenen Kurzblock',247,-1.38,-.34,'leer'))
lang('rotation',kasten('USAS-Zuführung im breiten Heck',266,-.87,-.59))
kurz('spas',schuss('Kurze Rippen beim manuellen Repetieren',-237,-11,183,-1.16,-.27,'pumpe',.5))
lang('spas',blick('Vom SPAS-Laufkasten zum Lochmantel',[-22,22,-111],[-18,15,-401],181,-1.23,.47))
film('spas','lamellenkaefig',schuss('Schlitten unter den schrägen Lamellen',-257,-13,176,-1.4,-.31,'pumpe',.5))
kurz('aa12',schuss('Schlussstück am kurzen AA-Rumpf',-121,16,175,.89,.32))
lang('aa12',kasten('Ladung vor dem breiten AA-Griffbogen',246,-1.19,-.28))
kurz('ksg',laden('Doppelzuführung am KSG-Kurzheck',122,-15,192,-1.1,-.98))
lang('ksg',repetieren('Vorderschaft vor dem KSG-Mittelsteg',-169,203,-1.14,-.36))
film('ksg','kurzheck',blick('KSG-Streben über dem Röhrenpaar',[-22,-19,69],[-17,-7,199],139,-.98,-.38))
kurz('benelli',schuss('Auswurf vor dem kurzen Benelli-Handschutz',-97,14,155,1.11,.43))
lang('benelli',blick('Schienen über der langen Benelli-Auflage',[-21,-23,-153],[-18,14,-377],141,-1.23,.18))
film('benelli','langbuegel',laden('Einzelladung am geteilten Flintenbügel',-63,-13,159,-.92,-.94))
kurz('w1897',repetieren('Kurzes Rillenholz im Rückhub',-259,184,-1.23,-.26))
film('w1897','pumpsteg',repetieren('Pumpenhub unter dem offenen Steg',-231,167,-1.42,.36))
kurz('shockwave',laden('Laderampe hinter dem Kurzgriff',-69,-19,155,-.79,-.84))
lang('shockwave',repetieren('Gerippte Auflage im Schlittenhub',-192,171,-1.16,-.36))
film('shockwave','pumpsteg',blick('Offene Flanken über dem kurzen Schlitten',[-23,15,-114],[-21,-5,-269],149,-1.28,.22))
kurz('six12',schuss('Kammerfortschritt am kurzen Six12-Mantel',116,11,166,-.77,.28))
lang('six12',blick('Vom hinteren Trommelrand zum Six12-Mantel',[-48,2,99],[-21,16,-271],189,-1.18,.26))
film('six12','kurzheck',laden('Trommel unter dem Strebenheck entriegeln',121,5,226,-.91,.51))

// Gurt, Obermagazin und Drehteller. Der Dreierschuss lässt Zeit für
// den Vorschub, bei einem offenen Deckel blickt die Kamera von oben.
const stoss=(name,z,h,yaw,pitch)=>schuss(name,z,23,h,yaw,pitch,'gurtstoss',.5)
kurz('lmg',laden('Gurt über der kurzen LMG-Front einlegen',-139,47,213,-.83,.99))
lang('lmg',blick('Untergriff unter dem langen Gurtkastenrahmen',[-36,-41,-135],[-24,-32,-357],174,-1.16,-.36))
film('lmg','laufbruecke',stoss('Gurtzug unter der LMG-Laufbrücke',-104,161,-1.18,.62))
kurz('m60',stoss('Vorschub vor dem abgesetzten M60-Heck',-121,179,-.89,.38))
lang('m60',blick('Rippen am schweren M60-Vorderbau',[-21,7,-138],[-25,17,-452],162,-1.38,.32))
film('m60','laufbruecke',laden('M60-Deckel hinter der hohen Brücke',-136,56,233,-1.32,.84))
kurz('mg42',laden('Gurt am kurzen MG42-Rücken einhängen',-112,41,213,-.95,1.11))
lang('mg42',stoss('Rohr im gelochten MG42-Ovalmantel',-386,177,-1.24,.14))
film('mg42','laufbruecke',blick('MG42-Brücke bis zur vorderen Laufauflage',[-32,23,-174],[-18,19,-489],182,-1.32,.43))
kurz('pkm',stoss('Zufuhr über dem kurzen PKM-Rahmen',-98,157,1.21,.48))
lang('pkm',laden('Gurtkasten an der offenen PKM-Flanke',-122,-31,248,-1.23,-.19))
film('pkm','laufbruecke',blick('Unterkante und hoher Steg des PKM',[-19,-18,-168],[-21,44,-372],161,-1.39,.28))
kurz('mg34',stoss('Zuführhebel am kurzen MG34-Mantel',-133,162,-1.37,.53))
lang('mg34',blick('MG34-Lauf im durchbrochenen Mantel',[-19,12,-181],[-16,19,-491],168,-1.17,.38))
kurz('m1919',laden('Gurt auf den kurzen M1919-Kasten legen',-122,61,206,-1.29,1.09))
lang('m1919',stoss('Laufweg hinter den M1919-Kühlöffnungen',-338,217,1.42,.22))
kurz('mag58',stoss('Vorschub hinter dem kurzen MAG-Handschutz',-127,166,-.94,.41))
lang('mag58',laden('MAG-Gurt unter dem oberen Deckel',-143,57,222,-1.2,1.07))
kurz('rpd',laden('RPD-Gurt aus der Trommel führen',-136,-9,237,-1.33,.49))
lang('rpd',stoss('Gurtvorschub am langen RPD-Laufmantel',-161,173,-1.18,.32))
traeger('brueckenlauf',[
 ['m1919','Ringstege vor dem schweren M1919-Kasten',-193,-485,17,193,-1.14,.31],
 ['mag58','Versetzte MAG-Laufstege',-171,-441,19,177,-1.26,.44],
 ['rpd','Gittermantel über der RPD-Gurtführung',-149,-362,11,168,-1.09,.24]
])
kurz('lewis',stoss('Flacher Teller über der kurzen Lewis-Front',-112,193,-.71,.91))
lang('lewis',blick('Lewis-Lauf von der Trommel zum Lochmantel',[-39,48,-107],[-21,9,-408],192,-1.26,.46))
film('lewis','kielbau',laden('Lewis-Teller über der Kielstrebe verriegeln',-129,79,245,-1.06,.84))
kurz('bren',laden('Obermagazin am kurzen Bren-Handschutz',-143,97,223,-1.28,.52))
lang('bren',schuss('Unterer Auswurf am langen Bren-Gehäuse',-87,-22,154,.85,-.81))
film('bren','kielbau',blick('Bren-Kiel unter dem oberen Schacht',[-22,46,-101],[-21,-38,-277],152,-1.37,-.18))
kurz('dp27',laden('DP-Teller am kurzen Vorderbau abheben',-123,57,262,-1.23,.97))
lang('dp27',stoss('Tellerdrehung vor dem langen DP-Mantel',-146,219,-1.1,.78))
film('dp27','kielbau',blick('DP-Längsstrebe unter dem Drehteller',[-26,-29,-69],[-22,-21,-334],157,-1.33,-.37))
kurz('chauchat',kasten('Sichelmagazin am kurzen Mantel lösen',243,-1.26,-.23,'leer'))
lang('chauchat',schuss('Rücklauf entlang des Chauchat-Lochmantels',-209,14,222,1.41,.34))
film('chauchat','halbmond',laden('Sichelmagazin in die geschwungene Aufnahme',-148,-85,232,-1.18,-.42))
kurz('m1918',kasten('BAR-Kasten am verkürzten Holz einsetzen',224,-1.32,-.27))
lang('m1918',schuss('Auswurf über der langen BAR-Auflage',-139,16,168,1.15,.42))

// Werkzeuge, Werfer und Sonderantriebe.
kurz('gatling',schuss('Anlauf im kurzen Rotormantel',-232,13,249,-1.22,.22,'anlauf',.5))
lang('gatling',laden('Versorgung am tiefen Tragerahmen',-139,-46,261,-1.14,-.26))
film('gatling','gittertraeger',schuss('Rohrbündel zwischen den Gitterstreben',-397,18,237,.91,.41,'anlauf',.5))
kurz('bow',schuss('Sehne über der kurzen Pfeilschiene',-254,24,243,-1.36,.48))
lang('bow',laden('Spannen über dem offenen Bogenrahmen',-243,23,251,-1.08,.7))
film('bow','sehnenrahmen',blick('Dreieckausschnitte unter der gespannten Sehne',[-17,-17,-131],[-18,9,-353],159,-1.31,-.22))
kurz('rocket',laden('Heckladung am schmalen Rohrträger',177,47,238,-.93,.44))
lang('rocket',blick('Vom Griff zur vorderen Mantelfacette',[-33,-13,-19],[-35,39,-364],215,-1.27,.34))
film('rocket','gittertraeger',schuss('Rohrstart vor den offenen Querstreben',-338,27,217,-1.45,.11))
kurz('quad',schuss('Erstes Rohr am bündigen Vierfachrahmen',-339,64,246,.98,.41))
lang('quad',laden('Ladung hinter den vier Rohröffnungen',79,71,281,-.84,.34))
film('quad','gittertraeger',blick('Querstreben vor der Vierfachaufnahme',[-42,58,19],[-37,49,-341],213,-1.32,.39))
kurz('nail',laden('Nagelschiene am kompakten Werkzeugkörper',-183,-47,195,-1.31,-.36))
lang('nail',blick('Vom Pressbügel zur Sicherungsnase',[-21,-34,-56],[-17,6,-276],141,-1.18,.12))
film('nail','gabel',{...schuss('Nagel vor der offenen Nasengabel',-28,0,101,-1.42,.29,'zeitlupe',.125),austritt:true})
kurz('rivet',schuss('Setzimpuls am offenen Nietgerät',-221,3,202,1.21,.21,'zeitlupe',.125))
lang('rivet',laden('Kassette am tiefen Nietrahmen einsetzen',-124,-52,195,-1.24,-.29))
film('rivet','gabel',{...schuss('Nietenaustritt zwischen den Gabeln',-32,0,112,-1.33,.14,'zeitlupe',.125),austritt:true})
kurz('flamer',schuss('Zündflamme vor der kurzen Front',-469,15,207,-1.37,.17,'zuendung',.5))
lang('flamer',laden('Anschluss unter dem langen Rippenhandteil',-103,-78,229,-1.24,-.23))
film('flamer','lamellen',blick('Gestufte Lamellen vor dem Tankventil',[-24,3,-127],[-17,11,-372],168,-1.14,.38))
kurz('harpoon',laden('Harpune über dem kurzen Griff einsetzen',-143,34,224,-1.13,.38))
lang('harpoon',schuss('Harpunenführung auf dem doppelten Steg',-212,22,207,1.15,.52))
film('harpoon','kiel',blick('Harpunenkiel bis zum Schienenende',[-18,-51,-77],[-16,8,-315],147,-1.27,-.31))
