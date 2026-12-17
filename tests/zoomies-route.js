/* Steering only. Each attempt starts at the normal spawn with empty inventory. */
(() => {
  const Z = globalThis.Zoomies;
  function steering(m, style) {
    const { map, p } = m,
      { x } = p;
    const s = map.sections.find((e) => e.x <= x && e.end > x);
    const k = { dir: 1 };
    if (!s) return k;
    const d = x - s.x;
    switch (s.type) {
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
        if (w === 1 || w === 4) k.jump = local > 585 && local < 1080;
        if (w === 6) k.dash = local > 825 && local < 1080;
        break;
      }
    }
    if (style === 5 && m.p.rail && s.type !== 'L' && !k.down && s.type !== 'b' && d > 100 && d < 280)
      k.jump = true;
    return k;
  }
  function drive(level, style, limit = 65) {
    const m = new Z.Race(level);
    while (!m.done && m.time < limit) {
      const { x, y } = m.p;
      m.tick(steering(m, style));
      // Portal gates are bypassed by rolling. No campaign verification route
      // should advance farther than a full 120 Hz step at the maximum velocity.
      if (Math.hypot(m.p.x - x, m.p.y - y) > 21) throw Error('discontinuity ' + level.name + ' at ' + x);
    }
    return m;
  }
  Z.steering = steering;
  Z.drive = drive;
})();
