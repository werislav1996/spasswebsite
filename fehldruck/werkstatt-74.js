// Vorderbau in Modellkoordinaten. Enden der Auflage, halbe Breite,
// Unter- und Oberkante. Die rechte Kante der Luchs bleibt unter der Sehne.
export const vorne74={
 mg34:[283,503,43,-39,31,['sattel74','spange74']],
 striker:[218,321,36,-17,56,['keil74','spange74']],
 six12:[148,239,37,-42,25,['keil74','wabe74']],
 chauchat:[266,452,36,-37,34,['sattel74','nuss74']],
 mp40:[159,267,32,-28,20,['keil74','spange74']],
 ppsh:[204,336,35,-35,24,['wabe74','nuss74']],
 intervention:[249,462,42,-36,31,['sattel74','spange74']],
 double:[157,354,35,-42,-5,['nuss74','schnabel74']],
 nail:[148,245,36,-21,33,['wabe74','keil74']],
 luchs:[266,393,36,-39,6,['schnabel74','spange74']]
}
export const ids74=Object.keys(vorne74)
export const vorderteile74={
 sattel74:['Tiefsattel','Abgesetzte Griffschale unter zwei schmalen, seitlichen Auflagen.'],
 spange74:['Bogenstreben','Gebogene Streben lassen den Blick auf die innere Schale frei.'],
 keil74:['Keilgriff','Kurze, nach vorne breiter werdende Griffwangen mit eingelassenen Rillen.'],
 wabe74:['Wabenprofil','Versetzte Sechsecke über einem durchgehenden, schmalen Unterzug.'],
 nuss74:['Nussbaumwangen','Zwei gewölbte Holzbacken mit längs verlaufender Griffmulde und Stahlabschluss.'],
 schnabel74:['Schnabelprofil','Geschwungene Holzauflage mit ausgezogener vorderer Lippe.']
}
// Mehrlänge, Überdeckung ab Serienmündung, Aussenradius und Zahl der Streben.
export const lauf74={
 mg34:{lamelle74:[78,218,34,10],joch74:[107,236,35,8]},
 striker:{joch74:[47,88,31,4]},
 six12:{lamelle74:[37,89,27,6],joch74:[62,104,29,4]},
 chauchat:{lamelle74:[62,193,31,8]}
}
export const laufText74={
 lamelle74:['Lamellenmantel','Versetzte Kühlschlitze mit beweglicher Innenhülse. Etwas schneller im Anschlag.'],
 joch74:['Jochmantel','Kräftige Längsbügel über einem geführten Innenring. Weniger Rückstoss, langsamerer Anschlag.']
}
export const wechsel74=k=>k==='lamelle74'||k==='joch74'
