// These scene fixtures inspect real instanced geometry, lamp changes and streaming.
export function landmarkChecks(g) {
  g.frozen = true;
  const report = [];
  function start(ch) {
    g.start(ch, 1);
    g.input.action('Enter');
    g.draw(0.04);
  }
  function at(x, z) {
    Object.assign(g.s.p, { x, z, y: g.world.floor(x, z) });
    g.draw(0.05);
  }
  const get = (n) => {
    const m = g.renderer.scene.getObjectByName(n);
    if (!m) throw Error('missing ' + n);
    return m;
  };
  function check(b, label) {
    if (!b) throw Error(label);
    report.push(label);
  }
  start(2);
  const {p, info, dialog, t} = g.s;
  check(p.yaw > .5 && p.yaw < .8, 'fresh beach start faces the gap');
  check(info.from >= Math.max(t + 1.25, dialog?.until ?? 0) && info.until > info.from,
    'checkpoint follows the beach orders');
  const saved = JSON.parse(g.checkpoint);
  saved.p.yaw = -.31;
  g.restore(saved);
  check(g.s.p.yaw === saved.p.yaw, 'beach checkpoint retains the player view');
  start(5);
  at(-27, -386);
  let rotor = get('generator-rotor'),
    before = rotor.rotation.z;
  g.advance(0.3);
  g.draw(0.05);
  check(
    get('generator').visible && get('lift').visible && rotor.rotation.z !== before,
    'control lights and moving flywheel'
  );
  g.s.broken.generator = g.s.broken.lift = g.s.broken.gate = true;
  before = rotor.rotation.z;
  g.advance(0.3);
  g.draw(0.05);
  check(
    !get('generator').visible && !get('lift').visible && !get('gate').visible && rotor.rotation.z === before,
    'sabotage deactivates motor and lamps'
  );
  start(9);
  at(4, -1211);
  check(get('estate').visible, 'estate gate before breach');
  g.s.broken.estate = true;
  g.draw(0.05);
  check(!get('estate').visible, 'estate gate after breach');
  start(10);
  at(-11, -1544);
  check(
    !get('stop-true').visible && get('stop-false').visible && get('freight-door').position.z === 0,
    'railway in service'
  );
  g.s.flags.signalStop = g.s.rescued.waggon = true;
  g.draw(0.05);
  check(
    get('stop-true').visible && !get('stop-false').visible && get('freight-door').position.z < 0,
    'signal change and open wagon'
  );
  g.s.broken.wagon1 = true;
  g.draw(0.05);
  check(!get('freight-door').visible, 'damaged wagon');
  start(11);
  at(10, -1840);
  let wheel = get('mill-wheel');
  before = wheel.rotation.z;
  check(
    !get('mill-lamp').visible && get('cable-west').visible && get('cable-pump').visible,
    'unpowered mill and stores'
  );
  g.s.flags.millOn = g.s.flags.supply1 = g.s.flags.supply2 = true;
  g.advance(0.34);
  g.draw(0.05);
  check(
    get('mill-lamp').visible &&
      !get('cable-west').visible &&
      !get('cable-pump').visible &&
      wheel.rotation.z !== before,
    'powered mill, spinning wheel, empty stores'
  );
  at(8, -2060);
  g.s.flags.power = 'aid';
  g.s.flags.lineLive = true;
  g.draw(0.05);
  check(get('line-on').visible && get('power-aid').visible && !get('power-guns').visible, 'aid circuit');
  g.s.flags.power = 'guns';
  g.draw(0.05);
  check(!get('power-aid').visible && get('power-guns').visible, 'ordnance circuit');
  at(0, -2200);
  check(get('transmitting').visible && !get('sent').visible, 'relay before completion');
  g.s.flags.relaySent = true;
  g.draw(0.05);
  check(!get('transmitting').visible && get('sent').visible, 'relay after completion');
  at(12, -1866);
  check(get('mill-lamp').visible && !get('cable-west').visible, 'streaming restores status');
  return report;
}
