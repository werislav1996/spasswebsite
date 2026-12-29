// Die vorhandenen Felder extra und support bleiben auch in alten Profilen
// gültig. Erst eine ausdrückliche Auswahl ersetzt das Serienteil.
export const stiele41={
 none:['Wickelgriff','Kurzer Verbundstiel mit Gummiwindungen.'],
 holm:['Offener Doppelholm','Leichter Metallstiel. Die Pistole ist schneller im Anschlag.'],
 esche:['Eschenstiel','Verlängertes Griffende mit Lederriemen. Die Pistole kommt schneller zur Ruhe.'],
 kurzholm:['Kurzholm','Kurzer Griff mit gekröpftem Fuss. Schneller im Anschlag, etwas unruhiger beim Rücklauf.'],
 langholz:['Langstiel','Langer Stiel mit Knauf und Ledermanschette. Ruhigere Rückkehr nach dem Schuss.']
}

export const aufnahmen41={
 chronos:['Fokusring',{
  none:['Serienring','Runder Träger mit acht Segmenten.'],
  fassung:['Speichenring','Offene Speichen am Fokusring. Schneller im Anschlag.'],
  gegengewicht:['Ausgleichsring','Zwei Gewichte unterhalb der Achse verringern den Hochschlag.']
 }],
 gaemse:['Greifer',{
  none:['Doppelklaue','Zwei gebogene Klauen.'],
  felszahn:['Felszahn','Doppelte Spitzen greifen früher. Zwei Meter mehr Reichweite.'],
  eisgriff:['Eiskralle','Gezackte, längere Greifer. Kürzerer Zugweg, schneller im Anschlag.']
 }],
 javelin:['Suchergehäuse',{
  none:['Doppelrohr','Freiliegende Objektive.'],
  tubus:['Schrägtubus','Schlanke, abgeschrägte Objektivfassungen für schnelleres Anlegen.'],
  rippenblock:['Rippenblock','Verbundene Objektivfassungen beruhigen den Rücklauf.']
 }],
 intervention:['Tragbügel',{
  none:['Serienbügel','Zylindrischer Griff mit Rillen.'],
  mulde:['Fingermulden','Tiefer geformter Griff für ruhigeres Nachhalten.'],
  stegbuegel:['Dreiecksbügel','Leichter Bügel mit offener Strebe. Schneller im Anschlag.']
 }],
 tomahawk:['Axtkopf',{
  none:['Spitzhacke','Eine Schneide und ein gebogener Dorn auf der Rückseite.'],
  hammerbeil:['Hammerbeil','Stumpfer Hammerkopf als Gegengewicht. Ruhigerer Anschlag, längerer Magazinwechsel.'],
  doppelbeil:['Doppelbeil','Zweite Schneide am Rücken. Weniger Hochschlag, langsamer im Anschlag.'],
  gabelkopf:['Gabelkopf','Zwei offene Haken am Rücken. Leicht im Anschlag, etwas mehr Hochschlag.'],
  keilkopf:['Keilkopf','Breiter, abgestufter Gegenschlag. Ruhigerer Rücklauf, langsamer im Anschlag.']
 }],
 billard:['Laufbett',{
  none:['Serienbett','Gerippte Handauflage am Kipplauf.'],
  speichen:['Offene Wangen','Schmale Streben für schnelleres Anlegen.'],
  block:['Blockauflage','Breites Laufbett mit Fingermulden für kürzeren Rücklauf.']
 }],
 hornisse:['Drohnenrahmen',{
  none:['Serienausleger','Vier einfache Klapparme.'],
  fachwerk:['Fachwerkrahmen','Doppelholme mit offenen Streben. Neun Meter mehr Radius, zwei Sekunden weniger Flugzeit.'],
  sprint:['Delta-Rahmen','Flache Dreiecksarme. Zwei Sekunden mehr Flugzeit, sieben Meter weniger Radius.']
 }],
 m2:['Dreibein',{
  none:['Rohrstativ','Runde Stützen mit flachen Füssen.'],
  gitterbein:['Gitterstativ','Breite Gitterbeine mit Spatenfüssen. Aufgestellt ruhiger, etwas langsamer im Anschlag.'],
  kufe:['Kufenstativ','Schmale Teleskopbeine mit Kufen. Schneller im Anschlag, aufgestellt etwas mehr Rückstoss.'],
  platte46:['Tellerlafette','Doppelrohre mit breiten Auflagetellern. Stabiler aufgestellt, schwerer im Anschlag.']
 }]
}

// Die Faktorwerte verändern nur die Handhabung. Die tatsächlichen Werte
// für Greifweite und Flugzeit stehen bei zug136 und funk136.
const faktoren={
 fassung:{ads:.94},gegengewicht:{kick:.89,ads:1.04},
 eisgriff:{ads:.85},tubus:{ads:.93},rippenblock:{settle:.88},
 mulde:{settle:.91},stegbuegel:{ads:.94},
 hammerbeil:{kick:.92,reload:1.05},doppelbeil:{kick:.88,ads:1.07},
 gabelkopf:{kick:1.04,ads:.94},keilkopf:{settle:.87,ads:1.06},
 platte46:{ads:1.09,stand:.78},
 speichen:{ads:.93},block:{settle:.86},
 gitterbein:{ads:1.06,stand:.84},kufe:{ads:.93,stand:1.07}
}
export function werte41(g,a,aufgestellt){
 if(!aufnahmen41[g.id])return a
 const f=faktoren[g.extra],stiel=g.id==='tomahawk'&&g.support
 if(!f&&(!stiel||stiel==='none'))return a
 return {...a,ads:a.ads*(f?.ads??1)*(stiel==='holm'?.93:stiel==='kurzholm'?.89:1),
  kick:a.kick*(f?.kick??1)*(aufgestellt?f?.stand??1:1),
  settle:a.settle*(f?.settle??1)*(stiel==='esche'?.89:stiel==='langholz'?.84:stiel==='kurzholm'?1.05:1),
  tactical:a.tactical*(f?.reload??1),empty:a.empty*(f?.reload??1)}
}
