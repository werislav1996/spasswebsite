// Kamerafahrt und Siegerehrung teilen den Zeichner des Spiels. Die Spiellogik bleibt dabei stehen.
(() => {
  'use strict';
  const M = globalThis.MIA,
    T = THREE;
  const V = T.Vector3;
  function opening(view, game, progress, dt) {
    if (!view.resize()) return;
    const cam = view.cam,
      shot = game.map.views[0],
      target = new V().copy(shot.target),
      origin = new V().copy(shot.eye),
      ray = target.clone().sub(origin);
    // Jede Kamera fährt ein kurzes Stück entlang ihrer Sichtlinie. Begrenzung vor einer Wand.
    const distance = ray.length(),
      travel = Math.min(distance * 0.24, 8.5);
    ray.normalize();
    const obstacle = game.trace(origin, ray, travel);
    const safe = obstacle ? Math.max(0, obstacle.distance - 0.6) : travel;
    const k = 1 - Math.pow(1 - progress, 2);
    cam.position.copy(origin).addScaledVector(ray, safe * k);
    const sweep = 1.9 * Math.min(1, distance / 18);
    target.x += ray.z * sweep * (2 * progress - 1);
    target.z -= ray.x * sweep * (2 * progress - 1);
    cam.fov = 68 - 10 * k;
    cam.lookAt(target);
    cam.updateProjectionMatrix();
    view.watch = game.player;
    view.animate(progress * 2.4, dt);
    view.r.clear();
    view.r.render(view.world, cam);
  }

  // Der Saal bleibt unabhängig von den Karten. Nur seine eigenen Ressourcen freigeben.
  class Podium {
    constructor(view, ranking, calm) {
      this.view = view;
      this.calm = calm;
      this.time = 0;
      this.scene = new T.Scene();
      this.camera = new T.PerspectiveCamera(32, 1, 0.05, 35);
      this.owned = new Set();
      const own = (o) => {
        this.owned.add(o);
        return o;
      };
      const floor = own(new T.CylinderGeometry(1, 1, 1, 32));
      const box = own(new T.BoxGeometry(1, 1, 1));
      const hoop = own(new T.TorusGeometry(1, 0.011, 6, 80));
      const steel = own(new T.MeshStandardMaterial({ color: 0x263958, roughness: 0.46, metalness: 0.23 }));
      const edge = own(new T.MeshStandardMaterial({ color: 0x8298af, roughness: 0.42, metalness: 0.37 }));
      const black = own(new T.MeshStandardMaterial({ color: 0x091322, roughness: 0.9 }));
      const light = (color) => own(new T.MeshBasicMaterial({ color }));
      const blue = light(0x4e9fe0),
        white = light(0xd9f5ff),
        gold = light(0xffba37),
        bronze = light(0xe68048);
      const mesh = (geom, mat, x, y, z, w, h, d) => {
        const el = new T.Mesh(geom, mat);
        el.position.set(x, y, z);
        el.scale.set(w, h, d);
        this.scene.add(el);
        return el;
      };
      const ring = (m, x, y, z, r) => mesh(hoop, m, x, y, z, r, r, r);
      const key = new T.DirectionalLight(0xffe6c2, 2.4),
        rim = new T.DirectionalLight(0x81caff, 3.3);
      key.position.set(4, 6, 4);
      rim.position.set(-4, 3, -4);
      this.scene.add(key, rim, new T.HemisphereLight(0xe3f5ff, 0x988778, 1.87));
      mesh(floor, black, 0, -0.25, 0, 7, 0.47, 5);
      for (let i = 0; i < 4; i++) {
        ring(i === 1 ? gold : steel, 0, 1.69, -3, 1.92 + i * 0.155);
      }
      for (let i = -1; i <= 1; i += 2) {
        for (let j = 0; j < 5; j++) {
          const x = i * (2.78 + j * 0.53),
            z = -3 + j * 0.28;
          mesh(box, steel, x, 1, z, 0.49, 5, 0.29).rotation.z = i * 0.16;
          mesh(box, j % 2 ? blue : white, x, 1, z + 0.17, j % 2 ? 0.03 : 0.07, 5, 0.04).rotation.z = i * 0.16;
        }
      }
      // Zahlentafeln sitzen auf den Stirnflächen der drei abgestuften Metallpodeste.
      const badge = (rank, x, y, z) => {
        const c = document.createElement('canvas');
        c.width = c.height = 128;
        const ctx = c.getContext('2d');
        ctx.fillStyle = rank === 1 ? '#ffca4a' : rank === 2 ? '#c8eaff' : '#ff9958';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.font = 'italic 800 117px Barlow, sans-serif';
        ctx.fillText(rank, 64, 66);
        const tex = own(new T.CanvasTexture(c));
        tex.colorSpace = T.SRGBColorSpace;
        const mat = own(new T.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false }));
        mesh(own(new T.PlaneGeometry(1, 1)), mat, x, y, z, 0.35, 0.35, 1);
      };
      const two = ranking.length === 2;
      this.members = ranking.map((a, j) => {
        const x = two ? (j ? 1.05 : -1.05) : [0, -1.95, 1.95][j],
          z = j ? -0.24 : 0.18;
        const top = [0.74, 0.46, 0.34][j],
          hue = [gold, white, bronze][j];
        mesh(floor, steel, x, top / 2, z, 0.94, top, 0.94);
        mesh(floor, black, x, top - 0.21, z, 0.96, 0.31, 0.96);
        mesh(floor, edge, x, top - 0.04, z, 0.985, 0.075, 0.985);
        mesh(floor, hue, x, top - 0.095, z, 0.99, 0.033, 0.99);
        mesh(floor, hue, x, 0.041, z, 0.98, 0.029, 0.98);
        mesh(floor, black, x, top + 0.007, z, 0.85, 0.012, 0.85);
        ring(hue, x, top + 0.018, z, 0.83).rotation.x = Math.PI / 2;
        badge(j + 1, x, Math.max(0.175, top - 0.24), z + 0.971);
        const model = M.character(a.index, -1);
        const pivot = new T.Group();
        pivot.position.set(x, top + 0.016, z);
        pivot.rotation.y = Math.PI - x * 0.12;
        pivot.add(model);
        this.scene.add(pivot);
        const sample = {
          ...a,
          dead: false,
          podium: j + 1,
          team: -1,
          vx: 0,
          vy: 0,
          vz: 0,
          grounded: true,
          carry: -1,
          hit: 0,
          damage: 0,
          health: 100,
          shield: 0,
          grace: 0,
          invis: 0,
          swap: 0,
          kick: 0,
          spin: 0,
          charge: 0,
          pitch: 0,
          yaw: 0,
          remote: null,
        };
        return { model, sample };
      });
      // Das Konfetti ist ein gemeinsamer Puffer. Keine neuen Objekte pro Bild.
      if (!calm) {
        const geo = own(new T.BufferGeometry()),
          pos = [],
          colors = [];
        for (let i = 0; i < 162; i++) {
          pos.push(Math.sin(i * 92.13) * 4.2, ((i * 17.2) % 6) - 0.2, Math.cos(i * 2.1) * 1.15 - 1.21);
          colors.push(...[gold, white, blue, bronze][i % 4].color.toArray());
        }
        geo.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
        geo.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
        this.sparks = new T.Points(geo, own(new T.PointsMaterial({ vertexColors: true, size: 0.032 })));
        this.scene.add(this.sparks);
      }
    }
    draw(dt) {
      const view = this.view;
      if (!view.resize()) return;
      const cam = this.camera,
        aspect = view.cam.aspect;
      this.time += dt;
      const t = this.calm ? 1.4 : this.time;
      for (const { model, sample } of this.members) model.userData.animate(sample, t, this.calm ? 0 : dt);
      if (this.sparks) {
        const pts = this.sparks.geometry.attributes.position;
        for (let i = 0; i < pts.count; i++) {
          const y = pts.getY(i) - dt * (0.42 + (i % 9) * 0.07);
          pts.setY(i, y < 0 ? 5.8 : y);
        }
        pts.needsUpdate = true;
        this.sparks.position.x = Math.sin(t) * 0.18;
      }
      cam.aspect = aspect;
      const width = this.members.length === 2 ? 4.6 : 6.5;
      const depth = Math.max(3.4, width / aspect) / 0.574 + (0.55 + 1.25 * Math.exp(-t * 2.4));
      cam.position.set(0.17 * Math.sin(t * 0.48), 2.31, depth);
      cam.lookAt(0, 1.56, 0);
      cam.updateProjectionMatrix();
      view.r.clear();
      view.r.render(this.scene, cam);
    }
    dispose() {
      for (const asset of this.owned) asset.dispose();
      this.owned.clear();
      this.scene.clear();
    }
  }
  M.opening = opening;
  M.Podium = Podium;
})();
