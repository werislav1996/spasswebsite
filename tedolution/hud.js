import { names } from './mission.js';
import { weapons, enemies } from './combat.js';
const $ = (id) => document.getElementById(id),
  clamp = (x, a, b) => Math.max(a, Math.min(b, x)),
  pct = (v) => clamp(v * 100, 0, 100).toFixed(1) + '%';
function html(id, s) {
  const e = $(id);
  if (e.cache !== s) {
    e.innerHTML = s;
    e.cache = s;
  }
}
const pads = { E: '↑', F: 'B', Q: 'LB', C: 'Zurück', R: 'X', Leertaste: 'A', G: 'RB', H: '↓' };
export function hud(view, options, control) {
  let damage = 0,
    hit = 0,
    hint = 0,
    marks = [];
  function event(e, p) {
    if (e.type === 'hit') {
      if (e.unit === p) {
        damage = 0.8;
        $('direction').style.transform =
          'rotate(' + (Math.atan2(e.target.x - p.x, p.z - e.target.z) + p.yaw) + 'rad)';
      } else if (e.target === p) {
        hit = e.broken ? 0.29 : e.melee ? 0.19 : 0.16;
        $('cross').dataset.surface = e.broken ? 'broken' : e.material || '';
        if (options.damage) marks.push({ ...e, life: 0.61 });
      }
    }
  }
  function tip(text, duration = 4) {
    $('hint').textContent = text;
    hint = duration;
  }
  function draw(sim, m, dt) {
    const p = sim.player,
      b = m.boss,
      gun = weapons[p.weapon],
      device = control.device;
    const key = (s) => (device === 'touch' ? '' : (device === 'pad' ? pads[s] : s) + ' · ');
    damage = Math.max(0, damage - dt * 1.92);
    hit = Math.max(0, hit - dt);
    hint -= dt;
    if (hint < 0) $('hint').textContent = '';
    $('damageFlash').style.opacity = damage;
    $('direction').style.opacity = damage * 2;
    const reticle = view.reticle;
    $('cross').style.left = reticle.x + '%';
    $('cross').style.top = reticle.y + '%';
    $('cross').classList.toggle('hit', !!hit);
    $('cross').style.setProperty('--gap', (p.aim ? 12 : 21) + p.fire * 16 + Math.min(6, p.speed) + 'px');
    html('health', String(Math.ceil(p.hp)));
    $('hp').firstChild.style.width = pct(p.hp / 100);
    for (let i = 0; i < 3; i++) $('armour').children[i].style.setProperty('--pct', pct(p.armor - i));
    html('special', key('C') + (p.specialCD ? Math.ceil(p.specialCD) + ' s' : 'IMPULS'));
    html(
      'chapter',
      m.wave ? 'Horde · ' + names[m.chapter] : '0' + (m.chapter + 1) + ' / 07 &nbsp; ' + names[m.chapter]
    );
    html('objective', m.title || m.current.title);
    html(
      'boss',
      b
        ? b.spec.name.toUpperCase() +
            ' · ' +
            ['', 'I', 'II', 'III'][b.phase] +
            '<div class="meter"><i style="width:' +
            pct(b.hp / b.maxHp) +
            '"></i></div>'
        : ''
    );
    html(
      'squad',
      sim.squad
        .slice(1)
        .map(
          (a) =>
            a.kind.toUpperCase() +
            ' &nbsp;' +
            (a.dead ? '✚' : '◆'.repeat(Math.ceil(a.armor))) +
            '<i style="--hp:' +
            pct(a.hp / a.maxHp) +
            '"></i>'
        )
        .join('')
    );
    html(
      'weapon',
      '<strong>' +
        gun.name.toUpperCase() +
        '</strong><br>' +
        (p.weapon >= 12
          ? 'KOMBO ' + (p.combo + 1)
          : gun.heat
            ? '<b>' + Math.floor(p.heat * 100) + '%</b> ' + (p.overheated ? 'KÜHLUNG' : 'HITZE')
            : '<b>' + p.ammo + '</b> / ' + p.reserve) +
        '<br>' +
        key('G') +
        '◈ ' +
        p.grenades +
        ' &nbsp; ' +
        key('H') +
        '✚ ' +
        p.medkits
    );
    const action = p.context || m.context;
    html(
      'prompts',
      action
        ? key('E') + action
        : p.reload
          ? 'Nachladen · ' + Math.floor(p.reload * 100) + ' %'
          : p.charge
            ? 'Ladung · ' + Math.ceil(p.charge * 100) + ' %'
            : p.counter
              ? '↯ ' + key('F') + 'Konter'
              : ''
    );
    $('touch').querySelector('[data-action=interact]').hidden = !action;
    let tags = '',
      warn = null;
    function mark(a, y, text, cls = '', edge = false) {
      const q = view.project(a.x, y, a.z);
      if (q.behind || q.x < 4 || q.x > 96 || q.y < 6 || q.y > 94) {
        if (!edge) return;
        const X = a.x - p.x,
          Z = a.z - p.z,
          angle = Math.atan2(X, -Z) + control.yaw;
        q.x = 50 + 43 * Math.sin(angle);
        q.y = 50 - 32 * Math.cos(angle);
        text = '<b style="display:inline-block;transform:rotate(' + angle + 'rad)">↑</b> ' + text;
      }
      tags +=
        '<span class="' +
        cls +
        '" style="left:' +
        q.x.toFixed(1) +
        '%;top:' +
        q.y.toFixed(1) +
        '%">' +
        text +
        '</span>';
    }
    if (options.markers && !p.aim)
      for (const item of m.loot.items) {
        const dist = Math.hypot(item.x - p.x, item.z - p.z);
        if (dist > 2.45 && dist < (item.where ? 22 : 10))
          mark(item, item.y + 1.35, (item.where ? item.where + ' · ' : '') + item.name, 'friend');
      }
    if (options.markers && m.marker && !m.context) {
      const a = m.marker;
      mark(
        a,
        (a.y ?? sim.ground(a.x, a.z)) + (a.height || 1.5) + 0.7,
        '◇ ' + Math.round(Math.hypot(p.x - a.x, p.z - a.z)) + ' m',
        '',
        true
      );
    }
    for (const a of sim.units)
      if (a !== p) {
        if (a.dead && a.team === 'ted') mark(a, a.y + 1, '✚ ' + a.kind.toUpperCase(), 'friend', true);
        else if (!a.dead && a.warning && a.telegraph && a.target === p.id) {
          mark(a, a.y + a.height + 0.3, a.heavy ? '✷' : '◯', 'hostile', true);
          if (!warn || a.heavy) warn = a;
        } else if (!a.dead && a.spec && (a.marked || a.id === p.contextId || a.weak))
          mark(a, a.height + a.y + 0.15, a.id === p.contextId ? '◆' : a.weak ? '◎' : '⌖', 'hostile');
      }
    html(
      'warning',
      warn ? (warn.heavy ? '✷ ' + key('Leertaste') + 'Ausweichen' : '◯ ' + key('Q') + 'Parieren') : ''
    );
    marks = marks.filter((a) => (a.life -= dt) > 0);
    for (const a of marks) mark(a, a.y + 1 - a.life, Math.round(a.damage), a.critical ? 'hostile' : '');
    html('marks', tags);
  }
  function clear() {
    hit = hint = damage = 0;
    marks = [];
    $('hint').textContent = '';
  }
  return { event, tip, draw, clear };
}
