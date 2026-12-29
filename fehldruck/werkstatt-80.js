// Eigene Schalen für das Originalmodell. Die regulären Aufnahmen bleiben
// erhalten, insbesondere die freie Rücklaufbahn der drei Pistolen.
export const rahmen80={
 m1918:['heck80','Bullpup · Fachwerkheck','Zwei versetzte Stahlträger tragen den Schacht hinter dem Griff. Vorne bleibt die lange Holzauflage frei.'],
 thompson:['heck80','Bullpup · Nussbaumheck','Der kurze Holzrücken überspannt das hintere Magazin. Der Vordergriff sitzt an einer offenen Doppelstrebe.'],
 fmg9:['falte80','Kompaktgehäuse · Faltschale','Zwei kurze Halbschalen und ein seitliches Gelenk fassen die klappbare Stütze ein.'],
 vz61:['kern80','Kompaktgehäuse · Mantelring','Kurzes Blechbett mit gerundetem Frontabschluss vor dem Magazin.'],
 mac10:['block80','Kompaktgehäuse · Stufenblock','Ein abgesetzter Frontblock schützt den Ansatz des freiliegenden Laufs.'],
 m95:['gitter80','Skelettgehäuse · Kreuzträger','Gekreuzte Aussenstreben lassen die ganze Laufpartie zwischen den Auflagen offen.'],
 wa2000:['steg80','Skelettgehäuse · Holzspange','Zwei schlanke Holzholme und eine offene Stahlspange ersetzen die massive Vorderbettung.'],
 m92:['wiege80','Karabiner · Fensterbrücke','Hohe Seitenwangen mit langen Fenstern und senkrechtem Vordergriff. Der Schlitten bleibt oben frei.'],
 m1911:['wiege80','Karabiner · Keilwiege','Eine keilförmige Laufwiege mit Holzgriff reicht bis zum hinteren Schaftanschluss.'],
 p210:['wiege80','Karabiner · Doppelbogen','Zwei gebogene Stahlholme tragen einen gerippten Griff unter dem kurzen Laufmantel.']
}
export const heck80={m1918:145,thompson:143}
export const magazine80={
 striker:['korb80',12,'Korbtrommel','Sechs doppelte Kammerpaare im offenen Korb. Die Hälften drehen sich mit den einzeln geladenen Patronen.'],
 six12:['wabe80',6,'Wabenkassette','Sechs kantige Kammerhülsen mit offenen Sichtschlitzen und gemeinsamem Innenring. Die Kassette wird seitlich getauscht.'],
 thompson:['speiche80',50,'Speichentrommel','Zwei konzentrische Patronenreihen hinter einem offenen Stern mit acht Speichen.'],
 m1918:['faecher80',30,'Fächermagazin','Ein aufgefächerter Kasten mit versetzten Reihen und einer geteilten Führung am Boden.']
}
export const ids80=[...new Set([...Object.keys(rahmen80),...Object.keys(magazine80)])]
