// Unveränderte Fotos aus refs/, keine Spiegelung und kein Beschnitt.
// [x, y] in Prozent der Originalbreite und -höhe ab der linken oberen Ecke.
// Kopf, Schulterkorb und Becken sind projizierte Schätzpunkte. Bei Nahaufnahmen
// können diese ausserhalb des Bildes liegen. Ein verdecktes Kinn ist null.
// Pfoten nur bei erkennbaren Zehen, im Bild von links nach rechts sortiert.
// Schwanz vom ersten sichtbaren körpernahen Abschnitt zur Spitze bzw. Bildkante.
export const marks = {
  // 01 · Boden. Schwanz rechts angeschnitten.
  1: {
    head:[30,27], chin:[39,23.5], hip:[79,52], chest:[55,28],
    front:[[51.5,19],[58,9.5]], hind:[[51,71],[68.5,78]], tail:[[94,55],[99.5,60]]
  },
  // 02 · Gestreifte Decke. Vorderlauf links abgeschnitten, Rumpf grösstenteils verdeckt.
  2: {
    head:[41,44], chin:[39,59], hip:[108,38], chest:[59,53],
    front:[], hind:[], tail:[]
  },
  // 03 · Nachttisch. Becken hinter dem Kopf, stark verkürzte Ansicht.
  3: {
    head:[50,60.5], chin:[47.5,75], hip:[49,47], chest:[47,70],
    front:[[43,88],[57,87]], hind:[], tail:[]
  },
  // 04 · Schrank. Das Regal verdeckt den hinteren Körper und einen Teil des Kopfes.
  4: {
    head:[38,38], chin:[38.5,49.5], hip:[24,40], chest:[37,48],
    front:[[41,58.5],[73,74.5]], hind:[], tail:[]
  },
  // 05 · Sonne. Die vorderen Pfoten kreuzen sich, das rechte Hinterbein hängt herab.
  5: {
    head:[31.5,18.5], chin:[32,28.5], hip:[82,29], chest:[39,31],
    front:[[34,49],[35.5,57.5]], hind:[[49,54.5],[96,71.5]], tail:[]
  },
  // 06 · Sofa. Rückenlage, Kinn nach oben, Becken am linken Rand geschätzt.
  6: {
    head:[80,52], chin:[82,45], hip:[10,65], chest:[54,49],
    front:[[43,42],[78,65]], hind:[], tail:[]
  },
  // 07 · Bett. Schwanzspitze liegt oberhalb des Bildes.
  7: {
    head:[26.5,75], chin:[36,65], hip:[63,36], chest:[40,49],
    front:[[33.5,57],[45.5,81.5]], hind:[[58,81],[64,82]], tail:[[74,31],[82,20],[91.5,0.5]]
  },
  // 08 · Auf dem Bein. Langer Vorderlauf unten abgeschnitten, Becken rechts geschätzt.
  8: {
    head:[31,39.5], chin:[37,51.5], hip:[104,48], chest:[55,53],
    front:[[43.5,72]], hind:[], tail:[]
  },
  // 09 · Rückenlage. Hintere Pfote oben rechts und Kinn verdeckt.
  9: {
    head:[20.5,55], chin:null, hip:[61,64], chest:[31,67],
    front:[[32,45.5],[35.5,55]], hind:[[74.5,51]], tail:[[58,43],[53.5,39],[48.5,34]]
  },
  // 10 · Gesicht im Stoff. Becken ausserhalb der Nahaufnahme geschätzt.
  10: {
    head:[36,53], chin:null, hip:[48,-35], chest:[51,25],
    front:[[88,68]], hind:[], tail:[]
  },
  // 11 · Offenes Mäulchen. Beide Rumpfpunkte weitgehend ausserhalb des Ausschnitts.
  11: {
    head:[31.5,48.5], chin:[75,46.5], hip:[221,12], chest:[119,35],
    front:[], hind:[], tail:[]
  },
  12: {
    head:[45.5,48.5], chin:[46,55.5], hip:[30,60], chest:[47,56],
    front:[[43,74.5],[65.5,74]], hind:[[29,69.5]], tail:[[16.5,62],[10,61.5],[5,62.5]]
  },
  13: {
    head:[41.5,46], chin:[51,46], hip:[46,30], chest:[48.5,39],
    front:[[64,40],[82,43]], hind:[[58,24.5],[63,28.5]], tail:[[34,31],[27,32],[21,33],[19.5,35]]
  },
  // Das Original mit der Nummer 14 fehlt in der Fotoreihe.
  // 15 · Kratzbaum. Vom Schwanz ist rechts nur ein kleines Stück sichtbar.
  15: {
    head:[41.5,30.5], chin:[42,40], hip:[51,64], chest:[46,46],
    front:[[40,77.5],[49.5,77.5]], hind:[[31,76],[57.5,76]], tail:[[70.5,77.5]]
  },
  // 16 · Sofa. Der obere Hinterfuss ist am rechten Bildrand angeschnitten.
  16: {
    head:[43.5,47.5], chin:[46.5,53.5], hip:[62,64], chest:[41,56.5],
    front:[[22.5,69.5],[50.5,77.5]], hind:[[94,79.5],[98,62.5]],
    tail:[[83.5,60.5],[80,58.5],[74.5,57.5],[68,57]]
  },
  // 17 · Matte. Dunkle Rückenansicht, die vordere Pfote verschmilzt mit dem Flor.
  17: {
    head:[48,51.5], chin:null, hip:[81,60.5], chest:[58,56],
    front:[[39,57.5]], hind:[[61,67.5]], tail:[[85.5,64.5],[88,68],[93,70],[99,71]]
  },
  // 18 · Heller Sessel. Entfernte Vorderpfote knapp über dem Kissen, Hinterpfoten verdeckt.
  18: {
    head:[32,40], chin:[36,49.5], hip:[72,69.5], chest:[39,53],
    front:[[26,71.5],[36.5,85.5]], hind:[], tail:[[92.5,64],[88,61],[82,60],[75,59.5]]
  },
  // 19 · Nahaufnahme. Rumpf nach rechts extrapoliert, Vorderlauf abgeschnitten.
  19: {
    head:[35,34], chin:[61,43], hip:[215,13], chest:[103,31],
    front:[], hind:[], tail:[]
  },
  // 20 · Bettdecke. Gesicht nach unten, Pfoten bis auf den ausgestreckten Lauf verdeckt.
  20: {
    head:[46,36], chin:null, hip:[88,55], chest:[63,36],
    front:[[33.5,51.5]], hind:[], tail:[]
  },
  // 21 · Sitzende Rückenlage. Hintere Zehen nur am unteren Rand sichtbar.
  21: {
    head:[47,58], chin:[47.5,65.5], hip:[53,81], chest:[43.5,68.5],
    front:[[80,83]], hind:[[87,99]], tail:[[82,80],[97,78.5],[95,74.5],[83,73.5]]
  },
  // 22 · Rückenlage. Ausgestrecktes Hinterbein und Schwanzspitze abgeschnitten.
  22: {
    head:[52.5,30], chin:[44,31.5], hip:[42,66], chest:[36.5,42],
    front:[[35,36],[80.5,38.5]], hind:[[25,79]], tail:[[68,66.5],[82,64],[94,60],[99.5,56.5]]
  },
  // 23 · Bauch nach oben. Die hintere Körperhälfte läuft links aus dem Bild.
  23: {
    head:[70,70], chin:[62,54], hip:[1,59], chest:[45.5,60.5],
    front:[[36,40.5],[50.5,29.5]], hind:[], tail:[]
  },
  // 24 · Kopf am Rand, ein Vorderlauf liegt hinter dem Kopf.
  24: {
    head:[24,55.5], chin:[21,49.5], hip:[67,40.5], chest:[38,42],
    front:[[14.5,57.5]], hind:[[74,68.5],[89,64]], tail:[[82,42],[91.5,39],[96,35],[93.5,33]]
  },
  25: {
    head:[19,68], chin:[25.5,68.5], hip:[68.5,63], chest:[36,70],
    front:[[37,81],[48.5,23.5]], hind:[[80,27.5],[89,83.5]],
    tail:[[77,43],[81.5,31],[79.5,22],[74,20]]
  },
  // 26 · Kopfüber. Zweite Vorderpfote am oberen Rand und Schwanz unten angeschnitten.
  26: {
    head:[41,70.5], chin:[40,47], hip:[79,58], chest:[47,30],
    front:[[10,31.5],[26.5,3]], hind:[[94.5,69]], tail:[[81,76],[84,89],[89,99.5]]
  },
  // 27 · Spielzeug. Zweite Vorderpfote zwischen Kinn und Spielsachen nicht eindeutig.
  27: {
    head:[42,37], chin:[41,42.5], hip:[28,25], chest:[39,38],
    front:[[40.5,58]], hind:[[16.5,29]], tail:[[22,21.5],[17,21],[12.5,21]]
  },
  // 28 · Bett. Becken am linken Rand geschätzt, Vorderpfote rechts abgeschnitten.
  28: {
    head:[78.5,57], chin:[79,66], hip:[12,56.5], chest:[64,63],
    front:[], hind:[], tail:[]
  },
  // 29 · Unter dem Tisch. Becken links ausserhalb des Bildes geschätzt.
  29: {
    head:[72.5,41.5], chin:[60.5,42.5], hip:[-9,52.5], chest:[42,45.5],
    front:[[36.5,35],[70,59.5]], hind:[], tail:[]
  },
  // 30 · Sonnenstreifen. Rumpf nach rechts extrapoliert.
  30: {
    head:[33,51], chin:[55,63], hip:[214,25], chest:[105,49],
    front:[[88,44]], hind:[], tail:[]
  },
  // 31 · Ausgestreckte Vorderpfote unterhalb des Bildes, Kinn im Schatten.
  31: {
    head:[79,64], chin:[76.5,70], hip:[36,44], chest:[65.5,60],
    front:[[74,52.5]], hind:[[34.5,22],[42,22]], tail:[[29,48],[21,48.5],[14.5,56.5],[10.5,67]]
  },
  // 32 · Bewegung auf die Kamera zu. Becken stark verkürzt, nur eine Pfote klar sichtbar.
  32: {
    head:[29,44], chin:[27.5,55.5], hip:[47,49], chest:[26,56.5],
    front:[[36.5,88]], hind:[], tail:[]
  },
  // 33 · Tischkante. Ein Vorderlauf hängt aus dem Bild, Kinn liegt flach auf.
  33: {
    head:[6.5,68], chin:[11,76.5], hip:[57,61], chest:[23,61],
    front:[], hind:[[56.5,82.5],[67,93]], tail:[[67,63],[77,65],[81.5,58],[79.5,47]]
  },
  // 34 · Seitenlage. Abgewandtes Gesicht, untere Hinterpfote angeschnitten.
  34: {
    head:[51.5,32.5], chin:[42,35.5], hip:[83,69], chest:[59,42],
    front:[[19.5,40.5],[33,39.5]], hind:[[28,75.5],[52,98]], tail:[]
  }
};
