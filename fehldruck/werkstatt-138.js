import {wahl} from './werkstatt-32a.js'

// Beide Zubehörplätze sind auch ausserhalb der Vorlagen einzeln wählbar.
function kit(name,text,gehaeuse,load,teile){
 return {name,text,load,teile:{gehaeuse,...teile}}
}
export const kits138={
 murmeltier:{
  kitmodern:kit('Raupensteuerung','Der Zusatzakku verlängert die Einsatzzeit der Bodenplattform.','kitmodern','normal',
   {grip:'wet',optic:'dot',laser:'light',beschlag:'akku'}),
  kittaktik:kit('Kettenpanzerung','Verstärkter Rumpf und Zusatzakku für das Granatmodul.','kittaktik','explosive',
   {grip:'struktur',optic:'reflex',laser:'combo',detail:'plus',zubehoer:'panzer',beschlag:'akku'})},
 gotthard:{
  kitmodern:kit('Induktionsrahmen','Die Schnellspule verkürzt die Zeit bis zur Vollladung.','kitmodern','tracer',
   {grip:'rubber',optic:'prism',laser:'light',barrel:'long',support:'vertical',zubehoer:'spule'}),
  kittaktik:kit('Passwache','Schnellspule und Kühlkörper verkürzen Ladezeit und Abkühlpause.','kittaktik','hard',
   {grip:'struktur',optic:'scope',zoom:1,magazine:'long',laser:'combo',barrel:'precision',schaft:'pad',support:'bipod',
    detail:'plus',zubehoer:'spule',beschlag:'kuehler'})}
}
export const details138={
 murmeltier:wahl('Akkustand','Schlicht','Akkuanzeige','Die Anzeige am Handgerät zeigt die verbleibende Einsatzzeit.'),
 gotthard:wahl('Ladespule','Schlicht','Energieanzeige','Die Leuchtsegmente folgen dem Ladezustand des Gewehrs.')
}
export const zubehoer138={
 murmeltier:[['panzer','Rumpfpanzerung','Erhöht die Haltbarkeit der Drohne von 100 auf 150.'],['akku','Zusatzakku','Verlängert die Einsatzzeit von 70 auf 105 Sekunden.']],
 gotthard:[['spule','Schnellspule','Die Vollladung dauert 0,85 statt 1,25 Sekunden.'],['kuehler','Kühlkörper','Das Gewehr kühlt nach Vollladung in 1,45 statt 2,3 Sekunden ab.']]
}
