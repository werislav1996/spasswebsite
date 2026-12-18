// Gemeinsames Doppelzeichen für die verborgenen Abzweigungen. Die begehbaren
// Flächen und sämtliche Hindernisse bleiben Teil der normalen Kartenphysik.
(() => {
  'use strict';
  const T = THREE,
    M = globalThis.MIA;
  const mint = 0x63ffca,
    up = new T.Vector3(0, 1, 0);
  const vec = (p) => new T.Vector3(p.x, p.y, p.z);

  function stencil(name, trim) {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 320;
    const g = c.getContext('2d');
    g.fillStyle = '#0b171d';
    g.beginPath();
    g.moveTo(0, 195);
    g.lineTo(30, 160);
    g.lineTo(482, 160);
    g.lineTo(512, 195);
    g.lineTo(512, 280);
    g.lineTo(474, 316);
    g.lineTo(38, 316);
    g.lineTo(0, 280);
    g.fill();
    g.fillStyle = '#' + trim.toString(16).padStart(6, '0');
    g.fillRect(56, 296, 400, 5);
    g.fillStyle = '#e3fff4';
    g.font = '900 65px Arial, sans-serif';
    g.textAlign = 'center';
    g.fillText(name.toUpperCase(), 256, 258, 454);
    g.lineJoin = 'bevel';
    for (const y of [24, 86]) {
      g.beginPath();
      g.moveTo(121, y + 53);
      g.lineTo(256, y);
      g.lineTo(391, y + 53);
      g.lineWidth = 46;
      g.strokeStyle = '#102329';
      g.stroke();
      g.strokeStyle = '#63ffca';
      g.lineWidth = 25;
      g.stroke();
    }
    const texture = new T.CanvasTexture(c);
    texture.colorSpace = T.SRGBColorSpace;
    texture.anisotropy = 4;
    return texture;
  }

  M.passages = (scene, map, settings) => {
    if (!map.passages?.length) return;
    const trim = [0x88bdff, 0xedb966, 0xff9a43, 0xd585ff, 0xa7e3ff, 0xe3bf72, 0x71aaff, 0xe9a667, 0xffcd6a][map.id];
    const stone = [1, 5, 7].includes(map.id);
    const iron = stone ? 0x80634a : 0x344958;
    const plates = [],
      parts = [],
      lamps = [];
    const lean = settings?.detail === 0;
    const group = new T.Group();
    group.name = 'Geheimgang · ' + map.passages[0].name;
    const orient = (a, b) => {
      const along = vec(b).sub(a).normalize();
      // Am Ausgang des Fuchsbaus läuft die alte Rampe quer zum neuen Weg.
      // Deshalb auch das Quergefälle des tatsächlich berührten Bodens beachten.
      const mid = vec(a).lerp(b, 0.5);
      let surface = up;
      for (const r of map.ramps) {
        if (Math.abs(mid.x - r.x) > r.w / 2 || Math.abs(mid.z - r.z) > r.d / 2) continue;
        const grade = (r.sign * r.h) / (r.axis === 'x' ? r.w : r.d);
        if (Math.abs(mid.y - r.y - grade * (mid[r.axis] - r[r.axis])) > 0.001) continue;
        surface = up.clone();
        surface[r.axis] = -grade;
        break;
      }
      const right = along.clone().cross(surface).normalize();
      const normal = right.clone().cross(along);
      const frame = new T.Matrix4().makeBasis(right, along, normal);
      frame.setPosition(a.x, a.y, a.z);
      return frame;
    };
    function part(list, frame, x, y, z, w, h, d, color) {
      const instance = new T.Matrix4().makeScale(w, h, d);
      instance.setPosition(x, y, z);
      list.push({ matrix: instance.premultiply(frame), color });
    }
    // Im lokalen System weist +Y entlang des Weges, +Z senkrecht aus dem Boden.
    // Auch auf einer Rampe liegen die beiden Pfeile flach im Belag.
    function marking(points) {
      for (let i = 1; i < points.length; ++i) {
        const a = points[i - 1],
          b = points[i],
          length = vec(b).distanceTo(a);
        if (length < 2.3) continue;
        part(plates, orient(a, b), 0, Math.min(2.38, length / 2), 0.043, 2.23, 1.84, 1, 0xffffff);
        return;
      }
    }
    for (const route of map.passages) {
      const points = route.points;
      marking(points);
      marking([...points].reverse());
      for (let i = 1; i < points.length; ++i) {
        const a = points[i - 1],
          b = points[i],
          length = vec(b).distanceTo(a);
        const frame = orient(a, b);
        const count = Math.floor(length / (lean ? 3.8 : 2.4));
        for (const j of [-1, 1])
          for (let n = 0; n < count; ++n) {
            const x = j * (map.id === 6 ? 1.07 : 1.21);
            const y = (length * (n + 0.5)) / count;
            part(parts, frame, x, y, 0.02, 0.17, 0.85, 0.036, iron);
            part(lamps, frame, x, y, 0.045, 0.085, 0.55, 0.026, mint);
            if (!lean) part(lamps, frame, x, y + 0.355, 0.045, 0.085, 0.078, 0.026, trim);
          }
      }
    }

    // Die Fassungen sitzen an der Innenseite der vorhandenen Pfeiler und Schotten.
    function frameAt(p, q, width, height) {
      const f = orient(p, q);
      for (const j of [-1, 1]) {
        part(parts, f, width * j, 0, height / 2, 0.22, 0.3, height, iron);
        part(lamps, f, (width - 0.118) * j, 0, 1.52, 0.023, 0.09, 1.1, mint);
        if (!lean) {
          for (const z of [0.14, height - 0.27]) part(parts, f, width * j, 0, z, 0.33, 0.38, 0.26, trim);
          part(lamps, f, width * j, 0.159, height - 0.75, 0.079, 0.03, 0.48, trim);
        }
      }
      part(parts, f, 0, 0, height - 0.08, width * 2, 0.29, 0.16, iron);
      part(lamps, f, 0, 0, height - 0.168, 1.6, 0.16, 0.024, trim);
    }
    for (const j of [-1, 1]) {
      if (map.id === 1) {
        for (const z of [6, 12.5]) frameAt({ x: 0, y: -4, z: z * j }, { x: 0, y: -4, z: 0 }, 1.89, 2.98);
      }
      if (map.id === 8) frameAt({ x: 5.8 * j, y: -6, z: 7 }, { x: 0, y: -6, z: 7 }, 1.84, 4.7);
    }
    // In der tiefen Kernschleuse zeichnen schmale Lichtbänder die Fugen
    // der Schottwände nach. Sie benötigen keine zusätzlichen Punktlichter.
    if (map.id === 8) {
      const f = orient({ x: -6, y: -6, z: 7 }, { x: 6, y: -6, z: 7 });
      for (const j of [-1, 1]) {
        for (const z of [0.32, 3.45]) {
          part(parts, f, j * 1.8, 6, z, 0.1, 12, 0.18, iron);
          part(lamps, f, j * 1.73, 6, z, 0.04, 12, 0.048, 0x4387ad);
        }
        for (const y of [2, 6, 10]) {
          part(parts, f, j * 1.78, y, 1.88, 0.12, 0.3, 2.98, iron);
          part(lamps, f, j * 1.7, y, 2.31, 0.04, 0.11, 1.47, mint);
          part(lamps, f, j * 1.7, y, 1.05, 0.04, 0.11, 0.14, trim);
        }
      }
    }
    if (map.id === 4) frameAt({ x: 0, y: -5, z: -13.1 }, { x: 0, y: -5, z: 0 }, 1.87, 3.45);
    // Drei Zeichenaufrufe pro Arena. View.reset gibt die Geometrien und
    // Materialien einschliesslich der pro Karte erzeugten Schablone frei.
    function batch(data, geometry, material) {
      const mesh = new T.InstancedMesh(geometry, material, data.length);
      const color = new T.Color();
      data.forEach(({ matrix, color: rgb }, i) => {
        mesh.setMatrixAt(i, matrix);
        mesh.setColorAt(i, color.setHex(rgb));
      });
      group.add(mesh);
    }
    const texture = stencil(map.passages[0].name, trim);
    batch(plates, new T.PlaneGeometry(), new T.MeshBasicMaterial({ map: texture, alphaTest: 0.45 }));
    batch(parts, new T.BoxGeometry(), new T.MeshLambertMaterial());
    batch(lamps, new T.BoxGeometry(), new T.MeshBasicMaterial());
    scene.add(group);
  };
})();
