// [riding tip, optional contract, condition, road book]. Starred zones are marked on the road.
(function (root) {
  'use strict';
  const courses = [];
  const route = (n, ...args) => {
    courses[n - 1] = args;
  };
  route(
    1,
    'Bleib am Gas. Ziele hinter dem kleinen Sprung auf die gelbe Matte.',
    'Mit beiden Rädern auf die Matte',
    'both',
    '8 w6:1.1 w6:-1.1 4 t3:.35 4 f12 w7:1.5 k4 w7:-1.5 7 f10 w5:1 g1:-.4 !j17:-.6 10'
  );
  route(
    2,
    'Zieh das Vorderrad kurz hoch. Oben nach vorn lehnen.',
    'Auf der obersten Palette bleiben',
    'upper',
    '7 g.08:.15 k5 w4:1.2 k6 g.08:.25 k7 w5:1 g.1:.32 k7 f14 w5:1.85 !^5:1.05 f13 k5 w5:-1 k5 w5:3.25 g3:-2.5 k7 w8:-2.7 13'
  );
  route(
    20,
    'Vor der blauen Kante bremsen. Auf Eis rollen lassen, auf Fels wieder Gas geben.',
    'Auf dem Eis 5 m ohne Gas rollen',
    'roll',
    '9 r8:2.8 r6:2 r9:1.3 r5 f14 r6:-1.2 !i14:-5.2 r6:-1 r8:2.2 ^5:-.5 f14 w9:1.8 r7:-2.2 i11:-3 r8:-3.3 r8 r6:3.55 g3:-3.1 r10:-1.5 14'
  );
  route(
    35,
    'Am Ende des Bandes kurz zurücklehnen. Wer zu tief kommt, fährt durch den Tunnel.',
    'Oben fahren und in der Box landen',
    'upper',
    '8 b9 w6:1.8 k8 z7 s6:1.5 k8 f14 b10 w6:2.65 !^6:1.14 s5:1.3 g3:-1.3 !k12 f14 b10 s5:3.3 g5:-3.7 b9:-1.4 s9:-2 k10 12'
  );

  // Werkstatt: pallets, rubber, lifts and a long loaded plank.
  route(
    3,
    'Kurz vor dem zweiten Reifenstapel das Vorderrad entlasten.',
    'Beide gelben Stapel hinten treffen',
    'rear',
    '7 t4:.8 t5:-1.4 !t6:1.2 w7:-2.4 4 t5:1.6 g2:-1.6 !t10 f13 t6:2 t4:-1.4 t5:1.7 w5:3.3 g4:-2.6 j13:-2.5 f12 t5:1 t5:-1 12'
  );
  route(
    4,
    'Mit der Bühne hoch zur Galerie oder kurz vom Gas und unten auf den Reifen sanft aufsetzen.',
    'Sauber auf Galerie oder Reifen landen',
    'forkLanding',
    '8 w6:1.6 s5 v9:1@1.6 s6:2.6 !^4:.4 f13 s5:2 s3:1.7 v8:.8 s5:1.2 k6 f13 w5:3.4 g4:-3.5 s12:-1.6 v8 8 w10:-2.5 12'
  );
  route(
    5,
    'Holz gibt nach. Fahr hinten auf die Wippe und nutze ihre Spitze.',
    'Im Sägemehl nach einem Sprung landen',
    'air',
    '8 w5:2 w7:-2 w7:1.7 k6 u10:1 g2:-1.4 !j14 f13 w5:2.6 p9 w8:-2.7 k4 g.1:.25 w6:2 f13 w6:4 g4:-3.6 w11:-2.5 10'
  );
  route(
    6,
    'Über die Galerie in die Grube. Hol dir vor dem Tor neuen Schwung.',
    'Fehlerfrei durch das Hallentor',
    'safe',
    '8 w5:1.7 g2:-.6 k5 w6:2.1 v7 w5:1.5 k7 f13 w12:-5 w10:-3.8 c14 t6:1.5 f14 g.12:.28 k5 w6:3.8 g4:-2.5 k10 f13 w7:2.7 ^5:.74 k6 s8:-2.4 !c8 12'
  );

  // Schrotthof: roofs buckle once, the suspended loads move on cables.
  route(
    7,
    'Das Autodach sackt ein. Drück vor der Motorhaube kurz nach vorn.',
    'Nach dem Kombi auf dem Blech landen',
    'air',
    '8 s5:1.7 n8 g.04:-.13 s6:-1.3 t4:.8 n7 g.04:-.13 s5:2.8 g4:-2.8 !s12 f14 s4:1.8 n8:1 s5:1.8 n7 g.04:-.13 f12 s5:3.4 g4:-3.8 n13:-2 s6:-1 11'
  );
  route(
    8,
    'Lass nach dem Fall die Gabel ausfedern, dann wieder ans Gas.',
    'Weich auf dem Dach aufsetzen',
    'gentle',
    '8 s7:2 n9 g.04:-.13 s6:1.8 n7 g.04:-.13 f11 s6:1.5 g3:-1.7 !n15 g.04:-.13 s10:-3 n8 g.04:-.13 f13 s8:-4 j8 s5:2.3 g3:-1.7 n11 5 s7:3.2 g3:-3.6 16'
  );
  route(
    9,
    'Drei Dächer, drei Abstände. Das letzte Dach ist kurz.',
    'Alle drei Autodächer berühren',
    'touch',
    '7 s4:1.1 !n9 g1:-.3 s4:1.5 g3:-1.2 !n12 g.04:-.13 s5:1.1 g1:-.3 !n10 g.04:-.13 f13 s5:3.1 n6 g.04:-.13 s7:-3.6 6 t4:1 n9 g.04:-.13 f12 s5:3.6 g4:-2.8 s10:-3.5 t6 12'
  );
  route(
    10,
    'Auf die schwingende Magnetplatte rollen und zur Krankabine springen.',
    'Den Weg über die Krankabine nehmen',
    'upper',
    '8 t4:1 t4:-1 s6:2 n8 g.04:-.13 f12 g1:-.4 m10 g1:.1 s5:2.5 !^5:.8 s8:-2.8 f13 n9 g.04:-.13 s6:3.5 m8 s6:-2 n8 g.04:-.13 f13 s5:3.6 g4:-3.8 n14 12'
  );
  route(
    11,
    'Die Hauben klappen nach. Auf dem Chassis kannst du bremsen.',
    'Beide Hauben mit Tempo überqueren',
    'fast',
    '9 s8:3 u7:-1 n6 g.04:-.13 s5:-2.3 6 n10 g.04:-.13 f12 s6:1.9 !u9 s6:-1.6 !u10 s7:1.4 g4:-2 n9 g.04:-.13 f14 t6:1.2 t6:-2 n7 g.04:-.13 s6:3.9 g5:-3.6 n10 g.04:-.13 f13 s8:2.9 u8 s7:-2.5 13'
  );
  route(
    12,
    'Die Presse hebt den Block. Wähle die Waage oder die Grube.',
    'Vom Pressblock auf die Waage springen',
    'upper',
    '8 s5:2.4 t5:-1 n8 g.04:-.13 s9:-3.6 8 f14 s7:3.7 g4:-2 s6 n8 g.04:-.13 v8 s6:-3 9 f12 n9 g.04:-.13 u9 s5:3.55 g4:-3.4 n13 g.04:-.13 s7:2 f13 s5:1.6 v8:1.4 s6:2.5 !^5:.9 !s12 14'
  );

  // Baustelle: each tier rises above the one before it.
  route(
    13,
    'Erst Schwung, dann dosieren. Klettere aus der Baugrube.',
    'Auf der gelben Decke kurz anhalten',
    'stop',
    '7 c6:2.1 5 c6:1.2 g.1:.26 c10 f12 c6:3.6 g3:-1.5 c8 c5:1.3 6 c7:2 !c18 f13 w7:2 s5:1.5 g3:-1.5 c9 12'
  );
  route(
    14,
    'Fahr in die Rohrschale und nimm den Schwung mit.',
    'Die zweite Rohrwand nach einem Flug treffen',
    'air',
    '8 r4:-2 r4:-1 r5 r4:1 r4:2 c6 f13 r5:-2.5 r4:-1 r6 r4:1 r6:3.7 g4:-3 !r12:-2.4 r4 r6:2 f12 s6:2.8 c5 s5:2.8 g4:-1.6 c13 10'
  );
  route(
    15,
    'Mit Schwung auf den Steg oder tiefer auf den Reifen landen. In der Luft das Motorrad waagrecht stellen.',
    'Sauber auf Steg oder Reifen landen',
    'forkLanding',
    '7 w5:1.3 s6 g.09:.28 w5:1.4 s6 w6:2.5 f13 w6:3.5 g3:-1.1 s9 p7 s5:1.6 f12 w6:2.4 !^6:.9 w7:2 s8:1.9 g3:-1 c14'
  );
  route(
    16,
    'Beim Umkehrpunkt auf die Last rollen. Nimm ihren Schub mit.',
    'Beide schwebenden Lasten erwischen',
    'touch',
    '8 c7:2.5 g1.1:-.3 !m10 g1:-.5 c9 c7:2.6 f13 s5:2.3 g3:-1.5 c8 g1.1:-.4 !m9 g1:-.5 s8:2.1 f14 w6:3.9 g3:-1.5 c9 w6:1.7 c7 f12 c6:2 g3:-1 c12'
  );
  route(
    17,
    'Bremse auf dem Dachfirst kurz vor dem letzten Absatz.',
    'Auf dem letzten Dach hinten zuerst aufsetzen',
    'rearFirst',
    '9 w7:2.8 s5:1.6 s5:-1.6 w7:-2.5 c8 f14 w6:3.7 g4:-2.3 s9:1 s8:-3.2 s5 w6:2.7 f12 c5:1.2 p8 w6:1.8 w8:-2.1 c8 f12 s5:2.3 g4:-1.6 !s11:-2 w6:2 12'
  );
  route(
    18,
    'Steige über die beiden Kräne bis auf das Dach.',
    'Mit beiden Lasten nach oben',
    'touch',
    '8 s7:3.2 g3:-1.2 c9 s7:2.6 g1:-.4 !m9:1.4 g1:-.4 c10 f14 c5:2.9 w5:1.8 s6 s6:-2 c7:2.3 c7 f14 s7:3.9 g3:-1.3 c8 v8 c6:2 f13 s6:2.2 g1:-.4 !m11:1.4 g1:-.3 w6:2 c9 f14 s6:3.9 g5:-3.2 c10:1.3 12'
  );

  // The alpine pass. Below the snow line, firm rock catches the rider.
  route(
    19,
    'Lehn dich bergauf nach vorn. Nimm oben das Gas weg.',
    'Mit Schwung auf den Gipfel • 10 m/s',
    'fast',
    '8 r7:2.1 r7:3.4 r6:1.1 r5:2 r8 f14 r6:2.2 r6:3.2 r7:4.1 !r13 w8:1.8 f13 r7:3.1 g4:-1.5 r14:1.8 w10 10'
  );
  route(
    21,
    'Über den Stämmen die Gabel leicht halten. Kurz vor der Brücke absetzen.',
    'An beiden Holzmarken das Hinterrad aufsetzen',
    'rear',
    '8 w5:2.1 !w7 w2:.7 w2:-.7 w3:.8 w3:-.8 !w13 f12 r6:3 g3:-1.7 w10 r5:1.7 r8:-3.6 w8 f13 w6:2 q8 w6:2 i8:-2 i8:-2 14'
  );
  route(
    22,
    'Fahr durch die Rinne oder spring auf die trockene Felsnase.',
    'Die trockene Felsnase erreichen',
    'upper',
    '7 r6:-2.4 r8:-3.4 i10:-2.5 r8 w6:2.6 !^5:1 f14 r9:-4.2 r8:-3.9 i11:-2.7 r9 w6:2.9 g4:-2.1 r12 f12 w5:3.4 g4:-3.9 i12:-2.3 r14 12'
  );
  route(
    23,
    'Die Brücke senkt sich. Entlaste das Vorderrad beim Ausfahren.',
    'Die rechte Brückenkante auf dem Hinterrad nehmen',
    'wheel',
    '8 w6:2.8 q9 q8:-1 q9:1 w6:1.5 f13 r6:2.5 r6:2.4 g4:-1 r12:-3 10 f14 w7:2.6 q8:-1 q7:1 !w8:1.1 f12 r6:3.9 g5:-3.6 r14:-2.1 14'
  );
  route(
    24,
    'Über den Pass ins Tal. Halte in der gelben Bucht vor dem Ziel.',
    'In der Bucht kurz anhalten',
    'stop',
    '9 r6:2.1 w6:2.3 r6:3.1 r6:1.1 r6:2.3 r7:3.6 f14 w6:3.6 g4:-1.8 i10:1.8 r9 f14 r8:-2.1 i14:-4.5 r9:-4.2 w9:-3.2 r9 f15 w6:2.9 g5:-3.8 i12:-3.6 r9:-3 12 f14 r7:2 r8:-2 9 !c15 12'
  );

  // Quay, floating pontoons and an outbound freighter.
  route(
    25,
    'Fahr vom Kai auf die schwingende Rampe. Bei der Kante kurz aufrichten.',
    'Am Schiff zuerst mit dem Hinterrad landen',
    'rearFirst',
    '8 s7:1.8 k7 s7:-2.8 7 h9 h8:1.2 !s10 f13 s6:2.9 g3:-1.7 k9 h9 s9:-1.4 f13 w6:3.7 g4:-3.2 k11:-1.2 14'
  );
  route(
    26,
    'Nimm die Containerdächer oder tauch in die untere Röhre ab.',
    'Über drei markierte Container',
    'touch',
    '9 s7:2.7 !k10 s6:1.3 !k8 s5:1.4 !k9 s9:-3.4 f14 s6:2.8 ^5:.7 k7 s7:-2.8 f14 w6:2.1 k7 g.14:.28 k7 s7:3.9 g4:-3.4 k13 11'
  );
  route(
    27,
    'Fahr im Takt der Bojen über die drei Pontons.',
    'Auf jedem Ponton mindestens 10 m/s erreichen',
    'fast',
    '7 s8:-2.8 s7:-1.6 7 !h10@1.1 4 !h9@1.3 5 !h10@1.4 s12:2 f13 s5:2.9 g3:-2 h11 s8:-2.4 s10 f14 w6:3.8 g5:-3.6 k15 s7:2.5 h8 12'
  );
  route(
    28,
    'Lass das Bike ins Becken rollen. Nutze den Schwung für die obere Plattform.',
    'Oben aus der Dockwand springen',
    'upper',
    '9 s6:2 k7 s7:2 f12 s9:-3.6 s10:-5.2 s9:-3.4 s8:-1.7 11 s8:1.6 s9:4 !^6:.95 f15 s7:2.4 k7 p8 k9 s7:2.2 f13 w6:3.9 g5:-2.8 s12:2 12'
  );
  route(
    29,
    'Oben auf die Zollrampe oder unten auf die Reifen springen. Vor dem Aufsetzen die Nase senken.',
    'Sauber auf Zollrampe oder Reifen landen',
    'forkLanding',
    '8 s6:1.4 h10 s5:1.9 g4:-1.7 s11 f12 w7:1.7 k7 v7 s5:2.1 !^5:.8 k8 s9:-3 f13 s7:3.6 g5:-2 k9 p8 s7:-2 9 f12 w6:3.9 g5:-3.2 s11 h9 14'
  );
  route(
    30,
    'Die Decks bewegen sich. Halte genug Tempo für den Sprung auf die Mole.',
    'Im Flug die gelbe Mole erreichen',
    'jump',
    '8 h8 s6 h8 s6:2.5 g4:-1.7 k10 s7:-3.5 10 f15 s6:3.7 p9 s7:-2.4 10 h9 s7:1.5 f14 w7:3.7 g5:-3.5 s12 d10 s8:1.7 f14 s5:2 v9 k8 s8:-2.1 h10 f15 s8 d11:2.9 g5:-2.9 !s16 14'
  );

  // Production line. b carries right, z carries left.
  route(
    31,
    'Lass das schnelle Band schieben. Nimm das Gas am Pfeil weg.',
    'Auf dem Zielband 5 m ohne Gas',
    'roll',
    '8 b9 w6:1.2 k6 w7:-1.5 f13 b11 w5:2.4 g4:-2.3 s9 b8 f14 w5:3.3 g4:-3.2 s11 !b14 10'
  );
  route(
    32,
    'Das Gegenband bremst. Geh erst an der Kante ans Gas.',
    'Bis zum Ende auf dem Tablett bleiben',
    'both',
    '8 b9 s6:1.6 s6:-1.6 z10 v8 7 f13 w6:2.3 g4:-1.2 b11 k9 s6:1.8 f14 z10 s6:2.9 g4:-1.9 !v12 s6:-2.7 14'
  );
  route(
    33,
    'Kippende Gurkenscheiben. Setze das Hinterrad bewusst auf.',
    'Drei Gurkenscheiben mit dem Hinterrad treffen',
    'rear',
    '8 t4:1 t4:-1 b9 !u8 g.2:-.2 6 !u9 g.2:-.2 5 !u9 8 f13 b10 s6:3.5 g4:-3.1 k12 z10 f14 s6:2.2 v8 w6:-2.2 9 b8 s6:2.8 g4:-2.1 14'
  );
  route(
    34,
    'Spring vom Band über das Öl. Der mittlere Korb fängt zu kurze Sprünge ab.',
    'Hinter der Wanne nach 0,45 s Flug landen',
    'jump',
    '8 b13 s7:2.8 g5:-2.4 k10 s8:-2.2 10 f14 v8 w7:2.7 k9 z10 s6:2.3 g4:-1.7 k10 f15 b12 w6:3 g3:-3 v5 g2:.8 !s16 f14 b9 s6:3.7 g5:-2.5 s14 11'
  );
  route(
    36,
    'Auf das Tablett wechseln und mit Schwung durch die Ausgabe springen.',
    'Im Ausgabefenster mit dem Tablett mitfahren',
    'touch',
    '9 b11 s6:1.8 g.24:-.4 p9 g.24:-.43 s7:-1.7 z9 t5:1 g3:-1 k10 f14 w6:3.7 g4:-2.7 b12 s8:1.5 v9 k9 f13 b12 s6:2.8 ^5:.9 z10 w9:-2.7 f14 b9 v8 w6:2.6 g4:-2.1 !d12 s10:1.3 f15 b12 w6:3.6 g6:-2.9 k14 13'
  );

  // Zürich. Cross the tram, roof lights and high terraces.
  route(
    37,
    'Vom Vordach direkt aufs Tram. Fahre am Ende bis zur Absprungkante.',
    'Auf dem Tram landen',
    'air',
    '9 s9:2.8 s10:-2.4 w5:1.9 g3:-2 !a13 s9:1.3 f14 s7:2.2 k7 s6:2.8 g4:-2.1 s12 s7:-2.6 f14 w6:3.6 g5:-3.2 a14 s7:2 14'
  );
  route(
    38,
    'Die Lüfterkästen kommen in Paaren. Vor der gelben Öffnung Gas weg.',
    'Mit beiden Rädern unter der Haube hindurch',
    'both',
    '8 k4 g.2:.26 k5 w4:1.8 k5 k5:1.5 k7 f14 s5:1.9 g4:-1.6 k8 s6:2.3 g4:-2 k9 s7:-3.6 f13 s6:1.4 s6:-1.3 8 !s10 s6:2.7 g4:-2.3 k10 13'
  );
  route(
    39,
    'Richte die Nase im Flug nach unten. Das Dach fällt zur Limmat ab.',
    'Beide Räder innert 0,10 s auf dem Dach',
    'level',
    '8 s8:-2.2 s9:-3.1 s10:-2 9 s7:2.9 g6:-3 !s17:-4 f14 s8:-2.8 s9:-4.2 r8 7 s6:2.7 g5:-2.3 a11 10 f14 s6:3.9 g6:-3.5 s15:-3.2 14'
  );
  route(
    40,
    'Reklame in Bewegung. Die obere Terrasse spart den Umweg über das Vordach.',
    'Zur oberen Leuchtschrift springen',
    'upper',
    '8 s6:3 k8 s6:2.4 k7 s6:1.6 f14 g.25:-.44 p9 g.25:-.44 s6:2.6 !^5:.8 f14 s8:-3.8 k7 g.25:-.44 p9 g.25:-.44 s8:-2.8 12 f15 w6:3.8 g5:-1.7 v9 k7 s7:3.1 g4:-3.2 16'
  );
  route(
    41,
    'Auf dem ersten Perron kurz bremsen. Dann wieder Gas für den zweiten Sprung.',
    'Beide Perrondächer treffen',
    'touch',
    '8 s6:2.2 g4:-1.5 s12 s7:-2 a11 8 f14 w6:2.8 g4:-2.8 !s10 s6:3.1 g5:-3 !s14:-1.3 f14 s7:2 k7 s6:3.1 g5:-2 k10 f13 s6:2.6 g4:-1.9 s10 s6:3.4 g5:-3.2 16'
  );
  route(
    42,
    'Vom Turm bis zum Fluss. Auf dem Glasfirst rollen lassen, am Dachrand abspringen.',
    'Über die tiefe Terrasse hinweg',
    'upper',
    '9 s7:3.1 s7:3.2 s7:3.5 s6:1.2 k7 f15 i9:-3.6 i10:-4.3 s8:-2.2 11 s7:3 !^6:.8 f14 s8:-3.6 a10 s7:-2.4 s10:-4 11 f14 s7:3.4 g5:-2 s12 s7:1.9 p8 s8:-3.8 10 f14 w7:4 g6:-3.6 s16:-2 14'
  );

  // Ted's arena. Rotors and loop approaches are always preceded by a run-up.
  route(
    43,
    'Auf den drei Matten sanft landen. Halte das Bike parallel zur Fläche.',
    'Drei weiche Landungen bis 6,5 m/s',
    'gentle',
    '9 w6:1.7 g2:-.8 !j14 10 f12 w7:2.1 g3:-1 !j15 9 f13 s7:2.3 g3:-1 !j16 s8:-2 7 f13 s6:3.5 g5:-3.2 j14 13'
  );
  route(
    44,
    'Über die Liegebretter bis auf die Spitze. Dort vor der Abfahrt kurz anhalten.',
    'Oben kurz balancieren',
    'stop',
    '9 w6:2.5 k7 w6:2.9 g3:-1 k7 f15 w6:3.2 k6 w6:3.1 g3:-1.7 k8 w7:3.4 u9 g.2:-.3 f14 w6:2.3 !k16 w9:-4 j10 w8:-3.6 j12 f15 w6:3.8 g5:-3.5 j15 14'
  );
  route(
    45,
    'Vor dem Bogen voll beschleunigen. Erst am gelben Tor rollen lassen.',
    'Nach dem Looping ohne Gas und Bremse rollen',
    'coast',
    '8 s6:2.1 g4:-1.8 s10 w6:2.9 j8 s8:-3.4 f14 19 l5 !s14 f14 s6:3.1 g5:-2.6 j13 p9 10 f14 w6:3.7 g5:-3.3 s11 j10 13'
  );
  route(
    46,
    'Der Laser markiert das Rotorende. Abspringen, wenn es nach oben zeigt.',
    'Auf dem Rotor aufsetzen',
    'touch',
    '9 g.32:-.46 p8 g.22:-.46 7 v8 7 s6:2 g4:-2 j11 f14 s6:2.1 g.3:-.42 p9 g.22:-.46 s7:-2.2 8 f14 19 l5.5 12 f14 s6:2.6 ^5:.7 f14 s7:1.9 6 !o10:-.36 j16 12'
  );
  route(
    47,
    'Sieben Prüfungen. Zwischen den Bögen den Lenker ruhig halten.',
    'Sieben Markierungen ohne Sturz',
    'safe',
    '9 g.1:.21 !k8 s6:1.2 !i10:-3 s9 7 !p9 7 !b10 f15 19 l5.2 !s12 f15 s7:1.7 6 !o10:-.36 j14 12 s6:3.2 g5:-2.5 !j15 13'
  );
  route(
    48,
    'Mit Schwung durch beide Bögen. Auf der letzten Wippe den Absprung dosieren.',
    'Beide Loopings und das Podest ohne Sturz',
    'safe',
    '10 s7:3.1 k7 w6:3.3 g4:-1.5 s10 s7:3.7 k8 f15 20 l5.4 !s14 f14 s6:2.4 p9 s7:-2.4 8 v8 9 f15 21 l5 !s13 f15 s7:3.3 o9:-3.3 j15 s8:-2 11 f15 s6:2.1 u9 s6:3.4 g5:-3.6 !j17 13'
  );
  // Platin: tested Starter 125 time + 6%, rounded up to a tenth.
  courses.par = [
    10.1, 16.4, 14.5, 19.8, 16.6, 21.8, 16.9, 16.1, 17.3, 21.2, 22.6, 29.4, 16.0, 17.1, 17.6, 17.9, 21.4,
    27.1, 16.1, 17.5, 16.3, 18.1, 19.7, 28.8, 16.1, 18.7, 18.8, 22.0, 27.8, 28.8, 14.1, 16.2, 23.5, 22.1,
    18.4, 30.0, 19.1, 18.7, 18.4, 21.8, 25.3, 31.9, 17.5, 24.4, 22.3, 24.8, 26.1, 37.3,
  ];
  if (typeof module !== 'undefined') module.exports = courses;
  else root.TrialCourses = courses;
})(globalThis);
