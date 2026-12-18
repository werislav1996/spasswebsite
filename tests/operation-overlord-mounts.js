import { bearing, chapters, dist, mounts, seeded } from '../operation-overlord/campaign.js';
import { bearings, mountFrame } from '../operation-overlord/mount-frame.js';
import { weapons } from '../operation-overlord/weapons.js';

// F: These are component fixtures around the four real mission entries. The
// separate campaign pilots walk to the objectives and test the complete route.
export async function testMounts(g) {
  const T = window.THREE, result = {};
  const position = object => object.getWorldPosition(new T.Vector3());
  const distance = (a,b) => Math.hypot(a.x-b.x, a.y-b.y, a.z-b.z);
  const prior = g.frozen, random = Math.random;
  Math.random = seeded(2307);
  g.frozen = true;
  try {
    for (const [id, ch, mode] of [['nest',4,'mg'], ['aa',5,'flak'], ['bridge',8,'bridge'], ['rear',6,'ride']]) {
      const rear = id === 'rear', m = mounts[id], spec = bearings[id];
      const check = (condition, text) => {
        if (!condition) throw new Error(id + ' · ' + text);
      };
      g.start(ch, 0);
      const { scene, cam, fore } = g.renderer;
      const get = () => scene.getObjectByName('mount-' + id);
      const s = g.s, p = s.p, k = s.guns[id];
      if (rear) g.advance(10);
      if (id !== 'nest') {
        const z = m.z + (rear ? 0 : 1.56);
        Object.assign(p, { x:m.x, y:g.world.floor(m.x,z), z });
      }
      if (!rear && id !== 'nest') {
        s.step = chapters[ch].goals.findIndex(q => q.mode === mode);
        g.mission.enter();
      }
      g.draw();
      const initial = get(), start = cam.position.clone();
      check(initial?.visible && initial.gun.visible && fore.visible, 'missing gun before boarding');
      check(!initial.getObjectByName('right-hand').visible, 'unoccupied grip');
      const plate = position(initial.getObjectByName('base-plate'));
      const slot = p.slot, rounds = k.ammo;
      g.input.action('KeyE');
      if (!rear) {
        check(s.transition && s.mount === id, 'mount transition did not start');
        g.advance(.27);
        g.combat.fire();
        g.draw();
        check(!k.wear && k.ammo === rounds && distance(start,cam.position) > .02, 'transition');
      }
      g.advance(rear ? 4.3 : .75);
      g.draw();
      check(s.mount === id && !s.transition && get() === initial, 'gun replaced or still transitioning');
      check(!fore.visible && initial.gun.visible, 'duplicate view weapon');
      for (const name of ['right', 'left']) {
        const hand = initial.getObjectByName(name + '-hand');
        check(hand.visible && distance(position(hand),position(initial.getObjectByName(name+'-grip'))) < .001,
          name + ' hand off grip');
      }
      const pivot = position(initial.elevation);
      const frame = mountFrame(s);
      check(distance(pivot,frame.pivot) < .00001 && distance(position(initial.gun.muzzle),frame.muzzle) < .00001,
        'mechanical origin');
      const restDist = distance(cam.position,pivot);
      const grenades = p.grenades;
      for (const code of ['KeyC','KeyX','Space','Digit2','KeyG','KeyF']) g.input.action(code);
      g.combat.fire(true);
      check(!p.stance && p.slot === slot && !p.lift && !p.thrust && p.grenades === grenades && k.ammo === rounds,
        'infantry controls active');
      g.input.look(62,-19);
      g.input.aim = true;
      g.advance(.7);
      g.draw();
      const aim = mountFrame(s);
      check(distance(position(initial.gun.muzzle),aim.muzzle) < .00001, 'yaw/pitch or chassis mismatch');
      check(distance(position(initial.operator), cam.position) < .0001 && distance(cam.position,aim.pivot) < restDist,
        'camera off sight');
      check(Math.abs(position(initial.gun.muzzle).distanceTo(position(initial.elevation)) - spec.barrel) < .00001,
        'barrel length');
      if (rear) {
        const jeep = s.vehicles.find(v => v.id === 'ride');
        check(jeep.speed > 0 && distance(plate,position(initial.getObjectByName('base-plate'))) > .1,
          'jeep left mount behind');
      } else check(distance(plate,position(initial.getObjectByName('base-plate'))) < .00001 &&
          distance(pivot,position(initial.elevation)) < .00001, 'moving base');
      // A solid between bearing and muzzle must block even when the camera
      // is high enough to look over it. Remove only this test fixture.
      const obstruction = { id:'check-breech', solid:true, w:.08, d:.08, y:aim.pivot.y-.83,
        x:(aim.pivot.x+aim.muzzle.x)/2, z:(aim.pivot.z+aim.muzzle.z)/2 };
      s.vehicles.push(obstruction);
      try { g.combat.fire(); } finally { s.vehicles.pop(); }
      check(k.ammo === rounds && !k.wear, 'barrel crossed obstruction');
      const line = g.fx.line, burst = g.fx.burst;
      let path, shell;
      g.fx.line = (from,to,...args) => { path = {from,to}; line(from,to,...args); };
      g.fx.burst = (from,kind,...args) => { if (kind === 'case') shell = from; burst(from,kind,...args); };
      // A steel backstop centred on the sight line provides real impact
      // coordinates at a known distance independently of any moving AI.
      const plateRange = id === 'nest' ? 9 : 13;
      const shield = { id:'target', solid:true, enemy:false, w:1.4, d:.32,
        x:aim.camera.x + aim.direction.x*plateRange,
        y:aim.camera.y + aim.direction.y*plateRange - 1,
        z:aim.camera.z + aim.direction.z*plateRange };
      s.vehicles.push(shield);
      try { g.combat.fire(); } finally { g.fx.line = line; g.fx.burst = burst; s.vehicles.pop(); }
      check(path?.to.hit?.vehicle === shield && Math.abs(path.to.z - shield.z) < .161,
        'round missed steel backstop');
      check(k.ammo === rounds - 1 && k.heat > 0 && path && shell, 'shot missing');
      check(distance(path.from,aim.muzzle) < .00001 && distance(shell,aim.eject) < .00001, 'wrong shot origin');
      const shot = new T.Vector3().subVectors(path.to,path.from).normalize();
      check(shot.dot(aim.direction) > .997, 'shot direction');
      const range = distance(path.from,path.to);
      const impact = g.world.ray(path.from, shot, range + .02, rear ? 'ride' : '');
      check(impact.distance > range - .03, 'shot went through solid');
      g.draw();
      check(get() === initial && initial.gun.visible && initial.getObjectByName('muzzle-flash').visible &&
        initial.gun.getObjectByName('bolt').position.z > 0 && !fore.visible, 'mechanism did not fire');
      g.input.aim = false;
      const energy = k.heat;
      g.mission.save();
      g.combat.hurt(s.p, 1e5);
      check(!p.hp, 'lethal hit');
      g.retry();
      g.draw();
      const saved = g.s, gun = saved.guns[id];
      check(saved.mount === id && saved.p.hp > 0 && saved.stats.retries === 1 && gun.ammo === rounds - 1 &&
        gun.heat === energy && gun.yaw === k.yaw && gun.pitch === k.pitch && get().gun.visible && !fore.visible,
        'retry lost gun state');
      g.input.action('KeyR');
      check(gun.reload > 0, 'reload did not start');
      g.advance(weapons[gun.id].reload + .2);
      check(gun.ammo === rounds && gun.reserve === k.reserve - 1, 'reload changed supply');
      // Exercise heat in the real fire/update loop. Release the trigger when
      // the barrel interlock engages, including the 20-round Flak magazine.
      g.input.fire = true;
      for (let i=0; i<960 && !gun.hot && g.playing; i++) g.advance(1/90);
      g.input.fire = false;
      check(gun.hot && gun.ammo < rounds, 'no thermal interlock at ' + gun.ammo + ' / ' + gun.heat);
      const left = gun.ammo;
      g.advance(.25);
      g.combat.fire();
      check(gun.ammo === left, 'hot barrel still firing');
      const facing = [gun.yaw,gun.pitch];
      g.input.action('KeyE');
      if (rear) {
        check(saved.mount === id && !saved.transition, 'jeep exit before stop');
        for (let i=0; i<440 && saved.mount && g.playing; i++) {
          const eye = mountFrame(saved).pivot;
          const foe = saved.vehicles.find(v => v.id === 'pursuer' && !v.destroyed) ||
            saved.actors.filter(a => a.side === 'axis' && a.hp > 0 && dist(a,eye) < 82)
              .sort((a,b) => dist(a,eye) - dist(b,eye))[0];
          if (foe) {
            saved.p.yaw = bearing(eye,foe);
            saved.p.pitch = Math.atan2(foe.y + 1.25 - eye.y,dist(eye,foe));
          }
          g.input.fire = !!foe && (gun.heat < .84 || i % 6 === 0);
          g.advance(.25);
        }
        g.input.fire = false;
        check(!saved.mount && saved.drive >= 408, 'jeep did not release at stop, drive=' + saved.drive + ', HP=' + saved.p.hp);
        if (saved.movie === 'village') {
          g.draw();
          check(get()?.visible && get().gun.visible, 'mount lost during disembarkation');
          g.advance(4);
        }
      } else {
        check(saved.transition?.exit, 'missing return transition');
        g.advance(.75);
        check(!saved.mount && !saved.transition && gun.heat > 0 && gun.ammo === left &&
          gun.yaw === facing[0] && gun.pitch === facing[1], 'exit reset state');
      }
      g.draw();
      check(get()?.visible && get().gun.visible && !get().getObjectByName('left-hand').visible &&
        fore.visible && saved.p.slot === slot, 'gun disappeared on release');
      if (id === 'nest') {
        const owen = saved.actors.find(a => a.id === 'owen');
        for (let i=0; i<75 && owen.pose !== 'gun'; i++) g.advance(.2);
        check(owen.pose === 'gun' && !saved.mount, 'Owen did not take over');
        g.input.action('KeyE');
        g.advance(.76);
        check(saved.mount === id && !saved.transition && owen.pose !== 'gun', 'Owen did not hand back the gun');
      }
      result[id] = { capacity: rounds, thermalCutoff: rounds-left, hitDistance: +range.toFixed(2) };
    }
    return result;
  } finally {
    Math.random = random;
    g.frozen = prior;
    g.input.reset();
  }
}
