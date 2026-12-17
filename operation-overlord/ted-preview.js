import { generalTed } from './ted-model.js';
const T = window.THREE,
  $ = (id) => document.getElementById(id);
function preview() {
  const canvas = $('portrait'),
    renderer = new T.WebGLRenderer({ canvas, antialias: true, alpha: true });
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(31, 1, 0.03, 24);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;
  const sun = new T.DirectionalLight(0xffe5c2, 2.54);
  sun.position.set(2.4, 4.6, 3.4);
  sun.castShadow = true;
  Object.assign(sun.shadow.camera, { left: -1.7, right: 1.7, bottom: -1.7, top: 1.7, near: 0.1, far: 12 });
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.normalBias = 0.0025;
  sun.shadow.bias = -0.0002;
  sun.shadow.camera.updateProjectionMatrix();
  const rim = new T.DirectionalLight(0xd8ecff, 2.5);
  rim.position.set(-3, 2, -3);
  scene.add(sun, rim, new T.HemisphereLight(0xe2edff, 0xb9a17e, 1.49));
  const ted = generalTed();
  scene.add(ted);
  const platform = new T.Group();
  scene.add(platform);
  function stage(r, h, y, c) {
    const m = new T.Mesh(
      new T.CylinderGeometry(r, r + 0.007, h, 96),
      new T.MeshStandardMaterial({ color: c, roughness: 0.8 })
    );
    m.position.y = y;
    m.receiveShadow = true;
    platform.add(m);
    return m;
  }
  stage(1.18, 0.09, -0.046, 0x42483d);
  stage(1.198, 0.016, -0.087, 0x928361);
  stage(1.195, 0.07, -0.124, 0x222d29);
  const markings = new T.Group();
  platform.add(markings);
  const ticks = new T.InstancedMesh(new T.BoxGeometry(), new T.MeshStandardMaterial({ color: 0xaca07e }), 72);
  const temp = new T.Object3D();
  for (let i = 0; i < 72; i++) {
    const a = (i * Math.PI) / 36;
    temp.position.set(Math.sin(a) * 1.109, 0.0001, Math.cos(a) * 1.109);
    temp.rotation.y = a;
    temp.scale.set(i % 9 ? 0.005 : 0.009, 0.002, i % 9 ? 0.033 : 0.085);
    temp.updateMatrix();
    ticks.setMatrixAt(i, temp.matrix);
  }
  markings.add(ticks);
  const wall = new T.Mesh(
    new T.BoxGeometry(2.16, 0.722, 0.66),
    new T.MeshStandardMaterial({ color: 0x757669 })
  );
  wall.position.y = 0.36;
  wall.receiveShadow = wall.castShadow = true;
  scene.add(wall);
  let theta = 0.57,
    elevation = 0.215,
    rotate = false,
    drag = null,
    zoom = 1,
    entered = performance.now(),
    prev = entered;
  const setRotate = (v) => {
    rotate = v;
    $('turn').setAttribute('aria-pressed', String(v));
  };
  const actor = { x: 0, y: 0, z: 0, yaw: Math.PI, hp: 100 };
  function pose() {
    entered = performance.now();
    $('helmet').disabled = $('pose').value === 'dinner';
    wall.visible = $('helmet').disabled;
  }
  $('pose').onchange = pose;
  pose();
  for (const button of document.querySelectorAll('[data-angle]'))
    button.onclick = () => {
      setRotate(false);
      theta = (Number(button.dataset.angle) * Math.PI) / 180;
      elevation = 0.15;
    };
  $('turn').onclick = () => setRotate(!rotate);
  $('zoom').oninput = () => {
    zoom = +$('zoom').value / 100;
  };
  $('reset').onclick = () => {
    theta = 0.57;
    elevation = 0.215;
    zoom = 1;
    $('zoom').value = 100;
    setRotate(false);
    $('pose').value = 'watch';
    $('talk').checked = false;
    $('helmet').checked = true;
    pose();
  };
  canvas.onpointerdown = (e) => {
    drag = e;
    canvas.setPointerCapture(e.pointerId);
    setRotate(false);
  };
  canvas.onpointermove = (e) => {
    if (drag?.pointerId !== e.pointerId) return;
    theta -= (e.clientX - drag.clientX) * 0.013;
    elevation = Math.min(1.1, Math.max(0.01, elevation + (e.clientY - drag.clientY) * 0.007));
    drag = e;
  };
  canvas.onlostpointercapture = () => (drag = null);
  canvas.onwheel = (e) => {
    e.preventDefault();
    $('zoom').value = zoom * 100 - e.deltaY * 0.11;
    $('zoom').oninput();
  };
  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(canvas);
  resize();
  function frame(now) {
    const dt = Math.min((now - prev) * 0.001, 0.08);
    prev = now;
    if (rotate) theta += dt * 0.48;
    const t = (now - entered) * 0.001,
      mode = $('pose').value,
      dinner = mode === 'dinner' ? t % 19 : null;
    const leap = mode === 'jump' ? Math.max(0, Math.sin(t * 3.15)) : 0;
    const speed = mode === 'move' ? 3.1 : mode === 'sneak' ? 1.07 : 0;
    Object.assign(actor, {
      pose: mode,
      dinner,
      speed,
      phase: t * speed * 3.05,
      duck: mode === 'sneak' ? 0.89 : mode === 'flinch' ? 1 : 0,
      jump: leap,
      y: leap * 0.39,
      remove: wall.visible ? Math.max(0, Math.min(1, (dinner - 0.6) / 1.4)) : $('helmet').checked ? 0 : 1,
      bare: wall.visible ? dinner >= 2 : !$('helmet').checked,
    });
    ted.animate(actor, t, $('talk').checked || (wall.visible && dinner > 8.55 && dinner < 10.7));
    const d = ((wall.visible ? 4.58 : 3.52) * Math.max(1, 1.21 / camera.aspect)) / zoom;
    const cy = (wall.visible ? 0.95 : 0.548) + (zoom - 1) * 0.21;
    const cz = mode === 'watch' || speed ? Math.min(0.44, -0.095 + (zoom - 1) * 0.53) : 0.04;
    camera.position.set(
      Math.sin(theta) * d * Math.cos(elevation),
      cy + Math.sin(elevation) * d,
      cz + Math.cos(theta) * d * Math.cos(elevation)
    );
    camera.lookAt(0, cy, cz);
    renderer.render(scene, camera);
    requestAnimationFrame(frame);
  }
  frame(performance.now());
  canvas.dataset.ready = 'true';
}
try {
  preview();
} catch (err) {
  $('failure').hidden = false;
  console.error(err);
}
