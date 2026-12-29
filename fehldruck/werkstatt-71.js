// Vorhandene Gewichtsgruppen beibehalten, damit der Wechsel im Einsatz
// mit derselben Uhr läuft wie die Vorführung auf der Waffenbank.
export const magazine71={
 lewis:['light',32,'Speichenteller','Flacher Teller mit sechs Speichen. Der offene Kranz zeigt die verbleibenden Patronen.'],
 dp27:['light',36,'Segmentteller','Ein leichter Ring mit neun Fenstern. Der Mitnehmer folgt der letzten Patrone.'],
 bren:['curve',38,'Sichelmagazin','Langes Obermagazin mit gebogener Führung. Der Schieber läuft im seitlichen Schlitz.'],
 g11:['long',54,'Langkassette','Verlängerte Kassette mit zwei Sichtfenstern und geführter Feder.'],
 calico:['extra',72,'Stegschnecke','Durchsichtiger Zylinder mit drei Längsstegen und sichtbarem Schneckenläufer.']
}
export const ids71=Object.keys(magazine71)

// Radius und Höhe bestimmen auch den umlaufenden Rand der beiden Kits.
export const leichteTeller={lewis:[99,23],dp27:[117,21]}
