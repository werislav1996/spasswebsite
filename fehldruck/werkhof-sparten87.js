// Baukatalog und Leitstelle verwenden dieselben verständlichen Kategorien.
import {dachtypen} from './werkhof-dach.js'
export const sparten87={
 Dachgeschütze:Object.keys(dachtypen),
 Geschütze:['wache','mg','fern','turm','nest','bunker','schrot','praezision','flamme','minigun','zwilling','m2paar','m134paar','kanone','mk30','bofors','granat','salve','moerser','rakete','panzerabwehr','mk19','ags30','vulcan','oerlikon'],
 Artillerie:['l118','m777','m109','caesar'],
 Flugabwehr:['flak','abfang','ciws','gepard','stinger','luftradar','abfangrampe','phalanx','nasams','patriot','iris'],
 Deckung:['sack','stahl','beton','hesco','mauer','poller','schiebetor','festungstor','graben','panzerigel','schuetzengraben','schleuse','kaserne','drehbruecke','schutzwand','unterstand'],
 Versorgung:['munition','sani','generator','reparatur','foerderer','werkstatt','loescher','flickdrohne','kurier','mobil','lazarett','depot','garage','fahrzeugdepot','kran','umspann'],
 Aufklärung:['sensor','kamera','licht','melder','flutlicht','beobachter','radar','kommando','wachtturm','drohnenhangar'],
 Fahrzeuge:['jeep','schuetzenpanzer','flakmobil','funkbus','abrams','leopard','bradley','stryker'],
 Fallen:['draht','claymore','zaun','koeder','stoerer','rauch']
}
