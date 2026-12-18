// Component fixtures only. driveCampaign walks the same locations with normal input.
export async function nightChecks(g) {
  const { pt, read, seeded } = await import('../operation-overlord/campaign.js');
  const { illuminated } = await import('../operation-overlord/night.js');
  const check = (ok, why) => {
    if (!ok) throw Error('Nacht · ' + why);
  };
  const previous = Math.random,
    oldFrozen = g.frozen;
  const start = (ch, step) => {
    g.start(ch, 0);
    g.input.action('Enter');
    const s = g.s;
    s.step = step;
    s.elapsed = 0;
    return s;
  };
  Math.random = seeded(19440607);
  g.frozen = true;
  try {
    let s = start(10, 1);
    const t = (2 * Math.PI) / 0.55;
    Object.assign(s.p, pt(-28, -1426), { stance: 0, eye: 1.61 });
    check(illuminated(g.world, s.p, t), 'Lichtkegel trifft Boden nicht');
    check(!illuminated(g.world, { ...s.p, stance: 2 }, t), 'Bauchlage im Licht');
    check(!illuminated(g.world, { ...s.p, x: 12 }, t), 'Kegel reicht über den Bahndamm');
    check(!illuminated({ sight: () => false }, s.p, t), 'Licht geht durch Deckung');
    s.t = t;
    g.advance(0.06);
    check(s.flags.alarm && s.flags.responding, 'Signal fehlt');
    const response = s.actors.filter((a) => a.response);
    check(
      response.length === 4 && response.every((a) => a.alert && !g.world.blocked(a.x, a.z)),
      'Reserve blockiert'
    );
    g.mission.save();
    g.restore(read());
    g.advance(0.12);
    check(g.s.actors.filter((a) => a.response).length === 4, 'Reserve nach Laden wiederholt');

    s = start(10, 2);
    s.flags.dark = true;
    const sentry = s.actors.find((a) => a.group === 'patrol');
    Object.assign(sentry, pt(0, -1493), { yaw: Math.PI, static: true });
    s.actors = s.actors.filter((a) => a.core || a === sentry);
    Object.assign(s.p, pt(0, -1483), { stance: 0, eye: 1.61 });
    g.advance(0.35);
    check(s.watch > 0 && !s.flags.alarm, 'keine Vorwarnung');
    sentry.yaw = 0;
    g.advance(0.8);
    check(!s.watch && !s.flags.alarm, 'Verdacht sinkt nicht');
    sentry.yaw = Math.PI;
    g.advance(1.25);
    check(s.flags.alarm && s.flags.responding, 'Wache reagiert nicht');

    s = start(10, 8);
    delete s.workers;
    g.advance(0.05);
    check(s.flags.signalStop && s.flags.locatorOff && !s.flags.ambulance, 'alter Bahnhof');
    s = start(11, 3);
    s.actors = s.actors.filter((a) => a.core);
    const cole = s.actors.find((a) => a.id === 'cole');
    Object.assign(cole, pt(-26, -2012));
    Object.assign(
      s.actors.find((a) => a.id === 'owen'),
      pt(-27, -2012)
    );
    Object.assign(s.p, pt(-24, -2012));
    g.advance(0.6);
    const worked = s.assignment?.progress;
    check(worked > 0.3 && s.assignment.id === 'cole', 'Reparatur beginnt nicht');
    g.combat.hurt(cole, 150);
    g.advance(0.15);
    check(s.assignment.id !== 'cole' && s.assignment.progress >= worked, 'Übergabe verliert Reparatur');
    g.mission.save();
    g.restore(read());
    g.advance(4.2);
    s = g.s;
    check(
      s.step === 4 && s.flags.lineLive && s.workers.lineLive === 'owen' && !s.assignment,
      'Ersatz und Wiederherstellung'
    );

    s = start(11, 7);
    s.actors = s.actors.filter((a) => a.core);
    g.advance(6);
    check(s.relayWave == null && s.elapsed < 0.001, 'Welle ohne Verteidiger');
    check(
      s.flags.millOn && s.flags.lineLive && s.flags.relayConnected && !s.flags.relaySent,
      'alter Relaisstand'
    );
    Object.assign(s.p, pt(0, -2198));
    g.advance(0.1);
    const first = s.actors.find((a) => a.group === 'relay');
    check(s.relayWave === 0 && first, 'Erster Ansturm fehlt');
    // A live attacker at the mast must keep even a legacy save at the old
    // transmission deadline from completing merely because the clock expired.
    Object.assign(first, pt(3, -2199), { static: true });
    s.relayWave = 4;
    s.elapsed = 135;
    g.mission.save();
    g.restore(read());
    g.advance(0.4);
    s = g.s;
    check(s.step === 7 && !s.flags.relaySent && s.relayStatus.includes('umkämpft'), 'Mast ungesichert');
    for (const a of s.actors) if (a.group === 'relay') a.retreat = pt(a.x, -2290);
    g.advance(0.1);
    check(s.step === 8 && s.flags.relaySent, 'freier Funkhof');
    return { reserve: response.length, operator: 'owen', relay: s.flags.relaySent };
  } finally {
    Math.random = previous;
    g.frozen = oldFrozen;
    g.input.reset();
  }
}
