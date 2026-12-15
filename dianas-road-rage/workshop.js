// One WebGL context shared by all five models. Removing a modal stops its turntable.
(() => {
  let renderer,
    release,
    angle = 0.44,
    previous = -1;
  const T = window.THREE;
  function fallback(canvas, model, paint) {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 640, 300);
    for (const x of [156, 476]) {
      ctx.beginPath();
      ctx.arc(x, 200, 62, 0, Math.PI * 2);
      ctx.lineWidth = 23;
      ctx.strokeStyle = '#080b18';
      ctx.stroke();
      ctx.lineWidth = 5;
      ctx.strokeStyle = paint;
      ctx.stroke();
    }
    const line = (points, color, width) => {
      ctx.beginPath();
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      for (const [x, y] of points) ctx.lineTo(x, y);
      ctx.lineWidth = width;
      ctx.strokeStyle = color;
      ctx.stroke();
    };
    line(
      [
        [156, 200],
        [325, 202],
        [413, 70],
        [476, 200],
      ],
      '#a3adc7',
      16,
    );
    line(
      [
        [119, 98 - model * 7],
        [230, 130],
        [315, model ? 110 : 202],
        [417, 92],
      ],
      paint,
      39,
    );
    line(
      [
        [190, 103],
        [260, 114],
      ],
      '#161631',
      19,
    );
    line(
      [
        [398, 80],
        [382, 43],
        [351, 43],
      ],
      '#eefcff',
      8,
    );
    line(
      [
        [313, 189],
        [173, 158],
      ],
      '#606789',
      23,
    );
  }
  window.previewBike = (canvas, model) => {
    if (!canvas) return;
    const sheet = document.getElementById('sheet');
    if (!sheet.querySelector('.exitWorkshop')) {
      const close = document.createElement('button');
      close.className = 'exitWorkshop';
      close.textContent = '×';
      close.setAttribute('aria-label', 'Garage schliessen');
      close.onclick = () => back?.();
      sheet.querySelector('h1').after(close);
    }
    release?.();
    const paint = paints[save.paint];
    if (!renderer) {
      const test = document.createElement('canvas');
      const context = test.getContext('webgl2', { alpha: true, antialias: true });
      if (!context || !T) {
        canvas.parentElement.classList.add('staticView');
        fallback(canvas, model, paint);
        return;
      }
      renderer = new T.WebGLRenderer({ canvas: test, context, alpha: true, antialias: true });
      renderer.setSize(960, 450, false);
    }
    const screen = renderer.domElement;
    screen.id = 'bikePreview';
    screen.setAttribute('aria-label', bikes[model][0] + ' · zum Drehen ziehen');
    if (canvas !== screen) canvas.replaceWith(screen);
    const scene = new T.Scene(),
      bike = new T.Group();
    scene.add(bike);
    const camera = new T.PerspectiveCamera(24, 960 / 450, 0.1, 50);
    camera.position.set(0, 2.02, 7.6);
    camera.lookAt(0, 0.87, 0);
    scene.add(new T.HemisphereLight(0xd7eaff, 0x68619d, 2.2));
    for (const [color, x, y, z, power] of [
      [0xffffff, 2, 5, 3, 3],
      [0xff2b9a, -3, 2, -3, 4],
      [0x00ebff, 4, 1, -3, 5],
    ]) {
      const light = new T.DirectionalLight(color, power);
      light.position.set(x, y, z);
      scene.add(light);
    }
    const neon = ['#474586', '#ff1783', '#38faff', '#ffe04b'][save.neon];
    const steel = '#8c9cb8',
      dark = '#141729',
      tyre = '#090a17',
      gold = '#fdbe57';
    const materials = new Map();
    function mesh(geo, col, x, y, z, lit = false) {
      const id = col + lit;
      if (!materials.has(id))
        materials.set(
          id,
          lit
            ? new T.MeshBasicMaterial({ color: col })
            : new T.MeshStandardMaterial({
                color: col,
                roughness: col === tyre ? 0.89 : 0.32,
                metalness: col === steel ? 0.68 : 0.24,
              }),
        );
      const item = new T.Mesh(geo, materials.get(id));
      item.position.set(x, y, z);
      bike.add(item);
      return item;
    }
    function bar(a, b, r, col, lit) {
      const u = new T.Vector3(...a),
        v = new T.Vector3(...b),
        center = u.clone().lerp(v, 0.5);
      const obj = mesh(new T.CylinderGeometry(r, r, u.distanceTo(v), 12), col, ...center.toArray(), lit);
      obj.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.sub(u).normalize());
      return obj;
    }
    function box(x, y, z, w, h, d, col, rot = 0, lit = false) {
      const obj = mesh(new T.BoxGeometry(w, h, d), col, x, y, z, lit);
      obj.rotation.z = rot;
      return obj;
    }
    function shell(points, width, col) {
      const shape = new T.Shape(points.map(([x, y]) => new T.Vector2(x, y)));
      mesh(
        new T.ExtrudeGeometry(shape, {
          depth: width,
          bevelThickness: 0.055,
          bevelSize: 0.038,
          bevelSegments: 2,
        }),
        col,
        0,
        0,
        -width / 2,
      );
    }
    const scooter = model === 0,
      sport = model >= 3,
      future = model === 4;
    const radius = scooter ? 0.395 : 0.487,
      span = [1.22, 1.34, 1.42, 1.39, 1.51][model];
    for (const x of [-span, span]) {
      const fat = x < 0 && sport ? 0.175 : 0.13;
      mesh(new T.TorusGeometry(radius - fat + 0.078, fat, 12, 44), tyre, x, radius, 0);
      for (const side of [-1, 1]) {
        const z = side * (fat - 0.038);
        mesh(
          new T.TorusGeometry(radius - 0.095, 0.033, 8, 40),
          [steel, paint, gold][save.rims],
          x,
          radius,
          z,
        );
        const count = [6, 10, 3][save.rims];
        for (let n = 0; n < count; n++) {
          const a = (n * Math.PI * 2) / count;
          bar(
            [x, radius, z],
            [x + (radius - 0.09) * Math.cos(a), radius + (radius - 0.09) * Math.sin(a), z],
            count === 3 ? 0.048 : 0.023,
            [steel, paint, gold][save.rims],
          );
        }
        bar([x, radius, z], [x, radius, z * 1.34], 0.15, steel);
        if (future)
          mesh(new T.TorusGeometry(radius + 0.01, 0.017, 7, 48), neon, x, radius, 0.13 * side, true);
      }
      const arch = mesh(new T.TorusGeometry(radius + 0.147, 0.053, 8, 28, 1.98), paint, x, radius, 0);
      arch.scale.z = 3.4;
      arch.rotation.z = 0.53;
    }
    for (const side of [-1, 1]) {
      const z = 0.19 * side;
      bar([-span, radius, z], [-0.05, 0.61, z], 0.07, dark);
      bar([span, radius, z], [0.84, 1.64, z], 0.05, sport ? gold : steel);
      bar([-0.84, 1.19, z], [-0.38, 0.57, z], 0.048, steel);
      bar([-0.78, 1.05, z], [-span + 0.2, 0.55, z], 0.074, paint);
      bar([0.92, 1.56, z], [0.71, 1.72, side * 0.42], 0.035, steel);
      bar([0.71, 1.72, 0.42 * side], [0.57, 1.72, side * 0.56], 0.056, tyre);
      if (!scooter) bar([-0.4, 0.53, z], [0.89, 1.33, z], 0.06, steel);
      const muffler = save.exhaust;
      if (side === 1 || muffler === 1) {
        bar([0.18, 0.44, z], [-0.67, 0.47, z * 1.65], 0.055, steel);
        bar(
          [-0.63, 0.47, z * 1.65],
          [-1.5, 0.66 + muffler * 0.105, z * 1.9],
          muffler === 2 ? 0.14 : 0.105,
          [steel, dark, gold][muffler],
        );
        bar([-1.5, 0.66 + muffler * 0.105, z * 1.9], [-1.57, 0.68 + muffler * 0.105, z * 1.9], 0.075, tyre);
      }
    }
    if (scooter) {
      shell(
        [
          [-1.5, 0.82],
          [-1.32, 1.15],
          [-0.41, 1.07],
          [-0.22, 0.57],
          [0.48, 0.57],
          [0.69, 1.48],
          [0.95, 1.45],
          [0.83, 0.43],
          [-1.04, 0.43],
        ],
        0.4,
        paint,
      );
      box(-0.83, 1.15, 0, 1, 0.14, 0.54, tyre);
      bar([0.94, 1.62, 0], [1.1, 1.62, 0], 0.155, steel);
      bar([1.11, 1.62, 0], [1.14, 1.62, 0], 0.13, '#fffbc4', true);
    } else {
      box(-0.08, 0.79, 0, 0.89, 0.68, 0.54, dark, -0.17);
      for (let i = 0; i < 5; i++) box(-0.05, 0.72 + i * 0.077, 0, 0.74, 0.035, 0.61, steel, -0.12);
      shell(
        [
          [-1.6, 1.46],
          [-0.45, 1.16],
          [0, 1.53],
          [0.58, 1.53],
          [0.87, 1.26],
          [0.2, 1.09],
          [-0.74, 1.04],
          [-1.48, 1.27],
        ],
        0.41,
        paint,
      );
      box(-0.79, 1.33, 0, 1, 0.135, 0.49, tyre, -0.21);
      if (model === 1)
        mesh(new T.SphereGeometry(0.405, 24, 12), paint, 0.19, 1.31, 0).scale.set(1.3, 0.76, 0.86);
      if (model === 2)
        for (const s of [-1, 1]) bar([-0.77, 1.19, s * 0.316], [0.13, 0.52, s * 0.316], 0.049, paint);
      if (sport)
        shell(
          [
            [-0.45, 0.38],
            [0.65, 0.42],
            [1.21, 1.43],
            [0.43, 1.38],
            [-0.2, 0.93],
            [0.22, 0.78],
          ],
          0.6,
          paint,
        );
      shell(
        [
          [0.72, 1.42],
          [1.2, 1.2],
          [1.56, 1.51],
          [1.04, 1.66],
        ],
        0.39,
        paint,
      );
      shell(
        [
          [0.95, 1.64],
          [0.74, 1.92],
          [1.33, 1.61],
        ],
        0.3,
        '#19243c',
      );
      box(1.43, 1.47, 0, 0.23, 0.08, 0.47, '#c6fcff', 0.44, true);
      for (const s of [-1, 1])
        bar([0.15, 0.96, s * 0.365], [0.85, 1.33, s * 0.365], 0.033, future ? neon : '#ffeaaa', true);
    }
    box(-1.51, scooter ? 1.05 : 1.33, 0, 0.11, 0.09, 0.37, '#ff1441', 0, true);
    if (save.neon) bar([-0.72, 0.37, 0], [0.64, 0.37, 0], 0.033, neon, true);
    const plate = document.createElement('canvas');
    plate.width = 256;
    plate.height = 80;
    const p = plate.getContext('2d');
    p.fillStyle = '#fff';
    p.fillRect(0, 0, 256, 80);
    p.fillStyle = '#171320';
    p.font = 'bold 44px monospace';
    p.textAlign = 'center';
    p.fillText(save.plate, 128, 55, 240);
    const texture = new T.CanvasTexture(plate);
    const tag = new T.Mesh(new T.PlaneGeometry(0.64, 0.21), new T.MeshBasicMaterial({ map: texture }));
    tag.position.set(-1.81, scooter ? 0.97 : 1.14, 0);
    tag.rotation.y = -Math.PI / 2;
    bike.add(tag);
    bar([-1.52, tag.position.y + 0.1, 0], [-1.81, tag.position.y, 0], 0.034, dark);
    for (const r of [2.07, 2.14]) {
      const ring = mesh(new T.TorusGeometry(r, 0.014, 6, 64), neon, 0, -0.09, 0, true);
      ring.rotation.x = Math.PI * 0.5;
    }
    if (previous !== model) angle = 0.46;
    previous = model;
    let dragging = false,
      start,
      raf,
      last = 0;
    screen.onpointerdown = (e) => {
      screen.setPointerCapture(e.pointerId);
      start = e.clientX;
      dragging = true;
    };
    screen.onpointermove = (e) => {
      if (dragging) {
        angle += (e.clientX - start) * 0.015;
        start = e.clientX;
      }
    };
    screen.onlostpointercapture = () => (dragging = false);
    screen.tabIndex = 0;
    screen.onkeydown = (e) => {
      if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
        e.preventDefault();
        angle += e.key === 'ArrowLeft' ? -0.3 : 0.3;
      }
    };
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    release = () => {
      cancelAnimationFrame(raf);
      bike.children.forEach((o) => o.geometry.dispose());
      materials.forEach((m) => m.dispose());
      tag.material.dispose();
      texture.dispose();
      screen.onpointerdown = screen.onpointermove = screen.onlostpointercapture = screen.onkeydown = null;
      release = null;
    };
    function turn(now) {
      if (!screen.isConnected || document.getElementById('modal').hidden) {
        release();
        return;
      }
      if (now - last >= 32) {
        if (!dragging && !reduced && last) angle += Math.min(80, now - last) * 0.00043;
        bike.rotation.y = angle;
        renderer.render(scene, camera);
        last = now;
      }
      raf = requestAnimationFrame(turn);
    }
    raf = requestAnimationFrame(turn);
  };
})();
