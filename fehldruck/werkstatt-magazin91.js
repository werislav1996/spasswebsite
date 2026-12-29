// Anders als bei den Gehäuseproben beziehen sich die Wege unten auf den
// Schacht der gerade montierten Waffe. Rückverlegte Magazine erhalten
// damit dieselbe Nahaufnahme wie die ursprüngliche Anordnung.
import {magazine90,rohrsitz90} from './werkstatt-90.js'

export const magazin91={}
function bild(id,key,name,art,wechsel,ort,ziel,hoehe,yaw,pitch,schwenk,anker='schacht',mag=true,kurve=0){
 const neigung=art==='shot'?.086:mag&&pitch<0?-.165:.144
 const p={name,art,wechsel,kamera:'detail',ort,hoehe,yaw,pitch,teil91:key,
  tempo:art==='shot'?.25:art==='inspect'?.75:.5,
  fahrt91:{ziel,schwenk,anker,mag,kurve,neigung}}
 const gruppe=magazin91[id]??={}
 gruppe[key]=p
}

// Je Modell die Führungskante, Startseite und Handseite festlegen.
// Die letzten vier Masse sind die Mitte des Langkastens, die Mitte
// der Trommel, das Fenster und die Unterkante des kurzen Magazins,
// jeweils in mm vom lokalen Montagepunkt aus.
const unterseite={
 // Griffschächte. Im eingesetzten Zustand verdeckt die Griffschale
 // den Vorrat. Erst beim taktischen Wechsel ins Fenster blicken.
 pistol:['P226',-1.24,12,19,4,30],
 compact:['P229',1.61,-9,29,11,36],
 eagle:['Desert Eagle',-1.73,18,null,-2,25],
 g18:['Glock 18',-1.35,-23,-80,-93,-70],
 b93:['93R',-1.57,27,-76,-89,-69],
 uzi:['Mini Uzi',1.52,-29,-111,-93,-70],
 mp7:['MP7',-1.13,33,-84,-103,-73],
 fmg9:['FMG-9',1.47,14,-50,-69,1],
 mp9:['MP9',-1.75,22,-50,-71,-2],
 shield:['Schildpistole',-1.83,-13,19,5],
 p08:['P08',1.46,-22,null,-42,16],
 m1911:['M1911',1.57,-15,-9,-40,17],
 m92:['92FS',-1.66,22,-20,-46,6],
 p210:['P210',1.24,-13,null,-39,18],
 mac10:['MAC-10',-1.35,24,null,-59,-69,-84],
 gyrojet:['Gyrojet',1.61,-32,-18,-49,-19],
 alien:['Alien',-1.67,17,-29,-60],
 af2011:['AF2011',1.18,-28,-29,null,-24],
 chronos:['Chronos',-1.51,17,-30,null,-1],
 tomahawk:['Tomahawk-Pistole',1.77,-21,-30,null,-1],
 corner:['CornerShot',-1.17,29,null,null,-59,-92],
 // Vorn liegende Schächte. Bei den gekruemmten Kästen zusätzlich
 // den Versatz der gebogenen Vorderkante berücksichtigen.
 mp:['UMP45',-1.68,24,-112,-77],
 mp5:['MP5',1.29,-31,-114,-73],
 vector:['Vector',-1.14,39,-82,-80],
 carbine:['M4A1',1.63,-20,-103,-63],
 sg550:['SG 550',-1.64,-21,-109,-87,-71],
 akm:['AKM',-1.32,-48,-121,null,-82],
 scar:['SCAR-H',1.09,29,-88,-79,-62],
 g36c:['G36C',-1.71,26,null,-67,-73],
 rifle:['Remington 700',1.33,17,-62,-61],
 fern:['AWM',-1.75,28,-66,-65,-47],
 m82:['M82A1',1.53,-37,-104,-86],
 vss:['VSS',-1.49,27,-73,-66],
 svd:['SVD',1.51,-12,-55,-78,-51],
 m14ebr:['M14 EBR',-1.14,29,-76,-84],
 g28:['G28',1.73,-31,-65,-78],
 sg550sn:['SG 550-1',-1.27,-24,-65,-77],
 aa12:['AA-12',1.36,-43,-92,-99,-63],
 ppsh:['PPSh-41',-1.11,17,null,-72,-81],
 thompson:['M1928',1.76,-31,-74,null,-72],
 mp40:['MP 40',-1.65,-17,null,null,-83],
 vz61:['Škorpion',1.55,-13,-52,-52,-48],
 fal:['FAL',-1.21,31,-89,null,null,-93],
 an94:['AN-94',1.27,-29,-123,null,-85],
 stg44:['StG 44',-1.49,-39,null,null,-89],
 g3:['G3A3',1.66,24,-89,null,null,-73],
 sg553:['SG 553',-1.71,-21,-89,null,-68,-94],
 m1918:['M1918A2',1.46,18,null,null,-73,-94],
 snake:['Snake',-1.67,24,-114,-79,-79],
 intervention:['Intervention',1.18,-43,-67,-77,-46,-79],
 // Hintere Schächte. Von der Schulterseite um den Ladeweg herum.
 aug:['AUG',-1.22,26,-97,-83,-73],
 famas:['FAMAS',1.11,-21,-60,-80],
 xm25:['XM25',-1.49,32,-65,-91,-48],
 wa2000:['WA 2000',1.38,-21,-44,-65],
 m95:['M95',1.72,42,null,-80,-43],
 tkb059:['TKB-059',1.63,36,-96,null,null,-121],
 ash12:['ASh-12',-1.37,37,-86,-78,-53],
 f2000:['F2000',1.4,35,-116,-86,-87,-128]
}
const griffe=new Set(['pistol','compact','eagle','g18','b93','uzi','mp7','fmg9','mp9','shield','p08','m1911','m92','p210','mac10','gyrojet','alien','af2011','chronos','tomahawk','corner'])
const heck=new Set(['aug','famas','xm25','wa2000','m95','tkb059','ash12','f2000'])
const bogen=new Set(['mp5','carbine','sg550','akm','svd','vz61','an94','sg553'])
for(const [id,[name,yaw,z,lang,rund,fenster,kurz]] of Object.entries(unterseite)){
 const seite=Math.sign(yaw),griff=griffe.has(id),hinten=heck.has(id)
 const quer=id==='an94'?17:id==='af2011'?11:id==='snake'?21:0
 if(lang!=null){
  const gekruemmt=bogen.has(id),winkel=hinten?.64:gekruemmt?-.53:.43
  const text=id==='af2011'?'Doppelreihe am Griffrücken':griff?'Langmagazin am Griffansatz':hinten?'Langmagazin hinter der Griffhand':
   id==='snake'?'Beide Langkästen im Gleichlauf':gekruemmt?'Langkasten über den Bogen':'Langkasten von der Vorderkante'
  bild(id,'long',name+' · '+text,'reload',griff||gekruemmt?'taktisch':'leer',
   [0,lang+48,-z],[quer,lang-(griff?41:69),gekruemmt?z*2:z],
   (griff?130:172)+Math.abs(lang)*.38,yaw,hinten?-.47:griff?-.24:-.33,seite*winkel,'schacht',true,z)
 }
 if(rund!=null){
  const doppelt=['carbine','g36c','snake'].includes(id)
  const text=id==='fern'?'Trommel unter dem Kammerstängel':doppelt?'Doppeltrommel von Flanke zu Flanke':hinten?'Trommel am hinteren Schacht':
   griff?'Trommel am Griff abfangen':'Trommel vom Rand zum Hals'
  const breite=doppelt?80:griff?31:53
  bild(id,'drum',name+' · '+text,'reload','leer',
   [seite*breite,rund-52,z],[-seite*breite*.56,rund+(doppelt?7:17),-z],
   (doppelt?207:griff?138:173)+Math.abs(rund)*.4,-yaw*.84,-.56,seite*-.82,'schacht',true,z*1.41)
 }
 if(fenster!=null){
  const wechsel=griff||['fern','xm25','m95','snake'].includes(id)
  const text=wechsel?'Klarsichtfenster beim Wechsel':hinten?'Vorschub im hinteren Sichtfenster':'Patronenreihe unter der Klarsichthülle'
  bild(id,'clear',name+' · '+text,wechsel?'reload':'shot',wechsel?'taktisch':'folge76',
   [-quer,fenster+(wechsel?37:-46),z],[quer,fenster+(wechsel?-57:33),-z],
   (wechsel?138:104)+Math.abs(fenster)*.33,-yaw,wechsel?-.37:-.13,seite*.37,wechsel?'schacht':'boden',true,z*.67)
 }
 if(kurz!=null){
  bild(id,'light',name+' · Kurzkasten am Schachtrand lösen','reload','schnell',
   [quer,kurz,-z],[0,-28,z],150-kurz*.32,yaw*.87,-.64,-seite*.37,'schacht',true,-z)
 }
}
for(const [id,key,n,z,y] of [['shield','stick',21,13,-48],['tomahawk','stick',24,-29,-109],['g18','extra',33,31,-179],['mp7','extra',40,-27,-187]]){
 const [name,yaw]=unterseite[id]
 bild(id,key,name+' · '+n+'er-Stange bis zum Boden','reload','leer',
  [0,y+109,-z],[0,y,z],159-y*.2,yaw,-.69,Math.sign(yaw)*.7,'schacht',true,-z*1.79)
}

// Seiten-, Ober- und Schneckenmagazine. Der Blick bleibt hier auf
// der freien Seite der Waffe, statt durch das Gehäuse zu fahren.
function fach(id,key,name,ort,ziel,h,yaw,pitch,schwenk,kurve=0,wechsel='leer'){
 bild(id,key,name,'reload',wechsel,ort,ziel,h,yaw,pitch,schwenk,'schacht',true,kurve)
}
function stand(id,key,name,ort,ziel,h,yaw,pitch,schwenk,wechsel='folge76'){
 bild(id,key,name,'shot',wechsel,ort,ziel,h,yaw,pitch,schwenk,'boden')
}
fach('p90','light','P90 · Kurzmagazin aus der oberen Rinne',[0,14,79],[0,65,-86],149,1.24,1.07,.7,-42)
stand('p90','clear','P90 · Patronen quer zum Lauf',[0,0,-101],[0,1,84],106,-1.56,1.23,-.55)
fach('g11','light','G11 · Leichte Kassette bis zur Drehkammer',[0,2,-211],[0,32,-46],149,-1.73,.61,.81,43)
fach('bizon','long','Bizon · Schnecke unter dem Handschutz',[0,0,99],[0,-27,-122],179,-1.33,-.33,-.72,-54)
fach('bizon','light','Bizon · Kurze Schnecke am vorderen Sitz',[0,14,-74],[0,-55,66],147,1.31,-.61,.5,29,'taktisch')
fach('s18','long','S18 · Seitlichen Grosskasten herausziehen',[0,11,-44],[-174,5,38],231,-.75,.61,-.89,52)
fach('s18','clear','S18 · Fünf Patronen im Seitenkasten',[-109,0,23],[-45,28,-22],172,-2.31,.89,.62,-36,'taktisch')
fach('bren','light','Bren · Kurzkasten von oben einhängen',[0,11,23],[0,117,-42],174,-1.19,.67,-.57,26)
fach('bren','drum','Bren · Trommel über die Visierlinie heben',[-61,65,36],[42,125,0],205,2.35,.67,-1.15,-22)
stand('bren','clear','Bren · Fallrichtung der oberen Patronenreihe',[0,154,31],[0,48,-34],142,-1.19,.48,-.66)
fach('fg42','long','FG 42 · Langkasten seitlich ausfädeln',[-11,0,-27],[-165,19,14],189,-2.17,.48,.67,31)
fach('fg42','light','FG 42 · Den kurzen Seitenkasten abfangen',[-85,17,22],[-31,-19,-31],158,-.93,-.62,-.88,-61,'taktisch')
fach('fg42','drum','FG 42 · Trommel am linken Gehäuserand',[-118,52,13],[-79,-36,-34],191,-1.29,.54,-1.27,-21)
stand('fg42','clear','FG 42 · Querzufuhr hinter dem Sichtfenster',[-129,8,0],[-48,0,18],128,-.56,.91,-.79)
fach('calico','long','Calico · Lange Schnecke vom Heck abheben',[0,8,139],[0,55,-128],184,1.39,.73,.72,43)
fach('calico','light','Calico · Kurze Schnecke auf die Schiene legen',[0,35,-71],[0,53,64],144,-1.26,.62,-.66,-35,'taktisch')
stand('calico','clear','Calico · Vorrat unter dem Schneckenmantel',[0,-9,109],[0,0,-56],117,1.61,.51,-.68)
fach('rotation','long','USAS · Grosse Trommel von unten umfassen',[-93,-122,42],[59,-164,-36],225,2.28,-.58,-1.34,-35)
fach('rotation','box','USAS · Kasten an der geraden Kante führen',[0,-22,-58],[0,-119,42],183,-1.34,-.32,-.51,37)
stand('rotation','clear','USAS · Schrotpatronen im Sichtkasten',[0,-109,-16],[0,-37,26],148,-1.13,-.26,-.63)
fach('sticky','long','Gecko · Langmagazin an den Backen vorbeiführen',[0,0,-43],[0,-127,26],187,1.68,-.24,-.73,31)
fach('sticky','light','Gecko · Kurzen Vorrat lösen und einsetzen',[0,-74,-22],[0,-29,31],142,-1.35,-.48,-.49,39,'taktisch')
stand('sticky','clear','Gecko · Abgang einer Haftladung im Fenster',[0,-89,-20],[0,-38,28],131,-1.63,-.08,.56,'zeitlupe')
fach('saw','long','Forst · Grosser Tank unter dem Motor',[0,-16,-97],[0,-47,15],168,1.16,-.39,.79,-29)
fach('saw','light','Forst · Flacher Tank an der Kupplung',[0,-12,-1],[0,-23,-87],139,-1.66,-.64,.68,33)
fach('luchs','long','Luchs · Lange Bolzenkassette am Schaft',[0,-17,68],[0,-101,-57],186,1.18,-.54,.72,39)
stand('luchs','clear','Luchs · Bolzen unter der Schiene',[0,-69,62],[0,-26,-57],125,-1.4,-.13,-.6,'zeitlupe')

// Feste Zuführungen ohne wechselbaren Schacht. Die Koordinaten sind
// hier absolut im Waffenkörper, auch am Hebel, Pumpgriff oder Träger.
function fest(id,key,name,z,y,bis,hoch,h,yaw,pitch,schwenk,anker,art='reload',wechsel='leer'){
 bild(id,key,name,art,wechsel,[0,y,z],[0,hoch,bis],h,yaw,pitch,schwenk,anker,false)
}
fest('c96','long','C96 · Zweiter Einsatz über dem langen Kasten',-89,-54,-72,85,162,-1.51,.69,.61,'streifen')
fest('sks','long','SKS · Mehrere Streifen für den verlängerten Kasten',-129,-69,-127,91,188,1.31,.56,.7,'streifen')
fest('k31','long','K31 · Zwei Ladehilfen über dem Kastenboden',-141,-55,-89,102,182,-1.29,.79,-.52,'streifen')
fest('bow','cassette','Compoundarmbrust · Bolzen aus der Kassette',-287,38,-166,14,173,1.38,.86,.76,'arrow')
fest('lever','long','Winchester 1894 · Längere Röhre am Seitenfenster füllen',-329,-21,-97,4,185,-1.89,-.28,.68,'rohr')
fest('pump','long','870 · Vom verlängerten Rohr zur Ladeklappe',-413,-21,-163,-51,208,-1.62,-.69,.43,'rohr')
fest('spas','long','SPAS · Unter dem Lochmantel nachfüllen',-376,-29,-135,-42,202,1.82,-.74,-.63,'rohr')
fest('hs10','long','10B · Langer Vorrat hinter dem Pistolengriff',-173,-17,49,-51,173,-1.72,-.55,.53,'rohr')
fest('benelli','long','Benelli · Röhrenverlängerung vor dem Vorderschaft',-381,-18,-133,-43,188,1.49,-.39,.57,'rohr')
fest('w1897','long','1897 · Röhrenweg unter dem Pumpenschlitten',-423,-15,-129,-47,211,-1.79,-.63,.56,'rohr')
fest('w1887','long','1887 · Langer Vorrat vor dem Unterhebel',-383,-17,-123,-39,179,-1.42,-.34,-.59,'rohr')
fest('shockwave','long','Shockwave · Nachfüllen hinter der Handschlaufe',-349,-11,-137,-49,178,1.37,-.58,.43,'rohr')
fest('axe','long','Henry Axe · Über den Hebel in die verlängerte Röhre',-309,-15,-98,-31,181,-1.85,-.36,.72,'rohr')
fest('gm94','long','GM-94 · Von oben in die lange Röhre',-312,44,-147,73,179,-1.27,.83,-.72,'rohr')
fest('gm94','clear','GM-94 · Obere Röhre durch die Sichtschlitze',-164,46,-302,42,157,1.73,.51,-.54,'klappe','shot','zeitlupe')
fest('neostead','long','Neostead · Beide Langröhren am Scharnier anheben',-276,34,39,141,223,1.63,.65,-.68,'rohrlager')
fest('neostead','clear','Neostead · Linke und rechte Sichtbahn unter dem Steg',-32,61,-211,47,161,-1.27,1.1,-.7,'scharnier','shot','zeitlupe')

// Bei den neuen Röhren sieht man die Patronen am vorderen Rohrende
// aufrücken. Der Rahmen folgt der Länge des echten Fensters.
const rohrblick={
 pump:['870',1.46,-.41,.53],spas:['SPAS',1.86,-.54,-.61],
 benelli:['Benelli',1.29,-.33,.63],w1897:['1897',1.59,-.28,-.52],
 shockwave:['Shockwave',1.33,-.63,.69],w1887:['1887',1.77,-.46,-.42]
}
for(const [id,[key,n,titel]] of Object.entries(magazine90)){
 const [name,yaw,pitch,schwenk]=rohrblick[id],[y,z,l]=rohrsitz90[id]
 fest(id,key,name+' · '+titel+' mit '+n+' Patronen',
  z+l*.4,y-14,z-l*.23,y,65+l*.29,yaw,pitch,schwenk,'fenster90','reload')
 magazin91[id][key].fahrt91.mitte=z
}

// Beim Gurtwechsel unter dem Deckel bleibt der Kasten im unteren
// Bilddrittel. Die Anbautrommeln des MG liegen links der Mittelachse.
fest('gatling','pack','Minigun · Rückenversorgung bis zur oberen Zuführung',-155,-117,-149,72,262,-1.33,.44,-.57,'deckel')
fest('lmg','long','Minimi · Von der Unterkante zum langen Gurt',-131,-157,-179,17,218,-1.69,.42,.71,'deckel')
fest('lmg','drum','Minimi · Gurttrommel unter Zug',-146,-112,-145,11,187,-1.14,-.15,-.59,'gurt','shot','gurtstoss')
fach('m60','long','M60 · Grossen Gurtkasten am Deckel ansetzen',[0,-145,-11],[-45,46,41],221,-1.43,.51,.52,-61)
stand('m60','drum','M60 · Seitentrommel unter dem Zubringer',[-94,-86,0],[-51,58,9],198,-1.22,.27,-.64,'gurtstoss')
fach('mg42','long','MG 42 · Kastenwechsel unter der Gurtmulde',[-43,49,37],[0,-116,-38],211,-1.57,.45,-.56,52)
stand('mg42','drum','MG 42 · Vom Trommelrand zur ersten Gurtlasche',[-99,-72,37],[-61,41,-33],178,-1.68,.26,.68,'gurtstoss')
fach('pkm','long','PKM · Unterseite des langen Kastenbodens',[0,-31,-69],[-59,-126,43],229,-1.19,-.46,-.61,32)
fach('pkm','light','PKM · Kurzen Gurtkasten gegen die Führung heben',[-41,-117,42],[0,-23,-59],207,1.26,-.61,.63,-47)
stand('pkm','beltDrum','PKM · Seitlicher Gurtvorschub über der Trommel',[-102,-102,-31],[-46,57,0],208,-1.09,.4,-.53,'gurtstoss')
fach('mg34','long','MG 34 · Tiefen Kasten am Deckel vorbeiführen',[0,32,-38],[-62,-131,47],211,-1.41,.23,.47,37)
stand('mg34','light','MG 34 · Gurt aus dem kurzen Kasten',[-41,-68,36],[-31,41,0],163,-1.77,.29,.62,'gurtstoss')
fach('m1919','long','M1919 · Langer Gurt am breiten Boden',[0,-157,42],[-63,45,-58],244,-1.56,.39,-.63,-47)
stand('m1919','beltDrum','M1919 · Trommel zur linken Gurtführung',[-91,-112,-19],[-42,57,33],199,-1.77,.21,.59,'gurtstoss')
fach('mag58','long','FN MAG · Grosskasten unter der Zuführplatte',[0,22,53],[-59,-137,-42],239,-1.49,-.41,.64,59)
fach('mag58','light','FN MAG · Flachen Kasten vom Sitz nehmen',[-43,-74,-37],[0,-37,47],191,1.73,-.46,-.57,-47)
stand('mag58','beltDrum','FN MAG · Gurtzug aus der Seitentrommel',[-113,-83,41],[-37,62,-12],183,-1.18,.32,-.61,'gurtstoss')
fach('rpd','light','RPD · Kleine Trommel von unten in den Sitz führen',[-61,-128,21],[47,-51,-21],205,-2.42,-.34,1.29,-42)
fach('m2','long','M2 · Grosser Seitenkasten am Gurtkanal',[33,26,-47],[0,-168,37],267,-1.43,-.34,-.47,62)
fach('m2','light','M2 · Kurzen Gurtkasten an der Lafette lösen',[0,-82,52],[19,11,-47],217,-1.76,.41,.68,43)
fach('m2','beltDrum','M2 · Seitenzufuhr über der runden Aufnahme',[-63,-134,-58],[41,27,47],241,-1.43,.56,.72,-62)
fach('steinwaechter','long','Steinwächter · Langer Kasten am Stativkopf',[0,-137,46],[-62,45,-58],237,-1.17,.35,-.78,39)
fach('steinwaechter','light','Steinwächter · Kompaktkasten vom Boden zum Gurt',[0,-107,-62],[-41,23,47],215,1.29,.23,.81,48)
fach('steinwaechter','beltDrum','Steinwächter · Trommel unter der offenen Klappe',[-71,-68,45],[35,-112,-26],231,-2.29,-.28,1.15,-61)

// Werkzeuge, Kassetten und Tanks
fest('nail','long','Nagelpistole · Unterkante der Langschiene',-231,-51,-118,-129,151,-1.33,-.32,-.66,'rail')
fest('nail','light','Nagelpistole · Kurze Leiste bis zur Rastung',-117,-118,-191,-56,139,1.35,-.57,.52,'rail')
fest('nail','clear','Nagelpistole · Nägel durch die offene Schiene verfolgen',-119,-91,-216,-77,107,1.69,-.18,-.41,'rail','shot','folge76')
fest('nail','coil','Nagelpistole · Vom Rollenboden bis zum Auslauf',-181,-137,-207,-48,147,-2.11,-.46,1.17,'rail')
fach('rivet','long','Nagelgewehr · Tiefe Schiene vor der Griffhand',[0,-17,-21],[0,-137,32],194,-1.71,-.31,.56,36)
fach('rivet','light','Nagelgewehr · Kompaktkassette an der Kante lösen',[0,-71,42],[0,-12,-29],147,1.28,-.56,.52,-39)
fach('rivet','extra','Nagelgewehr · Grosskassette bis zum letzten Steg',[0,-38,41],[0,-167,-13],206,1.51,-.27,-.79,42)
fach('rivet','coil','Nagelgewehr · Rollenmantel um den Schacht führen',[-46,-119,33],[37,-57,-42],174,-1.01,-.42,-1.24,42)
stand('rivet','clear','Nagelgewehr · Vier Nägel in der Kassette',[0,-74,17],[0,-19,-21],123,-1.31,-.21,-.56,'zeitlupe')
fest('throwing','long','Trio · Fünf Messer am Trägerfach',-136,-111,-61,-39,166,-1.23,-.19,-.57,'nachschub')
fest('throwing','light','Trio · Zweite Klinge aus der Reserve',-131,4,-62,-37,113,1.51,-.38,.47,'nachschub','shot','zeitlupe')
fach('gotthard','light','Gotthard · Kurzes Modul unter der Schiene',[0,-74,-41],[0,-32,37],153,-1.19,-.38,-.51,32)
fach('gletscher','light','Gletscher · Kurztank an der Kupplung',[0,-81,-29],[-41,2,23],158,1.23,-.41,.51,36)
fach('gletscher','long','Gletscher · Langer Tank bis zur unteren Kappe',[0,-11,43],[0,-147,-31],216,-1.21,-.47,-.74,41)
stand('gletscher','clear','Gletscher · Schaumpegel im einzelnen Tank',[0,-107,-20],[0,-28,31],153,-1.31,-.24,.43,'schaum142')
fach('gletscher','pack','Gletscher · Doppeltank unter den Ventilen',[-73,-103,-11],[65,-54,16],218,-2.43,-.48,1.67,46)
stand('gletscher','clearPair','Gletscher · Beide Sichttanks beim Sprühen',[-48,-79,0],[46,-41,0],162,2.48,-.1,.62,'druck142')
fach('metalstorm','light','Metal Storm · Flache Kassette aus dem Schacht',[0,-76,-39],[0,-27,37],149,1.28,-.48,.66,-27)
fach('metalstorm','long','Metal Storm · Langkassette an den Stegen fassen',[0,-24,41],[0,-127,-27],191,-1.37,-.52,-.62,41)
stand('metalstorm','clear','Metal Storm · Einzelimpulse in der Sichtkassette',[0,-79,44],[0,-25,-37],148,-1.18,-.14,-.61,'takt142')
fach('metalstorm','extra','Metal Storm · Tiefkassette vom Boden zur Aufnahme',[0,-177,-29],[-42,-22,41],217,1.83,-.26,-.67,-41)
stand('metalstorm','clearPair','Metal Storm · Salve über den Röhren der Kassette',[41,-99,27],[-27,-61,-21],165,2.17,-.22,-.91,'sechs142')
fach('alpenblick','light','Alpenblick · Kurzes Modul an der Kartenklappe',[0,-16,37],[0,-51,-27],119,1.49,-.59,.61,23)
fach('alpenblick','long','Alpenblick · Kartenstapel bis zur Unterkante',[0,-11,-32],[0,-81,27],148,-1.26,-.39,-.69,-27)
