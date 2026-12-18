import { active, clamp, dist } from './campaign.js';

const postures = [
  ['standing', 'Stehend, antippen zum Ducken, halten zum Hinlegen'],
  ['kneeling', 'Geduckt, antippen zum Aufstehen, halten zum Hinlegen'],
  ['prone', 'Liegend, antippen oder halten zum Aufstehen'],
];

function symbol(button, name, label) {
  if (button.dataset.symbol !== name) {
    button.dataset.symbol = name;
    button.querySelector('use').setAttribute('href', '#' + name);
  }
  if (button.ariaLabel !== label) button.setAttribute('aria-label', label);
}

function actionIcon(text) {
  if (!text) return 'fist';
  if (/verlassen|aussteigen/i.test(text)) return 'leave';
  if (/helfen|verbinden|Verband|Sanität/i.test(text) && !/Kabel|Leitung/.test(text)) return 'assist';
  if (/Tür|Tor |Riegel|entriegeln/i.test(text)) return 'openDoor';
  if (/bemannen|bedienen|Geschütz|Browning|Flak|MG 42/i.test(text)) return 'operate';
  if (/aufnehmen|einpacken|einstecken|Waffe wählen/i.test(text)) return 'collect';
  if (/Funk|Sender|melden|Telefon/i.test(text)) return 'radioCall';
  return 'interact';
}

// Chapter 11's alternative is a local decision, unlike a route chosen on the march.
export function choiceLabel(s, near) {
  if (s.movie || s.transition || s.drag || s.mount || s.activity || s.finished) return '';
  const q = active(s);
  if (q.choice) return s.detour === q.choice.id ? q.choice.main : q.choice.detour;
  return s.ch === 11 && s.step === 4 && dist(s.p, q) < 2.85 && near?.text === q.action
    ? 'Munitionswagen'
    : '';
}

// Each control owns one pointer, including the look surface. No synthetic click
// handlers on these buttons: a touch may emit both pointerup and click.
export function touchControls(g, input, action, look) {
  const panel = document.getElementById('touch'),
    stick = document.getElementById('stick'),
    canvas = document.getElementById('world'),
    buttons = Object.fromEntries([...panel.querySelectorAll('button')].map((b) => [b.dataset.code, b])),
    owners = new Map();
  for (const svg of panel.querySelectorAll('button svg')) svg.setAttribute('aria-hidden', 'true');
  let offered, sprint = false;
  const walking = (s) => !s.movie && !s.transition && !s.mount && !s.drag;
  function posture(s) {
    symbol(buttons.KeyC, ...postures[s.p.stance]);
    if (buttons.Space.disabled !== !!s.p.stance) buttons.Space.disabled = !!s.p.stance;
  }
  function refresh(near) {
    const s = g.s, choice = choiceLabel(s, near);
    const foot = walking(s), busy = !!(s.movie || s.transition || s.drag);
    if (!offered || s !== offered.s || s.ch !== offered.ch || s.step !== offered.step ||
        s.detour !== offered.detour || near?.text !== offered.text || near?.key !== offered.key ||
        choice !== offered.choice || s.movie !== offered.movie || busy !== offered.busy || foot !== offered.foot) {
      offered = {
        s, ch: s.ch, step: s.step, detour: s.detour, text: near?.text, key: near?.key,
        choice, movie: s.movie, busy, foot,
      };
      if (busy || !foot && !stick.hidden) reset();
      stick.hidden = !foot;
      for (const name of ['KeyC', 'Space', 'Digit0', 'KeyG']) buttons[name].hidden = !foot;
      for (const name of ['Aim', 'Fire', 'KeyR']) buttons[name].hidden = busy;
      buttons.Tab.hidden = !!s.movie;
      buttons.KeyQ.hidden = !choice;
      if (choice) buttons.KeyQ.setAttribute('aria-label', 'Alternative wählen · ' + choice);
      buttons.Context.hidden = busy || (!foot && !near);
      symbol(buttons.Context, actionIcon(near?.text), near?.text || 'Nahkampf');
    }
    posture(s);
    stick.classList.toggle('sprinting', sprint && s.p.sprint > .24 && !input.fire && !input.aim && !s.p.stance);
    if (buttons.Aim.classList.contains('active') !== input.aim) {
      buttons.Aim.classList.toggle('active', input.aim);
      buttons.Aim.setAttribute('aria-pressed', String(input.aim));
    }
  }
  function use(code) {
    const s = g.s, a = offered;
    if (!a || s !== a.s || s.ch !== a.ch || s.step !== a.step || s.detour !== a.detour ||
        s.transition || s.movie || s.drag || s.finished) return;
    const near = g.mission.nearby();
    if (code === 'KeyQ') {
      if (a.choice && a.choice === choiceLabel(s, near)) g.mission.alternate();
    } else if (near?.text === a.text && near?.key === a.key) {
      if (near) near.run();
      else if (!s.mount) g.combat.fire(true);
    }
    if (g.playing) refresh(g.mission.nearby());
  }
  function changeStance(owner, long) {
    const s = g.s;
    if (owner.changed || !g.playing || !walking(s) || s !== owner.s) return;
    owner.changed = true;
    const p = s.p;
    p.stance = long ? (p.stance === 2 ? 0 : 2) : p.stance ? 0 : 1;
    posture(s);
  }
  function pad(e) {
    const rect = stick.getBoundingClientRect(), radius = rect.width * 0.37,
      x = (e.clientX - rect.left - rect.width / 2) / radius,
      z = (e.clientY - rect.top - rect.height / 2) / radius,
      length = Math.hypot(x, z), strength = clamp((length - 0.15) / 0.85);
    input.dx = x * strength / (length || 1);
    input.dz = z * strength / (length || 1);
    sprint = length >= (sprint ? 0.81 : 0.9) && -z >= length * 0.72;
    stick.firstElementChild.style.transform = 'translate(' + input.dx * radius + 'px,' + input.dz * radius + 'px)';
  }
  function finish(node, owner, up) {
    owners.delete(node);
    clearTimeout(owner.timer);
    if (node === stick) {
      input.dx = input.dz = 0;
      sprint = false;
      stick.classList.remove('sprinting');
      stick.firstElementChild.style.transform = '';
    }
    if (node === buttons.Fire) input.fire = false;
    if (node === buttons.KeyC && up) changeStance(owner, up.timeStamp - owner.start >= 400);
    if (node.hasPointerCapture(owner.id)) node.releasePointerCapture(owner.id);
  }
  function reset() {
    for (const [node, owner] of owners) finish(node, owner);
    input.fire = input.aim = false;
    buttons.Aim.classList.remove('active');
    buttons.Aim.setAttribute('aria-pressed', 'false');
  }
  for (const node of [stick, canvas, ...Object.values(buttons)]) {
    node.addEventListener('pointerdown', (e) => {
      if (!g.playing || node.hidden || node.disabled || (node === canvas && e.pointerType !== 'touch')) return;
      e.preventDefault();
      if (owners.has(node)) return;
      const owner = { id: e.pointerId, x: e.clientX, y: e.clientY, s: g.s, start: e.timeStamp };
      node.setPointerCapture(owner.id);
      owners.set(node, owner);
      if (node === canvas) return;
      if (node === stick) return pad(e);
      const code = node.dataset.code;
      if (code === 'KeyC') owner.timer = setTimeout(() => changeStance(owner, true), 400);
      else if (code === 'Context' || code === 'KeyQ') use(code);
      else action(code);
    });
    if (node === canvas || node === stick) node.addEventListener('pointermove', (e) => {
      const owner = owners.get(node);
      if (owner?.id !== e.pointerId || !g.playing) return;
      if (node === stick) return pad(e);
      look(e.clientX - owner.x, e.clientY - owner.y);
      owner.x = e.clientX;
      owner.y = e.clientY;
    });
    for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) {
      node.addEventListener(type, (e) => {
        const owner = owners.get(node);
        if (owner?.id === e.pointerId) finish(node, owner, type === 'pointerup' && e);
      });
    }
  }
  return { reset, refresh, get sprint() { return sprint; } };
}
