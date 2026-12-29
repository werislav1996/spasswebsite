import {wahl} from './werkstatt-32a.js'

function kit(name,text,gehaeuse,load,teile){
 return {name,text,load,teile:{gehaeuse,...teile}}
}
export const kits142={
 steinwaechter:{
  kitmodern:kit('Geländewache','Der Weitsensor erfasst Ziele bis 45 m.','kitmodern','tracer',
   {grip:'wide',optic:'holo',laser:'light',barrel:'long',support:'vertical',zubehoer:'sensor'}),
  kittaktik:kit('Sperrposten','Verstärktes Stativ und Weitsensor mit langem Gurt.','kittaktik','hard',
   {grip:'struktur',optic:'thermal',laser:'combo',barrel:'heavy',muzzle:'brake',magazine:'long',schaft:'pad',detail:'plus',zubehoer:'sensor',beschlag:'stand'})},
 gletscher:{
  kitmodern:kit('Breitstrahl','Die Fächerdüse verteilt den Schaum über eine grössere Breite.','kitmodern','normal',
   {grip:'wet',optic:'dot',laser:'light',support:'vertical',zubehoer:'duese'}),
  kittaktik:kit('Lawinenschutz','Die Druckstufe verlängert auch den Strahl der Fächerdüse.','kittaktik','normal',
   {grip:'struktur',optic:'reflex',laser:'combo',magazine:'long',support:'vertical',detail:'plus',zubehoer:'duese',beschlag:'druck'})},
 metalstorm:{
  kitmodern:kit('Impulsgeber','Der Impulsgeber verkürzt den Abstand zwischen zwei Schüssen einer Salve.','kitmodern','tracer',
   {grip:'contour',optic:'holo',laser:'light',support:'angled',zubehoer:'takt'}),
  kittaktik:kit('Gewitterfront','Kurze Salvenfolge mit grosser Kassette und Kühlung.','kittaktik','explosive',
   {grip:'struktur',optic:'prism',laser:'combo',support:'vertical',magazine:'long',schaft:'pad',detail:'plus',zubehoer:'takt',beschlag:'kuehler'})},
 alpenblick:{
  kitmodern:kit('Fernmessung','Die Zielhilfe verkürzt die Erfassungszeit.','kitmodern','normal',
   {grip:'wet',optic:'scope',zoom:1,laser:'light',zubehoer:'ziel'}),
  kittaktik:kit('Gipfelfenster','Wärmebild, Kontrastfilter und Zielhilfe für die Beobachtung aus der Distanz.','kittaktik','normal',
   {grip:'struktur',optic:'thermal',laser:'combo',detail:'plus',zubehoer:'ziel',beschlag:'filter'})}
}
export const details142={
 steinwaechter:wahl('Gurtführung','Schlicht','Gurtanzeige','Markierungen an der Gurtzuführung.'),
 gletscher:wahl('Druckbehälter','Schlicht','Druckanzeige','Markierungen am Schaumtank.'),
 metalstorm:wahl('Feuerfolge','Schlicht','Salvenanzeige','Anzeige an der Zündeinheit.'),
 alpenblick:wahl('Zielgerät','Schlicht','Einsatzanzeige','Anzeige am Kartenschacht.')
}
export const zubehoer142={
 steinwaechter:[['sensor','Weitsensor','Erhöht die Reichweite des aufgestellten Geschützes von 30 auf 45 m.'],['stand','Verstärktes Stativ','Erhöht die Haltbarkeit von 95 auf 145 Trefferpunkte.']],
 gletscher:[['duese','Fächerdüse','Verbreitert den Schaumstrahl von 1,2 auf 1,6 m.'],['druck','Druckstufe','Erhöht die Reichweite des Serienrohrs mit Runddüse von 18 auf 23 m.']],
 metalstorm:[['takt','Impulsgeber','Verkürzt den Abstand innerhalb einer Salve von 53 auf 36 ms.'],['kuehler','Salvenkühler','Verkürzt die Pause nach einer Salve von 350 auf 230 ms.']],
 alpenblick:[['ziel','Zielhilfe','Verkürzt die Zielerfassung von 1 s auf 0,65 s.'],['filter','Kontrastfilter','Erhöht den Kontrast im Kamerabild.']]
}
