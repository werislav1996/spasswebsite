// Die drei festen Kästen verwenden weiterhin die Ladehilfen der Serie.
// Die abnehmbare Trommel und der Bogen tragen ihren eigenen Mitnehmer.
export const magazine85={
 c96:['bruecke85',15,'Brückenkasten','Zwei schmale Brücken über dem Sichtfenster. Auf den vollen Ladestreifen folgen fünf Patronen.'],
 sks:['keil85',15,'Keilkasten','Die schrägen Fensterwangen zeigen die versetzten Reihen und die Bewegung des Zubringers.'],
 k31:['rippe85',9,'Rippenkasten','Ein kurzer Einsatz mit drei Rippen. Nach der sechsten Patrone erscheint die zweite Ladehilfe.'],
 rpd:['spiral85',80,'Spiraltrommel','Hinter zwei offenen Ringen läuft der Gurt in einer Spirale zum Trommelrand. Die innere Nabe folgt dem Gurtzug.'],
 chauchat:['sichel85',15,'Sichelmagazin','Eine kurze, stark gebogene Schale mit offenem Rücken und mitlaufendem Zubringer.']
}
export const rahmen85={
 w1887:['bogen85','Doppelbogenheck','Zwei geschwungene Bügel über dem Griff lassen den Weg für den grossen Ladehebel offen.'],
 an94:['schiene85','Schwebeschlitten','Ein offener Schlitten führt die bewegliche Laufgruppe zwischen zwei versetzten Schienen.'],
 mosin:['steg85','Langspange','Eine durchbrochene Unterspange verbindet die schmale Laufbettung mit dem Griffstück.']
}
export const vorne85={
 w1887:['tulpe85','laminat85'],
 hs10:['raute85','kufen85'],
 w1897:['laminat85','kufen85'],
 an94:['raute85','flosse85'],
 stg44:['flosse85','kufen85'],
 mosin:['tulpe85','laminat85'],
 m1918:['tulpe85','raute85']
}
export const vorderteile85={
 tulpe85:['Tulpenprofil','Die Stirn der Holzauflage weitet sich nach unten zu einer gerundeten Lippe.'],
 laminat85:['Schichtholz','Abwechselnd helle und dunkle Lamellen bilden zwei geschwungene Fingerbahnen.'],
 raute85:['Rautenrahmen','Offene, paarweise verbundene Stahlrauten zwischen schmalen Randstegen.'],
 kufen85:['Doppelkufe','Zwei abgewinkelte Griffleisten mit kurzen, quer laufenden Brücken.'],
 flosse85:['Fächermantel','Schräg stehende Lamellen auf zwei offenen Seitenholmen.']
}
export const ids85=[...new Set([...Object.keys(vorne85),...Object.keys(magazine85),...Object.keys(rahmen85)])]

// Die Ringfläche pro Gurtglied bleibt über drei Wicklungen annähernd
// gleich. Dieselbe Bahn bestimmt die Lage der Patronen und der Nabe.
export const radius85=u=>Math.sqrt(27*27+(73*73-27*27)*u)
export const winkel85=r=>6*Math.PI*(r-27)/46
