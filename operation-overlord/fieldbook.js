import {
  chapters,
  chapterNumber,
  difficulty,
  read,
  store,
  slotKey,
  selectedSlot,
  timeLabel,
} from './campaign.js';
import { awardNames, equip } from './operations.js';
import { weapons } from './weapons.js';
const $ = (id) => document.getElementById(id);
const commands = {
  KeyW: 'Vorwärts',
  KeyS: 'Zurück',
  KeyA: 'Links',
  KeyD: 'Rechts',
  KeyE: 'Aktion',
  KeyR: 'Nachladen',
  KeyG: 'Granate',
  KeyF: 'Nahkampf',
  Space: 'Springen',
  KeyC: 'Ducken',
  KeyX: 'Hinlegen',
  ShiftLeft: 'Sprint',
  Digit1: 'Primärwaffe',
  Digit2: 'Zweitwaffe',
  KeyQ: 'Zweite Entscheidung',
};
export function keyName(g, action) {
  const code = Object.keys(g.opts.bindings).find((k) => g.opts.bindings[k] === action) || action;
  return code
    .replace(/^Key|^Digit/, '')
    .replace('ShiftLeft', 'Shift')
    .replace('Space', 'Leertaste');
}
export function fieldbook(g, panel, close, settings) {
  function bindings() {
    panel(
      'Tastenbelegung',
      '<p>Aktion wählen und eine Buchstaben- oder Zifferntaste, Leertaste oder linke Umschalttaste drücken. Belegte Tasten werden getauscht.</p>' +
        Object.entries(commands)
          .map(
            ([key, label]) =>
              '<button class="row bind" data-key="' +
              key +
              '">' +
              label +
              '<span>' +
              keyName(g, key) +
              '</span></button>'
          )
          .join(''),
      [
        ['Zurück', settings],
        [
          'Standard wiederherstellen',
          () => {
            g.opts.bindings = {};
            store(g.opts, 'overlord.opts');
            bindings();
          },
          'row',
        ],
      ],
      settings
    );
    for (const b of document.querySelectorAll('.bind'))
      b.onclick = () => {
        b.focus();
        b.lastChild.textContent = 'Taste drücken …';
        b.onblur = () => {
          b.onkeydown = null;
          b.lastChild.textContent = keyName(g, b.dataset.key);
        };
        b.onkeydown = (e) => {
          if (!/^(Key[A-Z]|Digit[0-9]|ShiftLeft|Space)$/.test(e.code) || e.repeat) return;
          e.preventDefault();
          const map = g.opts.bindings,
            action = b.dataset.key;
          const prev = Object.keys(map).find((k) => map[k] === action) || action;
          map[prev] = map[e.code] || e.code;
          map[e.code] = action;
          store(g.opts, 'overlord.opts');
          bindings();
        };
      };
  }
  function updateSlots() {
    const slot = selectedSlot(),
      s = read();
    $('slots').textContent = 'Einsatzbuch · Platz ' + slot;
    $('continue').disabled = !s;
    $('continue').textContent = s
      ? 'Fortsetzen · ' + chapterNumber(s.ch) + ' / ' + timeLabel(s.t)
      : 'Fortsetzen';
  }
  function slots() {
    const earned = read('overlord.awards') || [];
    panel(
      'Einsatzbuch',
      '<p>Wähle den Speicherplatz für „Neue Kampagne“ und „Fortsetzen“.</p><div id="slotsList"></div><h4>Auszeichnungen · ' +
        earned.length +
        ' / ' +
        Object.keys(awardNames).length +
        '</h4><div class="medals">' +
        Object.entries(awardNames)
          .map(
            ([a, label]) =>
              '<span class="' +
              (earned.includes(a) ? 'won' : '') +
              '">' +
              (earned.includes(a) ? '★' : '☆') +
              ' ' +
              label +
              '</span>'
          )
          .join('') +
        '</div>',
      [['Zurück', close]]
    );
    for (const n of [1, 2, 3]) {
      const s = read(slotKey(n)),
        b = document.createElement('button');
      b.className = 'row' + (n === selectedSlot() ? ' active' : '');
      b.textContent =
        (n === selectedSlot() ? '✓ ' : '') +
        'Platz ' +
        n +
        '   ·   ' +
        (s ? chapters[s.ch].name + '   /   ' + timeLabel(s.t) : 'Frei');
      b.onclick = () => {
        store(n, 'overlord.slot');
        updateSlots();
        close();
      };
      $('slotsList').append(b);
    }
  }
  const options = Object.values(weapons)
    .map((k) => '<option value="' + k.id + '">' + k.name + '</option>')
    .join('');
  function rack() {
    g.stop();
    panel(
      'Waffenständer',
      '<p>Wähle eine Waffe für den Schiessstand. Granaten wirfst du mit ' +
        (g.touch ? 'dem Granatensymbol' : keyName(g, 'KeyG')) +
        '.</p><label>Waffe<select id="rangeGun">' +
        options +
        '</select></label>',
      [
        [
          'Ausrüsten',
          () => {
            equip(g.s, $('rangeGun').value);
            g.play();
          },
        ],
        ['Zurück', g.play, 'row'],
      ],
      g.play
    );
    $('rangeGun').value = g.s.p.gear[0].id;
  }
  function drills() {
    panel(
      'Übungsplatz',
      '<p>Dein Kampagnenstand bleibt erhalten.</p><h4>Schiessstand</h4><p>Sechs feste und bewegliche Ziele. Alle 19 Modelle mit unbegrenztem Nachschub. Mit ' +
        (g.touch ? 'dem Aktionsknopf' : keyName(g, 'KeyE')) +
        ' wechselst du die Waffe.</p><label>Waffe<select id="rangeGun">' +
        options +
        '</select></label><button class="action" id="playRange">Schiessstand betreten</button><h4>Letzter Posten</h4><p>Überlebe mit Ted so viele Angriffswellen wie möglich. Rekord · ' +
        (read('overlord.record') || 0) +
        ' Wellen</p><label>Schwierigkeit<select id="survivalLevel">' +
        difficulty.map((d) => '<option>' + d + '</option>').join('') +
        '</select></label><button class="action" id="survive">Überlebenskampf starten</button>'
    );
    $('playRange').onclick = () => g.drill('range', $('rangeGun').value);
    $('survive').onclick = () => g.drill('survival', 'garand', $('survivalLevel').selectedIndex);
  }
  $('slots').onclick = slots;
  $('drills').onclick = drills;
  updateSlots();
  return { bindings, rack, updateSlots };
}
// Diagram of the fictional route in the style of a field order, not a historical facsimile.
export function briefing(i) {
  const canvas = $('brief'),
    c = canvas.getContext('2d'),
    ch = chapters[i];
  const points = [ch.spawn, ...ch.goals.map((q) => [q.x, q.z])];
  const min = Math.min(...points.map((p) => p[1]), i === 0 ? -100 : Infinity),
    max = Math.max(...points.map((p) => p[1]));
  const x = (z) => 60 + ((max - z) / (max - min || 1)) * 635,
    y = (u) => 103 + u * 1.68;
  c.fillStyle = '#cfc19a';
  c.fillRect(0, 0, 880, 202);
  if (i < 2) {
    c.fillStyle = '#88a6a2';
    c.beginPath();
    c.moveTo(0, 0);
    for (let j = 0; j <= 204; j += 3) c.lineTo(x(0) + Math.sin(j * 0.06) * 5, j);
    c.lineTo(0, 202);
    c.fill();
    c.fillStyle = '#544a33';
    c.font = 'bold 18px monospace';
    c.fillText('EASY RED', x(-9), 45);
    c.fillText('KIESWALL', Math.min(737, x(-89) + 15), 65);
    for (let j = 12; j < 195; j += 19) {
      c.fillRect(x(-89), j, 6, 13);
      c.fillText('×', x(-27) + Math.sin(j) * 8, j);
      c.fillText('×', x(-53) + Math.sin(j) * 8, j + 9);
    }
  } else if (i === 10) {
    c.fillStyle = '#675640';
    c.fillRect(0, y(-12), 880, 3);
    for (let j = 0; j < 880; j += 14) c.fillRect(j, y(-12) - 5, 3, 13);
  } else if (i === 8) {
    c.fillStyle = '#88a6a2';
    c.fillRect(x(-1060), 0, x(-1082) - x(-1060), 202);
    c.fillStyle = '#635943';
    c.fillRect(x(-1059), y(-5), x(-1083) - x(-1059), 16);
  }
  c.strokeStyle = '#756b5040';
  c.lineWidth = 1;
  for (let j = 0; j < 880; j += 27) {
    c.beginPath();
    c.moveTo(j, 0);
    c.lineTo(j, 202);
    c.moveTo(0, j);
    c.lineTo(880, j);
    c.stroke();
  }
  c.strokeStyle = '#52654677';
  c.lineWidth = 2;
  for (let j = 0; j < 12; j++) {
    c.beginPath();
    c.ellipse(295 + Math.sin(j) * 176, 87 + Math.cos(j) * 88, 68 + j * 4, 22 + j * 3, j * 0.6, 0, 7);
    c.stroke();
  }
  // Landmark symbols follow the map projection, including the return to the supply crates.
  c.fillStyle = '#525947';
  c.strokeStyle = '#525947';
  for (let j = 0; j < ch.goals.length; j++) {
    const q = ch.goals[j],
      u = x(q.z),
      v = y(q.x);
    if (i === 3 || i === 4 || i === 5 || i === 7 || i === 9 || i === 11) {
      c.fillRect(u - 15, v - 14, 30, 23);
      c.strokeRect(u - 19, v - 18, 38, 31);
      if (q.mode === 'mg' || q.mode === 'flak') c.fillRect(u, v - 4, 49, 6);
    }
    if (i === 2) {
      c.fillRect(u - 17, v - 9, 34, 18);
      c.strokeRect(u - 22, v - 14, 44, 28);
    }
  }
  if (i === 6) {
    c.lineWidth = 12;
    c.beginPath();
    for (let j = 0; j <= 408; j++) c.lineTo(x(-488 - j), y(Math.sin((j / 408) * Math.PI * 4) * -13));
    c.stroke();
  }
  c.strokeStyle = '#943e29';
  c.lineWidth = 4;
  c.setLineDash([9, 6]);
  c.beginPath();
  for (const [u, v] of points) c.lineTo(x(v), y(u));
  c.stroke();
  c.setLineDash([]);
  for (const [u, v] of points) {
    c.beginPath();
    c.fillStyle = '#783823';
    c.arc(x(v), y(u), 7, 0, 7);
    c.fill();
  }
  c.fillStyle = '#273e38';
  c.font = 'bold 19px monospace';
  c.fillText('N →', 786, 38);
  c.fillText('START', 18, 184);
  c.fillText('ZIEL', Math.min(799, x(points.at(-1)[1]) + 12), 184);
  c.font = 'bold 17px monospace';
  c.fillText('NORMANDIE / 06.1944', 18, 25);
}
