import {rabatt86} from './werkhof-felder85.js'
// Die Baukarte, Kaufprüfung, Vorschau und Simulation arbeiten mit demselben
// Radius. Zeit ist der Abstand zwischen zwei verbrauchten Ladungen.
export const posten84={
 turm:{ab:7,name:'Automatischer Geschützturm',zeichen:'T',preis:3100,radius:42,vorrat:96,einheit:'Schuss',limit:3,takt:.2,
  info:'Dreht auf sichtbare Bodenziele. Bevorzugt Saboteure und erfasste Ziele. Benötigt Strom.'},
 flamme:{name:'Flammenwerferturm',zeichen:'W',preis:1850,radius:9,vorrat:36,einheit:'Stösse',limit:3,takt:.47,
  info:'Schwenkt auf Gruppen in der Nähe. Der kurze Feuerstoss entzündet Gegner im Strahl. Benötigt Strom.'},
 rakete:{name:'Raketenstellung',zeichen:'V',preis:3600,radius:85,vorrat:6,einheit:'Raketen',limit:2,takt:3.8,
  info:'Bekämpft sichtbare Bodenfahrzeuge ab acht Metern. Die Rakete kann auf Deckung treffen. Benötigt Strom.'},
 claymore:{name:'Claymore',zeichen:'C',preis:340,radius:7,vorrat:1,einheit:'Ladung',limit:6,
  info:'Löst im markierten 90°-Sektor vor der Mine eine Ladung aus. Jede Stufe bringt eine weitere Ladung.'},
 zaun:{name:'Elektrischer Zaun',zeichen:'Z',preis:880,radius:1.25,vorrat:24,einheit:'Impulse',takt:1.1,
  info:'Bremst und betäubt alle Gegner, die den Draht berühren. Benötigt Strom.'},
 schiebetor:{name:'Gepanzertes Schiebetor',zeichen:'I',preis:1250,radius:1.1,vorrat:360,einheit:'Halt',höhe:2.15,limit:5,
  info:'Blockiert Kugeln und Gegner. Mit F vor Ort öffnen und schliessen. Angreifer können es durchbrechen.'},
 reparatur:{ab:7,name:'Reparaturdrohne',zeichen:'J',preis:2100,radius:12,vorrat:14,einheit:'Einsätze',limit:2,takt:3,
  info:'Entstört benachbarte Posten und repariert beschädigte Deckung auf dieser Etage um bis zu 45 Halt. Benötigt Strom.'},
 foerderer:{name:'Munitionsförderer',zeichen:'U',preis:1590,radius:11,vorrat:18,einheit:'Lieferungen',limit:3,takt:2.5,
  info:'Liefert Munition an Geschütze derselben Etage. Der leerste Gurt hat Vorrang. Benötigt Strom.'},
 koeder:{name:'Täuschkörper',zeichen:'X',preis:590,radius:10,vorrat:10,einheit:'Ablenkungen',limit:3,takt:1.5,
  info:'Ein sichtbares Scheinziel lenkt jeden Angreifer einmal für bis zu zwei Sekunden ab. Benötigt Strom.'},
 flutlicht:{name:'Flutlichtmast',zeichen:'Y',preis:1150,radius:46,vorrat:90,einheit:'Signale',limit:3,takt:1.2,
  info:'Beleuchtet nachts eine breite Front und markiert dort sichtbare Gegner und Fahrzeuge. Benötigt Strom.'}
}

export const neupreis=(h,m)=>h.rabatt84?Math.ceil(m.preis*(100-(h.kauf86||rabatt86(h)))/100):m.preis
// Richtungsabhängige Berührung statt eines Kreises um die Mitte des Tors.
export function sperrbereich(b,p,r=.42){
 if(Math.abs(b.y-p.y)>.6)return false
 const quer=Math.abs(b.grundwinkel)===Math.PI/2
 return Math.abs(b.x-p.x)<(quer?.27:1)+r&&Math.abs(b.z-p.z)<(quer?1:.27)+r
}
