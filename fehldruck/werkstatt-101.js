// Der erste Wert jeder Laufvariante ist der Versatz der Mündung,
// der zweite die Überdeckung auf der vorhandenen Laufgruppe.
export const lauf101={
 striker:{steg101:[34,86,27]},fern:{steg101:[71,164,22]},
 xm25:{bund101:[46,79,33]},carbine:{bund101:[53,76,21]},
 sg550:{steg101:[58,121,20]},g28:{bund101:[67,143,23]}
}
export const laufText101={
 steg101:['Stegmantel','Freiliegendes Innenrohr zwischen vier längs laufenden Stegen mit gerändelten Endringen.'],
 bund101:['Stufenmantel','Aufeinanderfolgende kurze Absätze mit voneinander abgesetzten Klemmringen.']
}
export const schaefte101={
 strebe101:['fern','g28','m14ebr'],draht101:['striker','carbine','sg550'],stummel101:['svd','akm']
}
export const schaftText101={
 strebe101:['Gabelskelett','Zwei offene Dreiecke mit niedriger Wange, geteilter Kappe und seitlichen Gelenkbolzen.'],
 draht101:['Drahtbügel','Zwei Drahtschlaufen führen vom Scharnier zur geriffelten Schulterplatte. Seitlich klappbar.'],
 stummel101:['Kurzkeil','Kurze, keilförmige Schulterstütze mit einer schmalen gerippten Kappe.']
}
export const vorne101={
 striker:['bruecke101'],fern:['lamelle101'],xm25:['bruecke101'],sg550:['lamelle101'],
 g28:['bruecke101'],m14ebr:['lamelle101'],svd:['bruecke101'],akm:['lamelle101'],
 carbine:['bruecke101','lamelle101']
}
export const vorderteile101={
 bruecke101:['Bogenwiege','Zwei schräg ansteigende Griffschienen mit einer ausgesparten Mitte und tiefem Handballenanschlag.'],
 lamelle101:['Lamellengriff','Sechs breite, angeschrägte Griffsegmente auf einer durchgehenden Unterschiene.']
}
export const magazine101={
 fern:['rad101',10,'Kammertrommel','Kompakte Zehnertrommel mit offener Stirnseite und einzeln sichtbaren Patronen.'],
 xm25:['glas101',6,'Sichtkassette','Durchsichtige Sechserkassette mit zwei verstärkten Kanten.'],
 g28:['glas101',15,'Sichtkasten','Kurzer Fünfzehnerkasten mit geteilten Griffwangen.'],
 sg550:['rad101',40,'Ringmagazin','Zwei konzentrische Patronenreihen hinter einer schmalen Nabe.'],
 svd:['glas101',15,'Sichtkasten','Ein transparenter Mittelteil zeigt Feder und versetzte Patronen.'],
 m14ebr:['rad101',32,'Ringmagazin','Die beiden Reihen laufen zwischen Stirnring und Nabe zum Schacht.']
}
export const ids101=[...new Set([...Object.keys(lauf101),...Object.keys(vorne101),...Object.values(schaefte101).flat(),...Object.keys(magazine101)])]
