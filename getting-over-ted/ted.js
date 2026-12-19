/* Pose the existing portrait mesh in local climbing coordinates. The
   collar, muzzle, ears and the joints all use the original character rig. */
(() => {
  'use strict';
  const T = window.THREE,
    { sin, cos, min, max, abs, PI } = Math;
  const sat = (x) => max(0, min(1, x));
  function parcelArt(n, wear = 0) {
    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = 460;
    const c = canvas.getContext('2d');
    const base = ['#cb8546', '#d84433', '#269996', '#236a43', '#277464', '#e6a831', '#dd9926'][n];
    c.fillStyle = base;
    c.fillRect(0, 0, 768, 460);
    let seed = 135;
    function rand() {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    }
    for (let i = 0; i < 13000; i++) {
      c.fillStyle = i % 2 ? '#ffd7a322' : '#22120911';
      c.fillRect(rand() * 768, rand() * 460, rand() * 7, rand() * 3);
    }
    for (let i = 0; i < 768; i += 5) {
      c.fillStyle = '#3911090b';
      c.fillRect(i, 0, 1, 460);
    }
    if (n === 1 || n === 4) {
      c.fillStyle = n === 4 ? '#d53331' : '#ffdb6e';
      for (let i = 55; i < 768; i += 179) c.fillRect(i, 0, 62, 460);
      c.fillRect(0, 187, 768, 56);
    }
    if (n === 2 || n === 3 || n === 5)
      for (let j = 0; j < 7; j++)
        for (let i = 0; i < 9; i++) {
          c.fillStyle = n === 5 ? '#ad591d' : '#0a3137a6';
          c.beginPath();
          c.ellipse(45 + i * 93, j * 77 + 13, n === 3 ? 16 : 26, n === 2 ? 11 : 22, 0, 0, PI * 2);
          c.fill();
        }
    c.fillStyle = '#ffe4a76e';
    c.fillRect(0, 12, 768, 57);
    c.fillRect(108, 0, 68, 212);
    c.fillStyle = '#502919';
    c.font = 'bold 60px Arial';
    c.fillText('↑↑', 36, 405);
    c.fillStyle = '#f9d699';
    c.save();
    c.translate(404, 242);
    c.rotate(-0.068);
    c.fillRect(-229, -105, 455, 208);
    c.strokeStyle = '#873521';
    c.lineWidth = 6;
    c.strokeRect(-216, -92, 429, 181);
    c.textAlign = 'center';
    c.fillStyle = '#822f22';
    c.font = '900 43px Arial';
    c.fillText('VORSICHT', 0, -22);
    c.font = '900 102px Arial';
    c.fillText(['KATZE', 'SNACK', 'WÄSCHE', 'MELONE', 'POST', 'KÄSE', 'KÖNIG'][n], 0, 62, 400);
    c.restore();
    for (let i = 0; i < 20; i++) {
      c.fillStyle = '#432414';
      c.fillRect(613 + i * 5, 358, 1 + rand() * 3, 52);
    }
    // Fold lines, scuffs and exposed paper fibres accumulate at the corners.
    for (let j = 0; j < wear; j++) {
      c.save();
      c.translate(j % 2 ? 768 : 0, 460 - (j >> 1) * 109);
      c.scale(j % 2 ? -1 : 1, 1);
      for (let i = 0; i < 4; i++) {
        const h = 38 + rand() * 102,
          w = 77 + rand() * 107;
        c.beginPath();
        c.moveTo(0, -i * 12);
        c.lineTo(w * 0.48, -h * 0.37);
        c.lineTo(w, -h);
        c.strokeStyle = '#52270f8c';
        c.lineWidth = 6;
        c.stroke();
        c.translate(1, 4);
        c.lineWidth = 3;
        c.strokeStyle = '#fff1bd99';
        c.stroke();
      }
      c.restore();
    }
    const tex = new T.CanvasTexture(canvas);
    tex.colorSpace = T.SRGBColorSpace;
    tex.anisotropy = 4;
    return tex;
  }
  // Eight tapered, head-local ribbons share a single draw call. At phone
  // scale the portrait's original fine hairs would be less than a pixel wide.
  function whiskers(head) {
    const original = head.getObjectByName('Whiskers');
    if (original) original.visible = false;
    const count = 8,
      steps = 9,
      geometry = new T.BufferGeometry();
    const points = new T.BufferAttribute(new Float32Array(count * (steps + 1) * 6), 3);
    points.setUsage(T.DynamicDrawUsage);
    geometry.setAttribute('position', points);
    const indices = [];
    for (let hair = 0; hair < count; hair++) {
      for (let i = 0; i < steps; i++) {
        const p = (hair * (steps + 1) + i) * 2;
        indices.push(p, p + 1, p + 2, p + 1, p + 3, p + 2);
      }
    }
    geometry.setIndex(indices);
    const fur = new T.Mesh(
      geometry,
      new T.MeshBasicMaterial({
        color: 0xfff6e8,
        transparent: true,
        opacity: 0.71,
        depthWrite: false,
        side: T.DoubleSide,
      }),
    );
    fur.material.forceSinglePass = true;
    fur.frustumCulled = false;
    head.add(fur);
    return (t, flow, fan, scale) => {
      const width = max(0.0025, min(0.007, 0.43 / scale));
      let vertex = 0;
      for (let k = 0; k < count; k++) {
        const side = k < 4 ? -1 : 1,
          row = k % 4;
        const ripple = 0.012 * sin(t * 3.4 + row * 0.51 + side) + 0.009 * sin(6.1 * t + side);
        const lift = flow + ripple + 0.06 * fan;
        for (let i = 0; i <= steps; i++) {
          const s = i / steps;
          const x = side * (0.114 - 0.009 * row + (0.39 - 0.025 * row - 0.025 * fan) * s);
          const y = -0.09 - 0.012 * row + s * (0.095 - 0.047 * row) + s * s * (lift - 0.068);
          const z = -0.254 - 0.091 * s + 0.147 * s * s - 0.027 * fan * s;
          const w = width * (0.94 - 0.57 * s);
          points.setXYZ(vertex++, x, y - w, z);
          points.setXYZ(vertex++, x, y + w, z);
        }
      }
      points.needsUpdate = true;
    };
  }
  function moth() {
    const bug = new T.Group();
    const wing = new T.SphereGeometry(1, 10, 6);
    const ivory = new T.MeshBasicMaterial({ color: 0xffefac });
    for (const side of [-1, 1]) {
      const panel = new T.Mesh(wing, ivory);
      panel.position.set(0.037 * side, 0.026, 0);
      panel.rotation.z = -side * 0.7;
      panel.scale.set(0.039, 0.069, 0.012);
      bug.add(panel);
    }
    const body = new T.Mesh(wing, new T.MeshBasicMaterial({ color: 0xc28238 }));
    body.scale.set(0.019, 0.055, 0.018);
    bug.add(body);
    return bug;
  }
  // The blue-grey undercoat uses the same fibre texture and rim light as
  // the portrait. A silver bib tapers towards the rim of the carton.
  function bib(material) {
    const geometry = new T.SphereGeometry(1, 48, 30);
    const p = geometry.attributes.position,
      uv = geometry.attributes.uv;
    const colors = [],
      base = new T.Color(0x676b79),
      light = new T.Color(0xc7c5c5);
    for (let i = 0; i < p.count; i++) {
      const x = p.getX(i),
        y = p.getY(i),
        z = p.getZ(i);
      const stripe = 0.043 * sin(24 * x + 3 * y) + 0.021 * cos(47 * x - 5 * y);
      const mask = sat((0.6 + y * 0.23 + stripe - abs(x)) * 3) * sat((z - 0.4) * 3);
      const color = base
        .clone()
        .lerp(light, 0.86 * mask)
        .multiplyScalar(1 - 0.34 * sat((y - 0.05) * 3.4));
      colors.push(color.r, color.g, color.b);
      p.setX(i, x * (1 - 0.13 * y));
      uv.setXY(i, uv.getX(i) * 3, uv.getY(i) * 1.5);
    }
    geometry.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    geometry.computeVertexNormals();
    return new T.Mesh(geometry, material);
  }

  // Little clumps of guard hairs share one mesh on each moving joint.
  // The roots tuck under the skin. Only the tapered tips break the outline.
  function fringe(parent, width, height, span, tint, count) {
    const points = [],
      colors = [];
    for (const s of [-1, 1]) {
      for (let i = 0; i < count; i++) {
        const t = (i + 0.5 + 0.28 * sin(i * 2.13)) / count,
          theta = span * (t - 0.56);
        const length = 0.005 + 0.066 * (0.5 + 0.5 * sin(i * 71.91 + s * 3));
        const point = (angle, r) => [s * width * cos(angle) * r, height * sin(angle) * r, 0];
        points.push(
          ...point(theta - 0.055, 0.93),
          ...point(theta + 0.05, 0.938),
          ...point(theta - 0.065, 1 + length),
        );
        const c = new T.Color(tint).multiplyScalar(0.88 + 0.18 * cos(9 * t));
        for (const scale of [0.82, 0.95, 1.12]) colors.push(c.r * scale, c.g * scale, c.b * scale);
      }
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(points, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    const fur = new T.Mesh(g, new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }));
    parent.add(fur);
    return fur;
  }

  // The running rig has rigid feet. Here each toe curls onto the lip with
  // its own pad and claw, using one instanced draw for all soft parts.
  function forepaw(foot, climbing) {
    foot.getObjectByName('Toe tufts and pads').visible = false;
    const parts = new T.InstancedMesh(new T.SphereGeometry(1, 16, 10), new T.MeshLambertMaterial(), 12);
    parts.frustumCulled = false;
    parts.instanceMatrix.setUsage(T.DynamicDrawUsage);
    foot.add(parts);
    const claws = climbing
      ? new T.InstancedMesh(
          new T.ConeGeometry(0.008, 0.04, 8),
          new T.MeshLambertMaterial({ color: 0xffefd6 }),
          4,
        )
      : null;
    if (claws) {
      claws.frustumCulled = false;
      foot.add(claws);
    }
    const node = new T.Object3D();
    function place(mesh, i, x, y, z, w, h, d, tilt = 0, roll = 0) {
      node.position.set(x, y, z);
      node.rotation.set(tilt, roll, 0);
      node.scale.set(w, h, d);
      node.updateMatrix();
      mesh.setMatrixAt(i, node.matrix);
    }
    const pink = new T.Color(0xf195a5),
      toe = new T.Color(0x868997);
    for (let i = 0; i < 12; i++)
      parts.setColorAt(i, i === 0 ? new T.Color(0x757a89) : i >= 4 && i < 8 ? toe : pink);
    place(parts, 0, 0, 0, 0.007, 0.079, 0.066, 0.081);
    place(parts, 1, 0, -0.059, 0.003, 0.03, 0.013, 0.027);
    for (const s of [-1, 1]) place(parts, s < 0 ? 2 : 3, s * 0.021, -0.057, 0.022, 0.022, 0.014, 0.02);
    return (t, load, spread, scratch, gripping) => {
      if (claws) claws.visible = gripping;
      for (let i = 0; i < 4; i++) {
        const j = i - 1.5;
        const curl = load * (0.85 + 0.15 * sin(t * 8 + i * 1.6)) + scratch * 0.23 * sin(t * 39 + i * 2);
        const x = j * (0.034 + 0.004 * spread + 0.002 * load);
        const y = -0.005 - 0.016 * curl,
          z = -0.07 + abs(j) * 0.011 + 0.009 * curl;
        place(parts, 4 + i, x, y, z, 0.029, 0.043, 0.047, -0.55 * curl, -j * 0.13);
        place(
          parts,
          8 + i,
          x,
          y - 0.042,
          z - 0.004 + 0.008 * curl,
          0.0145,
          0.01,
          0.018,
          -0.55 * curl,
          -j * 0.13,
        );
        if (claws && gripping)
          place(
            claws,
            i,
            x,
            y - 0.024,
            z - 0.044,
            1,
            0.72 + 0.4 * curl + 0.62 * scratch,
            1,
            -2.12 - 0.28 * curl,
          );
      }
      parts.instanceMatrix.needsUpdate = true;
      if (claws && gripping) claws.instanceMatrix.needsUpdate = true;
    };
  }

  function contactShade(parent) {
    const c = document.createElement('canvas');
    c.width = c.height = 48;
    const ctx = c.getContext('2d'),
      gradient = ctx.createRadialGradient(24, 24, 0, 24, 24, 24);
    gradient.addColorStop(0, '#271417aa');
    gradient.addColorStop(1, '#27141700');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 48, 48);
    const shade = new T.Mesh(
      new T.PlaneGeometry(1, 1),
      new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false }),
    );
    parent.add(shade);
    return shade;
  }

  class Climber {
    constructor() {
      this.renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' });
      this.renderer.setClearColor(0, 0);
      this.scene = new T.Scene();
      this.cam = new T.OrthographicCamera(-2.45, 2.45, 2.45, -2.45, 0.1, 24);
      this.cam.position.z = 8;
      const sky = new T.HemisphereLight(0xfff4ec, 0xf5c0b3, 1.73);
      const light = new T.DirectionalLight(0xfff1db, 2.08);
      light.position.set(-3, 4, 5);
      const rim = new T.DirectionalLight(0xffce86, 2.8);
      rim.position.set(2, 3, -3);
      this.scene.add(sky, light, rim);
      this.rig = new TedCat();
      const r = this.rig;
      r.root.rotation.y = PI;
      r.setCollar(0xd64428);
      r.trunk.visible = false;
      for (const l of r.legs) {
        l.skin.visible = !l.back;
        l.foot.visible = !l.back;
      }
      const box = new T.Group();
      this.box = box;
      this.scene.add(box, r.root);
      this.shapes = [];
      const cube = new T.BoxGeometry(1, 1, 1);
      const solid = (x, y, z, w, h, d, color, rot = 0) => {
        const obj = new T.Mesh(cube, new T.MeshLambertMaterial({ color }));
        obj.position.set(x, y, z);
        obj.scale.set(w, h, d);
        obj.rotation.z = rot;
        box.add(obj);
        return obj;
      };
      this.front = solid(0, -0.049, 0.348, 1.015, 0.697, 0.065, 0xffffff);
      this.front.geometry = cube.clone();
      solid(0, -0.387, 0, 1.02, 0.045, 0.7, 0x835134);
      this.inner = solid(0, 0.205, 0, 0.98, 0.066, 0.65, 0x492b24);
      this.back = solid(0, 0.29, -0.323, 1.04, 0.24, 0.05, 0xe3a668);
      for (const side of [-1, 1]) {
        this.shapes.push(solid(0.498 * side, -0.044, 0, 0.04, 0.686, 0.69, 0xaa6937));
        this.shapes.push(solid(0.61 * side, 0.246, 0, 0.24, 0.034, 0.68, 0xe1a05e, -0.29 * side));
      }
      this.flap = solid(0, 0.292, 0.39, 1.05, 0.044, 0.047, 0xffcd8c);
      this.flap.geometry = new T.BoxGeometry(1, 1, 1, 20, 1, 1);
      this.unfolded = this.flap.geometry.attributes.position.clone();
      this.chest = bib(r.trunk.material);
      this.scene.add(this.chest);
      fringe(this.chest, 1, 1, 1.14, 0x73727d, 32);
      const cheek = fringe(r.head, 0.302, 0.253, 0.78, 0x989397, 24);
      cheek.position.set(0, -0.051, -0.042);
      this.shadows = [contactShade(box), contactShade(box)];
      const chin = contactShade(this.scene);
      chin.scale.set(0.79, 0.197, 1);
      this.chin = chin;
      for (const leg of r.legs.slice(2)) {
        const color = leg.skin.geometry.attributes.color,
          uv = leg.skin.geometry.attributes.uv;
        for (let i = 0; i < color.count; i++) {
          const t = uv.getY(i);
          const shade =
            1.04 + 0.11 * cos(7 * t) - 0.13 * (0.5 + 0.5 * sin(37 * t + 0.6 * cos(uv.getX(i) * 2 * PI)));
          color.setXYZ(i, color.getX(i) * shade, color.getY(i) * shade, color.getZ(i) * shade);
        }
        leg.tuft = fringe(this.scene, 0.119, 0.133, 1.37, 0x838592, 17);
        leg.flex = forepaw(leg.foot, leg === r.legs[2]);
      }
      this.whiskers = whiskers(r.head);
      this.moth = moth();
      this.scene.add(this.moth);
      this.tongue = new T.Mesh(
        new T.SphereGeometry(1, 12, 8),
        new T.MeshLambertMaterial({ color: 0xff91a7 }),
      );
      r.head.add(this.tongue);
      this.skin(0);
      this.resetPose();
    }
    resetPose() {
      this.pose = new ClimberPose();
      this.clock = 0;
      this.puff = this.salute = this.lick = this.thump = 0;
      this.foldCorner(0);
      this.shock = 0;
      this.cheer = 0;
      this.look = 0;
      this.tired = 0;
      this.appraisal = this.pride = this.irritation = this.attention = this.cueSide = 0;
      this.dilation = 0.24;
    }
    skin(n, wear = 0) {
      if (n === this.design && this.scuffs === wear) return;
      this.scuffs = wear;
      this.design = n;
      const mat = this.front.material;
      mat.map?.dispose();
      mat.map = parcelArt(n, wear);
      mat.needsUpdate = true;
      const tint = [0xcc8446, 0xc63925, 0x45a6a3, 0x408846, 0xcc3333, 0xffbe2e, 0xffbc36][n];
      this.shapes.forEach((v) => v.material.color.setHex(tint));
    }
    listen(side) {
      this.cueSide = Math.sign(side);
      this.attention = 1;
    }
    act(event) {
      this.pose.act(event);
      if (event.recordHeight) this.pride = 1;
      if (event.type === 'saveGrip') this.appraisal = 1;
      if (event.type === 'fall') {
        this.shock = 1;
        const repeat = max(event.repeat, event.attempts || 0);
        this.irritation = sat((repeat - 1) / 4);
        if (repeat > 1) this.thump = 1;
      }
      if (event.type === 'crux' || event.type === 'firstRide' || (event.type === 'higher' && event.challenge))
        this.salute = 1;
      if (event.type === 'ham') this.lick = 1;
      if (['area', 'fish', 'higher', 'switch'].includes(event.type)) this.cheer = 0.85;
    }
    // Compress the top of each wall independently, leaving the base and
    // permanent dents in place. The resting paw follows this same rim.
    foldCorner(corner) {
      if (corner === this.corner) return;
      this.corner = corner;
      const front = this.front.geometry.attributes.position;
      for (let i = 0; i < front.count; i++)
        if (front.getY(i) > 0) front.setY(i, 0.5 - (2 * front.getX(i) * corner) / this.front.scale.y);
      front.needsUpdate = true;
      this.inner.rotation.z = this.back.rotation.z = this.flap.rotation.z = -Math.atan(2 * corner);
      for (let i = 0; i < this.shapes.length; i += 2) {
        const drop = i === 0 ? -corner : corner;
        this.shapes[i].scale.y = 0.686 - drop;
        this.shapes[i].position.y = -0.044 - drop / 2;
        this.shapes[i + 1].position.y = 0.246 - drop;
      }
    }
    draw(ctx, sx, sy, u, m, dt, mode, still, ending = 0) {
      const menu = mode === 'menu',
        r = this.rig;
      const t = still ? 0 : (this.clock += dt);
      const resting = menu || !!ending;
      const idle = resting || !m.on || m.grip ? 0 : m.perched;
      // A sleeping cat draws in the unladen paw. The very first input
      // restores the world-space target with no delay or simulated movement.
      this.tuck = still ? 0 : ClimberPose.tuck(idle);
      const pose = this.pose.update(m, dt, resting || still ? 0 : m.angle, still, resting, this.tuck);
      this.salute = max(0, this.salute - dt / 1.3);
      this.lick = max(0, this.lick - dt / 1.5);
      this.thump = max(0, this.thump - dt / 1.85);
      this.shock = max(0, this.shock - dt * 0.66);
      this.cheer = max(0, this.cheer - dt * 1.46);
      const skating = !still && !resting ? sat((m.glide || 0) / 5) * (1 - pose.brace) : 0;
      const falling = !m.grip && !m.on?.smooth && !menu && !ending ? sat((-m.vy - 2) / 8) : 0,
        effort = m.grip ? sat(0.7 * m.strain + 0.32 * Math.hypot(m.px - m.x, m.py - m.y)) : 0;
      const relief = sat(m.catchTime * 0.86),
        glare = sat(m.glare * 2.4);
      const expression = max(this.shock, falling, 0.79 * skating, pose.catch, pose.scratch);
      const active = !still && !menu && !ending;
      this.attention = max(0, this.attention - dt * 1.48);
      this.appraisal = max(0, this.appraisal - dt * 0.74);
      this.pride = max(0, this.pride - dt * 0.58);
      this.irritation = max(0, this.irritation - dt * 0.24);
      const checkBelow = active ? sin(PI * this.appraisal) : 0;
      const glance = active && m.on ? sin(PI * this.pride) : 0;
      const annoyed = active ? this.irritation : 0;
      const bracePull = !resting && m.grip && !m.on && !m.pivot ? sat(m.vy * 0.21 + pose.load * 0.52) : 0;
      const bone = active && m.temptation;
      const pawAtBone = bone ? sin((PI * (idle - 4)) / 3) ** 2 * (0.8 + 0.2 * cos(10 * idle)) : 0;
      const boneX = bone ? bone.x - m.x : 0,
        boneY = bone ? bone.y - m.y : 0;
      const proud = active && !falling && !m.grip && !m.brake ? sin(PI * this.salute) : 0;
      const lick = active && !falling ? sin(PI * this.lick) * sat(1.4 * sin((1 - this.lick) * PI * 3)) : 0;
      this.tongue.visible = lick > 0.015;
      if (this.tongue.visible) {
        this.tongue.position.set(0.015 * sin(PI * this.lick * 4), -0.158 + lick * 0.032, -0.298);
        this.tongue.scale.set(0.028 * lick, 0.017 + 0.038 * lick, 0.014);
        this.tongue.rotation.z = 0.32 * sin(PI * this.lick * 4);
      }
      // A visitor appears only on a quiet perch between washing and sleep.
      // All gestures use the resting paw. The climbing paw stays on the hit.
      const visit = active ? sat((idle - 18) / 6) : 0;
      const watch = sin(PI * visit) ** 2;
      const bat = watch * sat(1 - abs(visit - 0.55) * 14);
      this.moth.visible = watch > 0.001;
      if (this.moth.visible) {
        const escape = sat((visit - 0.55) * 6);
        this.moth.position.set(
          pose.side * (-0.72 - 0.46 * escape + 0.115 * sin(visit * 18)),
          1 + 0.09 * cos(visit * 20) + 0.54 * escape,
          0.57,
        );
        this.moth.rotation.z = 0.42 * cos(visit * 17);
        this.moth.scale.set(watch * (0.74 + 0.26 * sin(t * 24)), watch, watch);
      }
      const { scratch, impact, squeeze } = pose;
      const tremor = still ? 0 : pose.load * 0.026 * sin(t * 63) + scratch * 0.044 * sin(t * 38);
      this.skin(this.design, Math.min(5, Math.ceil(m.wear * 5)));
      this.foldCorner(pose.corner);
      for (let i = 1; i < this.shapes.length; i += 2) {
        const side = i === 1 ? -1 : 1;
        this.shapes[i].rotation.z =
          -side * (0.29 + m.wear * (i === 1 ? 0.54 : 0.26) + (still ? 0 : 0.19 * sin(t * 17) * impact));
      }
      const wash = active ? sin(PI * sat((idle - 12) / 4)) ** 2 : 0;
      const yawn = active ? sin(PI * sat((idle - 24.5) / 3.25)) ** 2 : 0;
      const sleep = ending ? sat((ending - 3) / 2) : idle > 28 ? 1 : 0;
      this.tired = sleep ? this.tired + (sleep - this.tired) * (1 - Math.exp(-dt * 3)) : 0;
      const collapse = this.tired,
        breathe = sin(t * 2.5) * 0.014 + relief * 0.031 * sin((1.65 - m.catchTime) * 5) + 0.019 * yawn;
      const aim = menu ? 0.04 * sin(t * 0.96) : sat(abs(m.px - m.x)) * Math.sign(m.px - m.x);
      const lookAt =
        glare > 0.15 || this.shock > 0.4
          ? 0
          : ending
            ? ending < 1.5
              ? -0.94
              : ending < 2.75
                ? 0.9
                : 0
            : aim;
      const target = lookAt * (1 - watch) * (1 - proud) * (1 - wash) - (watch + 0.46 * wash) * pose.side;
      const gaze =
        (target * (1 - pawAtBone) + Math.sign(boneX) * pawAtBone) * (1 - glance) * (1 - checkBelow);
      this.look += (gaze - this.look) * (1 - Math.exp(-dt * 11));
      this.box.rotation.set(0.074, menu ? -0.12 : -0.04, pose.turn, 'YXZ');
      this.box.scale.y = 1 - impact * 0.25 - m.wear * 0.082;
      this.box.position.y = -impact * 0.1 - m.wear * 0.032;
      const squash = collapse * 0.255 + impact * 0.33;
      const chestY =
        0.443 + pose.y * 0.84 - squash * 0.76 + breathe + 0.052 * proud - 0.028 * effort + 0.063 * bracePull;
      this.chest.position.set(pose.x * 0.78, chestY - 0.057, 0.032);
      this.chest.scale.set(0.403 + impact * 0.045, 0.421 + 0.13 * pose.up - 0.068 * impact, 0.329);
      this.chest.rotation.z = pose.roll;
      const headY =
        0.911 +
        pose.y -
        0.112 * pose.duck +
        breathe -
        squash -
        0.038 * effort +
        0.024 * this.cheer +
        0.049 * glance -
        0.084 * checkBelow +
        0.046 * bracePull +
        proud * (0.074 + 0.037 * sin(3 * PI * this.salute)) +
        0.04 * bat +
        0.06 * yawn -
        0.033 * wash;
      const headX = -(pose.x - 0.162 * pose.dodge + 0.057 * this.look - 0.065 * sin(pose.roll));
      this.chin.position.set(-headX, headY - 0.324, 0.371);
      this.chin.material.opacity = 0.57 * (1 - collapse);
      r.update(still ? 0 : dt, { idle: true, panic: expression, look: this.look * 0.028 });
      if (yawn > 0.01) {
        r.jaw.visible = true;
        r.jaw.scale.set(0.74 + 0.24 * yawn, 0.98 * yawn, 1);
        r.cheeks.morphTargetInfluences[0] = yawn;
      }
      this.whiskers(
        t,
        still ? 0 : falling * 0.105 - 0.045 * collapse,
        expression + 0.45 * watch + 0.33 * lick,
        u,
      );
      r.head.position.set(headX, headY, -0.128);
      r.head.scale.setScalar(menu ? 1.49 : 1.41);
      r.head.rotation.set(
        0.037 +
          0.15 * collapse +
          0.18 * proud +
          0.09 * glance -
          0.32 * checkBelow +
          0.14 * bat +
          0.19 * yawn -
          0.13 * wash +
          (menu ? 0.015 : Math.max(-0.14, Math.min(0.2, (m.py - m.y) * 0.132))),
        0.34 * this.look,
        0.068 * sin(0.85 * t) +
          glare * 0.21 +
          0.083 * annoyed * sin(4 * t) +
          0.16 * watch +
          0.1 * lick +
          tremor * 0.5 +
          0.1 * effort +
          0.18 * collapse -
          pose.roll +
          wash * 0.12 * sin(8 * t),
        'YXZ',
      );
      r.band.position.set(-pose.x + 0.062 * pose.dodge, headY - 0.34 + squash * 0.17, -0.151);
      r.band.rotation.set(0.14, 0, -pose.roll);
      r.band.scale.setScalar(1.39);
      r.bell.rotation.set(-0.24, 0, 0.084 * sin(t * 2) + pose.bell - 0.27 * impact);
      const blink = max(
        collapse,
        glare * 0.44,
        0.34 * annoyed,
        yawn * 0.94,
        0.53 * wash * sat(sin(t * 9)),
        min(1, proud ** 3 * 1.07),
        0.36 * lick,
        relief * 0.61 * sat(sin((1.65 - m.catchTime) * 3.5)),
        1 - sat(abs(((t + 1.8) % 4.64) - 0.14) / 0.105),
      );
      const darkness = [0.47, 0.26, 0.14, 0.18, 0.35, 0.3, 0.08, 0.29][m.zone];
      const danger = max(expression * 1.39, (m.on?.stress || 0) * 0.81, 0.46 * effort);
      const pupil = resting ? 0.19 : max(darkness, danger);
      this.dilation +=
        (pupil - this.dilation) * (still ? 1 : 1 - Math.exp(-dt * (pupil > this.dilation ? 14 : 3)));
      for (let i = 0; i < 2; i++) {
        r.eyes[i].set(this.dilation, blink, -this.look * 0.5);
        const ear = i ? -1 : 1;
        if (active)
          r.ears[i].rotation.y +=
            this.cueSide * sin(PI * this.attention) * (ear === this.cueSide ? 0.54 : 0.16);
        r.ears[i].rotation.z += ear * 0.22 * annoyed;
        r.ears[i].rotation.z += (i ? -1 : 1) * (0.33 * expression + 0.1 * glare);
        r.ears[i].rotation.x += 0.48 * expression + 0.34 * effort + 0.17 * collapse + 0.07 * sin(6 * t + i);
      }
      const tail = r.tail;
      // Fur rises quickly and takes longer to settle after a catch. The
      // distal joints lag behind the first lash of an irritated tail.
      this.puff +=
        ((active ? falling : 0) - this.puff) * (1 - Math.exp(-dt * (falling > this.puff ? 17 : 3.8)));
      const puff = still ? 0 : this.puff;
      const thickness = 1 + 0.77 * puff;
      const phase = (1 - this.thump) * PI * 5;
      const lash = active ? sin(PI * this.thump) * (0.24 + annoyed * 0.23) : 0;
      const sway =
        skating * (0.22 - 0.11 * m.spin + 0.06 * sin(12 * t)) +
        sin(t * 1.7) * 0.075 +
        pose.turn * 0.24 +
        0.13 * pose.lag;
      const tip = 1.36 * sway + lash * sin(phase - 0.7) + 0.67 * puff + 0.28 * proud + 0.19 * pose.tip;
      tail.bend([
        [0.19 - 0.53 * pose.x, 0.28, 0.12, 0.094, 0.092],
        [0.46 - 0.28 * pose.x, 0.38, 0.16, 0.107, 0.11],
        [0.68, 0.36, 0.13, 0.104 * (1 + puff * 0.32), 0.105 * (1 + puff * 0.32)],
        [
          0.77,
          0.12 + sway + 0.135 * puff + 0.28 * lash * sin(phase),
          0.03,
          0.105 * thickness,
          0.103 * thickness,
        ],
        [0.84 + 0.045 * puff, -0.1 + sway + 0.44 * tip, -0.07, 0.103 * thickness, 0.105 * thickness],
        [
          0.99 + 0.035 * puff + 0.09 * pose.tip,
          -0.16 + 0.8 * tip,
          -0.1,
          0.096 * thickness,
          0.097 * thickness,
        ],
        [1.1 + 0.03 * puff, -0.055 + tip, -0.1, 0.079 * thickness, 0.077 * thickness],
        [
          1.08 + 0.028 * puff + 0.09 * lash * sin(phase - 1),
          0.08 + tip,
          -0.1,
          0.053 * thickness,
          0.048 * thickness,
        ],
        [
          1.04 + 0.015 * puff + 0.18 * lash * sin(phase - 1.4),
          0.116 + tip + 0.16 * lash * sin(phase - 1.4),
          -0.1,
          0.004,
          0.004,
        ],
      ]);
      // The portrait rig faces the camera after a half-turn, so convert
      // world x and depth exactly once, at the skinning boundary.
      const reach = !resting;
      const restX = -pose.side * (0.324 + 0.065 * pose.brace);
      const brace = sat(1 - proud - bat - wash - falling - pawAtBone);
      const lip = this.flap.geometry.attributes.position;
      for (let i = 0; i < lip.count; i++) {
        const x = lip.getX(i);
        const press = (center) => sat(1 - ((x - center) / 0.215) ** 2) ** 2;
        const force =
          brace * press(restX) * (0.29 + 0.57 * pose.brace + 0.52 * impact + 0.23 * bracePull) +
          0.35 * press(pose.side * 0.324) * (resting ? 1 : this.tuck);
        lip.setY(i, this.unfolded.getY(i) - force * 0.4);
      }
      lip.needsUpdate = true;
      const hand = (leg, x, y, working, weight, seat) => {
        const arm = pose.arm(x, y, leg === r.legs[2], chestY, working ? tremor : 0);
        leg.skin.bend(arm.joints.map(([cx, cy, z, radius]) => [-cx, cy, -z, radius, radius * 0.98]));
        leg.tuft.position.set(arm.elbowX, arm.elbowY, arm.elbowZ);
        leg.tuft.rotation.z = -arm.angle;
        leg.foot.position.set(-x, y, -arm.z);
        if (leg === r.legs[2]) {
          this.occluded = arm.z < 0.41 && Math.hypot((x + headX) / 0.42, (y - headY) / 0.35) < 1;
        }
        const clench = working ? squeeze : (0.44 + 0.44 * pose.brace) * weight;
        const size = working ? 1.76 : 1.58;
        leg.foot.scale.set(
          size * (1 + 0.087 * clench + 0.08 * falling),
          size * (1 - 0.14 * clench),
          size * (1 - 0.075 * clench),
        );
        leg.foot.rotation.set(
          working
            ? 1.24 - 0.93 * this.tuck - 0.55 * clench + 0.23 * scratch * sin(t * 33)
            : 0.31 + 0.81 * proud + 0.71 * bat + 0.41 * wash + 0.74 * falling,
          0,
          working
            ? (1 - this.tuck) * arm.angle + 1.7 * tremor
            : -pose.turn + pose.side * (0.11 + 0.24 * proud * sin(4 * PI * this.salute)),
          'ZXY',
        );
        leg.flex(t, clench, falling, working ? scratch : 0, working && (!!m.grip || scratch > 0));
        const shadow = this.shadows[leg === r.legs[2] ? 0 : 1];
        shadow.position.set(seat, 0.281, 0.418);
        shadow.scale.set(0.365, 0.098, 1);
        shadow.material.opacity = 0.84 * weight;
      };
      const seat = (local) => pose.rim(local, this.box.scale.y, this.box.position.y);
      const [seatX, seatY] = seat(restX);
      const seatSide = pose.side * 0.324;
      const [hx, hy] = seat(seatSide);
      const tucked = reach ? this.tuck : 1;
      hand(
        r.legs[2],
        (m.px - m.x) * (1 - tucked) + hx * tucked,
        (m.py - m.y) * (1 - tucked) + hy * tucked,
        reach && tucked < 1,
        tucked,
        seatSide,
      );
      const restReach =
        0.28 * skating + 0.35 * bat + proud * (0.21 + 0.08 * sin(4 * PI * this.salute)) + 0.18 * falling;
      hand(
        r.legs[3],
        seatX -
          pose.side * restReach +
          wash * (-headX - 0.15 * pose.side - seatX) +
          pawAtBone * (0.82 * Math.sign(boneX) - seatX),
        seatY +
          wash * (headY - 0.24 + 0.046 * sin(t * 9) - seatY) +
          (0.38 + 0.058 * sin(9 * t)) * skating +
          0.46 * proud +
          0.61 * bat +
          pawAtBone * min(0.53, max(0.06, boneY - seatY)) -
          0.024 * pose.brace +
          falling * (0.13 + 0.042 * sin(11 * t)),
        false,
        brace,
        restX,
      );
      const size = min(1240, max(250, Math.round(4.9 * u * (ctx.getTransform().a || 1))));
      if (abs((this.res || 0) - size) > 30) {
        this.renderer.setSize(size, size, false);
        this.res = size;
      }
      this.renderer.render(this.scene, this.cam);
      ctx.drawImage(this.renderer.domElement, sx - 2.45 * u, sy - 2.45 * u, 4.9 * u, 4.9 * u);
    }
  }
  window.TedClimber = Climber;
})();
