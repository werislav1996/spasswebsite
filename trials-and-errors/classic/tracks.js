// Distances in metres. Every row is a hand-authored road book, read from left to right.
(function (root) {
  'use strict';
  const bikes = [
    // name, dry mass, wheel torque, top speed, spring rate, rebound, friction, paint, description
    [
      'Starter 125',
      89,
      395,
      18,
      15200,
      1720,
      1.14,
      '#ff580e',
      'Ruhiger Antritt, langer Federweg. Verzeiht fast alles ausser der Schwerkraft.',
    ],
    [
      'Berggeiss 250',
      81,
      450,
      19,
      17200,
      1810,
      1.27,
      '#e1f024',
      'Kurzer Radstand und griffige Stollen für knifflige Anstiege.',
    ],
    [
      'Burger Express',
      118,
      610,
      21,
      19100,
      1960,
      1.18,
      '#ffb515',
      'Schwerer Rahmen, satter Durchzug. Die Pommes sind unter der Sitzbank.',
    ],
    [
      'Diana Racing',
      76,
      550,
      24,
      18400,
      1620,
      1.19,
      '#ff1878',
      'Ein bissiger Motor für lange Sprünge und kurze Geduldsfäden.',
    ],
    [
      'Alpine Pro',
      79,
      475,
      21,
      21000,
      2120,
      1.32,
      '#19bfce',
      'Präzise Dämpfer und weiche Gummimischung für die Alpen.',
    ],
    [
      'Ted Turbo',
      70,
      642,
      27,
      16700,
      1490,
      1.25,
      '#955cff',
      'Sehr leicht, sehr kurz, sehr schnell. Die Garantie erlischt beim Anlassen.',
    ],
  ].map(([name, mass, torque, speed, k, d, grip, color, info], i) => ({
    name,
    mass,
    torque,
    speed,
    k,
    d,
    grip,
    color,
    info,
    half: [0.72, 0.687, 0.76, 0.728, 0.704, 0.671][i],
  }));
  const riders = [
    [
      'Martin',
      'martin',
      '#ff690f',
      'Chef der Grillabteilung',
      'Das Motorrad ist kaputt.|Das war vorher schon so.|Mit Käse wäre das nicht passiert.|Wer hat die Rampe tiefergelegt?|Bestellt war ein Doppelburger.|Ich teste nur den Boden.|Bitte einmal ohne Kies.|Die Gabel ist jetzt ein Löffel.|Das zählt als Aussteigen.|Der Karton federt gut.|Mein Burger hat überlebt!|War das die Abkürzung?|Kein Trinkgeld für die Landung.',
      'Zeit für einen Siegerburger!',
    ],
    [
      'Diana',
      'diana',
      '#ff237f',
      'Überholt auch die Zeitmessung',
      'Wer hat diesen Parcours genehmigt?|Die Kurve hat angefangen.|Ich will den Streckenchef sprechen.|Das war Absicht. Seine.|Frechheit mit Anlauf.|Dieses Brett fliegt raus.|Die Schwerkraft nervt.|Ich war eindeutig zuerst hier.|Wer bremst denn da für mich?|So fährt man eine Beschwerde ein.|Bitte einmal neu asphaltieren.|Dem Kran zeig ich es noch.|Das war ein taktischer Abgang.',
      'Und jetzt räumt mir die Bahn frei!',
    ],
    [
      'Lara',
      'lara',
      '#2dd3cc',
      'Fährt nach Plan und auf die Millisekunde',
      'Die Landung war definitiv vorhanden.|Abweichung vom Sollwinkel.|Kontakt bestätigt.|Das war geometrisch interessant.|Der Boden ist ausreichend fest.|Versuch sauber protokolliert.|Die Höhe war korrekt.|Die Flugphase ist beendet.|Ein Rad zu wenig.|Das Ergebnis ist reproduzierbar.|Schwerpunkt ausser Haus.|Nächste Messung bitte.|Hier fehlt ungefähr ein Meter.',
      'Sauber. Auf die Millisekunde.',
    ],
    [
      'General Ted',
      'ted',
      '#e7bb42',
      'Vier Pfoten, neun Leben',
      'Neun Leben. Acht übrig.|Miau. Einspruch.|Das riecht nach Hund.|Ich wollte hier ohnehin liegen.|Wer hat den Laserpunkt bewegt?|Die Pfoten waren sauber.|Diese Kiste gehört mir.|Das Fell sitzt noch.|Sofort den Napf auffüllen.|Ich kündige meinem Menschen.|Nur kurz die Krallen schärfen.|Ich lande sonst auf allen vieren.|Die Rampe wird morgen um fünf geweckt.',
      'Der Pokal ist ein Napf. Perfekt.',
    ],
  ].map(([name, id, color, info, lines, win]) => ({ name, id, color, info, lines: lines.split('|'), win }));
  const worlds = [
    'Die Werkstatt',
    'Der Schrotthof',
    'Die Baustelle',
    'Die Schweizer Alpen',
    'Der Industriehafen',
    'Martins Burgerfabrik',
    'Die Dächer von Zürich',
    'Teds Extrempark',
  ];
  const levels = ['Anfänger', 'Leicht', 'Mittel', 'Schwer', 'Extrem', 'Wahnsinn'];
  const medals = ['Bronze', 'Silber', 'Gold', 'Platin'];
  // w wood, s steel, c concrete, t tyres, k boxes, r rock, i ice, b belt,
  // h floating, p pivoting, v lifting, o rotor, g air gap, f checkpoint apron, l vertical loop.
  const roads = [
    [
      'Ölwechsel',
      'Erst Gas geben, dann das Handbuch lesen.',
      9.13,
      '8 w6:1.1 w6:-1.1 4 t3:.35 4 f12 w7:1.5 k4 w7:-1.5 7 f10 w5:1 g1:-.4 w7:-.6 9',
    ],
    [
      'Kistenweise',
      'Fragile Fracht. Besonders der Fahrer.',
      11.38,
      '6 w4:1 k5 w4:-1 5 w4:1.4 k3 w5:-1.4 f11 t3:.6 t3:-.6 5 w5:1.2 g2:-1 k6 w4:-.2 f10 w4:1 k4 w3:1 k4 w6:-2 8',
    ],
    [
      'Gummilager',
      'Der Luftdruck stimmt. Die Richtung ist offen.',
      10.41,
      '9 t3:.7 t4:-.7 t4:.9 t4:-.9 f10 w6:1.7 t4 g1:-1 t5 w4:-.7 6 f11 w4:.9 g2:-.5 w6:-1 6 t5:1.3 t5:-.7 8',
    ],
    [
      'Hebebühne',
      'Hochfahren ist hier wörtlich gemeint.',
      11.27,
      '7 w5:1.4 s4 v6 s4 w5:-1.4 f12 w7:2.4 g2:-.8 k5 w5:-1.6 6 f12 t3:.8 4 w5:1.5 v7 w6:-2.3 10',
    ],
    [
      'Holzklasse',
      'Ein Brett vor dem Kopf reicht völlig.',
      12.13,
      '5 w4:.9 w5:-.9 6 w5:1.7 g2:-.7 k6 w6:-1 f13 w5:1 w4:1.6 4 w8:-2.6 5 f10 w5:1.5 g3:-1.2 w7:-.3 6 t4:1 t4:-1 9',
    ],
    [
      'Feierabend',
      'Letzter Sprung vor dem Stempeln.',
      14.3,
      '8 w5:1.6 g3:-.8 k5 w5:-.8 6 t4:.9 t4:-.9 f12 w5:1.8 s3 v6 s4 w5:-1.8 f13 w4:1 w4:1.8 g4:-1.8 w6:-1 8 f11 w3:1.8 g.12:.27 k3 w4:-1.8 8',
    ],
    [
      'Altmetall',
      'Die Kotflügel sind schon zerknittert.',
      9.27,
      '9 s5:1.2 s4 s6:-1.2 5 t3:.6 t3:-.6 f12 s6:1.6 g2:-.9 s6 s4:-.7 f12 w5:1 k4 s5:-1 8',
    ],
    [
      'Knautschzone',
      'Die Presse freut sich über Nachschub.',
      10.85,
      '6 s4:1.1 s4:-1.1 4 s5:1.4 s5:-1.4 f11 t3:.7 4 s5:1.5 g2:-1.4 s5 s5:-.8 f13 s4:1.3 s4 v5 s4 s5:-1.3 8',
    ],
    [
      'Rostlaube',
      'Drei Dächer, kein TÜV.',
      11.51,
      '7 s5:1.5 s3 s4:-1.5 5 s5:1.8 s4 s6:-1.8 f12 s5:1.6 g3:-1.1 s7 s4:-.5 6 f10 t4:1.1 s4:-1.1 5 s4:1.4 g2:-1.4 s9',
    ],
    [
      'Magnetkran',
      'Bitte alle losen Schrauben festhalten.',
      13.0,
      '9 t4:.8 s4:-.8 5 s6:1.9 g3:-1 s6 s4:-.9 f11 g.08:.25 s4:1 p8 s5:-1 7 s5:1.3 g3:-1 s6 f12 s5:1.8 s4 s6:-2.1 10',
    ],
    [
      'Blechlawine',
      'Jetzt wird sortenrein gestürzt.',
      16.26,
      '7 s6:2 s5:-1.1 s5:-.9 5 s4:1.6 g3:-1 s5 s5:-.6 f13 s6:2.2 s4 s6:-2.2 7 t4:1 t4:-1 f12 s5:1.5 v6 s4 p7 s5:-1.5 f10 s5:1.7 g4:-1.7 s12',
    ],
    [
      'Endstation Presse',
      'Restwert nach dem Ziel zu ermitteln.',
      17.66,
      '6 s4:1.2 t4:.6 s5:-1.8 6 s3:1.9 g4:-1.2 s6 s5:-.6 f12 s5:1.8 s5 p8 s6:-1.8 7 f11 g.08:.28 s5:1.7 g4:-1.7 s9 s4:1.5 t3 s5:-1.5 f12 s6:2.1 g5:-1.6 s8:-.5 6',
    ],
    [
      'Fundament',
      'Der Beton trocknet schneller als Martin fährt.',
      9.73,
      '8 c6:1.3 c5 c6:-1.3 5 r3:.5 r4:-.5 f11 c5:1.5 g2:-1 c5 c6:-.5 f12 s6:1.2 c7 s6:-1.2 9',
    ],
    [
      'Rohrpost',
      'Heute mit persönlicher Zustellung.',
      10.88,
      '8 r4:1 r4:-1 5 r3:.9 r3:-.9 f12 c6:2 c4 g2:-.7 c5 c5:-1.3 7 f12 w4:1.2 g3:-1.2 c6 r4:1 r5:-1 8',
    ],
    [
      'Gerüstbauer',
      'Die letzte Schraube liegt noch unten.',
      11.77,
      '7 w5:1.4 s7 w4:1.1 s6 w7:-2.5 f12 s6:1.8 p7 s5:-1.8 6 c4:.8 c4:-.8 f13 w6:2 g4:-1.4 s8 s4:-.6 9',
    ],
    [
      'Am Haken',
      'Die Plattform pendelt auch ohne Applaus.',
      13.91,
      '8 c5:1.6 p7 c5:-1.6 6 r4:1 r4:-1 f11 s5:1.5 g3:-1.2 c6 c5:-.3 f12 w5:1.7 p8 w5:1.1 s5 w8:-2.8 6 f11 c4:1.2 g2:-1.2 c9',
    ],
    [
      'Richtfest',
      'Für den Kranführer bitte winken.',
      14.63,
      '8 c5:1.5 s5:1.8 s4 w7:-2.4 6 w5:-.9 f12 s5:1.7 g4:-1.2 s6 s4:-.5 5 v6 6 f12 c4:1.4 p9 c5:-1.4 5 c5:1.8 g4:-1.8 c13',
    ],
    [
      'Kranballett',
      'Ab hier zahlt die Höhenzulage.',
      17.78,
      '9 s6:2.2 g4:-1.5 c6 c5:-.7 6 p7 6 f12 g.1:.3 w5:1.5 s5:1.9 s5 w8:-3.4 7 f13 s4:1.6 g4:-1.6 s7 p8 w5:-1.5 8 f13 c4:2.6 g5:-1.8 c7:-.8 10',
    ],
    [
      'Alpaufzug',
      'Kühe haben auf diesem Weg Vortritt.',
      9.95,
      '7 r6:1.4 w5 r6:-1.4 5 r4:.9 r4:-.9 f12 w6:1.4 w10 w5:-1.4 f12 r6:1.7 g2:-1.1 r7:-.6 9',
    ],
    [
      'Schneeketten',
      'Winterreifen sind eine Lebenseinstellung.',
      12.06,
      '9 r6:1.8 i7 i6:-1.8 6 w4:1 w4:-1 f11 r6:2 g3:-1.5 i8 r4:-.5 6 f12 w4:1.1 w8 i5:-1.1 5 r4:1 r4:-1 8',
    ],
    [
      'Holzweg',
      'Der Förster hat die Bremsen gehört.',
      13.43,
      '6 w4:1.1 w3:-.7 r5:1.3 w6:-1.7 5 w5:1.4 g3:-1.4 r8 f12 r5:1.6 w12 r5:-1.6 6 f12 w4:1.4 g3:-1.1 w6 r5:-.3 4 i6:1.5 i6:-1.5 7',
    ],
    [
      'Gischt und Geröll',
      'Dusche im Startgeld inbegriffen.',
      15.15,
      '8 r5:1.7 r6:-2.3 i7 r4:.6 5 w5:1.6 g4:-1.6 r9 f12 g.1:.24 r5:1.8 p8 w6:-1.8 6 r4:1.1 r5:-1.1 f11 w6:2.3 g4:-1.7 i8 i5:-.6 11',
    ],
    [
      'Hängepartie',
      'Brückenprüfung durch Befahren.',
      15.96,
      '8 w5:1.6 w5:-.8 p9 w5:.8 r5:-1.6 6 f11 r4:1.2 r5:2 g4:-1.8 r8:-1.4 7 f12 i6:1.4 w5 p8 w5 r5:-1.4 6 f13 w3:2.1 g5:-2.1 r12',
    ],
    [
      'Passkontrolle',
      'Am Gipfel bitte den Ausweis bereithalten.',
      16.9,
      '9 r6:2.1 w6:2.3 r5 w8:-3.2 r5:-1.2 6 f13 w6:2.2 g5:-1.7 i7:-.5 5 r4:1.3 r4:-1.3 f12 r5:1.9 w6 p9 w7 r6:-1.9 6 f14 r6:2.4 g6:-2.4 i10 6',
    ],

    [
      'Landgang',
      'Die Fähre nimmt auch Zweiräder mit.',
      10.44,
      '7 s5:1 k5 s5:-1 6 h8 6 f12 w5:1.3 g2:-1.3 s8 5 h7 f12 s5:1.4 k6 w5:-1.4 8',
    ],
    [
      'Containerdienst',
      'Das Paket hat jetzt zwei Räder.',
      12.12,
      '9 s6:1.9 k7 s5:-1.9 5 h9 5 f11 w5:1.6 g3:-1.2 k7 w4:-.4 7 f12 s5:1.8 k4 s4:1 k5 w7:-2.8 9',
    ],
    [
      'Seegang',
      'Der Boden hat heute Wellengang.',
      12.89,
      '6 h8 4 h7 5 w5:1.5 g3:-1.5 k6 f12 s5:1.6 h8 s5:-1.6 6 t4:1 t4:-1 f11 w6:2.1 g4:-2.1 s10 h8 6',
    ],
    [
      'Trockendock',
      'Wer hier badet, hat falsch abgebogen.',
      14.38,
      '8 s7:-2 h8 s7:2 6 f13 s5:1.8 g4:-1.8 k8 s5:-1.6 s5:1.6 5 f11 w4:1.4 k6 p8 k5 w5:-1.4 7 f12 s5:1.7 g4:-1.7 s10',
    ],
    [
      'Zollfrei',
      'Überschüssiges Gepäck wird abgeworfen.',
      16.42,
      '8 w3:1.8 g4:-1.1 s5 s5:-.7 4 h9 f12 w5:1.8 k7 w5:1.8 g4:-1.8 k7 s6:-1.8 6 f12 s5:1.6 v7 s5:-1.6 h10 5 f13 w6:2.2 g5:-2.2 s12',
    ],
    [
      'Letzte Ausfahrt',
      'Das Schiff legt ab. Du hoffentlich auch.',
      18.29,
      '7 h6 4 h7 7 s5:2 g4:-1.5 k5 w5:-.5 f12 s6:2.4 p9 s7:-2.4 6 t3:.9 s4:-.9 f14 w6:2.4 g6:-1.8 s6:-.6 h8 6 f12 s3:2 k4 s4:1.6 g5:-2 k6 s5:-1.6 8',
    ],
    [
      'Frühschicht',
      'Das Band läuft. Der Käse auch.',
      10.2,
      '9 b10 w5:1.2 k5 w5:-1.2 f12 b8 w5:1.6 g3:-1.6 s7 b9 f12 s6:1.5 b8 s5:-1.5 8',
    ],
    [
      'Extraportion',
      'Zweimal alles mit viel Schwung.',
      11.83,
      '7 b8 s5:1.6 s5:-1.6 6 v7 5 f12 w5:1.4 g3:-1.4 b9 s5:1.5 k5 w5:-1.5 f11 b7 s6:2 g4:-2 s11',
    ],
    [
      'Gurkenslalom',
      'Gurken sind die Bananenschalen der Küche.',
      13.91,
      '9 t3:.8 t4:-.8 b7 t4:1 t4:-1 f12 s5:1.8 g4:-1.8 b9 w5:1.5 k6 s6:-1.5 f11 s5:1.9 v8 s6:-1.9 5 b8 s4:1.2 s5:-1.2 8',
    ],
    [
      'Fritteusenflug',
      'Die Landung wird goldbraun serviert.',
      17.06,
      '7 b11 s6:2.2 g5:-2.2 k9 s5:1.7 s5:-1.7 f13 g.2:.27 w6:2 v7 w6:-2 6 b9 f12 s5:1.6 g4:-1.1 s7 s5:-.5 6 f12 b8 w6:2.4 g6:-2.4 s12',
    ],
    [
      'Doppelstöckig',
      'Oben Käse, unten Beton.',
      21.19,
      '8 w5:1.9 k4 s5:2 b8 s8:-3.9 8 f12 s6:2.2 g5:-1.7 b9 s5:-.5 5 v7 6 f11 g.1:.25 w3:2 k5 p8 s6:-2 5 f13 s6:2.4 g5:-1.7 s8:-.7 b8 6',
    ],
    [
      'Drive-through',
      'Bitte am dritten Fenster wieder landen.',
      19.8,
      '6 b9 s5:2 g5:-1.7 s6:-.3 6 t3:1 t4:-1 f12 s5:2 v8 b8 s6:-2 7 f13 w6:2.5 g6:-2 k7 w5:-.5 5 b9 f12 s3:1.9 p9 w5:1.6 g5:-2.1 k8 s6:-1.4 9',
    ],
    [
      'Abendverkehr',
      'Ganz Zürich steht. Du fliegst.',
      11.82,
      '9 s5:1.4 g3:-1.4 c9 c5:1.3 c5:-1.3 f13 s6:1.9 g4:-1.9 c11 f12 w5:1.5 s6 w5:-1.5 5 s5:1.6 g3:-1.6 c10',
    ],
    [
      'Lüftungsschacht',
      'Hier zieht es gewaltig.',
      13.71,
      '8 c5:1.5 s3 c5:-1.5 5 s5:1.7 g4:-1.7 c9 f13 c6:2.1 g5:-1.6 s8 c5:-.5 5 f11 c4:1.6 s4 c5:-1.6 5 s5:2 g4:-2 c11',
    ],
    [
      'Limmatblick',
      'Für die Aussicht kurz das Gas loslassen.',
      13.89,
      '10 s6:2.3 g6:-2.3 c12 f12 s3:1.5 c4 s3:1.5 g4:-1.8 c8 s5:-1.2 7 f13 w5:1.9 g4:-1.9 c9 s6:2.3 g5:-2.3 c12',
    ],
    [
      'Leuchtreklame',
      'Auf dem Dach ist noch Werbefläche frei.',
      18.87,
      '8 s5:1.7 p9 s5:-1.7 6 c5:2 g4:-2 c10 f13 s6:2.4 g6:-2.4 s9 c5:1.8 c5:-1.8 f13 s3:2 v7 w4:1.4 g5:-2 s8:-1.4 6 f12 w6:2 g5:-2 c10',
    ],
    [
      'Über den Gleisen',
      'Der Anschluss ist in der Luft.',
      17.22,
      '11 s7:2.7 g7:-2.7 c12 f13 s6:2.3 g6:-2.3 c10 s5:1.6 g4:-1.6 s9 f12 c5:1.9 p8 c6:-1.9 5 s4:1.3 s5:-1.3 f14 s7:2.8 g8:-2.8 c14',
    ],
    [
      'Zürich bei Nacht',
      'Letzter Nachtflug ohne Bewilligung.',
      20.71,
      '12 s5:3.1 g8:-3.1 c13 f12 g.1:.24 s5:2 g5:-2 c8 s6:2.4 g6:-2.4 c11 f13 c5:2.1 s5:2.1 s6 c8:-4.2 8 f14 s7:3 g9:-3 c13 s5:2 g4:-2 c11',
    ],
    [
      'Sammetpfoten',
      'Auf leisen Sohlen ins Rampenlicht.',
      13.27,
      '7 t4:1 t4:-1 6 s5:1.7 p8 s5:-1.7 f12 w5:1.7 g4:-1.7 s8 v7 6 f12 s4:2.2 g5:-2.2 c12',
    ],
    [
      'Kratzbaum',
      'Höher als der höchste Schrank.',
      15.6,
      '9 s6:2.1 s5:1.9 p8 s8:-4 7 f12 t4:1.1 t4:-1.1 5 w6:2.2 g5:-2.2 c9 f13 s5:2 v8 s5:1.7 g5:-2.1 s8:-1.6 8',
    ],
    [
      'Katzenwäsche',
      'Einmal Schleudergang, bitte.',
      12.85,
      '8 s5:1.5 g4:-1.5 s9 f14 18 l5 12 f12 s4:2.3 g6:-2.3 c11 p8 6',
    ],
    [
      'Laserpointer',
      'Der rote Punkt wartet auf niemanden.',
      20.8,
      '7 p8 5 v6 6 s5:2 g5:-2 c10 f13 s5:1.8 p9 s6:-1.8 7 f12 18 l5.5 10 f13 s6:2.5 o7:-2.5 s12',
    ],
    [
      'Sieben Leben',
      'Zwei hat der Mechaniker schon verbraucht.',
      20.5,
      '9 s6:2.5 g6:-2.5 s10 f14 19 l5.2 12 f12 w3:2 p8 w4:1.7 g5:-2 s7:-1.7 6 f12 v7 6 s7:3 o8:-3 c13',
    ],
    [
      'Generalprobe',
      'Der General verlangt eine Ehrenrunde.',
      28.03,
      '12 s7:3 g9:-3 c14 f13 19 l5.4 13 f12 s3:2 p9 s6:-2 7 v7 7 f14 20 l5 12 f15 g.12:.28 s7:3.3 o10:-3.3 s16',
    ],
  ];
  function compile([name, info, par, road], id) {
    const world = Math.floor(id / 6),
      level = id % 6,
      cps = [{ x: 0, y: 0 }],
      parts = [],
      loops = [];
    let x = -5,
      y = 0,
      miles = 0;
    function add(X, Y, type, extra = {}) {
      parts.push({ x, y, X, Y, type, ...extra });
      miles += Math.hypot(X - x, Y - y);
      x = X;
      y = Y;
    }
    add(0, 0, 'c');
    for (const token of road.split(' ')) {
      const [, kind, n, h] = token.match(/^([a-z]?)([\d.]+)(?::([-.\d]+))?$/);
      const len = +n,
        dy = Number(h) || 0;
      if (kind === 'o') {
        // Leave clearance for the rotating beam at both abutments.
        const clearance = len * 0.17;
        y += dy;
        x += clearance;
        add(x + len - 2 * clearance, y, 'o', { rate: 1.1 + level * 0.09 });
        x += clearance;
        miles += 2 * clearance;
        continue;
      }
      if (kind === 'g') {
        x += len;
        y += dy;
        miles += len;
        continue;
      }
      if (kind === 'f') cps.push({ x: x + 2, y });
      if (kind === 'l') {
        const cx = x,
          cy = y + len,
          loop = loops.length;
        loops.push({ x: cx, y, r: len });
        for (let j = 1; j <= 72; j++) {
          const a = (j * Math.PI) / 36;
          add(cx + len * Math.sin(a), cy - len * Math.cos(a), 'l', { loop, j });
        }
      } else add(x + len, y + dy, kind && kind !== 'f' ? kind : 'c');
    }
    const end = { x, y },
      distance = Math.round(miles - 5);
    add(x + 45, y, 'c');
    const base = par;
    return {
      id,
      world,
      level,
      name,
      info,
      cps,
      parts,
      end,
      loops,
      distance,
      limits: [3, 1.8, 1.25, 1].map((m, j) => [
        Math.round(base * m * 100) / 100,
        [8 + level, 3 + Math.floor(level / 2), 1 + (level > 2), 0][j],
      ]),
    };
  }
  const api = { tracks: roads.map(compile), worlds, levels, bikes, riders, medals };
  if (typeof module !== 'undefined') module.exports = api;
  else root.ClassicTrialData = api;
})(globalThis);
