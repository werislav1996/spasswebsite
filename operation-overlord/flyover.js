import { vehicleModel } from './vehicle-models.js';
// A small transparent WebGL sky layer keeps the illustrated menu available on low-end devices.
export function flyover(canvas) {
  let scene,
    renderer,
    camera,
    planes,
    last = 0,
    failed = false;
  const T = window.THREE;
  return (time) => {
    if (failed || document.hidden || time - last < 54) return;
    last = time;
    if (!renderer) {
      try {
        renderer = new T.WebGLRenderer({
          canvas,
          alpha: true,
          antialias: true,
          powerPreference: 'low-power',
        });
        scene = new T.Scene();
        camera = new T.PerspectiveCamera(39, 1, 0.1, 300);
        camera.position.y = -9;
        camera.lookAt(0, 0, -60);
        scene.add(new T.HemisphereLight(0xffe4bb, 0x3f4956, 1.2));
        planes = Array.from({ length: 3 }, () => vehicleModel('fighter'));
        scene.add(...planes);
      } catch {
        failed = true;
        return;
      }
    }
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    if (!w || !h) return;
    if (canvas.width !== w || canvas.height !== h) {
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    }
    const t = time * 0.001,
      travel = ((t + 7) % 29) / 21;
    if (travel > 1) {
      renderer.clear();
      return;
    }
    for (const [j, plane] of planes.entries()) {
      const z = 107 - j * 10;
      plane.position.set(
        (travel - 0.5) * camera.aspect * z * 0.86 - (j ? 10 : 0),
        18 + Math.sin(t * 0.7) * 2 - j * 4,
        -z
      );
      plane.rotation.set(0.06, -1.38, 0.26 * Math.sin(t * 0.5 + j * 0.3), 'YXZ');
      plane.animate(t, 50);
    }
    renderer.render(scene, camera);
  };
}
