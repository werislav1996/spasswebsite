// Überstand vor der Serienmündung, Überdeckung, Radius, Zahl der Längsstege.
// Die Solothurn lässt an der Spitze zusätzlich Platz für die feste Bremse.
export const lauf79={
 g11:{kanal79:[54,73,28,7],flach79:[27,72,25,5]},
 fmg9:{flach79:[25,62,21,4]},
 m95:{kanal79:[76,158,30,8],bund79:[102,169,32,6]},
 rpd:{kanal79:[71,203,28,8]},
 s18:{bund79:[108,412,41,8]},
 ksg:{flach79:[32,92,22,5]}
}
export const laufText79={
 kanal79:['Kannelierter Lauf','Tiefe Längsrillen laufen zwischen zwei Stahlringen aus. Etwas weniger Hochschlag beim Schuss.'],
 flach79:['Flachmantel','Kurzer, seitlich abgeflachter Mantel mit schmaler Abschlussleiste. Schneller im Anschlag.'],
 bund79:['Schwerer Bundlauf','Ein abgestufter Mantel reicht bis unter die feste Bremse. Ruhigerer Schuss, langsamer im Anschlag.']
}
export const wechsel79=k=>Object.hasOwn(laufText79,k)
export const vorne79={
 thompson:['fisch79','gurt79'],
 garand:['fisch79','mulde79'],
 wa2000:['fach79','gurt79'],
 rpd:['mulde79','fach79'],
 nitro:['fisch79','mulde79'],
 striker:['gurt79','fach79']
}
export const vorderteile79={
 fisch79:['Fischhautwangen','Nach vorn verjüngte Holzbacken mit einem Feld aus gekreuzten Rillen.'],
 mulde79:['Handballenauflage','Eine tiefe, gerundete Holzauflage mit hochgezogenem Vorderende.'],
 fach79:['Skelettwiege','Zwei seitliche Holme und offene Trapeze lassen den inneren Handschutz sichtbar.'],
 gurt79:['Bandauflage','Drei breite Griffbänder umschliessen die Unterseite einer flachen Metallauflage.']
}
export const schaefte79={
 wange79:['g11','ksg','six12'],
 sporn79:['wa2000','m95'],
 gitter79:['striker'],
 falt79:['fmg9']
}
export const schulter79={
 wange79:['Konturauflage','Die kurze Wange schliesst direkt an das feste Heck an. Die geteilte Kappe fängt den Rückstoss ab.'],
 sporn79:['Offene Präzisionsauflage','Ein Ausschnitt zwischen Wange und unterem Sporn lässt den hinteren Rahmen frei. Ruhigeres Zielbild.'],
 gitter79:['Fächerstütze','Drei aufgefächerte Holme tragen die schmale Schulterkappe. So leicht wie ein Skelettschaft.'],
 falt79:['Faltkäfig','Ein zweiteiliger Rahmen mit vertiefter Wange. Das Gelenk schwenkt den Käfig seitlich an das Gehäuse.']
}
export const ids79=[...new Set([...Object.keys(lauf79),...Object.keys(vorne79),...Object.values(schaefte79).flat()])]
