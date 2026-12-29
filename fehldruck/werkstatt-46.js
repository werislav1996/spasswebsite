// Die Form ist einzeln wählbar. Bereits montierte Teile bleiben erhalten.
export const rahmen46={
 striker:{
  freilauf46:['Offener Trommelkäfig','Zwei schmale Kränze mit zwölf freiliegenden Rippen drehen mit den Kammern.'],
  panzer46:['Verstärkte Trommel','Ein dickwandiger Mantel mit breiten Spannbändern folgt der Trommel.']
 },
 xm25:{gitter46:['Gitterbrücke','Zwei Seitenträger lassen den Blick auf das Rohr zwischen Griff und Laufbund frei.']},
 fern:{freisteg46:['Freischwinger','Offene, gebogene Spangen verbinden Handschutz und Laufbett.']},
 intervention:{leiter46:['Leiterchassis','Tiefe Leiterholme und schmale Querstreben lassen den Lauf frei.']},
 g28:{block46:['Blockchassis','Sehr kurzer Vorderschaft. Serienlauf und Kurzlauf schliessen weiter hinten ab.']},
 billard:{block46:['Kurzblock','Kurze Wiege mit freier Kippachse. Serienlauf und Kurzlauf werden eingezogen.']},
 m14ebr:{heck46:['Bullpup · Brückenschaft','Hinterer Schacht zwischen zwei durchgehenden Seitenholmen. Der Griffbogen bleibt offen.']},
 svd:{heck46:['Bullpup · Lochschaft','Magazin hinter dem Griff, offene Schulterbrücke und schmaler Holzvorderschaft.']}
}
export const istRahmen46=(id,k)=>Object.hasOwn(rahmen46[id]??{},k)
