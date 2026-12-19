/* Physical trim around the 540 x 900 playfield. The underlying game canvas
   remains fully usable when WebGL is unavailable or detail is disabled. */
// Shared by the 2D shadows and the meshes, even without a WebGL context.
function rampHeight(r, z) {
  return 3 + Math.sin(Math.PI * z) * (r.side ? 33 : 19);
}
(() => {
  const surface = document.createElement('canvas');
  const context = surface.getContext('webgl2', { alpha: true, antialias: true });
  if (!context || !window.THREE) return;
  const T = window.THREE;
  const renderer = new T.WebGLRenderer({ canvas: surface, context, alpha: true, antialias: true });
  surface.style.cssText =
    'position:absolute;pointer-events:none;width:104.44444%;height:102.66667%;left:-2.22222%;top:-1.33333%';
  surface.setAttribute('aria-hidden', 'true');
  const board = document.getElementById('board');
  board.after(surface);
  const scene = new T.Scene();
  const camera = new T.OrthographicCamera(-282, 282, 462, -462, 1, 1400);
  camera.position.z = 600;
  const metal = new T.MeshPhongMaterial({ color: 0x677286, specular: 0xffffff, shininess: 24 });
  const gold = new T.MeshPhongMaterial({ color: 0xffbd42, specular: 0xffeeaa, shininess: 16 });
  const glow = new T.MeshBasicMaterial();
  const lamps = Array.from({ length: 6 }, () => new T.MeshBasicMaterial());
  const housing = new T.MeshPhongMaterial({ color: 0x211f38, specular: 0x9d98b5, shininess: 24 });
  function place(shape, material, x, y, z) {
    const mesh = new T.Mesh(shape, material);
    mesh.position.set(x, y, z);
    scene.add(mesh);
    return mesh;
  }
  const rail = new T.CylinderGeometry(4, 4, 906, 16);
  const lamp = new T.SphereGeometry(2.8, 10, 8);
  for (const side of [-1, 1]) {
    place(new T.BoxGeometry(15, 914, 9), housing, side * 273, 0, 0);
    place(rail, metal, side * 269, 0, 5);
    place(new T.BoxGeometry(1.6, 896, 1), gold, side * 279, 0, 5);
    for (let j = -11; j <= 11; j++) place(lamp, lamps[(j * side + 12) % 6], side * 276, j * 39, 5);
    place(new T.BoxGeometry(556, 12, 9), housing, 0, side * 451, 0);
    place(new T.CylinderGeometry(4, 4, 548, 16), metal, 0, side * 449, 5).rotation.z = Math.PI / 2;
    for (const x of [-273, 273]) place(new T.SphereGeometry(6, 12, 8), gold, x, side * 449, 7);
  }
  scene.add(new T.HemisphereLight(0xebfaff, 0x8372cb, 1.7));
  const key = new T.DirectionalLight(0xfff3e1, 2.1);
  key.position.set(-250, 320, 380);
  scene.add(key);
  // A moving strip-light reflection and two coloured banks of arcade lamps.
  const chrome = {
    uniforms: {
      trim: { value: glow.color },
      warm: { value: gold.color },
      enamel: { value: new T.Color(0xffffff) },
    },
    vertexShader: `varying vec3 n;varying vec3 pos;
      void main(){n=normalMatrix*normal;vec4 p=modelViewMatrix*vec4(position,1.);pos=p.xyz;gl_Position=projectionMatrix*p;}`,
    fragmentShader: `varying vec3 n;varying vec3 pos;uniform vec3 trim,warm,enamel;uniform vec2 glint;
      void main(){
        vec3 N=normalize(n);vec3 r=reflect(vec3(0.,0.,-1.),N);
        vec2 uv=r.xy+pos.xy*.001;
        float y=r.y+.09*sin(uv.x*6.)+.07*pos.y/450.;
        vec3 col=mix(vec3(.018,.022,.056),vec3(.53,.70,.88),smoothstep(.04,.35,y));
        col+=warm*.42*smoothstep(.38,.92,-y);
        col+=trim*.6*pow(abs(r.x),6.);
        col+=vec3(1.)*(1.-smoothstep(.08,.14,abs(uv.y-.62+.32*uv.x)))*smoothstep(-.9,-.65,uv.x);
        col+=vec3(.8,.91,1.)*pow(1.-N.z,3.);
        col+=warm*pow(max(0.,cos(17.*uv.x)),12.)*(1.-smoothstep(.01,.13,abs(y+.25)));
        float spot=1.-smoothstep(.03,.21,length(N.xy-glint));
        col=mix(col*enamel,col,smoothstep(.67,1.2,col.r))+vec3(spot);
        gl_FragColor=vec4(mix(vec3(.005,.01,.035),col,smoothstep(.15,.42,N.z)),1.);
        #include <colorspace_fragment>
      }`,
  };
  const sphere = new T.SphereGeometry(10, 32, 20);
  const balls = Array.from({ length: 5 }, () => {
    const uniforms = { ...chrome.uniforms, glint: { value: new T.Vector2() } };
    return place(sphere, new T.ShaderMaterial({ ...chrome, uniforms }), 0, 0, 15);
  });
  let dirty = true;
  new ResizeObserver(() => {
    const width = Math.max(1, Math.round(board.clientWidth * 1.04444 * Math.min(2, devicePixelRatio)));
    renderer.setSize(width, Math.round((width * 924) / 564), false);
    dirty = true;
  }).observe(board);
  surface.addEventListener('webglcontextrestored', () => (dirty = true));
  // Orthographic projection keeps the playfield in exact 540 x 900 registration.
  // Elevation still has true parallax, controllable independently of the CSS tilt.
  const playfield = new T.Group();
  scene.add(playfield);
  const pearl = new T.MeshPhongMaterial({ color: 0xffeed6, shininess: 35, specular: 0xffffff });
  const rubber = new T.MeshPhongMaterial({ color: 0xe12950, specular: 0xaaaabb, shininess: 22 });
  const trim = new T.MeshPhongMaterial({ color: 0xe4eaee, specular: 0xffffff, shininess: 45 });
  const trackA = new T.MeshPhongMaterial({
    transparent: true,
    opacity: 0.19,
    side: T.DoubleSide,
    depthWrite: false,
    shininess: 90,
    specular: 0xbbeeff,
  });
  const trackB = trackA.clone();
  const lightA = new T.MeshBasicMaterial(),
    lightB = new T.MeshBasicMaterial();
  const accent = new T.PointLight(0xff4579, 13000, 420, 2);
  scene.add(accent);
  const fill = new T.DirectionalLight(0x77dfff, 1.1);
  fill.position.set(380, -210, 45);
  scene.add(fill);
  let lastTable,
    lastTilt,
    parallax = 0,
    lastLayout,
    lastFrame = -1,
    dynamic = [];
  function piece(parent, geo, mat, x, y, z) {
    const item = new T.Mesh(geo, mat);
    item.position.set(x, y, z);
    parent.add(item);
    return item;
  }
  function group(x, y, z) {
    const obj = new T.Group();
    obj.position.set(x - 270, 450 - y, z);
    playfield.add(obj);
    return obj;
  }
  function disc(parent, x, y, z, r1, r2, height, mat) {
    const obj = piece(parent, new T.CylinderGeometry(r1, r2, height, 32), mat, x, y, z);
    obj.rotation.x = Math.PI / 2;
    return obj;
  }
  function rod(parent, a, b, radius, mat) {
    const A = new T.Vector3(...a),
      B = new T.Vector3(...b);
    const obj = piece(
      parent,
      new T.CylinderGeometry(radius, radius, A.distanceTo(B), 9),
      mat,
      ...A.clone().lerp(B, 0.5).toArray(),
    );
    obj.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), B.sub(A).normalize());
    return obj;
  }
  function ring(parent, r, x, y, z, thickness, mat) {
    return piece(parent, new T.TorusGeometry(r, thickness, 8, 32), mat, x, y, z);
  }
  function paddle(f) {
    const bat = group(f.x, f.y, 1);
    const length = f.length || 86;
    function coat(z, w, h, mat) {
      const outline = new T.Shape();
      outline.moveTo(0, w);
      outline.lineTo(length, w);
      outline.absarc(length, 0, w, Math.PI / 2, -Math.PI / 2, true);
      outline.lineTo(0, -w);
      outline.absarc(0, 0, w, -Math.PI / 2, -1.5 * Math.PI, true);
      piece(
        bat,
        new T.ExtrudeGeometry(outline, {
          depth: h,
          bevelThickness: 1,
          bevelSize: 1,
          bevelSegments: 2,
          curveSegments: 8,
        }),
        mat,
        0,
        0,
        z,
      );
    }
    coat(0, f.r - 1, 7, rubber);
    coat(7.5, f.r - 4, 3.2, pearl);
    disc(bat, 0, 0, 12, 5.9, 6.4, 2, metal);
    rod(bat, [-3, 0, 13.4], [3, 0, 13.4], 0.8, housing);
    rod(bat, [13, 0, 12], [length - 1, 0, 12], 1.4, f.length ? glow : rubber);
    dynamic.push(() => {
      // Register the top edge of the rubber with the collision capsule.
      bat.position.y = 450 - f.y - 8 * parallax;
      bat.rotation.z = Math.atan2(f.y - f.v, f.u - f.x);
    });
  }
  // Both sides of a raised polycarbonate runway follow the same cubic
  // spline as the ramp physics. Twin tubes and supports are real meshes.
  function runway(r) {
    const run = group(0, 0, 0);
    const left = [],
      right = [],
      vertices = [],
      indices = [];
    for (let i = 0; i <= 48; i++) {
      const u = i / 48,
        [x, y] = curve(r, u);
      const [x0, y0] = curve(r, Math.max(0, u - 0.001)),
        [x1, y1] = curve(r, Math.min(1, u + 0.001));
      const length = Math.hypot(x1 - x0, y1 - y0);
      const dx = (y1 - y0) / length,
        dy = (x1 - x0) / length;
      const z = rampHeight(r, u);
      for (const sign of [-1, 1]) {
        const px = x + dx * sign * 15,
          py = -y + dy * sign * 15 - z * parallax;
        vertices.push(px, py, z);
        (sign < 0 ? left : right).push(new T.Vector3(px, py, z + 4));
        if (i % 16 === 8) rod(run, [px, py, 0], [px, py, z + 3], 2.5, metal);
      }
      if (i) {
        const n = i * 2;
        indices.push(n - 2, n - 1, n, n, n - 1, n + 1);
      }
    }
    const bed = new T.BufferGeometry();
    bed.setAttribute('position', new T.Float32BufferAttribute(vertices, 3));
    bed.setIndex(indices);
    bed.computeVertexNormals();
    piece(run, bed, r.side ? trackB : trackA, 0, 0, 0);
    for (const line of [left, right]) {
      const path = new T.CatmullRomCurve3(line);
      piece(run, new T.TubeGeometry(path, 64, 1.95, 7, false), trim, 0, 0, 0);
      piece(run, new T.TubeGeometry(path, 64, 0.9, 6, false), r.side ? lightB : lightA, 0, 0, 1.35);
    }
    const chase = piece(run, new T.SphereGeometry(2.65, 8, 6), pearl, 0, 0, 0);
    const line = new T.CatmullRomCurve3(r.side ? right : left);
    dynamic.push((time, play) => {
      // During play the ball itself drives the signal lights on the canvas.
      chase.visible = !play && data.detail && !reduceMotion.matches;
      if (!chase.visible) return;
      chase.position.copy(line.getPoint(Math.max(0, (time * 0.71) % 1)));
      chase.position.z += 2;
    });
  }
  function bumper(b, i) {
    const base = group(b.x, b.y, 0);
    const collar = new T.MeshPhongMaterial({ color: 0x465372, shininess: 32, specular: 0xffffff });
    collar.userData.local = true;
    ring(base, 35, 0, 0, 2, 3.7, metal);
    ring(base, 32, 0, 0, 6, 3.1, collar);
    const hat = new T.Group();
    base.add(hat);
    const led = new T.MeshBasicMaterial();
    led.userData.local = true;
    ring(hat, 30.6, 0, 0, 0, 2.6, led);
    ring(hat, 27.6, 0, 0, 0.1, 1.3, trim);
    // The painted icon beneath the translucent cap is the animated table decal.
    const lens = new T.MeshPhongMaterial({
      color: 0xddeaff,
      transparent: true,
      opacity: 0.095,
      depthWrite: false,
      shininess: 110,
    });
    lens.userData.local = true;
    const glass = piece(hat, new T.SphereGeometry(28, 24, 10), lens, 0, 0, 0);
    glass.scale.z = 0.23;
    for (let k = 0; k < 4; k++) {
      const a = (k * Math.PI) / 2 + Math.PI / 4;
      disc(hat, Math.cos(a) * 29, Math.sin(a) * 29, 2, 1.8, 2.2, 2, pearl);
    }
    dynamic.push((time, play) => {
      base.visible = !play || !(b.restoreAt > gameTime);
      const pulse = b.lit > 0;
      const lit = pulse || (!play && Math.floor(time * 3) % bumpers.length === i);
      hat.position.z = 13 - (pulse ? Math.sin((b.lit / 0.115) * Math.PI) * 7 : 0);
      hat.rotation.z = time * 0.24;
      led.color.set(lit ? '#fff' : i % 2 ? t.b : t.a);
      collar.color.copy(led.color).multiplyScalar(lit ? 0.89 : 0.25);
      lens.opacity = lit ? 0.24 : 0.07;
    });
  }
  function bank(w) {
    const obj = group(w.x, w.y + 17, 0);
    piece(obj, new T.BoxGeometry(10, 34, 9), housing, 0, 0, 4);
    piece(obj, new T.BoxGeometry(7, 30, 4), lightB, 0, 0, 10);
    for (const y of [-9, 0, 9]) piece(obj, new T.BoxGeometry(3, 3, 1), pearl, 0, y, 12);
    dynamic.push(() => {
      obj.visible = !w.down;
    });
  }
  function rebuild() {
    playfield.traverse((o) => {
      o.geometry?.dispose();
      if (o.material?.userData.local) o.material.dispose();
    });
    playfield.clear();
    dynamic = [];
    for (const f of flippers) paddle(f);
    for (const r of ramps) runway(r);
    bumpers.forEach(bumper);
    const railGroup = group(0, 0, 0);
    for (const w of walls) {
      if (w.kind === 'target') bank(w);
      else if (w.kind === 'sling') {
        rod(railGroup, [w.x, -w.y, 4], [w.u, -w.v, 4], 4, rubber);
        rod(railGroup, [w.x, -w.y, 8], [w.u, -w.v, 8], 1.65, pearl);
      } else if (w.kind === 'gate' || (w.y > 550 && w.v >= 550))
        rod(railGroup, [w.x, -w.y, 5], [w.u, -w.v, 5], w.r * 0.82, trim);
    }
    for (const a of posts) {
      ring(railGroup, a.r - 1, a.x, -a.y, 5, 2.7, metal);
      disc(railGroup, a.x, -a.y, 8, a.r * 0.56, a.r * 0.71, 5, trim);
      disc(railGroup, a.x, -a.y, 11, a.r * 0.38, a.r * 0.44, 2, housing);
      disc(railGroup, a.x, -a.y, 12, a.r * 0.23, a.r * 0.29, 2, glow);
    }
    const plunger = group(509, 772, 2);
    piece(plunger, new T.BoxGeometry(24, 9, 9), lightB, 0, 0, 4);
    const wire = [];
    for (let i = 0; i < 105; i++)
      wire.push(new T.Vector3(Math.cos(i * 0.55) * 8, -i * 0.51, Math.sin(i * 0.55) * 4));
    const spring = piece(
      plunger,
      new T.TubeGeometry(new T.CatmullRomCurve3(wire), 126, 1.5, 6, false),
      trim,
      0,
      -3,
      2,
    );
    dynamic.push(() => {
      plunger.position.y = 450 - 772 - charge * 46;
      spring.scale.y = 1 - charge * 0.86;
    });
  }
  const silver = new T.Color(0xecfaff);
  surface.addEventListener('webglcontextlost', () => {
    surface.style.display = 'none';
  });
  window.renderCabinet = (list, table, enabled, play, time = 0, jackpot = false) => {
    if (!enabled || context.isContextLost()) {
      surface.style.display = 'none';
      dirty = true;
      return;
    }
    if (lastTilt !== data.tilt) {
      const angle = data.tilt ? 0.245 : 0.055;
      parallax = Math.tan(angle);
      camera.top = 462 * Math.cos(angle);
      camera.bottom = -camera.top;
      camera.position.set(0, -Math.sin(angle) * 720, Math.cos(angle) * 720);
      camera.lookAt(0, 0, 0);
      camera.updateProjectionMatrix();
      lastTilt = data.tilt;
      lastLayout = null;
      dirty = true;
    }
    if (!dirty && !play && lastTable === table && time - lastFrame < 1 / 30 && showcase < 12) return;
    lastFrame = time;
    if (lastLayout !== flippers || lastTable !== table) {
      rebuild();
      lastLayout = flippers;
      lastTable = table;
    }
    dirty = false;
    surface.style.display = 'block';
    glow.color.set(data.trimColor || table.a);
    gold.color.set(table.b);
    lightA.color.set(table.a);
    lightB.color.set(table.b);
    trim.color.copy(data.trimColor ? glow.color : silver);
    rubber.color.set(data.flipperColor || (index < 3 ? '#ed3460' : table.b));
    chrome.uniforms.enamel.value.set(data.ballColor || '#ffffff');
    trackA.color.set(table.a);
    trackB.color.set(table.b);
    const phase = Math.floor(time * (jackpot ? 14 : 5)) % 6;
    lamps.forEach((lamp, i) => {
      const d = (i + phase) % 6;
      lamp.color.copy(d < 2 ? gold.color : glow.color).multiplyScalar(jackpot ? 1.65 : d < 3 ? 1 : 0.22);
    });
    key.position.x = -250 + Math.sin(time) * 85;
    accent.position.set(Math.cos(time * 1.4) * 195, Math.sin(time * 0.92) * 280, 130);
    accent.color.copy(jackpot ? gold.color : glow.color);
    accent.intensity = jackpot ? 43000 : 14000;
    for (const update of dynamic) update(time, play);
    balls.forEach((mesh, i) => {
      const b = list[i];
      mesh.visible = Boolean(play && b && !b.hidden && b.y < 891);
      if (mesh.visible) {
        const z = b.ramp ? rampHeight(b.ramp, b.z) + 10 : 10;
        // The tilted camera projects a point upwards by z * tan(angle).
        mesh.position.set(b.x - 270, 450 - b.y - z * parallax, z);
        const [x, y] = ballGlint(b);
        mesh.material.uniforms.glint.value.set(x / 10, -y / 10);
      }
    });
    renderer.render(scene, camera);
  };
})();
