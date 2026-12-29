import {aufnahmen41} from './teile41.js'
import {profil} from './waffenprofil.js'

// Nr. 129–136. Bei der Tomahawk zählt das Magazin nur die Pistole.
// Das Beil selbst ist ein wiederverwendbarer Teil desselben Exemplars.
const spezial=id=>Object.keys(aufnahmen41[id][1]).filter(k=>k!=='none')
const kurz='Kurzwaffen',werfer='Flinten und Werfer'
const pistole={mund:'standard suppressor brake',visier:'iron dot reflex',griff:'rubber tape contour target'}
const lang={stock:'factory pad skeleton',stuetze:'none vertical angled',visier:'iron dot holo prism'}
function modell(art,klasse,name,preis,magazine,werte,hint,teile){
 return {art,...profil(name,preis,klasse,magazine,werte,hint,{
  stock:'none',griff:'rubber tape contour',laser:true,...teile
 })}
}
export const arsenal136={
 chronos:modell('pistol',kurz,'Fokuspistole Chronos',2250,{standard:12,long:18,clear:12,stick:24,compactDrum:32},
  [.16,.127,3.05,.098,1.29,1.53,38,.009,.55,74],
  'B aktiviert die Bullet Time. Feuer halten, bis zu fünf Ziele anvisieren und zum Schiessen loslassen.',
  {...pistole,stock:'none draht stumpf',lauf:'KSVH',griff:'rubber tape contour target steep',extra:spezial('chronos'),reserve:48}),
 gaemse:modell('tube','Werkzeuge','Greifseilwerfer Gämse',1750,{standard:1},
  [.68,.166,2.6,.16,1.27,1.33,22,.004,.76,34],
  'Feuern setzt den Greifhaken. B löst die Leine. Beim Einholen wird der Haken wieder bereit.',
  {...lang,stock:'none light pad stumpf',griff:'rubber tape wet wide steep',extra:spezial('gaemse'),reserve:1}),
 javelin:modell('tube',werfer,'FGM-148 Javelin',3650,{standard:1},
  [1,.41,11.4,.47,3.21,3.52,226,.002,1.09,165],
  'B wechselt zwischen direktem und hohem Anflug. Im Visier erfassen oder frei feuern. T übernimmt oder löst die Hornisse-Markierung. Nach dem Start schaltet B die Flugkamera um.',
  {...lang,stock:'factory pad',visier:'iron dot prism thermal',stuetze:'none vertical kurz',griff:'rubber tape contour wide target',extra:spezial('javelin'),reserve:4}),
 intervention:modell('bolt','Präzision','CheyTac M200 Intervention',3200,{standard:7,long:10,light:5,clear:7,drum:14},
  [1.27,.478,14.6,.556,2.84,3.2,218,.0026,1.21,188],
  'Mit B die Visierung auf die Entfernung zum Ziel einstellen. Nach dem Schuss repetiert die rechte Hand.',
  {stock:'factory pad skeleton fold precision thumb stumpf',lauf:'KSVPH',visier:'scope iron prism thermal',zoom:[6,12],mund:'standard brake suppressor',stuetze:'bipod none',griff:'rubber tape target contour skeleton steep',extra:spezial('intervention'),reserve:21}),
 tomahawk:modell('pistol',kurz,'Tomahawk & Pistole',1950,{standard:12,long:18,clear:12,stick:24},
  [.183,.151,3.48,.124,1.48,1.87,39,.014,.57,62],
  'B kurz zum Werfen, halten zum Parieren. Mit V zuschlagen. Beil durch Annähern bergen.',
  {...pistole,griff:'rubber wood leather tape steep',lauf:'KSV',stuetze:'none holm esche kurzholm langholz',extra:spezial('tomahawk'),reserve:48}),
 billard:modell('tube',werfer,'B&T GL06 Billard',2125,{standard:1},
  [.54,.219,6.73,.31,1.54,1.81,60,.006,.78,69],
  'B schaltet zwischen Direkttreffer und Abpraller um. Im Anschlag lässt sich die Flugbahn abschätzen.',
  {...lang,stock:'factory pad fold stumpf draht none',lauf:'KSV',extra:spezial('billard'),visier:'iron dot holo ladder',griff:'rubber tape wood contour wide skeleton',reserve:13}),
 hornisse:modell('tube','Werkzeuge','FPV-Drohne Hornisse',2900,{standard:1},
  [.67,.16,1.2,.09,1.93,2.17,145,.001,.61,105],
  'B wählt Aufklärung oder Angriff. Feuern startet die Drohne. Im Flug markiert B das Ziel. T umkreist es oder beendet den Kreisflug. Feuer markiert oder zündet. R ruft den Aufklärer zurück.',
  {visier:'iron dot reflex',griff:'rubber tape wet contour steep',extra:spezial('hornisse'),reserve:4}),
 m2:modell('belt','Gewehre','Browning M2',3350,{standard:100,light:50,long:150,beltDrum:75},
  [.118,.414,9.4,.336,4.45,5.16,88,.035,1.21,151],
  'B stellt die M2 ab oder nimmt sie wieder auf. Aufgestellt ist sie bei Feuerstössen deutlich ruhiger.',
  {...lang,modus:'auto',stock:'factory pad',visier:'iron dot holo prism thermal',lauf:'SVH',extra:spezial('m2'),mund:'standard brake',stuetze:'none bipod',griff:'rubber tape wide wood target',reserve:200})
}
export const neu136=Object.keys(arsenal136)
// Der Werkstattvergleich und der Einsatz lesen dieselben Ausrüstungswerte.
export const zug136=g=>({weite:(g.beschlag==='haken'?42:34)+(g.extra==='felszahn'?2:g.extra==='eisgriff'?-2:0),tempo:g.zubehoer==='winde'?15:11})
export const funk136=g=>({limit:(g.beschlag==='akku'?27:18)+(g.extra==='fachwerk'?-2:g.extra==='sprint'?2:0),
 radius:(g.zubehoer==='antenne'?125:82)+(g.extra==='fachwerk'?9:g.extra==='sprint'?-7:0)})
export const sorten136={
 chronos:['normal','match','subsonic','hard','fire','explosive'],gaemse:['normal'],
 javelin:['normal','armor','emp'],intervention:['normal','match','hard','tracer','fire','explosive'],
 tomahawk:['normal','hard','match','subsonic','fire','explosive'],billard:['normal','explosive','flash','smoke','emp'],
 hornisse:['normal','emp'],m2:['normal','hard','tracer','fire','explosive']
}
export const namen136={
 chronos:'Standard',gaemse:'Greifhaken',javelin:'Lenkrakete',intervention:'.408 CheyTac',
 tomahawk:'Pistolenpatrone',billard:'Gummigeschoss',hornisse:'FPV-Drohne',m2:'.50 BMG'
}
