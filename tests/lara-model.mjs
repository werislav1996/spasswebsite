// Use the same offline build, hierarchy and simulation-to-scene transform as World.update.
globalThis.window = globalThis;
await import('../assets/cast/three.min.js');
export const T = window.THREE;
export const { human, animate, ted, catPose } = await import('../lara-die-verlorene-dose/actors.js');

export function renderPose(actor, g, dt = 1 / 90) {
  const { p, time } = g.s;
  actor.root.position.set(p.x, p.y, -p.z);
  actor.root.rotation.y = Math.PI - p.yaw;
  animate(actor, p.pose, time, p.step, dt, p);
  actor.root.updateMatrixWorld(true);
  return actor;
}
