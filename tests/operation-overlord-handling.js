import { weapons, weapon, current, releaseTime, throwDuration } from '../operation-overlord/weapons.js';

// Use a separate page. Real WebGL and simulation, controlled time steps.
// The input test also exercises unmodified mouse and touch events on file://.
export function handling(g) {
  const check = (ok, label) => { if (!ok) throw Error(label); };
  const view = () => g.renderer.fore.children.find(c => c.isCamera).children.find(m => m.visible);
  g.frozen = true;
  g.drill('range');
  g.advance(.7);
  const marks = [], pings = [], snaps = [];
  g.audio.cue = name => { if (name === 'snap') snaps.push(g.s.t); };
  g.audio.contact = name => marks.push([g.s.t, name]);
  g.audio.ping = () => pings.push(g.s.t);
  const expected = {
    box: [.17,.72,.83,.94], side: [.17,.72,.83,.94], rocket: [.43,.79],
    belt: [.10,.26,.59,.79,.88,.96], strip: [.14,.26,.69,.88,.95],
    pistol: [.17,.72,.80], clip: [.69,.77],
  };
  function advance(seconds, dt) {
    while (seconds > 1e-9) {
      const part = Math.min(dt, seconds);
      g.s.t += part;
      g.combat.update(part);
      seconds -= part;
    }
  }
  function equip(id) {
    const p = g.s.p;
    p.slot = p.swap = p.throwing = p.aim = 0;
    p.gear = [weapon(id), weapon('colt')];
    marks.length = 0;
    return current(g.s);
  }
  let reloads = 0;
  for (const { id, reload, feed, cap, delay } of Object.values(weapons)) {
    if (feed === 'throw') continue;
    // Include a single stalled update that crosses every mark and completion.
    for (const dt of [1/30, 1/60, 1/120, reload + .1]) {
      const gun = equip(id), initial = gun.reserve, start = g.s.t;
      gun.ammo = 0;
      g.combat.reload();
      check(gun.reload === reload, id + ' duration');
      advance(reload + .1, dt);
      check(!gun.reload && gun.ammo === cap && gun.reserve === initial - cap, id + ' ammo');
      const want = expected[feed];
      check(marks.length === want.length, id + ' count ' + JSON.stringify(marks));
      marks.forEach(([t], i) => {
        const lag = t - start - want[i] * reload;
        check(lag >= -1e-7 && lag < dt + 1e-7, id + ' contact ' + i);
      });
      reloads++;
    }
    const gun = equip(id);
    gun.ammo = 0;
    g.combat.reload();
    advance(reload * .47, 1/60);
    const count = marks.length;
    g.combat.swap(1);
    advance(reload, 1/30);
    check(!gun.ammo && !gun.reload && marks.length === count, id + ' cancelled reload');
    if (feed === 'strip') {
      for (const fraction of [.02, .34, .5]) {
        equip(id);
        g.combat.fire();
        advance(delay * fraction, 1/120);
        g.combat.reload();
        advance(reload + .1, 1/120);
        check(marks.map(m => m[1]).join() === 'clink,slide,clink,slide,clunk', id + ' repeated bolt');
      }
    }
  }
  for (const id of ['thompson', 'mp40', 'bar', 'mg34', 'mg42']) {
    const { delay, cap } = weapons[id];
    for (const hz of [30,60,120]) {
      const gun = equip(id);
      g.input.fire = true;
      for (let i = 0; i < hz * 1.5; i++) advance(1/hz, 1/45);
      g.input.fire = false;
      const fired = gun.wear;
      check(fired > 7 && fired <= Math.ceil(1.5 / delay) && gun.ammo === cap - fired, id + ' burst');
      advance(.25, 1/hz);
      check(gun.wear === fired, id + ' fire after release');
    }
  }
  // The two render passes use different fields of view. Smoke and brass must
  // still originate at the on-screen bore and port, even on the touch preset.
  const { scene, cam, fore } = g.renderer, handCam = fore.children.find(c => c.isCamera);
  const project = (o, c) => o.getWorldPosition(new THREE.Vector3()).project(c).setZ(0);
  const effect = name => scene.children.find(o => o.name === name && o.visible);
  const quality = g.opts.quality;
  g.opts.quality = 0;
  for (const id of ['garand', 'mp40']) {
    g.fx.reset();
    equip(id);
    g.s.p.aim = id === 'garand' ? 1 : .42;
    g.combat.fire();
    if (id === 'mp40') advance(.09, 1/30);
    g.draw();
    const model = view(), flash = model.getObjectByName('muzzle-flash');
    check(flash.visible && model.reflection > 0, id + ' first visible frame');
    check(project(effect('powder'), cam).distanceTo(project(model.muzzle, handCam)) < .0001, id + ' muzzle');
    if (id === 'garand') {
      check(!effect('case'), 'case before action opens');
      advance(.019, 1/60); g.draw();
    }
    check(project(effect('case'), cam).distanceTo(project(model.port, handCam)) < .0001, id + ' port');
    advance(.25, 1/60); g.draw();
    check(!flash.visible && !model.reflection, id + ' lingering discharge');
  }
  g.opts.quality = quality;
  const garand = equip('garand');
  garand.ammo = 1;
  g.combat.fire();
  const pitch = g.s.p.pitch, copy = structuredClone(g.s);
  g.draw();
  const rifle = view(), clip = rifle.getObjectByName('ejected-clip');
  check(!clip.visible && rifle.getObjectByName('muzzle-flash').visible, 'instant discharge');
  const kick = rifle.rotation.x, back = rifle.position.z;
  g.advance(.018); g.draw();
  check(rifle.position.z > back, 'delayed pressure');
  const near = rifle.position.z;
  g.advance(.025); g.draw();
  check(clip.visible && rifle.rotation.x > kick && rifle.position.z < near, 'lift / ejection');
  const time = g.s.t, position = clip.position.clone();
  g.pause();
  g.step(.2); g.draw();
  check(time === g.s.t && clip.position.equals(position), 'paused clip');
  g.play(); g.advance(.36); g.draw();
  check(!clip.visible && g.s.p.pitch === pitch, 'settle without extra deviation');
  g.combat.reload(); g.advance(.92); g.draw();
  const oldPose = rifle.position.clone();
  g.combat.swap(1); g.draw();
  check(view() === rifle && rifle.position.equals(oldPose), 'interrupted pose lost');
  g.advance(.08); g.draw();
  check(view() === rifle && rifle.position.y < oldPose.y, 'outgoing rifle');
  g.combat.swap(0); g.advance(.48); g.draw();
  check(view() === rifle && !clip.visible && !garand.ammo, 'switch reversal');
  g.restore(copy); g.advance(.10); g.draw();
  check(!view().getObjectByName('ejected-clip').visible && pings.length === 1, 'replayed last shot');
  for (const id of ['mk2','stick']) {
    const primary = equip('garand');
    g.s.p.grenade = id;
    snaps.length = 0;
    const begin = g.s.t;
    g.combat.grenade();
    const projectile = g.s.thrown.at(-1);
    g.advance(releaseTime - .006); g.draw();
    check(snaps.length === 1 && Math.abs(snaps[0] - begin - .2) < .034, id + ' pin');
    const held = view(), body = held.getObjectByName('body').parent;
    check(held.name === id && projectile.held > 0 && body.visible, id + ' wind-up');
    g.advance(.012); g.draw();
    const world = g.renderer.scene.children.find(m => m.visible && m.name === id);
    check(projectile.held <= 0 && world && held.visible && !body.visible, id + ' duplicated or missing');
    g.advance(throwDuration - releaseTime + .01); g.draw();
    check(view().name === primary.id && !g.s.p.swap, id + ' return');
    g.advance(2);
  }
  g.start(3, 0);
  const p = g.s.p;
  Object.assign(p, { x: -2, y: 13, z: -195.83, yaw: 0, pitch: 0, swap: 0, eye: 1.61 });
  g.draw();
  const level = view().rotation.x;
  p.yaw = Math.PI;
  g.advance(1/120); g.draw();
  const first = view().rotation.x;
  g.advance(.24); g.draw();
  const low = view().rotation.x;
  check(first < level && first > low + .25 && low < level - .4, 'wall contact snapped');
  p.yaw = 0;
  g.advance(1/120); g.draw();
  check(view().rotation.x > low && view().rotation.x < level - .2, 'lost wall position');
  g.advance(.5); g.draw();
  check(Math.abs(view().rotation.x - level) < .01, 'wall return');
  g.start(4, 0);
  g.input.aim = true;
  g.advance(.55); g.draw();
  const fov = g.renderer.cam.fov;
  g.input.action('KeyE'); g.draw();
  const take = g.renderer.cam.fov;
  check(g.s.transition && Math.abs(fov - take) < .01, 'jump on taking the mount ' + [fov,take]);
  g.advance(.72); g.draw();
  check(!g.renderer.fore.visible && Math.abs(g.renderer.cam.fov - g.opts.fov) < .01, 'mount view');
  return { reloads, pings: pings.length, grenades: 2, bursts: 15 };
}
