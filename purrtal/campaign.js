// Persistent campaign state and the optional equipment room.
((root) => {
  'use strict';
  const chapters = [
    'Keramikhalle',
    'Waschküche',
    'Küchendienst',
    'Luftpost',
    'Lichtarchiv',
    'Nachtschicht',
  ];
  const total = chapters.length * 6;
  const list = (a) =>
    Array.isArray(a) ? [...new Set(a.filter((id) => Number.isInteger(id) && id > 0 && id <= total))] : [];
  function restore(saved = {}) {
    const p = { current: 1, unlocked: 1, best: {}, night: 0, streak: null, daily: null, ...saved };
    p.won = list(p.won);
    p.paper = list(p.paper);
    if (!p.best || typeof p.best !== 'object') p.best = {};
    const within = (value) => Math.max(1, Math.min(total, Math.floor(value) || 1));
    p.unlocked = within(p.unlocked);
    p.current = within(p.current);
    if (p.won.includes(18) && p.unlocked <= 18) {
      p.unlocked = 19;
      if (p.justFinished || p.current === 18) p.current = 19;
      p.justFinished = false;
    }
    // Finish the active 18-room shuffle before switching a saved night to the larger pool.
    if (p.streak && p.streak.expansionAt == null)
      p.streak.expansionAt = 18 * (1 + Math.floor(p.streak.round / 18));
    return p;
  }
  const receipts = [
    'Zweiter Frühstücksteller',
    'Zwei linke Pfoten',
    'Dosenpfand',
    'Kosten für Tischkante',
    'Wäsche ohne Garantie',
    'Zuschlag für Nachschlag',
    'Luftpost',
    'Vier Flugsocken',
    'Doppelte Buchung',
    'Mikrofon mit Fell',
    'Anrufbeantworter',
    'Schonwaschgang',
    'Schallschutz für Martin',
    'Klarspüler',
    'Nachtzuschlag',
    'Miete für Arbeitsplatte',
    'Dosenöffner',
    'Verpackung gratis',
    'Porto für vier Pfoten',
    'Fensterplatz',
    'Zwei Zwischenstopps',
    'Zerbrechlich · mit Fisch',
    'Luftloch',
    'Expresszuschlag',
    'Ersatzbirne',
    'Knick in der Optik',
    'Sechs Meter Licht',
    'Doppelbelichtung',
    'Lesebrille für Ted',
    'Archivgebühr',
    'Ladestrom',
    'Ein zweiter Kater',
    'Reihenfolge korrigiert',
    'Pfand für ein Echo',
    'Überstunden',
    'Karton ohne Inhalt',
  ];
  // Players can try the new systems immediately, without changing campaign progress.
  const workshop = {
    id: 0,
    workshop: true,
    sandbox: true,
    name: 'Maschinenprobe',
    objective: 'Teste Luftdüse, Licht und Echo-Ted. Die Tür führt zurück.',
    hint: 'Lauf auf den mintgrünen Pfeil. Auf der violetten Waage hinterlässt ein Miau einen zweiten Ted.',
    solution:
      'Setze I dort, wo das Licht auf die weisse Stirnwand trifft. Setze II gegenüber dem runden Empfänger an der Seitenwand. Die Düse trägt dich zur Waage. Miaue dort und geh ein paar Schritte zur Seite.',
    spawn: [0, 0, 6.4, 0, -0.08],
    exit: [4.7, 0, 6.75],
    boxes: [],
    ears: [],
    pit: [],
    cans: [[2, 0, 4.1]],
    panels: [
      [-1.55, 1.75, -8, '+z', 5.4, 3.5],
      [-6, 1.3, -3.1, '+x', 2.2, 2.6],
      [6, 1.7, 2.16, '-x', 4.26, 3.4],
    ],
    jets: [[0, 0, 3.4, 0, 7.6, -5.14]],
    pads: [[0, 0, -3.06]],
    echo: true,
    echoPads: [0],
    beams: [{ from: [-1.55, 1.13, 7.88], dir: '-z', target: [5.88, 1.13, -3.1], normal: '-x' }],
  };
  root.PurrCampaign = { chapters, total, receipts, workshop, restore };
})(window);
