'use strict';
(() => {
  const $ = (id) => document.getElementById(id);
  function escapeText(s) {
    return String(s).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
  }
  const icons = {
    arsenal: 'M1 5h22v3H1zm0 6h22v3H1zm0 6h22v3H1z',
    scan: 'M2 2h7v2H4v5H2zm20 0v7h-2V4h-5V2zM2 22v-7h2v5h5v2zm20 0h-7v-2h5v-5h2zM6 12l6-6 6 6-6 6z',
    secret: 'M1 14h28v5H1zM8 9a5 5 0 1 0 0 10 5 5 0 1 0 0-10M19 14v-4h3v4z',
    play: 'M5 2v20l16-10z',
    flag: 'M3 2h2v20H3zM6 3h7l2 2h7l-3 5 3 5h-8l-2-2H6z',
    skull: 'M8 2h8l5 4v9l-4 2v4h-3v-3h-1v3h-2v-3h-1v3H7v-4l-4-2V6zm-2 7v4h4v-2zm12 0-4 2v2h4z',
    boss: 'M1 3l6 5 5-6 5 6 6-5-3 14H4zm3 16h16v3H4z',
    gun: 'M2 6h18v2h3v3h-9l-2 5H8l-1 4H2l3-9H2zm7 5-1 3h3l1-3z',
    trophy: 'M6 2h12v2h5v4q-1 6-7 6l-3 2v3h5v3H6v-3h5v-3l-3-2Q2 14 1 8V4h5zm0 4H3q0 5 4 6zm12 0-1 6q4-1 4-6z',
    gear: 'M9 1h6l.7 3 2.1 1.2L21 4l3 5-2.5 2v2l2.5 2-3 5-3-1.1-2.3 1.2L15 23H9l-.7-3L6 19l-3 1-3-5 2.5-2v-2L0 9l3-5 3 1 2.3-1zM8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
    back: 'M11 3 0 12l11 9v-6h12V9H11z',
    sound: 'M2 9h5l6-6v18l-6-6H2zm14-3q7 6 0 12l-1-2q4-4 0-8zm3-4q10 10 0 20l-1-2q8-8 0-16z',
    mute: 'M2 9h5l6-6v18l-6-6H2zm14-1 3 3 3-3 1 2-2 2 2 3-1 1-3-3-3 3-1-1 2-3-2-2z',
    full: 'M2 2h8v2H4v6H2zm12 0h8v8h-2V4h-6zM2 14h2v6h6v2H2zm18 0h2v8h-8v-2h6z',
  };
  const icon = (id) =>
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="' + icons[id] + '"/></svg>';
  const paths = [
    'M1 13h29v4H1zM28 15a12 12 0 1 0 24 0 12 12 0 1 0-24 0',
    'M1 2h36v7H18l-4 13H5L9 9H1zm23 10h34v6H40l-4 11h-8l3-11h-7z',
    'M0 12h18V8h41v3H29v2h30v3H24l-4 4h-7L0 25z',
    'M0 8h49v3h11v3H29v9h-9v-9h-5l-3 11H6l3-11H0z',
    'M8 6h32v4h11v3H33l3 12h-7l-3-12h-8l-3 11H8l4-11H8z',
    'M1 8h16V6h5V3h13v3h-5v2h15v3h15v2H32l4 11h-8l-4-10h-5l-4 11H9l2-11H0z',
    'M2 8h9V4h10v4h8v2h29v3H30v2h28v3H30v2h28v2H28v4H12l-2-5H2z',
    'M0 5h6v4h13V4h12v5h21V6h8v15h-8v-2H20l-3 8h-7l2-8H6v3H0z',
    'M0 8h18V4h6v4h29v12H35v5H21v-9h-7l-5 10H3l4-11H0z',
    'M0 11h12l3-5h21l5 5h19v3H31l-6 6h-8l-5 6H6l3-9H0z',
    'M0 6h19l5 3 6-6h10l5 7h13v8H44l-5 6H27l-4-6H13l-5 7H3l2-9H0z',
    'M0 8h18l10-5h27l-5 4-17 3v3h24v3H33v3l17 3 5 4H27l-9-7h-5l-3 7H4l2-10H0z',
    'M0 8h11V2h6v7h3V2h6v7h6l11-5h12l-5 8h9v5h-9l5 8H43l-9-6H15l-5 7H4l3-9H0z',
    'M0 9h11V4h9v4h14a12 12 0 1 1 0 14H13l-4 6H3l3-9H0z',
    'M1 5h12v4h7V1h14v8h6V4h7v4h11v13H47v4h-7v-4H17l-4 6H5l3-8H1z',
    'M2 13h15V8h3v3h38L45 19H20v4h-3v-5H2z',
    'M2 9h5V3h15v6h6v3h27l5 5-5 5H27v4H7v-4H2zm9-3v3h7V6z',
    'M4 8h20l2 2h30v5H25l-2 5h-8l-4 8H2l6-14z',
    'M0 9h21V6h39v4H25v2h20v6H24l-5-3H9l-6 8H0z',
    'M2 4h9v4h10v4h28l9-5v15l-9-5H22v7H5z',
    'M1 10h14V6h-4V2h22v4h-6v4h32v3H30v6H19l-4-5H9l-7 7z',
    'M3 11l7-5h18v3h22V5h8v20h-8v-4H29v3H9l-6-5z',
    'M25 2h10v5a11 11 0 1 1-10 0zM34 2l9 1v3h-9z',
    'M1 8h16l6-5h23l9 5-12 4H24l-4 4h34l-9 6H20l-4-3-4 8H4z',
    'M0 13h16a10 10 0 0 1 20 0h18v8H20l-6 5H5z',
    'M0 4h17l4 2h20v4H19l-3 4H9l-3 8H0l5-12zm22 11h16l4 2h17v4H40l-5 7h-8z',
  ];
  const shortName = (id) =>
    ({
      6: 'Minigun',
      9: 'Laser',
      11: 'Kettenblitz',
      14: 'NVM-15',
      17: 'Revolver',
      20: 'Scharfschütze',
      23: 'Fischli',
      24: 'Burger',
    })[id] || ST.weapons[id].name;
  const gunIcon = (i) => '<svg viewBox="0 0 60 30"><path d="' + paths[i] + '"/></svg>';
  const pad = (n) => String(n).padStart(2, '0'),
    time = (t) => pad((t / 60) | 0) + '∶' + pad((t % 60) | 0);
  function html(id, s) {
    const el = $(id);
    if (el._s !== s) {
      el.innerHTML = s;
      el._s = s;
    }
  }
  function weaponsBar(p) {
    return ST.weapons
      .filter((w) => p.owned[w.id])
      .map((w) => '<span class="' + (w.id === p.weapon ? 'held' : '') + '">' + gunIcon(w.id) + '</span>')
      .join('');
  }
  function hud(g, opt) {
    const p = g.p,
      w = ST.weapons[p.weapon],
      id = w.id;
    $('scope').hidden = !p.zoom;
    $('danger').style.opacity = p.hurt * 2.2;
    if (p.hurt) $('direction').style.transform = 'rotate(' + (p.danger - p.yaw) + 'rad)';
    html('points', '★ <b>' + String(g.score).padStart(7, '0') + '</b>');
    html('counter', icon('skull') + ' ' + g.enemies.length + '　<b>×' + (g.streak > 0 ? g.combo : 0) + '</b>');
    html('mission', ST.objective(g) + (g.wait > 0 ? '　' + Math.ceil(g.wait) + ' s' : ''));
    const boss = g.enemies.find((e) => e.t.boss && e.hp > 0);
    $('boss').hidden = !boss;
    if (boss)
      html(
        'boss',
        boss.t.name + '　 •　 ' + boss.phase + '/3<i style="--hp:' + Math.ceil((boss.hp / boss.max) * 100) + '%"></i>',
      );
    html('health', '<b>✚</b> ' + p.hp + '<br><span>⬟ ' + p.armor + '</span>');
    const free = w.pool < 0 || (p.power[4] && id !== 22) || g.mode === 'lab' || g.demo;
    html(
      'weapon',
      gunIcon(id) +
        '<div>' +
        (innerWidth < 850 ? shortName(id) : w.name) +
        '<small>' +
        (p.swap
          ? 'Waffenwechsel'
          : id === 21
            ? 'Ladung ' + Math.round(p.charge * 100) + ' %'
            : id === 20
              ? p.zoom
                ? '4× · Patronen'
                : 'Rechts · Zoom'
              : id === 6 && p.spin
                ? 'Drehzahl ' + Math.round(p.spin * 100) + ' %'
                : ST.ammo[w.pool] || 'Unbegrenzt') +
        '</small></div><b>' +
        (free ? '∞' : p.ammo[w.pool]) +
        '</b>',
    );
    html(
      'supplies',
      p.ammo
        .slice(0, 7)
        .map(
          (n, i) =>
            '<span title="' + ST.ammo[i] + '"><em>' + ['▮', '▥', '▤', '◆', 'ϟ', '●', '▣'][i] + '</em> ' + n + '</span>',
        )
        .join('') +
        '<em>✈ ' +
        (p.air ? Math.ceil(p.air) : 'F') +
        '</em>',
    );
    html(
      'buffs',
      Object.entries(p.power)
        .map(([k, t]) => ST.powers[k] + ' ' + Math.ceil(t) + ' s')
        .join('<br>'),
    );
    const radio = $('radio');
    radio.hidden = g.talk <= 0;
    if (g.talk > 0 && radio._m !== g.message) {
      radio._m = g.message;
      radio.firstElementChild.src = '../assets/cast/' + g.message.who + '.webp';
      radio.lastElementChild.innerHTML = '<b>' + g.message.who + '</b>　' + g.message.text;
    }
    const ring = [0, 2, 3, 7, 8, 10, 13, 14].includes(id),
      gap = 4 + (id % 4),
      ret = $('cross');
    ret.style.fontSize = opt.cross + 'em';
    html(
      'cross',
      '<svg viewBox="-21 -21 42 42" fill="none" stroke="' +
        (p.hit ? '#ff7e24' : '#fff9ca') +
        '" stroke-width="2.3">' +
        (ring ? '<circle r="' + (8 + (id % 6)) + '" fill="none"/>' : '') +
        '<path transform="rotate(' +
        (id === 11 || id === 12 ? 45 : 0) +
        ')" d="M-' +
        gap +
        ' 0H-17 M' +
        gap +
        ' 0H17 M0 -' +
        gap +
        'V-17 M0 ' +
        gap +
        'V17"/><circle r="1.3"/>' +
        (p.hit ? '<path d="M-17 -17L-8 -8M17 17L8 8M17 -17L8 -8M-17 17L-8 8"/>' : '') +
        '</svg>',
    );
    html('selection', p.select && $('touch').hidden ? weaponsBar(p) : '');
    if (!$('touch').hidden) {
      const air = $('touch').querySelector('[data-key=special]');
      air.textContent = p.air ? Math.ceil(p.air) : '✈';
      air.style.opacity = p.air ? 0.55 : 1;
    }
    const goal = ST.waypoint(g);
    g.guideVisible = ST.guide(g, opt);
    if (goal && g.guideVisible && !goal.t?.boss) {
      const angle = Math.atan2(goal.x - p.x, p.z - goal.z) - p.yaw;
      html(
        'marker',
        '<i style="transform:rotate(' + angle.toFixed(2) + 'rad)">➤</i> ' + Math.ceil(ST.dist(goal, p)) + ' m',
      );
      $('marker').firstChild.style.rotate = '-90deg';
    } else html('marker', '');
    html('toast', g.toast > 0 ? g.notice : '');
    html(
      'request',
      g.map.rooms.some((r) => r.found && r.passage && ST.dist(r, p) < 4.6)
        ? 'E　•　Geheimgang zur Gegenseite'
        : g.map.rooms.some((r) => !r.open && ST.dist(r.door, p) < 4.5)
          ? 'E　•　Pfote auflegen'
          : g.cleared === 3 && ST.dist(g.map.exit, p) < 5
            ? 'E　•　Abzug'
            : '',
    );
    $('demo').hidden = !g.demo;
  }
  function map(g) {
    const rect = (a, c) =>
      '<rect x="' +
      (a.x - a.w / 2) +
      '" y="' +
      (a.z - a.d / 2) +
      '" width="' +
      a.w +
      '" height="' +
      a.d +
      '" fill="' +
      c +
      '"/>';
    const dot = (a, c, r) => '<circle cx="' + a.x + '" cy="' + a.z + '" r="' + r + '" fill="' + c + '"/>';
    const goal = ST.waypoint(g);
    const sluices = g.task?.kind === 'defend' && g.p.z < -92;
    const bounds = sluices
      ? '-60 -258 182 168'
      : g.flight && g.p.z < -135 && g.p.z > -325
        ? '-146 -336 225 210'
        : `-202 ${g.map.centres[2].z - 118} 416 ${219 - g.map.centres[2].z}`;
    return (
      '<svg id="map" viewBox="' +
      bounds +
      '">' +
      g.map.floors
        .filter((a) => a.sluice === undefined || g.defended.includes(a.sluice))
        .map((a) =>
          a.cut
            ? '<path fill="#14606a" transform="translate(' +
              a.x +
              ' ' +
              a.z +
              ')" d="M' +
              (-a.w / 2 + a.cut) +
              ' ' +
              -a.d / 2 +
              'h' +
              (a.w - 2 * a.cut) +
              'l' +
              a.cut +
              ' ' +
              a.cut +
              'v' +
              (a.d - 2 * a.cut) +
              'l-' +
              a.cut +
              ' ' +
              a.cut +
              'h-' +
              (a.w - 2 * a.cut) +
              'l-' +
              a.cut +
              ' -' +
              a.cut +
              'v-' +
              (a.d - 2 * a.cut) +
              'Z"/>'
            : rect(a, a.sluice !== undefined ? '#58af94' : a.bypass ? '#358995' : '#14606a'),
        )
        .join('') +
      g.map.ridges.map((a) => rect(a, '#257b79')).join('') +
      g.map.platforms.map((a) => rect(a, '#64b8bb')).join('') +
      g.map.rooms
        .filter((r) => r.open)
        .map((a) => rect(a, '#427475'))
        .join('') +
      g.map.blocks.map((a) => rect(a, '#012d38')).join('') +
      g.map.stations
        .map(
          (a) =>
            dot(a, g.defended.includes(a.id) ? '#51fa8c' : '#ffdf48', 7) +
            (sluices
              ? '<text x="' +
                a.x +
                '" y="' +
                (a.z - 10) +
                '" fill="#fff" text-anchor="middle" font-size="10">' +
                a.name +
                '</text>'
              : ''),
        )
        .join('') +
      g.enemies.map((a) => dot(a, '#ff7547', 2.4)).join('') +
      (goal ? dot(goal, '#ffdf48', 5) : '') +
      dot(g.p, '#78fff1', 5) +
      '<path fill="white" transform="translate(' +
      g.p.x +
      ' ' +
      g.p.z +
      ') rotate(' +
      g.p.yaw * 57.296 +
      ')" d="M0-13L-4-5H4Z"/></svg>' +
      '<p>Türkis · Ted　 Orange · Gegner　 Gold · Ziel' +
      (g.map.stations.length ? '　 Grün · Gesichert' : '') +
      '</p>'
    );
  }
  Object.assign(ST, { shortName, $, escapeText, icon, gunIcon, hud, mapView: map, pad, time });
})();
