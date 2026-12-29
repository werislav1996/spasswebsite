// Länge vor der bisherigen Mündung, Überdeckung und Aussenradius.
export const lauf106={
 f2000:{fenster106:[47,78,23]},ash12:{absatz106:[56,81,24]},
 fg42:{fenster106:[76,146,21]},tkb059:{absatz106:[42,95,12]},
 gm94:{absatz106:[37,68,32]},neostead:{fenster106:[39,65,23]},
 calico:{absatz106:[32,44,17]},gotthard:{fenster106:[87,171,26]}
}
export const laufText106={
 fenster106:['Fensterkorb','Offene, gegeneinander versetzte Streben verbinden zwei kurze Rohrschellen.'],
 absatz106:['Kaskadenlauf','Drei zurückgesetzte Mantelstufen mit schmalen Bünden und geriffeltem Abschluss.']
}
export const schaefte106={
 schlaufe106:['gl','gm94','calico'],raute106:['gotthard','fg42','sechser'],puffer106:['billard','gm94','fg42']
}
export const schaftText106={
 schlaufe106:['Schlaufenbügel','Seitlich klappbarer, doppelter Drahtbogen mit einem schmalen Schulterstück.'],
 raute106:['Rautenskelett','Eine grosse offene Raute verbindet die flache Wangenauflage mit einer zweiteiligen Kappe.'],
 puffer106:['Pufferstummel','Kurzer Ansatz mit gestapelten Dämpferplatten und stark gekürzter Schulterauflage.']
}
export const vorne106={gl:['kehle106','raster106'],sechser:['raster106','mulden106'],billard:['mulden106','kehle106']}
export const vorderteile106={
 kehle106:['Hohlkehle','Flache, längs gekehlte Holzschale mit schmalen Endbeschlägen.'],
 raster106:['Gitterauflage','Offene Seiten mit diagonalen Streben und tiefer Ballenauflage.'],
 mulden106:['Fingermulden','Vier gerundete Griffmulden zwischen fünf Querrippen.']
}
export const ids106=[...new Set([...Object.keys(lauf106),...Object.keys(vorne106),...Object.values(schaefte106).flat()])]
