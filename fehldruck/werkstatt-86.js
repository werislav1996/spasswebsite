// Jede Kamerafahrt liegt direkt am gewählten Bauteil. Die Wertepaare
// beschreiben die Längsposition und Höhe von Start und Ziel in Modellraum.
// Der Spieler kann auch bei einer laufenden Probe die Hand ausblenden.
import {gehaeuse} from './werkstatt-teile.js'
import {magazine85} from './werkstatt-85.js'
import {magazinformen} from './ausruestung.js'

function blick(art,name,z,y,bis,hoch,hoehe,yaw,pitch,schwenk,anker,wechsel){
 return {name,art,wechsel,kamera:'detail',ort:[0,y,z],hoehe,yaw,pitch,
  tempo:art==='shot'?.25:art==='inspect'?.75:.5,
  fahrt86:{ziel:[0,hoch,bis],schwenk,anker}}
}
const pruefen=(...d)=>blick('inspect',...d)
const schuss=(name,z,y,bis,hoch,h,w,p,s,anker,wechsel='zeitlupe')=>
 blick('shot',name,z,y,bis,hoch,h,w,p,s,anker,wechsel)
const laden=(name,z,y,bis,hoch,h,w,p,s,anker,wechsel='leer')=>
 blick('reload',name,z,y,bis,hoch,h,w,p,s,anker,wechsel)

// Die taktischen Schalen funktionieren auch mit dem einfachen Detail.
// Bei der Prüfung führt das Handgelenk in der zweiten Hälfte zum Riegel.
export const taktisch86={
 pistol:pruefen('Laufbrücke über dem Pistolengriff',-143,17,-55,13,103,-1.22,.39,-.44),
 compact:laden('Kompaktgriff bis zum Trichterrand',5,-21,22,-97,157,-1.24,-.43,.38),
 revolver:laden('Auswerfer hinter der offenen Trommel',-75,3,-26,18,126,-.87,.35,-.54),
 eagle:schuss('Schwere Schlittenflanke am Hahn',-119,23,-24,19,143,1.22,.33,.43),
 g18:pruefen('Wahlhebel über dem Griffrücken',-56,19,19,21,103,-1.57,.46,.42),
 b93:pruefen('Griffgelenk unter der Raffica',-48,-13,-139,-35,147,1.2,-.29,.51),
 sw500:laden('Fünf Kammern am Trommelrand füllen',-92,13,-47,6,155,-.94,.44,-.51),
 c96:laden('Ladestreifen über dem Mauserkasten',-64,9,-92,76,159,-1.08,.91,-.61),
 mp5:pruefen('Vom Spannrohr zur Nase der MP5',-216,6,-263,32,127,-1.3,.31,.34),
 uzi:pruefen('Deckelzug über dem Griffmagazin',-103,36,-36,52,117,-1.62,.79,.47),
 p90:laden('Obermagazin entlang der Brücke führen',-64,39,-183,74,173,1.25,.64,.58),
 vector:schuss('Massenschlitten unter der Laufachse',-91,12,-77,-67,144,-1.28,.18,-.43),
 mp7:pruefen('Schubkappe und hintere MP7-Führung',33,8,129,18,137,1.67,.21,-.57),
 bizon:laden('Schneckenmantel am vorderen Sitz lösen',-140,-37,-228,-93,185,-1.59,-.32,.46),
 fmg9:pruefen('Seiten der Transportwiege abtasten',33,-6,-97,6,137,-1.32,.28,-.53),
 mp9:pruefen('Riegel vor dem kurzen Griffstück',-56,-12,-143,-37,118,-1.37,-.42,.41),
 akm:schuss('Verschlussweg hinter dem AK-Handschutz',-221,16,-84,17,159,1.68,.35,-.46),
 lever:laden('Hebelschlaufe vor der Ladeöffnung',-9,-61,-107,-12,165,1.25,-.34,.39),
 lmg:laden('Gurt aus dem Kasten in den Kanal legen',-172,-79,-185,26,209,-1.34,.46,.52),
 aug:pruefen('Optikbrücke über der hinteren Aufnahme',-108,78,54,21,183,-1.59,.41,.56),
 famas:pruefen('Vom vorderen Steg zum Tragegriff',-241,21,-99,68,182,1.22,.59,.53),
 g36c:pruefen('Kurze Schiene bis zur hinteren Raste',-196,47,-38,58,154,-1.71,.6,.51),
 m60:schuss('Bandzug neben dem M60-Deckel',-61,15,-116,8,151,-1.37,.53,-.46,null,'gurtstoss'),
 mg42:schuss('Gurtglied am MG-42-Einzug',-61,33,-129,12,147,-1.07,.49,-.67,null,'gurtstoss'),
 stgw57:pruefen('Vom Mantel zur Schelle am Stgw 57',-205,11,-384,6,184,-1.42,.43,.33),
 g11:schuss('Drehkammer unter dem langen G11-Kanal',-54,39,68,12,167,-1.26,.29,-.48,null,'drehkammer'),
 pkm:schuss('Zugbewegung an der PKM-Gurtkante',-87,4,-155,21,159,-1.63,.64,.42,null,'gurtstoss'),
 rifle:schuss('Repetierweg im offenen Präzisionsbett',-148,22,-31,16,165,1.32,.44,.59),
 fern:pruefen('Wangenpolster hinter dem Fernrohr',101,34,224,19,164,-1.6,.31,.59),
 m82:schuss('Laufrücklauf am schweren M82-Bund',-263,12,-147,15,156,-1.42,.27,-.37),
 vss:pruefen('Ringe im Mantel der VSS',-197,15,-376,12,135,-1.31,.36,-.55),
 s18:laden('Seitenschacht der Solothurn entriegeln',-169,11,-91,-47,259,-1.08,.61,-.79),
 svd:pruefen('Schaftbacke hinter dem SVD-System',28,12,178,21,178,1.56,.27,-.4),
 m14ebr:pruefen('Seitenwange am EBR-Längsträger',-199,-26,-76,5,158,-1.62,.18,.47),
 sg550sn:pruefen('Unterseite der hinteren Präzisionsauflage',85,-18,227,-46,171,-1.45,-.37,.6),
 sks:laden('Ladebrücke oberhalb des SKS-Kastens',-152,-21,-104,63,184,1.11,.64,.52),
 k31:schuss('Geradezuggriff hinter dem Patronenlager',-84,18,17,26,158,1.72,.4,-.58),
 pump:schuss('Pumpgestänge an der Gehäusekante',-209,-16,-113,2,150,-1.58,-.14,.43),
 double:laden('Vom Kipplager zu den beiden Patronenböden',-65,-9,-52,42,167,-1.16,.51,.61,'knick'),
 gl:laden('Scharnier am kippenden Granatlauf',-109,-18,-58,21,186,-1.38,.36,.5,'knick'),
 flare:laden('Kippachse unter der Signalkammer',-55,5,-26,26,132,-.89,.32,-.42,'knick'),
 sechser:schuss('Eine Raste am Sechserkranz',-91,-26,1,21,173,-1.47,.3,.54),
 rotation:laden('Trommel am USAS-Anschlag lösen',-137,-27,-135,-116,239,-1.31,-.23,.44),
 spas:schuss('Pumpweg unter der SPAS-Führung',-232,-23,-157,-11,165,-1.35,-.33,.42,null,'pumpe'),
 aa12:schuss('Rücklauf über dem AA-12-Schacht',-183,-11,-98,21,145,-1.58,.31,.37),
 ksg:laden('KSG-Röhren unter dem hinteren Fenster',93,-34,15,-25,186,-1.14,-.43,-.47),
 w1887:schuss('Unterhebel an der seitlichen Lasche',-78,-18,-14,-72,168,-1.3,-.22,.41),
 hs10:schuss('Rücklauf zwischen den kurzen Wangen',-133,8,-52,-8,147,-1.44,.37,.49),
 benelli:schuss('Benelli-Anschlag neben dem Rücklauf',-160,-5,-84,15,155,-1.27,.18,-.55),
 striker:schuss('Kammerrand am Striker-Antrieb',-135,27,-37,10,173,-1.2,.39,.52),
 shockwave:schuss('Mitnehmer der kurzen Pumpflinte',-198,-27,-117,-14,157,-1.54,-.18,.47),
 six12:laden('Kassette an der hinteren Klinke ausheben',34,-4,128,-54,177,-1.19,-.24,-.47),
 p08:schuss('Kniehebel über dem P08-Griff',-85,23,-15,56,119,1.51,.37,-.43),
 saa:laden('Ladeklappe hinter dem Hahn öffnen',-73,7,-28,17,113,.92,.28,.44),
 m1911:laden('Von der Colt-Griffraste zur Bodenplatte',-58,-9,22,-95,154,-1.55,-.3,.41),
 vp9:pruefen('Kappe am hinteren Ende des VP9-Systems',-78,19,22,14,116,1.47,.3,-.48),
 m92:schuss('Hahn unter dem offenen Beretta-Schlitten',-59,26,33,21,104,.96,.41,.59),
 rhino:laden('Vom tiefen Lauf zum Rhino-Kammerfenster',-132,-9,-51,21,142,-1.31,.42,.47),
 p210:pruefen('Sportvisier auf der hinteren Brücke',-123,31,14,27,114,-1.82,.49,.56),
 ppsh:laden('PPSh-Magazin unter dem Halter absenken',-165,-17,-148,-92,204,-1.24,-.28,-.42),
 thompson:schuss('Knauf an der oberen Thompson-Führung',-161,33,-65,27,141,1.32,.8,.53),
 mp40:laden('Raste vor dem geraden MP-40-Schacht',-109,-13,-151,-92,190,-1.51,-.29,.37),
 fal:schuss('Fanghebel am hinteren FAL-Handschutz',-216,11,-122,3,149,-1.35,.36,.43),
 an94:schuss('Rücklaufgehäuse beim Doppelimpuls',-221,13,-99,28,179,-1.26,.42,-.59,null,'doppelstoss'),
 stg44:laden('Magazinwippe am geprägten Systemkasten',-129,-15,-167,-83,178,-1.51,-.24,.47),
 wa2000:pruefen('Daumenseite der Walther-Griffschale',-71,-17,21,-63,159,-1.37,-.31,.57),
 mosin:schuss('Spannstück am Mosin-Systembett',-118,22,31,31,161,1.58,.39,-.46),
 g3:pruefen('Übergang vom G3-Gehäuse zur Wange',-73,7,126,2,178,-1.34,.26,.43),
 sg553:pruefen('Vordere Fangklinke an der kompakten Schale',-137,-5,-251,12,143,-1.72,.31,.52),
 mg34:schuss('Bandlauf über dem MG-34-Einzug',-73,32,-141,12,149,-1.24,.71,-.42,null,'gurtstoss'),
 m1919:schuss('Vorschub am oberen M1919-Gurtrand',-191,29,-113,23,165,-1.65,.57,.48,null,'gurtstoss'),
 lewis:schuss('Drehung unter dem Lewis-Tellerrand',-57,37,-143,57,192,-1.04,.66,-.67,null,'gurtstoss'),
 chauchat:laden('Halbmond unter der seitlichen Sichtöffnung',-133,-22,-197,-112,216,-1.23,-.21,.47),
 m95:laden('Hinterer Magazinsitz unter der M95-Brücke',88,-9,151,-86,174,-1.57,-.31,.49),
 bren:laden('Bren-Obermagazin aus der Haltenase heben',-118,33,-163,125,232,1.24,.57,.62),
 dp27:schuss('Tellerrand über dem DP-Antrieb',-62,16,-163,43,187,-1.08,.54,-.49,null,'gurtstoss'),
 m1918:laden('Kastenraste vor dem BAR-Abzugsbügel',-126,-12,-146,-98,194,-1.37,-.31,.42),
 mag58:schuss('Gurtzug an der kurzen MAG-Zuführung',-137,28,-83,7,127,-1.47,.59,.46,null,'gurtstoss'),
 rpd:schuss('Vom RPD-Trommelrand zum Bandrad',-174,-65,-191,16,182,-1.22,.31,-.37,null,'gurtstoss')
}

const schalen={
 fmg9:{falte80:pruefen('Gelenk zwischen den beiden Faltschalen',-96,-8,84,10,161,1.14,.39,.76)},
 m92:{
  wiege80:pruefen('Unter der Fensterbrücke zum Vordergriff',-37,18,-105,-77,158,1.26,.15,.44,'griff'),
  schale84:schuss('Rücklauf über der geschlossenen Vollschale',-44,19,-103,-19,173,1.49,.49,-.54,'griff')},
 m1911:{
  wiege80:pruefen('Von der Keilwiege zum Holzgriff',-52,24,-93,-59,141,-1.35,.17,.55,'griff'),
  offen84:schuss('Schlitten durch das Bogenfachwerk verfolgen',-108,8,-37,25,142,-1.75,.29,.47)},
 p210:{
  wiege80:pruefen('Gerippten Griff im Doppelbogen prüfen',-23,9,-93,-64,145,-1.17,-.28,-.54,'griff'),
  lang84:pruefen('Langbett bis zur schrägen Auflage abfahren',-181,13,-84,-62,179,1.74,.19,-.72,'griff')},
 m95:{gitter80:pruefen('Vom Laufbund zu den Knoten des Kreuzträgers',-444,15,-308,5,137,-1.13,.39,-.73)},
 wa2000:{steg80:pruefen('Stahlsteg zwischen den Walther-Holzholmen',-115,18,-217,7,139,1.27,.36,.72)},
 thompson:{heck80:laden('Unter dem Nussbaumheck den Kasten wechseln',34,-12,0,-93,226,-1.42,-.32,.58,'schacht','taktisch')},
 m1918:{heck80:laden('Magazin unter dem Fachwerkheck ausheben',-35,4,0,-97,217,-1.03,-.19,-.61,'schacht')},
 w1887:{bogen85:schuss('Hebel unter dem Doppelbogenheck auslenken',65,-8,-13,-74,192,-1.69,-.23,.67)},
 an94:{schiene85:schuss('Doppelimpuls zwischen den offenen Schienen',-279,9,-155,11,181,1.61,.39,-.58,null,'doppelstoss')},
 mosin:{steg85:pruefen('Vom Griffstück über die Mosin-Langspange',-54,-19,-272,-14,178,-1.84,-.17,.55)}
}
const kaesten={
 c96:laden('Brückenkasten in zwei Abschnitten füllen',-77,58,-82,-63,195,1.38,.23,.43,'streifen'),
 sks:laden('Zubringer zwischen den Keilwangen',-116,39,-118,-77,198,-1.29,.17,-.53,'streifen'),
 k31:laden('Zweite Ladehilfe über dem Rippenkasten',-137,66,-118,-55,191,1.72,.39,-.67,'streifen'),
 rpd:schuss('Gurt am inneren Spiralring vorziehen',-159,-48,-134,-117,203,-1.67,.17,.59,null,'gurtstoss'),
 chauchat:laden('Offenen Sichelrücken in die Führung drehen',3,7,-52,-87,207,-1.26,-.38,-.51,'schacht','taktisch')
}
// Bei einem anderen Schacht bleiben die Filme am gewählten Magazin.
// Klare Unterschiede beim Unterfangen, Ausdrehen und hohen Ansetzen.
const boden={
 twin:laden('Doppeltrommel auf der Handfläche abfangen',8,9,12,-124,287,-1.05,-.46,-.72,'schacht','taktisch'),
 compactDrum:laden('Kompakttrommel unter dem Schacht anheben',-12,-14,4,-95,207,1.21,-.34,.51,'schacht'),
 curve:laden('Bogen entlang der Vorderkante eindrehen',12,-9,-62,-103,245,-1.26,-.28,-.57,'schacht','taktisch'),
 stick:laden('Langen Magazinboden am Handgelenk vorbeiführen',5,-15,22,-156,282,-1.61,-.21,.39,'schacht')
}
export const formen86={}
for(const id of Object.keys(gehaeuse)){
 const r={...schalen[id]},m={}
 if(taktisch86[id])r.kittaktik=taktisch86[id]
 if(kaesten[id])m[magazine85[id][0]]=kaesten[id]
 // Die Bren wird oben bestückt. Schild und Tomahawk haben eine eigene
 // Handführung, die ausserhalb des normalen Magazinwechsels liegt.
 if(!['bren','shield','tomahawk'].includes(id))for(const key of magazinformen(id)){
  if(boden[key])m[key]=boden[key]
 }
 for(const [key,film] of [...Object.entries(r),...Object.entries(m)])film.teil86=key
 if(Object.keys(r).length||Object.keys(m).length)formen86[id]={gehaeuse:r,magazine:m}
}
export const ids86=Object.keys(formen86)
export function titel86(id){
 const formen=formen86[id]
 return formen?[...Object.values(formen.gehaeuse),...Object.values(formen.magazine)].map(q=>q.name):[]
}
export function zusatzproben86(g){
 const formen=formen86[g.id]
 if(!formen||g.akimbo)return []
 return [formen.gehaeuse[g.gehaeuse],formen.magazine[g.magazine]].filter(Boolean)
}
