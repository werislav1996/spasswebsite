// Lokale Schraubpunkte an der linken Gehäusewange in Modellmillimetern.
// Die Aufnahme ist unabhängig von Schaft und Magazin. Die drei Zahlen
// hinter der Bauart legen Länge, Zahl der Rippen und Bewegungsweg fest.
import {wahl} from './werkstatt-32a.js'

const bau={
 stg44:[-34,-13,-134,'wippe',44,4, .65],
 garand:[-26, 10,-108,'klinke',42,3,-.84],
 mp40:[-29,-16,-127,'wippe',32,3,-.61],
 double:[-39, -9, -51,'lager',40,2,.64],
 w1887:[-27,-14, -99,'hebel',44,3,.89],
 w1897:[-32,-10,-146,'schiene',78,4,24],
 hs10:[-42, -3, -76,'feder',56,5,13],
 pump:[-36,-10,-139,'schiene',66,5,22],
 mg34:[-34,  8,-103,'rad',38,8,.75],
 mg42:[-36,-18, -99,'greifer',47,3,11],
 m1919:[-43,  9,-119,'greifer',66,5,16],
 m1918:[-37,-17,-146,'wippe',47,5,-.74],
 dp27:[-34, 12,-146,'rad',40,12,1.32],
 bren:[-33, 11,-140,'klinke',40,4,-.57],
 lewis:[-36, 13,-107,'rollen',40,3,9],
 rpd:[-34, -1,-192,'rad',32,10,.92],
 pkm:[-46, 11,-129,'greifer',56,4,13],
 chauchat:[-32, -4,-146,'fenster',53,4,20],
 m1911:[-19, -8, -68,'taste',23,4,4],
 benelli:[-38, -6,-115,'puffer',65,6,20],
 spas:[-37, -7,-145,'mantel',76,4,16],
 striker:[-38,  8, -14,'rad',35,12,.52],
 shockwave:[-37,-12,-126,'schiene',59,5,19],
 gl:[-41,  1, -74,'lager',47,3,.88],
 sechser:[-36, -2,  -8,'rad',44,6,1.05],
 mag58:[-43,  7, -76,'greifer',40,4,11],
 m60:[-49, -6,-113,'rad',32,7,1.14],
 lmg:[-40,  6,-190,'greifer',58,6,14],
 ksg:[-50,-16,  26,'fenster',59,7,14],
 six12:[-35,  2,  17,'klinke',48,4,.69],
 rotation:[-42,-15,-143,'klinke',45,5,-.64],
 aa12:[-34, -7,-142,'feder',62,6,18],
 flare:[-27, 13, -32,'lager',29,1,.82]
}
export const ids35=Object.keys(bau)
export const anker35=Object.fromEntries(ids35.map(id=>[id,bau[id].slice(0,3)]))
export const formen35=Object.fromEntries(ids35.map(id=>[id,bau[id].slice(3)]))

// Das Serienprofil bleibt für gespeicherte Waffen erhalten. Die Beschreibungen
// benennen den sichtbaren Unterschied und die zugehörige Bewegung.
export const details35={
 stg44:wahl('Magazinwippe','Kurz','Geprägte Wippe','Vier eingepresste Rippen schwenken mit der Wippe über dem Schacht.'),
 garand:wahl('Cliphalter','Bündig','Dreifache Halteklinke','Die kurze Klinke gibt den Clip frei und legt sich nach dem Laden wieder an.'),
 mp40:wahl('Magazinraste','Schmal','Dreirippenraste','Die kurze Raste klappt am geraden Schacht nach vorn.'),
 double:wahl('Kipplager','Einfach','Doppelnocke','Beide Nocken drehen mit dem Laufpaar um das Kipplager.'),
 w1887:wahl('Unterhebel','Glatt','Gelochte Lasche','Die gekröpfte Lasche bewegt sich mit dem grossen Hebelbogen.'),
 w1897:wahl('Schubstange','Verdeckt','Lange Zugstange','Der lange gezahnte Mitnehmer folgt dem Pumpweg.'),
 hs10:wahl('Rückholfeder','Innen','Kurze Druckfeder','Fünf breite Windungen arbeiten in einer offenen Führung.'),
 pump:wahl('Pumpgestänge','Einfach','Geriffelter Mitnehmer','Der breite Mitnehmer gleitet auf den Führungen am Systemkasten.'),
 mg34:wahl('Gurteinzug','Verdeckt','Achtzahnrad','Das Rad zieht den Gurt um einen Zahn weiter.'),
 mg42:wahl('Bandzug','Glatt','Dreizahnklinke','Kurze Zähne greifen beim Gurtvorschub abwechselnd ins Band.'),
 m1919:wahl('Gurtführung','Einfach','Breite Vorschubgabel','Zwei lange Greifer laufen beim Vorschub gegeneinander.'),
 m1918:wahl('Kastenraste','Klein','Breite Kippfläche','Fünf Rippen schaffen eine breite Druckfläche über dem Magazin.'),
 dp27:wahl('Tellerantrieb','Abgedeckt','Zwölfzahnkranz','Der feine Kranz rückt mit der Tellerfüllung schrittweise vor.'),
 bren:wahl('Magazinaufnahme','Glatt','Obere Haltenase','Eine breite Klinke gibt das Magazin nach oben frei.'),
 lewis:wahl('Tellerführung','Geschlossen','Drei Laufrollen','Drei kleine Rollen drehen gegenläufig unter dem Tellerrand.'),
 rpd:wahl('Bandrad','Innen','Feinverzahnung','Zehn schmale Zähne bewegen sich mit dem Munitionsband.'),
 pkm:wahl('Gurtgreifer','Einfach','Geteilte Zunge','Zwei gefräste Zungen wechseln sich beim Transport des Gurtes ab.'),
 chauchat:wahl('Magazinsicht','Verdeckt','Halbmondfenster','Ein gebogenes Fenster gibt den Blick auf den Patronenstapel frei.'),
 m1911:wahl('Griffknopf','Rund','Karierter Druckknopf','Der kurze Knopf mit Kreuzrillen weicht beim Magazinwechsel zurück.'),
 benelli:wahl('Anschlag','Glatt','Sechsteiliger Puffer','Sechs bewegliche Scheiben laufen beim Schuss zusammen.'),
 spas:wahl('Pumpführung','Einfach','Vierfach geschlitzt','Die Schubhülse wird in vier Fenstern unter dem Gehäuse sichtbar.'),
 striker:wahl('Trommelantrieb','Innen','Zwölferstern','Eine Raste pro Kammer dreht den Stern weiter.'),
 shockwave:wahl('Zugstange','Innen','Kompakter Pumpsteg','Der kurze Mitnehmer gleitet mit dem Vorderschaft zurück.'),
 gl:wahl('Laufscharnier','Einfach','Dreifach gelagert','Die drei Lagerstege kippen zusammen mit dem Granatlauf.'),
 sechser:wahl('Trommelrastung','Geschlossen','Sechsnockenrad','Jede neue Kammer dreht das Rad um eine Sechstelumdrehung.'),
 mag58:wahl('Gurtantrieb','Glatt','Kurze Vorschubzähne','Kurze Einzugszähne gleiten in zwei gegenläufigen Bahnen.'),
 m60:wahl('Gurttransport','Innen','Siebenzahnrolle','Sieben breite Zähne setzen den Gurt in Bewegung.'),
 lmg:wahl('Gurtkanal','Verdeckt','Feine Mitnehmer','Zwei schmale Reihen mit je sechs Zähnen führen den Gurt.'),
 ksg:wahl('Röhrensicht','Geschlossen','Geteilte Sichtleiste','Zwei getrennte Öffnungen zeigen die tatsächliche Füllung beider Röhren.'),
 six12:wahl('Kassettenhalter','Flach','Gebogene Kassettenklinke','Beim Herausziehen der Kassette schwenkt der hintere Halter auf.'),
 rotation:wahl('Magazinanschlag','Klein','Fünfstegklinke','Die breite Klinke schwenkt zur Freigabe der Trommel nach vorn.'),
 aa12:wahl('Rücklaufkanal','Verdeckt','Breite Rückholfeder','Eine offene Feder begleitet den langen Rücklauf der Flinte.'),
 flare:wahl('Kippachse','Glatt','Kleine Exzenterscheibe','Eine einzelne Nocke gibt beim Öffnen die Signalkammer frei.')
}
