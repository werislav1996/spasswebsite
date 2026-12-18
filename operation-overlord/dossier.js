import { chapters, chapterNumber, order } from './campaign.js';

// Indexed by stable save ID, displayed in campaign order.
export const files = [
  [
    'Auf See',
    'Vom Wasser aus ist nur die Böschung zu erkennen. Behalte Ted im Blick, bis die Rampe fällt.',
    'Owen hielt seine Gurte hoch wie einen Sonntagsanzug. Ich habe mich dabei ertappt, dass ich auf seine Hände sah. Sie zitterten genau wie meine.',
  ],
  [
    'Easy Red',
    'Links führen Sandsäcke und Trichter zum Wrack, rechts Beton und eine Mulde zum Wall. Schalte die MGs über deiner Route aus oder gib dem Trupp Deckung.',
    'Vom Boot aus sah der Strand schmal aus. Jetzt messe ich ihn in Atemzügen zwischen zwei Sperren.',
  ],
  [
    'Am Kieswall',
    'Cole ruft die Pioniere. Halte ihnen den Zugang frei. Östlich beim Sanitäter liegt Baker. Ob du zu ihm gehst, entscheidest du.',
    'Auf dem Kies lagen unsere Sachen durcheinander. In einer leeren Patronentasche fand ich einen trockenen Bleistift.',
  ],
  [
    'Westhang',
    'Folge der Leitung durch den Graben. Sichere die Karte und öffne dem Trupp den Weg zur Scharte.',
    'Der Graben roch nach nasser Erde. Unter der Betondecke klangen unsere Schritte, als käme uns jemand entgegen.',
  ],
  [
    'Posten Linde',
    'Halte die Scharte. Cole ruft die Schiffe, Owen bringt Gurte und übernimmt das MG, wenn du absteigst.',
    'Eine Kerbe für jeden Gurt, sagt Owen. Auf dem Balken sind schon welche. Niemand weiss, wer sie gemacht hat.',
  ],
  [
    'Küstenbatterie',
    'Decke Cole und Mason. Wähle das erste Geschütz, der Trupp übernimmt das andere. Halte die Flieger von den drei Lastwagen fern.',
    'Vor jedem Schuss zitterte der Zeiger über der Tür. Ich wollte den Augenblick hören, in dem er damit aufhört.',
  ],
  [
    'Strasse nach Sainte-Luce',
    'Dreh die Browning nach hinten. Stoppe die Verfolger, bevor der Begleitwagen brennt. Achte in den Kurven auf die Hecken.',
    'Mason pfeift in jeder Linkskurve. Rechts hält er die Luft an. Ich fürchte, jetzt kenne ich das ganze Lied.',
  ],
  [
    'Kirchplatz',
    'Befreie Linde und decke den Funker. Schau vom Kirchturm nach Norden zur Brücke. Warte an der Gasse auf die Familie.',
    'In der Backstube stand noch ein Blech auf dem Tisch. Die kleinen Fingerabdrücke im Mehl führen zur Kellertür.',
  ],
  [
    'Südlicher Brückenkopf',
    'Cole ruft den Wagen, wenn du am Browning bleibst. Unterdrücke das MG links am Nordufer, damit der Fahrer weiterkommt.',
    'Ich habe die Entfernung bis zum anderen Ufer abgeschritten. Cole hat mich gefragt, ob das Zählen hilft. Ich glaube schon.',
  ],
  [
    'Das Landgut',
    'Schütze die Zufahrt der Shermans. Halte den feindlichen Turm im Visier oder setze ihn mit einer Rakete ausser Gefecht.',
    'Im Obstfeld liegt schon Licht auf den oberen Ästen. Ted hat mir einen Platz auf der niedrigen Mauer freigehalten.',
  ],
  [
    'Güterbahnhof',
    'Meide die Wachen und den Lichtkegel. Der Westmast lässt sich lautlos abschalten. Decke den Trupp am Waggon und stoppe den Zug.',
    'Von der Brücke aus wirkten die Schienen silbern. Jetzt höre ich sie nur noch. Der Zug ist näher, als wir dachten.',
  ],
  [
    'Mühle und Deich',
    'Sichere die Reparatur. Wähle am Verteiler Sanitäter oder Munition. Dränge Angreifer vom Mast, damit alle fünf Funksprüche durchkommen.',
    'Das Papier wellt sich unter meiner Hand. Zwischen zwei Donnerschlägen kann ich im Hörer das Klicken vom anderen Ende der Leitung hören.',
  ],
];
export function journal(s) {
  if (!s) return '<p>Mit der ersten Überfahrt beginnt Martins Tagebuch.</p>';
  const seen = s.journal || [s.ch];
  return order
    .filter((i) => seen.includes(i))
    .reverse()
    .map((i) => {
      let entry = files[i][2];
      if (i === 1 && s.rescued.miller) entry += ' Evans hat Miller aus dem Feuer geholt.';
      if (i === 2 && s.choices?.supply)
        entry += s.choices.supply === 'other'
          ? ' Am Wall steckte mir der Sanitäter seinen letzten Verband zu.'
          : ' Owen und ich haben die Kiste vom offenen Strand geholt.';
      if (i === 3 && s.choices?.radio)
        entry += s.choices.radio === 'other'
          ? ' Wir meldeten uns über den Feldsender. Der Gang hinter uns war noch unsicher.'
          : ' Beim Funkposten lag noch ein voller Gurt für Owen.';
      if (i === 10 && s.choices?.light)
        entry += s.choices.light === 'other'
          ? ' Der Verteiler knallte. Dann hörten wir die Stiefel der Patrouille.'
          : ' Am Westmast konnte ich den Scheinwerfer von Hand ausschalten.';
      if (i === 2 && s.rescued.baker)
        entry += ' Baker läuft wieder. Der eine Stiefel hat jetzt zwei Schnürsenkel.';
      if (i === 4 && s.delivery) entry += ' Drei Kerben sind von uns.';
      if (i === 5 && s.choices?.battery)
        entry += s.choices.battery === 'other' ? ' Ich nahm das Ostgeschütz. Vom anderen Ende der Batterie hörte ich unsere Pioniere.'
          : ' Am Westgeschütz klebte noch Öl an meinen Händen, als die Flieger kamen.';
      if (i === 5 && s.flags.convoySaved)
        entry += s.flags.convoySaved === 1 ? ' Von den drei Lastwagen kam einer durch.' :
          s.flags.convoySaved === 2 ? ' Zwei der drei Lastwagen kamen durch.' : ' Alle drei Lastwagen kamen durch.';
      if (i === 6 && s.flags.convoyDelivered)
        entry += ' Vor dem Ortsschild war der zweite Wagen immer noch hinter uns.';
      if (i === 7 && s.flags.spottedBridge)
        entry += ' Vom Glockenturm aus konnte ich die Pfeiler der Brücke zählen.';
      if (i === 9 && s.flags.tankStop)
        entry += s.flags.tankStop === 'direct' ? ' Die Rakete traf, noch bevor Cole die Koordinaten durchgeben konnte.'
          : ' Für die Shermans war der rote Leuchtpunkt deutlich genug.';
      if (i === 7 && s.rescued.family)
        entry += ' Im Pfarrhof hat uns das kleine Mädchen die Tür aufgehalten.';
      if (i === 8 && s.flags.evacPinned)
        entry += ' Auf der Brücke hat der Fahrer gebremst. Das MG kam vom linken Ufer.';
      if (i === 8 && (s.flags.evacSafe || (s.bridgeCall && s.ch !== 8)))
        entry += ' Erst als der Motor hinter uns verstummte, habe ich aufgehört zu zählen.';
      if (i === 10 && s.rescued.waggon) entry += ' Das Klopfen hat aufgehört. Jetzt höre ich Stimmen.';
      if (i === 11 && s.flags.power)
        entry +=
          s.flags.power === 'aid'
            ? ' Ich habe die Sanitäter gerufen.'
            : ' Ich habe mich für die Munitionskiste entschieden.';
      return (
        '<article class="entry"><h4>' +
        chapterNumber(i) +
        ' · ' +
        files[i][0] +
        '</h4><p>' +
        entry +
        '</p></article>'
      );
    })
    .join('');
}
export function dossier(i) {
  const [place, notes] = files[i];
  return (
    '<div class="dossier"><figure><img src="stills/' +
    i +
    '.jpg" alt="Spielszene aus ' +
    chapters[i].name +
    '"><figcaption>' +
    place +
    '</figcaption></figure><p>' +
    notes +
    '</p></div>'
  );
}

// Stylised operations overlay. The schematic coast is a visual index, not a scale survey.
export function operationsMap(canvas) {
  const c = canvas.getContext('2d');
  let last = -Infinity;
  return (t) => {
    if (t >= last && t - last < 50) return;
    last = t;
    c.clearRect(0, 0, 820, 490);
    c.fillStyle = '#0c1c20a6';
    c.fillRect(0, 0, 820, 490);
    c.strokeStyle = '#e0d9ae36';
    c.lineWidth = 1;
    c.beginPath();
    for (let i = 0; i <= 820; i += 41) {
      c.moveTo(i, 0);
      c.lineTo(i, 490);
      c.moveTo(0, i);
      c.lineTo(820, i);
    }
    c.stroke();
    const coast = new Path2D('M-2 151 Q108 206 177 203 T345 235 Q430 241 524 287 T680 302 L827 348');
    c.lineWidth = 3;
    c.strokeStyle = '#e4d4a5';
    c.stroke(coast);
    coast.lineTo(822, 492);
    coast.lineTo(-2, 492);
    coast.closePath();
    c.fillStyle = '#bba77940';
    c.fill(coast);
    c.save();
    c.clip(coast);
    c.strokeStyle = '#dece915c';
    c.lineWidth = 1.2;
    for (let i = 0; i < 15; i++) {
      c.beginPath();
      c.ellipse(434, 508, 434 + i * 17, 75 + 12 * i, 0.22, 0, Math.PI * 2);
      c.stroke();
    }
    c.strokeStyle = '#e8dec6a8';
    c.lineWidth = 3;
    c.stroke(
      new Path2D(
        'M-10 321 L140 285 L220 308 L331 358 L520 370 L633 421 L824 376 M140 285 L134 194 M331 358 L316 304 L358 230 M633 421 L574 374 L614 293 M331 358 L301 500 M633 421 L681 503'
      )
    );
    c.restore();
    c.fillStyle = '#eee1b9';
    c.font = 'bold 21px monospace';
    for (const [label, x, y] of [
      ['VIERVILLE', 57, 314],
      ['ST-LAURENT', 248, 393],
      ['COLLEVILLE', 580, 458],
      ['FOX GREEN', 644, 282],
      ['EASY RED', 395, 219],
    ])
      c.fillText(label, x, y);
    c.font = 'bold 24px monospace';
    c.fillText('OMAHA  /  06 JUN 44', 26, 44);
    c.font = '20px monospace';
    c.fillText('N ↑', 748, 44);
    for (const [x, y] of [
      [134, 191],
      [318, 219],
      [453, 252],
      [594, 291],
      [714, 309],
    ]) {
      const u = (t * 0.00014 + x * 0.011) % 1;
      c.strokeStyle = x === 453 ? '#ffc66c' : '#dfdbbfaa';
      c.lineWidth = x === 453 ? 5 : 3;
      c.setLineDash([13, 8]);
      c.lineDashOffset = -u * 63;
      c.beginPath();
      c.moveTo(x + 54, 65);
      c.lineTo(x, y);
      c.stroke();
      c.setLineDash([]);
      c.beginPath();
      c.moveTo(x - 8, y - 20);
      c.lineTo(x, y);
      c.lineTo(x + 17, y - 13);
      c.stroke();
    }
    c.strokeStyle = '#ffc66c';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(453, 252, 21 + 6 * Math.sin(t * 0.002), 0, 7);
    c.stroke();
  };
}
