/* Optional mesh calibration. Open index.html?clearance=1 and toggle with O.
   The inset renders Ted a second time, without moving him or advancing a pose. */
(() => {
  'use strict';
  if (new URLSearchParams(location.search).get('clearance') !== '1') return;
  const T = window.THREE;
  const layer = 2;
  const camera = new T.OrthographicCamera(-1.5, 1.5, 1.45, -.05, .1, 12);
  camera.position.set(6, 0, 0);
  camera.lookAt(0, 0, 0);
  camera.layers.set(layer);
  const viewport = new T.Vector4(), scissor = new T.Vector4(), box = new T.Box3();
  const backdrop = new T.Color(0x102432);
  const panel = document.createElement('canvas');
  panel.width = 720;
  panel.height = 360;
  panel.id = 'clearance';
  panel.style.cssText = 'position:absolute;left:8px;top:72px;width:min(86vw,72vh,400px);pointer-events:none';
  document.getElementById('hud').appendChild(panel);
  const ctx = panel.getContext('2d');
  const y = height => 348 - height * 240;
  const x = distance => 360 + distance * 240;
  let actor;
  addEventListener('keydown', e => {
    if (e.code === 'KeyO' && !e.repeat) panel.hidden = !panel.hidden;
  });

  function draw({ renderer, scene, cat, canvas }, m) {
    if (panel.hidden) return;
    if (actor !== cat) {
      actor = cat;
      cat.root.traverse(part => part.layers.enable(layer));
      for (const light of scene.children) if (light.isLight) light.layers.enable(layer);
    }
    const ratio = canvas.width / canvas.clientWidth;
    const width = Math.round(panel.clientWidth * ratio);
    const left = Math.round(panel.offsetLeft * ratio);
    const bottom = canvas.height - Math.round(panel.offsetTop * ratio) - width / 2;
    const background = scene.background, test = renderer.getScissorTest();
    renderer.getViewport(viewport);
    renderer.getScissor(scissor);
    try {
      renderer.setScissorTest(true);
      renderer.setScissor(left, bottom, width, width / 2);
      renderer.setViewport(left, bottom, width, width / 2);
      scene.background = backdrop;
      renderer.render(scene, camera);
    } finally {
      scene.background = background;
      renderer.setViewport(viewport);
      renderer.setScissor(scissor);
      renderer.setScissorTest(test);
    }

    // Exact mesh vertices (including head morphs) versus the model envelope.
    const skull = box.setFromObject(cat.head, true).max.y;
    const spine = box.setFromObject(cat.trunk, true).max.y;
    ctx.clearRect(0, 0, panel.width, panel.height);
    ctx.fillStyle = '#91abbd';
    ctx.fillRect(0, y(0), 720, 2);
    const gate = m.obstacles.find(o => o.kind === 'slide' && Math.abs(o.z - m.distance) < 4);
    if (gate) {
      const { height, front, rear } = m.clearance(gate);
      const dz = gate.z - m.distance;
      ctx.fillStyle = '#ff935944';
      ctx.fillRect(x(dz), 0, (rear - front) * 240, y(height));
      ctx.fillStyle = '#ff9a61';
      ctx.fillRect(x(dz), y(height), (rear - front) * 240, 4);
      ctx.fillRect(x(dz - front), 341, (front + rear) * 240, 5);
      ctx.font = '21px monospace';
      ctx.fillText('Kante ' + height.toFixed(3) + ' m', 14, 91);
    }
    ctx.font = 'bold 23px monospace';
    ctx.fillStyle = '#75ebc7';
    ctx.fillRect(x(.25), y(m.headTop), 116, 3);
    ctx.fillRect(x(-.39), y(m.backTop), 155, 3);
    ctx.fillText('Modell  Kopf ' + m.headTop.toFixed(3) + '   Rücken ' + m.backTop.toFixed(3), 14, 26);
    ctx.fillStyle = '#f7f5e6';
    ctx.fillText('Figur   Kopf ' + skull.toFixed(3) + '   Rücken ' + spine.toFixed(3), 14, 57);
    ctx.fillText(Math.round(m.tuck * 100) + ' %', 617, 26);
  }

  window.TedClearance = { draw };
})();
