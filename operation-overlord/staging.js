import { active, dist, pt, ground, road, clamp } from './campaign.js';

// Exchanges are tied to individual objectives. A short stop may reveal more of the
// story, but a missed reply can never spill into a later order.
const exchanges = {
  1.1: [[3, 'Owen|Mason ist links! Ich sehe seine Fotografie im Wasser.']],
  1.3: [[4, 'Cole|Ich laufe zum Wrack. Vielleicht kriege ich da Empfang.']],
  '2.0': [[2, 'Cole|Hier unten, beim Rad! Der Sender ist heil. Mein Fuss eher weniger.']],
  2.1: [[5, 'Owen|Die Kiste mit dem weissen Strich! Ich trag die Hälfte.']],
  2.3: [[4, 'Cole|Fünf kurze Töne. Das ist Linde. Die haben uns gehört.']],
  3.1: [[4, 'Owen|Am Strand war mir der Graben lieber. Jetzt vermisse ich den Himmel.']],
  3.3: [[4, 'Cole|Der Bleistiftstrich führt zum Kirchturm. Da sitzt unser Trupp.']],
  4.2: [[7, 'Owen|Das war mein letzter trockener Gurt. Heb ihn mir auf.']],
  5.2: [[4, 'Cole|Der Aufzug steht. Hörst du das? Zum ersten Mal höre ich das Meer.']],
  5.5: [[5, 'Owen|Unsere Wagen sind auf der Strasse. Halt den Himmel frei!']],
  6.1: [[12, 'Cole|Zweiter Wagen an Martin. Wir folgen eurer Staubwolke.']],
  '7.0': [[5, 'Cole|Wieder diese fünf Töne. Sie kommen aus der Backstube!']],
  7.4: [[4, 'Owen|Ich geh als Letzter. Wir verlieren hier niemanden.']],
  '8.0': [[4, 'Cole|Beim Wrack hast du mich rausgezogen. Heute kriegen wir alle rüber.']],
  10.2: [[5, 'Owen|Die Wagen sind verriegelt. Ich hab von drinnen ein Klopfen gehört.']],
  10.9: [[4, 'Cole|Der Zug ist sicher. Ohne Strom kann ich den Wagen aber nicht weiterleiten.']],
  11.3: [[4, 'Owen|Die Gurte sind wieder nass. Wenigstens kenn ich das schon.']],
  11.7: [
    [35, 'Cole|Die Küste hört uns. Jetzt fehlt noch die Bestätigung vom Hof.'],
    [96, 'Ted|Fünf kurze Töne, Cole. Dann packen wir zusammen.'],
  ],
  9.4: [[5, 'Owen|Ich sehe den Garten. Und eine Mauer, auf der man sitzen kann.']],
};
export function stage(g, dt, once, vehicle) {
  const s = g.s,
    p = s.p,
    q = active(s);
  const name = s.ch + '.' + s.step;
  const idle = !s.dialog || s.dialog.until + 0.35 < s.t;
  function line(id, text) {
    if (!idle || s.dialog?.until > s.t) return;
    once(id, () => g.say(text));
  }
  for (const [at, text] of exchanges[name] || [])
    if (s.detour !== 'supply' && s.elapsed >= at && s.elapsed < at + 6) line('exchange' + name + '/' + at, text);
  const baker = s.actors.find((a) => a.id === 'baker');
  if (s.ch === 2 && baker?.wounded && dist(baker, p) < 18) {
    line('bakerCall', 'Baker|Martin! Am Kieswall, neben dem Sanitäter! Hast du noch einen Verband?');
  }
  if (name === '2.4' && baker?.core && dist(baker, q) < 5)
    line('bakerWire', 'Baker|Ich heb den Draht. Schneid unter meiner Hand durch.');
  if ((name === '2.3' || name === '7.0') && s.elapsed > 2) once('signal' + name, () => g.audio.signal());
  if (name === '3.0' && p.z < -124)
    once('ridge', () => {
      g.combat.blast(pt(-7, -145), 4, 0);
      s.dustAt = s.t;
      g.say('Ted|Runter in die Mulde! Bis zum Graben auf allen vieren!');
    });
  if (name === '3.5' && !s.flags.prepared)
    once('prepared', () => {
      g.fx.burst(pt(4, -218, 1), 'dust', 18);
      g.audio.sample('slide', 0.7);
    });
  if (name === '4.0' && !s.front.started && s.elapsed > 4.6)
    line('readyBelts', 'Owen|Gurt liegt. Ich spring ein, wenn du hier weg musst.');
  if (
    s.front?.started &&
    s.phase === 1 &&
    !s.front.river &&
    s.vehicles.some((v) => v.id === 'truck' && v.destroyed)
  )
    line('columnStopped', 'Ted|Der Laster steht. Behalt den rechten Hang im Auge!');
  if (s.front?.river && s.phase === 1 && s.elapsed - s.front.since > 4)
    line('coleWire', 'Cole|Ich zieh das Kabel zum Telefon. Deck mir den Hof!');
  if (name === '7.3' && s.elapsed > 2)
    once('church', () => {
      g.audio.sample('bell', 0.45, 0.82, pt(-19, -965, 9));
      g.fx.burst(pt(10, -1059, 1), 'plume', 5);
    });
  if (name === '9.1' && s.flags.power && s.elapsed > 5)
    line(
      'estateSupply',
      s.flags.power === 'aid'
        ? 'Cole|Der Sanitätswagen ist da. Vom Deich bis hierher mit einem Scheinwerfer!'
        : 'Owen|Die Kiste vom Deich ist da. Diesmal ist wirklich alles trocken.'
    );
  if (s.ch === 5 && s.step >= 2 && s.step < 5) {
    for (const v of s.vehicles)
      if (v.kind === 'battery' && !v.disabled && s.t >= (v.report || 0)) {
        v.report = s.t + (v.x < 0 ? 11 : 14);
        const muzzle = { x: v.x + 1.3, z: v.z + 4.9, y: v.y + 3.8 };
        g.fx.burst(muzzle, 'blast', 8);
        g.fx.line(muzzle, { x: v.x + 11, y: 39, z: v.z + 113 }, 0xffc269);
        g.audio.boom(muzzle);
      }
  }
  // Cole, Owen, Evans and the rest of the squad follow the Jeep in the second vehicle.
  if (q.mode === 'ride') {
    const truck =
      s.vehicles.find((v) => v.id === 'convoy') || vehicle(s, 'convoy', 'truck', 0, -479, { solid: false });
    truck.z = -478 - s.drive;
    truck.x = road(truck.z) + 2.45;
    truck.y = ground(truck.x, truck.z);
    truck.yaw = Math.atan2(road(truck.z - 0.4) - road(truck.z), 0.4);
    truck.speed = s.vehicles.find((v) => v.id === 'ride').speed;
    let seat = 0;
    for (const a of s.actors)
      if (a.core && !['ted', 'mason'].includes(a.id)) {
        a.carried = true;
        a.target = null;
        a.path = [];
        a.speed = 0;
        a.pose = 'sit';
        a.x = truck.x + (seat % 2 ? -0.55 : 0.55);
        a.y = truck.y + 1.03;
        a.z = truck.z + 0.42 + Math.floor(seat++ / 2) * 0.78;
      }
  }
  if (name === '6.2' && !s.flags.unloaded) {
    s.flags.unloaded = true;
    const truck = s.vehicles.find((v) => v.id === 'convoy');
    if (truck) {
      truck.speed = 0;
      for (const a of s.actors)
        if (a.carried) {
          a.carried = false;
          a.think = a.replan = 0;
          a.dest = null;
          a.x += Math.sign(a.x - truck.x) * 1.35;
          a.y = g.world.floor(a.x, a.z);
        }
    }
  }
  // Let the score breathe during rally, repair and evacuation.
  s.quiet = !!(
    s.front?.clearAt != null ||
    s.front?.reliefAt != null ||
    ['2.3', '4.1', '5.6', '7.4', '8.2', '9.5', '10.9'].includes(name)
  );
  const danger = s.t - s.lastHit < 4 || s.thrown.some((b) => b.team === 'axis' && dist(p, b) < 10);
  const pressure = danger
    ? 1
    : s.quiet
      ? 0
      : s.front?.started
        ? s.phase >= 3
          ? 1
          : 0.72
        : ['flak', 'ride', 'relay'].includes(q.mode) || s.ch === 1
          ? 0.8
          : 0.25;
  s.tension = (s.tension || 0) + (pressure - (s.tension || 0)) * clamp(dt * (danger ? 3 : 0.84));
}
