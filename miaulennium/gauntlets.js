// Die Waffen benutzen zwei Massstäbe. Die Hände arbeiten in Millimetern,
// ihre Griffpunkte folgen dem beweglichen Waffenrahmen in Kamerakoordinaten.
(() => {
  'use strict';
  const T = THREE,
    M = globalThis.MIA;
  const V = (...p) => new T.Vector3(...p),
    Z = V(0, 0, 1);
  const black = 0x101621,
    sole = 0x1c2229,
    hide = 0x413932,
    iron = 0x364358,
    steel = 0x728398,
    edge = 0xb9c9d4,
    brass = 0xe29936,
    gold = 0xffc154;
  const enamel = -1,
    led = -2;
  const profiles = new Map();
  // Höhe, Tiefe und seitlicher Versatz in der Handkamera. Eine tiefere Mündung hält
  // bei der Supernova auch die aufgeklappten Seitenschalen aus dem Fadenkreuz.
  const placement = [
    [0.087, 0.169, 0.062],
    [0.07, 0.148, 0.043],
    [0.084, 0.166, 0.056],
    [0.076, 0.162, 0.074],
    [0.099, 0.181, 0.065],
    [0.122, 0.191, 0.038],
    [0.069, 0.195, 0.09],
    [0.074, 0.164, 0.047],
    [0.095, 0.16, 0.038],
    [0.111, 0.183, 0.064],
    [0.081, 0.165, 0.078],
    [0.051, 0.205, 0.115],
    [0.075, 0.17, 0.069],
  ];
  // Abstand zum Vordergriff, Breite der vorderen Wange, Höhenversatz,
  // Neigung der Stützhand. Die beiden leichten Einhandgeräte haben keinen zweiten Griff.
  const grips = [
    [280, 134, 7, -0.08],
    [320, 102, 8, -0.08],
    null,
    [320, 132, 14, -0.06],
    [360, 92, 10, -0.14],
    [348, 138, 8, -0.11],
    [370, 153, 7, -0.18],
    [390, 118, 4, -0.08],
    [333, 169, 5, -0.11],
    [390, 177, -5, -0.07],
    [430, 75, 14, -0.15],
    [390, 183, 7, -0.05],
    null,
  ];
  // Rundum gefaste Profile mit schmaler Lichtkante. Auch Fingerplatten und
  // Leiterbahnen landen in einem gemeinsamen Puffer pro Hand bzw. Unterarm.
  const ring = [];
  for (let i = 0; i < 12; i++) {
    const a = ((i + 0.5) * Math.PI) / 6;
    ring.push([Math.cos(a), Math.sin(a)]);
  }
  const shapes = new Map();
  function contour(power) {
    if (shapes.has(power)) return shapes.get(power);
    const curve = (a) => Math.sign(a) * Math.abs(a) ** power;
    const result = ring.map(([x, y]) => [curve(x), curve(y)]);
    shapes.set(power, result);
    return result;
  }
  class Parts {
    constructor() {
      this.pos = [];
      this.rgb = [];
      this.fx = [];
      this.indices = [];
      this.bones = [];
      this.joints = [];
      this.bone(-1, V());
    }
    bone(parent, p) {
      this.joints.push({ parent, p });
      return (this.index = this.joints.length - 1);
    }
    vertex(p, color, shade = 1) {
      const c = new T.Color(color < 0 ? 0xffffff : color).multiplyScalar(shade);
      this.pos.push(p.x, p.y, p.z);
      this.rgb.push(c.r, c.g, c.b);
      this.fx.push(
        color === enamel ? 1 : color === led ? 2 : color === sole || color === black || color === hide ? -1 : 0,
      );
      this.bones.push(this.index, 0, 0, 0);
    }
    // Lagen entlang der z-Achse, optional mit einer beliebigen Gelenkrichtung.
    shell(color, rows, power = 0.79, rotation = null, origin = null) {
      const points = contour(power),
        n = points.length;
      let base = this.pos.length / 3;
      for (let j = 0; j < rows.length; j++) {
        const [z, x, y, w, h, tint = 1] = rows[j];
        for (let k = 0; k < n; k++) {
          const p = V(x + points[k][0] * w * 0.5, y + points[k][1] * h * 0.5, z);
          if (rotation) p.applyQuaternion(rotation);
          if (origin) p.add(origin);
          this.vertex(p, color, tint);
          if (!j) continue;
          const a = base + j * n + k,
            b = base + j * n + ((k + 1) % n);
          this.indices.push(a - n, b - n, a, b - n, b, a);
        }
      }
      for (let k = 1; k < n - 1; k++) {
        const back = base + (rows.length - 1) * n;
        this.indices.push(base, base + k + 1, base + k, back, back + k, back + k + 1);
      }
    }
    beam(color, a, b, w, h = w, power = 0.83, cut = 0.16) {
      const v = b.clone().sub(a),
        l = v.length(),
        q = new T.Quaternion().setFromUnitVectors(Z, v.normalize());
      const d = Math.min(l * cut, w * 0.17, h * 0.19);
      this.shell(
        color,
        [
          [0, 0, 0, w * 0.81, h * 0.81, 0.72],
          [d, 0, 0, w, h, 1.16],
          [l - d, 0, 0, w, h],
          [l, 0, 0, w * 0.82, h * 0.82, 0.74],
        ],
        power,
        q,
        a,
      );
    }
    box(color, x, y, z, w, h, d, tilt = 0) {
      const q = new T.Quaternion().setFromAxisAngle(Z, tilt);
      const f = Math.min(d * 0.18, 3.9);
      this.shell(
        color,
        [
          [-d / 2, 0, 0, w * 0.84, h * 0.85, 0.83],
          [f - d / 2, 0, 0, w, h, 1.21],
          [d / 2 - f, 0, 0, w, h],
          [d / 2, 0, 0, w * 0.84, h * 0.85, 0.69],
        ],
        0.34,
        q,
        V(x, y, z),
      );
    }
    geometry(skin = false) {
      const g = new T.BufferGeometry();
      g.setAttribute('position', new T.Float32BufferAttribute(this.pos, 3));
      g.setAttribute('color', new T.Float32BufferAttribute(this.rgb, 3));
      g.setAttribute('finish', new T.Float32BufferAttribute(this.fx, 1));
      if (skin) {
        const weights = new Float32Array(this.bones.length);
        for (let j = 0; j < weights.length; j += 4) weights[j] = 1;
        g.setAttribute('skinIndex', new T.Uint16BufferAttribute(this.bones, 4));
        g.setAttribute('skinWeight', new T.BufferAttribute(weights, 4));
      }
      g.setIndex(this.indices);
      g.computeVertexNormals();
      g.computeBoundingSphere();
      return g;
    }
  }
  // Mantel mit ineinandergreifenden Manschetten und aufliegendem Pfotensiegel.
  function sleeve() {
    const b = new Parts();
    b.shell(sole, [
      [-38, 0, 0, 124, 112],
      [2, 0, 0, 151, 131],
      [82, 0, 0, 161, 141],
      [236, 0, -7, 192, 172],
      [421, 0, -14, 223, 194],
      [610, 0, -13, 214, 182],
    ]);
    for (let i = 0; i < 4; i++) b.box(i === 2 ? iron : black, 0, 0, 11 + i * 14, 158 + i * 3, 136 + i * 3, 12);
    b.shell(
      enamel,
      [
        [43, 0, 0, 156, 149, 0.74],
        [53, 0, 0, 184, 168, 1.23],
        [128, 0, -3, 194, 177],
        [221, 0, -4, 216, 194],
        [316, 0, -8, 222, 192, 0.69],
      ],
      0.57,
    );
    b.box(black, 0, 0, 66, 193, 178, 29);
    b.box(steel, 0, 0, 62, 196, 180, 13);
    b.box(brass, 0, 0, 83, 193, 179, 9);
    b.box(iron, 0, -5, 278, 236, 208, 52);
    b.box(black, 0, -6, 303, 232, 202, 21);
    b.box(brass, 0, -6, 305, 235, 204, 9);
    for (const s of [-1, 1]) {
      b.beam(iron, V(s * 61, 58, 81), V(s * 78, 55, 265), 31, 49, 0.49);
      b.beam(edge, V(s * 62, 78, 89), V(s * 81, 71, 251), 14, 9, 0.43);
      b.beam(black, V(s * 86, 31, 86), V(s * 111, 23, 259), 28, 57, 0.47);
      b.beam(steel, V(s * 91, 40, 111), V(s * 113, 33, 242), 17, 19);
      b.beam(brass, V(s * 103, 38, 178), V(s * 112, 36, 198), 22, 26);
      for (let j = 0; j < 4; j++) {
        b.box(black, s * (52 + j * 1.7), 77, 122 + j * 22, 28, 21, 15, -s * 0.31);
        b.box(j === 0 ? led : steel, s * (52 + j * 1.7), 87, 122 + j * 22, 19, 5, 7, -s * 0.31);
      }
      for (const z of [92, 231]) {
        b.beam(black, V(s * 48, 76, z), V(s * 48, 94, z), 17);
        b.beam(edge, V(s * 48, 91, z), V(s * 48, 98, z), 10);
      }
    }
    b.box(iron, 0, 85, 164, 116, 25, 152);
    b.box(black, 0, 96, 164, 105, 15, 141);
    b.box(enamel, 0, 104, 171, 96, 11, 113);
    b.box(led, 0, 104, 104, 59, 6, 9);
    b.beam(black, V(0, 105, 170), V(0, 112, 170), 91);
    b.beam(brass, V(0, 111, 170), V(0, 115, 170), 83);
    b.beam(sole, V(0, 114, 170), V(0, 119, 170), 72);
    b.beam(gold, V(0, 118, 179), V(0, 123, 179), 36, 26);
    for (const s of [-1, 1]) {
      b.beam(gold, V(s * 21, 118, 164), V(s * 21, 123, 164), 11, 14);
      b.beam(gold, V(s * 8, 118, 154), V(s * 8, 123, 154), 13, 17);
    }
    return b.geometry();
  }
  function handShape(support) {
    const b = new Parts(),
      fingers = [];
    // Fläche der Mittelhand und gepolsterte Daumenwurzel.
    b.shell(sole, [
      [-75, 46, -82, 43, 82],
      [-52, 62, -83, 75, 119],
      [-3, 65, -83, 97, 133],
      [44, 56, -85, 122, 138],
      [80, 56, -96, 125, 134],
      [109, 71, -106, 116, 106],
    ]);
    // Der Handballen läuft hinter dem Griff in ein flexibles Bündchen aus.
    // Auf der Innenseite begrenzen die Stosskanten die einzelnen Polster.
    b.shell(sole, [
      [38, 35, -97, 109, 102],
      [64, 35, -94, 143, 127],
      [102, 49, -97, 154, 143],
      [127, 77, -109, 129, 118],
      [154, 82, -116, 109, 96],
    ]);
    b.shell(
      hide,
      [
        [58, 5, -99, 68, 88],
        [79, 2, -95, 83, 104],
        [104, 8, -94, 74, 99],
        [121, 21, -102, 55, 83],
      ],
      0.74,
    );
    for (let i = 0; i < 3; i++) {
      const x = -35 + i * 2;
      b.box(black, x, -77 - 24 * i, 87, 18, 21, 54, -0.13);
      b.box(i === 0 ? steel : iron, x - 5, -73 - 24 * i, 86, 17, 16, 39, -0.17);
    }
    b.box(iron, 43, -52, 111, 86, 29, 30, 0.32);
    b.box(enamel, 46, -45, 112, 67, 24, 29, 0.32);
    b.box(brass, 47, -37, 113, 43, 9, 24, 0.32);
    b.shell(hide, [
      [-55, 83, -84, 51, 95],
      [-28, 87, -80, 56, 118],
      [26, 85, -82, 73, 129],
      [66, 76, -86, 83, 113],
      [85, 64, -88, 85, 109],
    ]);
    b.shell(
      iron,
      [
        [-56, 91, -79, 46, 74],
        [-26, 103, -80, 46, 122],
        [22, 104, -84, 55, 132],
        [58, 98, -92, 49, 116],
        [84, 85, -98, 37, 79],
      ],
      0.49,
    );
    b.shell(
      enamel,
      [
        [-29, 121, -85, 22, 84],
        [-7, 126, -84, 25, 107],
        [31, 125, -85, 24, 101],
        [57, 116, -89, 19, 86],
      ],
      0.46,
    );
    b.box(black, 123, -41, 4, 16, 17, 66, 0.44);
    b.box(brass, 123, -34, 5, 16, 7, 47, 0.44);
    b.box(steel, 86, -24, 25, 34, 18, 71, 0.08);
    for (let j = 0; j < 4; j++) {
      b.box(iron, 113, -44 - 27 * j, -31, 34, 22, 36, 0.09);
      b.box(j === 0 ? brass : steel, 128, -44 - 27 * j, -37, 14, 14, 21, 0.09);
      b.box(black, 133, -49 - 23 * j, 20, 12, 9, 36);
    }
    for (let i = 0; i < 3; i++) b.box(i === 0 ? brass : iron, 75, -107, 123 + 10 * i, 133, 119, 9);
    // Vier Finger mit je drei Phalangen. Der Zeigefinger hat einen eigenen
    // Weg zum Abzug, die anderen drei schliessen um die Vorderkante des Griffs.
    function finger(points, width, thumb = false) {
      let parent = 0;
      const chain = [];
      for (let k = 0; k < points.length - 1; k++) {
        const a = points[k],
          end = points[k + 1],
          d = end.clone().sub(a),
          w = width * (1 - k * 0.065);
        parent = b.bone(parent, a);
        chain.push(parent);
        const from = a.clone().addScaledVector(d, -0.15),
          to = end.clone().addScaledVector(d, 0.08);
        b.beam(black, from, to, w, w * 1.08);
        b.beam(hide, a.clone().addScaledVector(d, 0.09), end, w * 1.04, w * 1.04, 0.64);
        // Schmale Schienen lassen die Knickstellen aus Leder und Gummi frei.
        const outward = thumb || support ? V(0.56, 0.83, 0) : V(0.74, 0.03, -0.67);
        const at = (f) =>
          a
            .clone()
            .addScaledVector(d, f)
            .addScaledVector(outward, w * 0.34);
        b.beam(k === 2 ? iron : steel, at(0.16), at(0.83), w * 0.85, w * 0.58, 0.53);
        if (thumb || k === 0)
          b.beam(
            k === 1 ? brass : enamel,
            at(0.27).addScaledVector(outward, 5),
            at(0.72).addScaledVector(outward, 5),
            w * 0.52,
            w * 0.37,
            0.44,
          );
      }
      fingers.push(chain);
    }
    for (let j = 0; j < 4; j++) {
      const y = -35 - 31 * j;
      if (support) {
        const z = -58 + j * 34,
          low = -128 - j * 4;
        finger([V(86, -84, z), V(64, low, z - 5), V(2, low - 4, z - 5), V(-56, low + 25, z - 6)], 30 - j * 0.85);
      } else if (j === 0) finger([V(82, y, -26), V(64, y + 8, -68), V(39, y + 6, -99), V(7, y - 1, -92)], 31);
      else finger([V(78, y, -23), V(51, y + 2, -63), V(2, y, -76), V(-54, y - 5, -45)], 31 - j * 0.92);
    }
    if (support) {
      finger([V(78, -44, 67), V(115, 4, 42), V(127, 24, -13), V(121, 32, -76)], 43, true);
    } else {
      finger([V(62, -60, 92), V(7, -36, 96), V(-41, -37, 49), V(-56, -41, -7)], 42, true);
    }
    return { geometry: b.geometry(true), joints: b.joints, fingers };
  }
  function rig(support, material) {
    if (!profiles.has(support)) profiles.set(support, handShape(support));
    const { geometry, joints, fingers } = profiles.get(support);
    const palm = new T.SkinnedMesh(geometry, material),
      bones = [];
    for (const { parent, p } of joints) {
      const bone = new T.Bone();
      if (parent < 0) palm.add(bone);
      else {
        bones[parent].add(bone);
        bone.position.subVectors(p, joints[parent].p);
      }
      bones.push(bone);
    }
    palm.bind(new T.Skeleton(bones));
    palm.frustumCulled = false;
    palm.name = support ? 'Stützhand' : 'Abzugshand';
    return { palm, chains: fingers.map((indices) => indices.map((j) => bones[j])) };
  }
  function finish() {
    const color = { value: new T.Color() },
      charge = { value: 0 };
    const material = new T.MeshPhongMaterial({ vertexColors: true, shininess: 39, specular: 0x637387 });
    material.onBeforeCompile = (shader) => {
      shader.uniforms.armorTint = color;
      shader.uniforms.firing = charge;
      shader.vertexShader =
        'attribute float finish; varying float surface; varying vec3 part;\n' +
        shader.vertexShader.replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
          surface=finish; part=position;`,
        );
      shader.fragmentShader =
        'varying float surface; varying vec3 part; uniform vec3 armorTint; uniform float firing;\n' +
        shader.fragmentShader
          .replace(
            '#include <color_fragment>',
            `#include <color_fragment>
          if(surface>.5 && surface<1.5) diffuseColor.rgb*=armorTint;
          float grain=fract(sin(dot(floor(part*1.3),vec3(1.37,5.11,6.87)))*2741.6);
          diffuseColor.rgb*=.92+.16*grain;`,
          )
          .replace(
            '#include <opaque_fragment>',
            `
          float rim=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
          if(surface<-.5)outgoingLight=mix(outgoingLight,diffuseColor.rgb,.43);
          else outgoingLight+=vec3(.22,.36,.55)*rim;
          if(surface>1.5)outgoingLight=mix(vec3(.09,.69,1.3),vec3(2.,.61,.08),firing);
          #include <opaque_fragment>`,
          );
    };
    return { material, color, charge };
  }
  // Eine Instanz je Handkamera. Die linke Hand wechselt nur das Skelett,
  // wenn statt des Vordergriffs die zweite Pistole aufgenommen wird.
  let sleeveGeometry;
  function arm(side, scene, material) {
    const trigger = rig(false, material),
      support = side < 0 ? rig(true, material) : null;
    const cuff = new T.Mesh((sleeveGeometry ??= sleeve()), material);
    cuff.name = side < 0 ? 'Unterarm links' : 'Unterarm rechts';
    scene.add(cuff, trigger.palm);
    if (support) scene.add(support.palm);
    function hide() {
      cuff.visible = trigger.palm.visible = false;
      if (support) support.palm.visible = false;
    }
    hide();
    const base = V(),
      rotation = new T.Quaternion(),
      scale = V(),
      roll = new T.Quaternion(),
      delta = V();
    function hold(frame, grip, a, t, gait, factor, calm) {
      const { palm, chains } = grip ? support : trigger;
      const active = !a.dual || a.weapon !== 2 || (a.hand || 1) === side;
      const k = active ? a.kick || 0 : 0,
        swap = T.MathUtils.smoothstep(a.swap || 0, 0, 0.16);
      const breath = calm ? 0 : Math.sin(t * 2.47) * 0.006;
      const strideLift = gait.lift + side * gait.sway * 0.28;
      frame.matrixWorld.decompose(base, rotation, scale);
      const travel = grip ? swap * 0.059 : 0;
      const width = grip ? Math.max(0.001, grip[1] * 0.00076 - 0.07) : 0;
      palm.visible = cuff.visible = true;
      palm.scale.set(side * 0.00108, 0.00105, 0.00104);
      palm.position.set(
        side * (width + travel * 0.78),
        grip ? grip[2] * 0.001 - travel + 0.022 : 0,
        grip ? -grip[0] * 0.001 + travel : 0,
      );
      palm.position.applyQuaternion(rotation).add(base);
      const twist = grip ? grip[3] + 0.053 * k : 0.037 * side * k;
      palm.quaternion.copy(rotation).multiply(roll.setFromAxisAngle(Z, twist));
      const curl =
        (grip ? 0.85 : 1) * (k * 0.077 + (a.charge || 0) * 0.066 + breath) - swap * (grip ? 0.39 : 0.044);
      for (let j = 0; j < chains.length; j++) {
        const [root, middle, tip] = chains[j];
        if (j === 4) {
          root.rotation.x = grip ? curl : -curl;
          middle.rotation.y = -curl;
          tip.rotation.y = -curl * 0.66;
        } else if (grip) {
          root.rotation.z = -curl;
          middle.rotation.z = -curl * 1.3;
          tip.rotation.z = -curl;
        } else {
          const pull = j === 0 ? curl + k * 0.244 : curl;
          root.rotation.y = pull;
          middle.rotation.y = pull * 1.13;
          tip.rotation.y = pull * 0.83;
        }
      }
      // Das Handgelenk bleibt am Griff. Der Ellbogen läuft beim Abfedern
      // nach und liegt unabhängig von der Bildschirmbreite ausserhalb des Bilds.
      cuff.position.set(82, -111, 143).multiply(palm.scale).applyQuaternion(palm.quaternion).add(palm.position);
      const z = cuff.position.z + (grip ? 0.468 : 0.397) - k * 0.042;
      delta
        .set(
          side * ((grip ? 0.51 : 0.64) * factor + 0.021 * strideLift) + breath,
          Math.min(-0.444, z * 0.577 - 0.203) - 0.079 * swap + 0.019 * strideLift - 0.022 * k -
            0.094 * gait.landing,
          z,
        )
        .sub(cuff.position);
      cuff.scale.set(0.001, 0.001, delta.length() / 589);
      cuff.quaternion.setFromUnitVectors(Z, delta.normalize());
      cuff.quaternion.multiply(
        roll.setFromAxisAngle(Z, side * (0.16 + breath + 0.061 * k - 0.13 * swap + 0.033 * strideLift + 0.09 * gait.landing)),
      );
    }
    return { hide, hold };
  }
  M.gauntlets = (scene) => {
    const { material, color, charge } = finish();
    const right = arm(1, scene, material),
      left = arm(-1, scene, material);
    function clear() {
      right.hide();
      left.hide();
    }
    return {
      clear,
      placement,
      bind(gun, id) {
        // Im Ausstellungsraum bleiben die Originalmodelle unverändert.
        // Nur die dedizierte Ego-Instanz ersetzt die starren Handschuhe.
        const frame = gun.userData.muzzle.parent;
        const old =
          frame.getObjectByName('Handschuhe') || frame.getObjectByName('weapon/' + id + '/fine/gauntlets');
        old?.removeFromParent();
        return frame;
      },
      pose(frame, side, a, t, gait, factor, calm) {
        color.value.setHex(
          a.team === 0 ? 0xc52829 : a.team === 1 ? 0x155cc5 : (M.roster[a.index ?? 0]?.color ?? 0x155cc5),
        );
        charge.value = Math.min(1, (a.kick || 0) + (a.charge || 0) * 0.64);
        frame.updateWorldMatrix(true, false);
        const grip = grips[a.weapon];
        (side === 1 ? right : left).hold(frame, null, a, t, gait, factor, calm);
        if (grip) left.hold(frame, grip, a, t, gait, factor, calm);
      },
    };
  };
})();
