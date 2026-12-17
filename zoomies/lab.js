(() => {
  const Z = globalThis.Zoomies;
  function lab(type = 'loop', material = 'wood', length = 1320) {
    const t = new Z.Track();
    const a = t.path(
      [
        [0, 0],
        [length, 0],
      ],
      material,
    );
    a.start = true;
    let b;
    if (type === 'slope') {
      b = t.curve((f) => [length + f * 850, 132 * (1 - Math.cos(Math.PI * 2 * f))], 90, material, 'floor', a);
    } else {
      b = t.path(
        [
          [length, 0],
          [length + 1050, 0],
        ],
        material,
        'floor',
        a,
      );
      if (type === 'loop') t.loop(a, 116).next = b;
      if (type === 'wall') {
        const r = t.wall(a);
        t.path(
          [
            [length + 144, -215],
            [length + 900, -215],
          ],
          'wood',
          'high',
          r,
        );
      }
      if (type === 'block') t.box(length + 80, -240, 3, 240);
    }
    return { track: t, p: Z.rider(a) };
  }
  Z.lab = lab;
})();
