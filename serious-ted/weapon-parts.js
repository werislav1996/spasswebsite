'use strict';
(() => {
  const T = THREE,
    pi = Math.PI;
  // Distances in metres. Centre of mass is measured forward of the trigger.
  // reach, right, drop, scale, yaw, balance, grip distance, rise, spring, gait, draw roll, flash, voice (Hz)
  const profiles = [
    [0.79, 0.39, 0.29, 0.92, 0.36, 0.14, 0, 0.18, 16, 1.2, 0.24, 'swing', 742],
    [0.65, 0.315, 0.208, 1, 0.19, 0.09, 0, 0.34, 24, 1, 0.15, 'pistol', 178],
    [0.66, 0.32, 0.235, 1.05, 0.205, 0.32, 0.51, 0.3, 13, 0.91, 0.28, 'buck', 72],
    [0.67, 0.33, 0.24, 1.03, 0.18, 0.29, 0.49, 0.21, 19, 0.97, 0.25, 'buck', 88],
    [0.59, 0.305, 0.225, 1, 0.205, 0.17, 0.413, 0.113, 36, 1.22, 0.17, 'auto', 213],
    [0.68, 0.34, 0.253, 1.03, 0.195, 0.28, 0.51, 0.132, 28, 1.02, 0.2, 'auto', 133],
    [0.83, 0.385, 0.33, 0.99, 0.23, 0.39, 0.36, 0.07, 34, 0.72, 0.32, 'belt', 87],
    [0.82, 0.405, 0.33, 1.04, 0.24, 0.37, 0.49, 0.23, 13, 0.77, 0.34, 'rocket', 62],
    [0.76, 0.363, 0.303, 1, 0.225, 0.27, 0.45, 0.23, 15, 0.86, 0.26, 'grenade', 96],
    [0.72, 0.34, 0.276, 0.99, 0.19, 0.29, 0.45, 0.096, 32, 0.95, 0.23, 'laser', 581],
    [0.775, 0.37, 0.306, 1.02, 0.21, 0.28, 0.4, 0.17, 23, 0.83, 0.23, 'plasma', 254],
    [0.715, 0.351, 0.277, 0.98, 0.17, 0.31, 0.42, 0.14, 21, 0.93, 0.24, 'arc', 872],
    [0.746, 0.36, 0.287, 1, 0.22, 0.35, 0.51, 0.12, 24, 0.85, 0.26, 'frost', 412],
    [0.79, 0.379, 0.343, 1, 0.24, 0.36, 0.48, 0.263, 13, 0.75, 0.33, 'piston', 79],
    [0.845, 0.399, 0.336, 1.06, 0.23, 0.41, 0.51, 0.285, 11, 0.68, 0.38, 'nova', 47],
    [0.67, 0.343, 0.223, 0.99, 0.317, 0.12, 0, 0.12, 24, 1.3, 0.19, 'slash', 1350],
    [0.77, 0.398, 0.345, 1.045, 0.57, 0.32, 0.34, 0.08, 32, 0.93, 0.28, 'exhaust', 111],
    [0.619, 0.32, 0.219, 1.07, 0.29, 0.143, 0.075, 0.412, 14, 0.94, 0.22, 'magnum', 106],
    [0.673, 0.324, 0.24, 1.01, 0.198, 0.302, 0.54, 0.282, 15, 0.95, 0.25, 'buck', 81],
    [0.787, 0.371, 0.308, 1, 0.2, 0.333, 0.45, 0.06, 36, 0.84, 0.27, 'fire', 156],
    [0.77, 0.364, 0.309, 1, 0.224, 0.4, 0.57, 0.254, 12, 0.78, 0.31, 'rifle', 93],
    [0.88, 0.411, 0.367, 1.035, 0.227, 0.46, 0.465, 0.318, 10, 0.65, 0.4, 'cannon', 41],
    [0.712, 0.306, 0.302, 0.93, 0.191, 0.08, 0.14, 0.14, 11, 0.91, 0.22, 'throw', 326],
    [0.802, 0.392, 0.333, 1, 0.247, 0.36, 0.49, 0.148, 17, 0.8, 0.26, 'swarm', 635],
    [0.789, 0.374, 0.343, 0.97, 0.244, 0.28, 0.43, 0.19, 15, 0.85, 0.3, 'piston', 126],
    [0.667, 0.347, 0.231, 0.973, 0.214, 0.137, 0, 0.362, 17, 0.99, 0.2, 'magnum', 147],
  ].map(([reach, x, y, size, yaw, balance, grip, lift, spring, gait, roll, flash, voice], id) => ({
    reach,
    x,
    y,
    size,
    yaw,
    balance,
    grip,
    lift,
    spring,
    gait,
    roll,
    flash,
    voice,
    id,
    dual: id === 1 || id === 25,
  }));
  const paint = {
    steel: 0x525d69,
    edge: 0xb6bfc2,
    ink: 0x10161e,
    rubber: 0x232730,
    brass: 0xe9aa4c,
    bronze: 0x9c5624,
    wood: 0x7b371b,
    walnut: 0x482014,
    frost: 0x91ffff,
    red: 0xac2c1e,
  };
  // A tile of scratches, machining lines and grain shared by all subassemblies.
  function surface(fur = false) {
    const m = new T.MeshPhongMaterial({
      vertexColors: true,
      specular: fur ? 0x11141a : 0x99a4b5,
      shininess: fur ? 11 : 42,
    });
    m.customProgramCacheKey = () => (fur ? 'ted-fur' : 'ted-forge');
    m.onBeforeCompile = (s) => {
      s.uniforms.forgePatina = { value: ST.mineral() };
      s.vertexShader =
        'varying vec3 vMetal;\n' +
        s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvMetal=position;');
      s.fragmentShader =
        `
      uniform sampler2D forgePatina; varying vec3 vMetal;
      float grit(vec2 p){vec3 q=fract(p.xyx*.1031); q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      ` +
        s.fragmentShader.replace(
          '#include <opaque_fragment>',
          fur
            ? `
        vec2 p=vec2(vMetal.x+vMetal.z*.39, vMetal.y-vMetal.z*.83);
        float hairs=grit(floor(p*vec2(840.,154.)));
        vec4 undercoat=texture2D(forgePatina,p*2.3);
        float tuft=sin(537.*p.x+18.*undercoat.r+sin(p.y*42.));
        outgoingLight*=.62+.27*hairs+.49*undercoat.r+.093*tuft;
        outgoingLight+=vec3(.08,.1,.14)*pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);
        #include <opaque_fragment>`
            : `
        vec3 V=normalize(vViewPosition);
        vec3 l=reflect(-V,normal);
        vec2 p=vec2(vMetal.z+vMetal.x*.54, vMetal.y+vMetal.x*.31);
        float wood=step(diffuseColor.g*3.15,diffuseColor.r)*step(diffuseColor.r,.33);
        float rubber=1.-smoothstep(.009,.037,dot(diffuseColor.rgb,vec3(.333)));
        vec4 patina=texture2D(forgePatina,p*1.53);
        vec4 etch=texture2D(forgePatina,p*5.87);
        float oxide=smoothstep(.62,.81,patina.r*.59+etch.g*.41);
        float inked=1.-smoothstep(.19,.44,patina.b);
        float knurl=sin(p.x*794.)*sin(p.y*713.);
        outgoingLight*=.68+.39*patina.r+.27*etch.g+knurl*.12*rubber;
        outgoingLight=mix(outgoingLight,outgoingLight*vec3(.64,.43,.29),oxide*(1.-wood));
        outgoingLight+=vec3(.049,.054,.058)*inked*(1.-wood)*(1.-rubber);
        float grain=grit(floor(p*vec2(1300.,1800.)));
        float cut=grit(floor(vec2(p.x*31.,(p.y+p.x*.06)*890.)));
        float sheen=pow(1.-abs(dot(normal,V)),3.);
        float glint=(1.-smoothstep(.0,.21,abs(l.y-.46)))+.4*smoothstep(.27,.9,l.y);
        outgoingLight*=mix(.84+.21*grain+.08*cut,.79+.21*sin(1300.*p.y+6.*sin(46.*p.x+4.*sin(67.*p.y)))+.24*grain,wood);
        outgoingLight+=(1.-wood)*(.99-.86*rubber)*vec3(.67,.8,1.)*(.13*glint+.24*sheen+.095*step(.989,cut));
        #include <opaque_fragment>`,
        );
    };
    return m;
  }
  function rig(id, hands) {
    const group = new T.Group(),
      profile = profiles[id],
      material = surface(),
      fur = surface(true);
    const units = [],
      parts = [];
    // All vertices are authored in the rest coordinate system. Subtract the pivot
    // precisely once when baking, so every child follows the parent through recoil.
    function part(parent, name, x = 0, y = 0, z = 0, mat = material) {
      const node = new T.Group(),
        b = ST.batch(),
        origin = new T.Vector3(x, y, z);
      node.name = name;
      node.position.copy(origin).sub(parent.userData.origin || new T.Vector3());
      node.userData = { origin, rest: node.position.clone() };
      parent.add(node);
      const piece = { node, b, mat, origin };
      parts.push(piece);
      return piece;
    }
    function anchor(parent, name, x, y, z) {
      const o = new T.Object3D();
      o.name = name;
      o.position.set(x, y, z).sub(parent.userData.origin);
      parent.add(o);
      return o;
    }
    function unit(side) {
      const frame = part(group, 'frame' + side);
      const u = { side, root: frame.node, frame: frame.b, nodes: {}, muzzles: [], ports: [], grips: [], links: [] };
      u.part = (name, x, y, z, parent = u.root, mat) => {
        const a = part(parent, name, x, y, z, mat);
        u.nodes[name] = a.node;
        return a.b;
      };
      u.tip = (x, y, z, parent = u.root) => u.muzzles.push(anchor(parent, 'muzzle', x, y, z));
      u.port = (x, y, z, parent = u.root) => u.ports.push(anchor(parent, 'ejector', x, y, z));
      u.paw = (sign, x, y, z, parent = u.root, forward = false) => {
        if (!hands) return;
        const name = forward ? 'support' : 'triggerPaw',
          b = u.part(name, x, y, z, parent, fur);
        const joint = u.nodes[name],
          f = sign;
        u.grips.push(joint);
        // Tapered forearm, carpal joint, paw pad and curled digits on the grip.
        // Stretch the forearm between the moving wrist and a shoulder socket
        // below the camera. A large melee sweep cannot expose a cut-off stump.
        const sleeve = ST.batch();
        sleeve.tendon(0x526173, 0, 0, 0.46, 0.151, 0.17, 1.15);
        sleeve.bevel(0x5a697a, 0, 0, 0.68, 0.178, 0.188, 0.58);
        for (let j = 0; j < 4; j++)
          sleeve.bevel(
            j === 0 ? paint.rubber : 0x374454,
            0,
            0,
            0.16 + j * 0.061,
            0.149 + j * 0.004,
            0.151 + j * 0.005,
            0.033,
          );
        const arm = new T.Mesh(sleeve.build(), fur);
        group.add(arm);
        u.links.push({ joint, arm, f, wrist: new T.Vector3(f * 0.052, -0.093, 0.081) });
        b.tendon(0x657388, x + f * 0.048, y - 0.064, z + 0.052, 0.148, 0.143, 0.21, 0.69, f * 0.4);
        const cuff = u.part(name + 'Cuff', x, y, z, joint);
        for (let k = 0; k < 3; k++)
          cuff.tube(
            k === 1 ? 0x3e4759 : paint.ink,
            x + f * (0.043 + 0.01 * k),
            y - 0.068 - k * 0.02,
            z + 0.055 + k * 0.022,
            0.169,
            0.036,
            0.173,
            -0.71,
            0,
            f * 0.31,
          );
        b.orb(0x788496, x + f * 0.026, y - 0.018, z + 0.014, 0.17, 0.16, 0.2);
        b.tendon(0xa1acb8, x - f * 0.015, y + 0.033, z + 0.069, 0.071, 0.084, 0.15, -0.32, f * 0.94);
        const digits = u.part(name + 'Digits', x, y, z, joint, fur);
        // The machine pistol has a vertical foregrip under the barrel.
        const cradle = forward && id !== 4;
        for (let i = 0; i < 4; i++) {
          const v = i - 1.5,
            dz = cradle ? v * 0.042 : -0.067 + Math.abs(v) * 0.006;
          const h = cradle ? 0.024 - 0.007 * v * v : 0.051 - i * 0.033;
          digits.orb(
            i === 0 ? 0xb2bcc3 : 0x98a4b1,
            x - f * 0.027,
            y + h,
            z + dz,
            0.09,
            cradle ? 0.079 : 0.045,
            cradle ? 0.048 : 0.071,
            0.08,
            f * 0.13,
            -f * 0.46,
          );
          digits.orb(0x727e8a, x - f * 0.062, y + h + 0.013, z + dz - 0.003, 0.036, 0.033, 0.037);
        }
      };
      units.push(u);
      return u;
    }
    function finish() {
      for (const { node, b, mat, origin } of parts) {
        const geo = b.build();
        if (!geo.index.count) continue;
        geo.translate(-origin.x, -origin.y, -origin.z);
        node.add(new T.Mesh(geo, mat));
      }
      group.userData = { id, units, profile };
      return group;
    }
    return { unit, finish, profile, material };
  }
  function engraving(parent, id, x, y, z, w, side = -1) {
    if (typeof document === 'undefined') return;
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = 96;
    const pen = c.getContext('2d');
    pen.textAlign = 'center';
    pen.font = 'bold 36px monospace';
    pen.fillStyle = '#111720';
    pen.fillRect(0, 0, 512, 96);
    pen.strokeStyle = '#a49062';
    pen.lineWidth = 4;
    pen.strokeRect(4, 4, 504, 88);
    pen.fillStyle = '#e6cb8f';
    pen.fillText('NASSFUTTER STUDIOS', 256, 40);
    pen.font = 'bold 29px monospace';
    pen.fillText('NS  /  KAT • ' + String(id + 1).padStart(2, '0') + ' / ' + (7409 + id * 367), 256, 78);
    const texture = new T.CanvasTexture(c);
    texture.colorSpace = T.SRGBColorSpace;
    texture.anisotropy = 4;
    const tag = new T.Mesh(new T.PlaneGeometry(w, (w * 96) / 512), new T.MeshBasicMaterial({ map: texture }));
    tag.position.set(x, y, z).sub(parent.userData.origin);
    tag.rotation.y = (side * pi) / 2;
    parent.add(tag);
  }
  Object.assign(ST, { profiles, paint, rig, engraving });
})();
