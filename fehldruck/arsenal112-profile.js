// Best of 12. Die Reihenfolge bestimmt dauerhaft die Nummern 101 bis 112.
// Die Werte sind Spielparameter. Die erste Option ist immer die Serie.
import {profil} from './waffenprofil.js'
const pistole='Kurzwaffen',gewehr='Gewehre',werfer='Flinten und Werfer'
const frei='standard suppressor brake flash linear'
const kurz={griff:'wood rubber target leather',stock:'none light draht',visier:'iron dot reflex panorama'}
const bull={stock:'body pad brace heavy',griff:'rubber contour steep target',visier:'iron dot holo prism hybrid thermal'}
function modell(art,klasse,name,preis,magazine,werte,hint,teile){
 return {art,...profil(name,preis,klasse,magazine,werte,hint,{lauf:'KSV',laser:true,...teile})}
}
export const arsenal112={
 cop357:modell('cylinder',pistole,'COP .357 Derringer',950,{standard:4},
  [.32,.11,7.4,.29,1.93,2.54,71,.026,.52,55],'Vier Läufe in einem Block. Beim Aufklappen bleiben volle Kammern belegt.',
  {...kurz,reserve:24}),
 martini:modell('tube','Präzision','Martini-Henry Mk IV',1550,{standard:1},
  [.74,.31,15,.56,1.54,1.69,210,.003,1.13,144],'Ein Schuss pro Ladung. Der Fallblock gibt die Kammer für die nächste Patrone frei.',
  {stock:'wood precision skeleton none stumpf',griff:'wood leather rubber target skeleton',visier:'iron dot prism scope thermal panorama',lauf:'KSVHP',stuetze:'none bipod kurz',mund:'standard brake flash linear',reserve:18}),
 tkb059:modell('bullpup',gewehr,'TKB-059',2650,{standard:45,long:60,light:30,clear:45,stick:75},
  [.32,.237,8.2,.295,2.58,2.97,32,.018,.89,93,3],'Drei Läufe, ein Abzug. Eine volle Salve kostet drei Patronen.',
  {...bull,stuetze:'none vertical angled schraeg',lauf:'KSVH',reserve:135}),
 lemat:modell('cylinder',pistole,'LeMat-Revolver',1550,{standard:9},
  [.405,.184,6.2,.231,3.85,4.29,53,.015,.71,74],'Neun Trommelplätze und ein eigener Schrotlauf. Mit B zwischen beiden wechseln.',
  {...kurz,stock:'none wood light draht',griff:'wood rubber target leather skeleton',reserve:36}),
 gyrojet:modell('pistol',pistole,'Gyrojet Mk I',1725,{standard:6,long:9,stick:12,clear:9},
  [.356,.163,2.24,.155,1.52,1.94,83,.012,.68,105],'Das Projektil beschleunigt im Flug und gewinnt auf mittlere Distanz an Wirkung.',
  {...kurz,griff:'rubber wood skeleton funnel steep',stock:'none wire light draht',reserve:24}),
 gm94:modell('pump',werfer,'GM-94',2450,{standard:3,long:4,clear:3},
  [.824,.265,11,.42,2.29,2.84,118,.013,.89,73],'Pumpwerfer mit oberem Röhrenmagazin. Die Granaten lassen sich einzeln nachlegen.',
  {stock:'fold skeleton none draht stumpf',griff:'rubber contour steep skeleton target',visier:'iron ladder dot holo prism',stuetze:'none vertical kurz angled',modus:'pump',reserve:9}),
 fg42:modell('stick',gewehr,'FG 42',1825,{standard:20,long:30,light:10,curve:35,clear:20},
  [.096,.244,5.1,.23,1.93,2.38,52,.012,.96,116],'Seitliches Magazin. B wechselt zwischen ruhigem Einzelfeuer und schnellem Dauerfeuer.',
  {stock:'wood pad skeleton none draht stumpf',griff:'wood leather rubber target skeleton',visier:'iron dot prism scope thermal holo',modus:'single auto',lauf:'KSVHP',mund:frei,stuetze:'bipod none kurz angled',reserve:80}),
 ash12:modell('bullpup',gewehr,'ASh-12',2250,{standard:10,long:20,drum:30,clear:10,curve:25},
  [.15,.224,7.65,.276,1.97,2.39,81,.023,.81,58],'Kompaktes schweres Gewehr. Kurze Feuerstösse wirken auf engem Raum besonders stark.',
  {...bull,modus:'single auto',lauf:'KSVH',mund:frei,stuetze:'none vertical angled schraeg',reserve:50}),
 piat:modell('tube',werfer,'PIAT',2650,{standard:1},
  [1.12,.42,20,.72,2.98,3.32,295,.014,1.12,63],'Schwerer Einzelwerfer für Deckungen. Nach jedem Wurf die Feder spannen und nachladen.',
  {stock:'body pad heavy brace',griff:'rubber wood wide target contour',visier:'iron ladder dot prism holo panorama',lauf:'KSH',stuetze:'none bipod',reserve:5}),
 calico:modell('top',pistole,'Calico M950',1650,{standard:50,long:100,clear:50,light:30},
  [.127,.153,2.35,.143,2.22,2.61,26,.017,.69,81],'Halbautomatische Pistole. Der lange Magazinzylinder wird von oben gewechselt.',
  {...kurz,griff:'rubber contour steep target',stock:'none wire light draht stumpf',visier:'iron dot reflex holo',mund:frei,reserve:100}),
 f2000:modell('bullpup',gewehr,'FN F2000',2125,{standard:30,long:42,drum:60,clear:30,light:20,curve:45},
  [.075,.177,2.96,.151,1.77,2.12,36,.012,.83,96],'Vorderer Auswurf. Die Hülsen sammeln sich im Kanal und verlassen ihn in Gruppen.',
  {...bull,modus:'single auto',lauf:'KSVP',mund:frei,stuetze:'none vertical angled schraeg',reserve:120}),
 neostead:modell('pump',werfer,'Neostead 2000',2100,{standard:12,long:14,clear:12},
  [.78,.238,10.65,.345,5.56,6.29,16,.064,.83,28,9],'Zwei oben liegende Röhren. Vorwärtspumpe. Mit B den Sortenwechsel beim Laden wählen.',
  {...bull,modus:'pump',stuetze:'none vertical kurz angled',mund:frei,reserve:36})
}
export const neu112=Object.keys(arsenal112)
