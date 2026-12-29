import {profil} from './waffenprofil.js'

// Katalog 121–128. Bei den Zwillingsläufen ist die Kapazität immer die
// Gesamtzahl der Patronen beider Zuführungen an EINER Waffe.
const kurz='Kurzwaffen',flinte='Flinten und Werfer'
function waffe(art,klasse,name,preis,magazine,werte,hint,teile){
 return {art,...profil(name,preis,klasse,magazine,werte,hint,{
  stock:'none',griff:'rubber wood leather',visier:'iron dot reflex',laser:true,
  mund:'standard suppressor brake',...teile
 })}
}
export const arsenal128={
 luchs:waffe('stick','Präzision','Repetierarmbrust Luchs',2025,{standard:6,long:10,clear:6},
  [.48,.193,2.1,.18,1.99,2.39,101,.009,.82,82],
  'B wechselt zwischen Selbstspanner und Handhebel. Freie Standardbolzen beim Vorbeigehen bergen.',
  {modus:'single pump',stock:'factory pad skeleton gabel none',griff:'rubber wood tape contour',visier:'iron dot reflex holo prism',lauf:'KSH',stuetze:'none vertical angled',mund:'standard',reserve:18}),
 nitro:waffe('cylinder',flinte,'Nitro Express .700',2950,{standard:2},
  [.49,.286,22,.57,2.36,2.92,228,.009,1.03,105],
  'B wechselt zwischen Einzellauf und Doppelschuss. Volle Kammern bleiben beim Öffnen erhalten.',
  {modus:'single both',stock:'wood pad factory skeleton',griff:'wood rubber leather',visier:'iron dot holo scope',lauf:'KSVH',reserve:8}),
 rsh12:waffe('cylinder',kurz,'RSh-12',2100,{standard:5},
  [.43,.214,13.8,.444,2.97,3.31,126,.024,.78,77],
  'B spannt den Hahn für einen präzisen Schuss. Im Karabinerumbau sind Schaft und Stützgriff verfügbar.',
  {paar:true,stock:'none fold factory draht gabel',griff:'rubber wood contour tape',visier:'iron dot reflex holo prism',lauf:'KSV',stuetze:'none vertical angled',reserve:20}),
 judge:waffe('cylinder',kurz,'Taurus Judge',1575,{standard:5},
  [.335,.15,7.32,.29,2.57,3.06,63,.014,.58,57],
  'B dreht die nächste belegte Kammer vor. In der Werkstatt lässt sich jede Kammer einzeln belegen.',
  {paar:true,stock:'none light',griff:'rubber wood leather target',lauf:'KSV',mund:'standard brake',reserve:25}),
 alien:waffe('pistol',kurz,'Laugo Alien',1750,{standard:17,long:22,stick:30,drum:50},
  [.094,.096,1.32,.066,1.09,1.41,28,.006,.53,65],
  'Die Visierbrücke bleibt beim Schuss stehen. Schnelle Präzisionsfolgen, auch als Paar.',
  {paar:true,stock:'none draht gabel',lauf:'SVHP',griff:'rubber target contour skeleton',reserve:51}),
 axe:waffe('lever',flinte,'Henry Axe',1650,{standard:5,long:7},
  [.77,.158,11.8,.37,2.63,3.14,16,.081,.65,22,9],
  'Einzeln nachladen und jederzeit weiterschiessen. Der grosse Unterhebel erlaubt den Drehschwung.',
  {paar:true,stock:'none wood pad skeleton stumpf draht',griff:'wood rubber leather',lauf:'KSV',reserve:20}),
 af2011:waffe('pistol',kurz,'AF2011',2275,{standard:16,long:24,stick:32,clear:16,twin:48},
  [.224,.168,7.1,.285,1.84,2.2,39,.022,.63,63],
  'Zwei Läufe pro Hand. Jeder Abzug verbraucht zwei Patronen. Getrennte Hände erlauben einen Vierfachschuss.',
  {paar:true,stock:'none draht gabel',lauf:'SVHP',griff:'wood rubber leather skeleton',reserve:64}),
 snake:waffe('stick','Gewehre','Gilboa Snake',2975,{standard:60,long:90,drum:120,clear:60,compactDrum:80},
  [.094,.243,4.45,.218,2.44,3.17,34,.021,.97,90],
  'B wählt die Feuerfolge. In der Werkstatt die Munitionssorte für jedes Magazin getrennt festlegen.',
  {modus:'single both auto dualauto burst',stock:'factory pad skeleton fold gabel none',griff:'rubber tape contour steep',visier:'iron dot holo prism hybrid thermal',lauf:'KSVH',stuetze:'none vertical angled bipod',reserve:120})
}
export const neu128=Object.keys(arsenal128)
export const sorten128={
 luchs:['normal','heavy','explosive','fire','soft','marker','decoy'],
 nitro:['normal','hard','fire','explosive','heavy'],
 rsh12:['normal','hard','fire','explosive','match'],
 judge:['normal','hard','buck','bird','slug','dragon','explosive','fire'],
 alien:['normal','hard','fire','explosive','match','subsonic'],
 axe:['normal','slug','bird','dragon','explosive'],
 af2011:['normal','hard','subsonic','match','fire','explosive'],
 snake:['normal','hard','fire','explosive','match','subsonic','tracer']
}
export const namen128={
 luchs:'Standardbolzen',nitro:'.700 Express',rsh12:'Grosskaliber',judge:'Revolverpatrone',
 alien:'Standard',axe:'Schrot',af2011:'Standard',snake:'Standard'
}
export const belegung128={judge:['kammer1','kammer2','kammer3','kammer4','kammer5'],snake:['links','rechts']}
