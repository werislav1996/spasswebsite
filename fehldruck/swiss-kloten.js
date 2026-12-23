import {terminal} from './swiss-kloten-terminal.js'
import {vorfeld} from './swiss-kloten-vorfeld.js'

// Die Gepäckübergabe liegt unterhalb der Brücke und hat einen eigenen
// seitlichen Abgang. Der Ausgang für Passagiere bleibt in der Längsachse.
export function kloten(m,b){
 const {P,L,N}=b
 terminal(m,b)
 vorfeld(m,b)
 P('Service B14',-64,-53,6,2,5,8)
 P('Treppenabsatz B14',-64,-38,3,2,5,4)
 P('Bandebene',-64,-24,1.24,3,5,6)
 P('Bandwarte',-64,-7.41,1.24,3,5,4)
 L('Fluggastbrücke|Service B14',4.6,'walk')
 L('Service B14|Treppenabsatz B14|Bandebene',4.6,'stairs')
 L('Bandebene|Bandwarte',5,'bridge')
 L('Bandwarte|Bandzufuhr',4.6,'stairs')
 L('Bandzufuhr|Gepäckabgang',5,'walk')
 // Der frühere Kontrollpunkt am schrägen Abstieg liegt am Rand der
 // Vorfahrt. Hier führt eine kurze Aussentreppe zum Taxistand zurück.
 P('Taxisteg',-190,-80.15,7.24,2,5,3.5)
 P('Taxiruf',-182,-80.15,6,2,4,3.5)
 L('Taxisteg|Taxiruf',3.4,'stairs')
 L('Taxiruf|Vorfahrt',3.6,'walk')
 // Die zweite Achse mündet im Westtor von Raum d. Die Öffnung am
 // Tunnelmund gehört ausschliesslich zum Ausgang aus der Wartung.
 P('Gepäckpassage',-50.43,54,0,2,6,6)
 P('Annahme West',-50.43,16.875,0,3,6,6)
 L('Ankunftshalle|Gepäckpassage|Annahme West|Lagerzugang',5,'walk')
 N.Gepäcktunnel.portal=6.2
 N.Parkdeck.klang='stairs'
 N.Gepäcktunnel.klang='tube'
 N.Zwischenlager.klang='rotary'
 N.Rücklauf.klang='rotary'
 // Die Bucht schliesst seitlich an den geraden Werkzeugweg an.
 L('Geräteausgabe|Werkzeugausgabe',5,'walk')
}
