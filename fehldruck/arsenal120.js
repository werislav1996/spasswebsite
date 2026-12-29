import {profil} from './waffenprofil.js'

// Die Reihenfolge setzt die bestehenden Katalognummern ab 113 fort.
const werfer='Flinten und Werfer',kurz='Kurzwaffen',lang='Gewehre'
function modell(art,klasse,name,preis,magazine,werte,hint,teile){
 return {art,...profil(name,preis,klasse,magazine,werte,hint,{stock:'none',griff:'rubber wood tape',...teile})}
}
const traeger={stock:'factory pad skeleton stumpf none',laser:true,visier:'iron dot holo prism',stuetze:'none vertical kurz angled'}
export const arsenal120={
 corner:modell('stick',lang,'CornerShot C1',2050,{standard:17,long:24,light:12,clear:17,stick:32},
  [.169,.19,3,.145,1.42,1.83,33,.013,.8,69],'B dreht die Kamera nach links, rechts und geradeaus. Zielen öffnet den Monitor.',
  {...traeger,lauf:'SVP',stock:'factory pad skeleton stumpf draht none',griff:'rubber wood tape steep skeleton',mund:'standard suppressor brake',reserve:85}),
 compound:modell('tube','Präzision','Compoundbogen Steinbock',1650,{standard:1},
  [.36,.22,1.33,.16,.83,.83,148,.005,.69,88],'Feuer halten, zum Schuss loslassen. Freie Pfeile beim Vorbeigehen bergen.',
  {visier:'iron dot reflex',griff:'rubber wood tape target contour',reserve:14}),
 tvrocket:modell('tube',werfer,'Lenkwerfer Falke',3200,{standard:1},
  [1,.31,9,.36,2.46,2.66,204,.003,.98,110],'Nach dem Start mit Maus oder Blickfeld steuern. B beendet die Führung.',
  {...traeger,lauf:'SVH',stuetze:'none vertical kurz',griff:'rubber wood tape wide contour',reserve:5}),
 sticky:modell('stick',werfer,'Haftwerfer Gecko',2350,{standard:4,long:6,light:3,clear:4},
  [.45,.24,5.4,.23,1.97,2.26,116,.013,.79,67],'Bis zu sechs Haftladungen setzen. B zündet alle gemeinsam.',
  {...traeger,lauf:'KSVH',stock:'factory pad skeleton stumpf draht none',griff:'rubber wood tape contour steep',reserve:16}),
 throwing:modell('tube',kurz,'Wurfmesser Trio',725,{standard:3,long:5,light:2},
  [.49,.095,1.09,.1,1.23,1.69,98,.009,.54,34],'Werfen oder mit B im Nahkampf einsetzen. Freie Messer automatisch bergen.',
  {griff:'rubber wood tape leather skeleton',reserve:9}),
 blade:modell('tube',kurz,'Ballistisches Messer',1075,{standard:1},
  [.45,.113,3.1,.14,1.2,1.29,128,.007,.53,42],'Feuer löst die Klinge aus. B führt einen Hieb aus. R spannt die Ersatzklinge.',
  {laser:true,griff:'rubber wood tape contour leather',reserve:8}),
 saw:modell('stick','Werkzeuge','Kettensäge Forst',1850,{standard:80,long:120,light:50},
  [.085,.155,.85,.1,1.79,2.21,24,.026,.85,2.12],'Feuer halten zum Anlassen und Sägen. B lässt den Motor im Stand laufen.',
  {modus:'auto',griff:'rubber wood tape wide wet',reserve:240}),
 mortar:modell('tube',werfer,'Handmörser Steinadler',2600,{standard:1},
  [.77,.33,10,.41,1.67,1.84,162,.006,.89,91],'Zielen zeigt den berechneten Einschlag. B wechselt den Bogen. T übernimmt oder löst die Hornisse-Markierung. Auf Decken achten.',
  {...traeger,lauf:'SVH',visier:'iron dot ladder',stuetze:'none bipod',griff:'rubber wood tape wide target',reserve:9})
}
export const neu120=Object.keys(arsenal120)
export const lautlos120=id=>['throwing','blade','compound'].includes(id)
export const werfer120=id=>['sticky','mortar','tvrocket'].includes(id)
export const schnitt120=id=>id==='throwing'||id==='blade'
export const sorten120={
 corner:['normal','subsonic','hard','match'],compound:['normal','fire','explosive','marker','decoy'],
 tvrocket:['normal','armor','emp'],sticky:['normal','smoke','flash'],throwing:['normal'],blade:['normal'],
 saw:['normal'],mortar:['normal','smoke','flash','gas']
}
export const namen120={compound:'Feldpfeil',corner:'Standard',throwing:'Wurfmesser',blade:'Federklinge',saw:'Treibstoff',sticky:'Haftladung',tvrocket:'Lenkrakete',mortar:'Wurfgranate'}

// Modellgeometrie und Kontaktpunkte der Werkbank in derselben Reihenfolge wie modell100.
export const masse120={
 corner:[515,22,86,192,11,60,-49,-108,0,62],
 compound:[246,13,64,117,6,33,null,null,0,0],
 tvrocket:[666,12,105,270,39,84,null,null,0,72],
 sticky:[443,9,77,236,24,68,-46,-114,44,61],
 throwing:[224,10,52,19,6,27,null,null,0,0],
 blade:[279,11,51,19,8,32,null,null,0,0],
 saw:[633,9,86,180,12,98,-59,-74,0,0],
 mortar:[534,12,98,230,32,77,null,null,0,64]
}
