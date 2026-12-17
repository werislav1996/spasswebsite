/* Steering only. Each attempt starts at the normal spawn with empty inventory. */
(() => {
  const Z = globalThis.Zoomies;
  // Distance from the section start for take-off, held distance, then
  // short-hop distance or target rolling speed for the alternative lift.
  const detours = [
    [755, 8, 45],
    [740, 36, 35],
    [590, 78, 59],
    [610, 147, 0, 685],
    [674, 75, 0, 550],
    [720, 60, 11],
    [530, 118, 45],
    [640, 137, 45],
    [515, 171, 45],
    [480, 30, 45],
    [420, 16, 45],
    [420, 105, 45],
    [420, 175, 45],
    [450, 105, 45],
  ];
  function steering(m, style) {
    const chosen = typeof style === 'string' ? style : null;
    if (chosen) style = 1;
    const rollLane = style === 6,
      starLine = style === 7;
    if (rollLane) style = 0;
    if (starLine) style = 3;
    const detour = Array.isArray(style) ? style : null;
    if (detour) style = 2;
    const { map, p } = m,
      { x } = p;
    const s = map.sections.find((e) => e.x <= x && e.end > x);
    const k = { dir: 1 };
    if (!s) return k;
    const d = x - s.x;
    switch (s.type) {
      case 'Y': {
        const route = chosen || ['22', '00', '11', '11'][style] || '11';
        const { x: start, turn, split } = map.branch;
        const first = x < start,
          gap = (first ? start : turn) - x;
        const a = first ? 1 : +route[0],
          b = first ? +route[0] : +route[1];
        if (gap > 140 && gap < 520) {
          k.down = b > a;
          k.jump = b < a;
        }
        if (x > split && b === 2) k.down = x < map.branch.end - 250;
        break;
      }
      case 'K':
        k.down = style === 0 && d < 700;
        k.dash = style === 1 && d > 345 && d < 530;
        if ((style === 2 || style === 3) && d < 445 && p.v > 1010) k.dir = -1;
        if (style === 3) k.down = d > 1190 && d < 1420;
        if (style === 2) {
          const act = m.level.id % 4;
          const takeoff = 2080 + 12 * act;
          k.jump = d > takeoff && d < takeoff + [72, 142, 212, 365][act];
          const duration = m.mode === 'damage' && act === 1 ? 69 : 100;
          if (d > 2600 + 148 * act && d < 2600 + duration + 148 * act) k.jump = true;
        }
        break;
      case 'X':
        k.down = (style === 0 || style === 2) && d < 620;
        break;
      case 'F':
      case 'W':
      case 'J':
      case 'R':
      case 'S':
        if (
          style === 0 ||
          (style === 4 && (m.level.challenge[0] === 'ZOOM' ? /[ZOM]/ : /c/).test(s.token.match(/\d+(.?)/)[1]))
        )
          k.down = d < 410;
        else if ('JR'.includes(s.type) && style !== 2) k.jump = d > 195 && d < (style === 3 ? 535 : 850);
        break;
      case 'L':
        k.dash = d > 230 && d < 320 && p.rail?.kind !== 'loop';
        break;
      case 'P':
        k.down = true;
        break;
      case '|':
      case '#':
      case '@':
      case '~':
        k.down = d > 265 && d < 810;
        break;
      case 'b': {
        const w = m.level.world,
          local = d % 1380;
        if (w === 2 || w === 7) k.down = local > 640 && local < 1190;
        if (w === 1 || w === 4 || ([0, 3].includes(w) && style !== 0)) k.jump = local > 585 && local < 1080;
        if ((w === 0 || w === 3) && style === 0) k.down = local > 635 && local < 1090;
        if (w === 6) k.dash = local > 825 && local < 1080;
        break;
      }
    }
    if (style === 5 && m.p.rail && !['L', 'K', 'X', 'b'].includes(s.type) && !k.down && d > 100 && d < 280)
      k.jump = true;
    if (rollLane && ['split', 'roll'].includes(s.action)) k.down = true;
    if (starLine) {
      if (s.action === 'stars' && s.type !== 'S') k.jump = s.type === 'J' ? d > 195 && d < 900 : d < 730;
      // Stay low when the next jump starts directly after a wall descent.
      if (
        s.type === 'W' &&
        map.sections.some((a) => a.x === s.end && a.action === 'stars' && 'DG'.includes(a.type))
      )
        k.down = d < 420;
    }
    if (detour) {
      const [start, hold, hop, lift] = detour;
      if ('JR'.includes(s.type)) k.jump = d > start && d < start + hold;
      if (s.type === 'K') {
        if (lift) {
          if (d > 840 && d < 1200 && p.v > lift) k.dir = -1;
          k.down = d > 1180 && d < 1595;
          k.jump = false;
        } else {
          const takeoff = 2054 + (m.level.id % 4) * 28;
          k.jump = d > takeoff && d < takeoff + hop;
        }
      }
    }
    return k;
  }
  function drive(level, style, limit = 65, mode = 'campaign') {
    const m = new Z.Race(level, mode);
    const junction = m.map.sections.find((s) => s.type === 'K');
    const trace = (m.trace = { junction: new Set(), checks: [], loops: new Set(), impacts: [], pads: 0 });
    trace.visited = new Set();
    m.callback = (name, o) => {
      if (name === 'check') trace.checks.push(o);
      if (name === 'loop') trace.loops.add(m.p.rail);
      if (name === 'impact') trace.impacts.push({ impact: o, core: m.bossPose().core });
      if (name === 'pad') trace.pads++;
    };
    while (!m.done && m.time < limit) {
      const { x, y } = m.p;
      m.tick(steering(m, style));
      if (m.p.rail) trace.visited.add(m.p.rail);
      if (junction && m.p.rail && m.p.x > junction.x + 610 && m.p.x < junction.end - 755)
        trace.junction.add(m.p.rail.kind);
      // Portal gates are bypassed by rolling. No campaign verification route
      // should advance farther than a full 120 Hz step at the maximum velocity.
      if (Math.hypot(m.p.x - x, m.p.y - y) > 21) throw Error('discontinuity ' + level.name + ' at ' + x);
    }
    return m;
  }
  Z.steering = steering;
  Z.detours = detours;
  Z.drive = drive;
})();
