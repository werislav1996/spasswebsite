// Run in Playwright on localhost with ?test. Steering uses the game's normal movement and collision.
// Accelerate the clock between objectives. This tests the route, not a human's completion time.
async function driveCampaign(g, log, detours = false, stopBefore = null) {
  const { active, dist, bearing, angle, clamp, mounts } = await import('/operation-overlord/campaign.js');
  const { navigation } = await import('/operation-overlord/navigation.js');
  const { current, eye } = await import('/operation-overlord/weapons.js');
  const w = g.world,
    nav = navigation((x, z) => !w.blocked(x, z)),
    moves = g.input;
  let s = g.s,
    p = s.p;
  const wait = (t) => g.advance(t);
  function check(ok, reason) {
    if (!ok)
      throw Error(
        reason + ' @ ' + [s.ch, s.step, p.x.toFixed(2), p.z.toFixed(2), s.elapsed.toFixed(1), s.movie]
      );
  }
  const stop = () => {
    moves.dx = moves.dz = 0;
  };
  function walk(q, r = 2.29) {
    let blocked = 0,
      last = dist(p, q);
    for (let i = 0; i < 1150 && dist(p, q) > r; i++) {
      check(g.playing, 'death');
      const d = dist(p, q),
        f = Math.min(1, 37 / d);
      if (!s.mount && s.ch >= 2 && s.ch !== 4 && (s.ch !== 8 || !s.step) && (s.ch !== 10 || s.flags.alarm) && i % 4 === 0) {
        const e = s.actors
          .filter(
            (a) => a.side === 'axis' && a.hp > 0 && !a.retreat && dist(p, a) < 43 && w.sight(eye(p), eye(a))
          )
          .sort((a, b) => dist(a, p) - dist(b, p))[0];
        if (e) {
          stop();
          p.yaw = bearing(p, e);
          p.pitch = Math.atan2(eye(e).y - 0.19 - eye(p).y, dist(p, e));
          moves.aim = true;
          moves.fire = true;
          wait(0.48);
          moves.aim = false;
          moves.fire = false;
          p.pitch = 0;
        }
      }
      const path = nav.route(p.x, p.z, p.x + f * (q.x - p.x), p.z + f * (q.z - p.z));
      const local = path.find((t) => Math.hypot(t[0] - p.x, t[1] - p.z) > 0.15);
      const at = local ? { x: local[0], z: local[1] } : q;
      const a = bearing(p, at);
      p.yaw = a;
      moves.dx = 0;
      moves.dz = -Math.min(startGoal.mode === 'escort' ? 0.54 : 1, dist(p, at) * 2);
      wait(0.104);
      if (s.movie || active(s) !== startGoal) {
        stop();
        return;
      }
      if (Math.abs(last - dist(p, q)) < 0.018) blocked++;
      else blocked = 0;
      if (blocked === 4) moves.action('Space');
      check(blocked < 20, 'blocked ' + JSON.stringify([q.x, q.z, at.x, at.z, path.length]));
      last = dist(p, q);
    }
    stop();
    wait(0.15);
    check(dist(p, q) <= r + 0.68 || active(s) !== startGoal, 'no path to ' + [q.x, q.z]);
  }
  function interact() {
    const n = g.mission.nearby();
    check(n, 'no interaction');
    moves.action('KeyE');
    wait(0.73);
  }
  let startGoal;
  for (let i = 0; i < 110 && !s.finished; i++) {
    check(g.playing, 'dead');
    if (s.movie) {
      moves.action('Enter');
      if (s.finished) break;
    }
    if (s.ch === stopBefore) return s.stats;
    startGoal = active(s);
    if (s.ch === 1 && s.step === 0) {
      const { landingPilot } = await import('/tests/operation-overlord-landing.js');
      const landing = await landingPilot(g,detours ? 2 : 1,{east:detours,rescue:detours,through:false,event:log});
      check(!landing.failure && s.ch === 4 && s.beach.trenchSecured && s.beach.bunkerCaptured,
        'Omaha ' + JSON.stringify(landing));
      check(!!s.rescued.baker === detours && s.beach.signal && s.beach.cut, 'crew and rescue');
      continue;
    }
    if (s.ch === 10 && !detours && !s.flags.alarm && !p.stance) moves.action('KeyX');
    if (s.ch !== 10 && p.stance) moves.action(p.stance === 2 ? 'KeyX' : 'KeyC');
    if (detours && startGoal.choice && !s.detour) {
      moves.action('KeyQ');
      check(g.mission.target() === startGoal.choice.other, 'missing alternate route');
    }
    const q = g.mission.target();
    log([s.ch, s.step, p.hp.toFixed(0), s.t.toFixed(1), q.text]);
    if (startGoal.mode === 'mg' || startGoal.mode === 'bridge') {
      const mg = startGoal.mode === 'mg',
        station = mg ? mounts.nest : mounts.bridge;
      const phases = new Set(),
        actions = [];
      if (!s.mount) {
        walk(station);
        interact();
      }
      check(s.mount, 'failed mount');
      while (active(s) === startGoal && s.elapsed < (mg ? 335 : 245) && g.playing) {
        phases.add(s.phase);
        if (!mg && s.phase===2 && !detours && !s.bridgeCall && s.mount) interact();
        const offer=g.mission.target();
        if (offer.key && (mg || !detours)) {
          actions.push(offer.key);
          if (s.mount) interact();
          walk(offer, 1.9);
          if (!s[offer.key]) interact();
          walk(station);
          interact();
          continue;
        }
        const b = s.actors.filter(
          (a) =>
            a.hp > 0 &&
            !a.retreat &&
            a.group === (mg ? 'counter' : 'river') &&
            dist(p, a) < 92 &&
            w.sight(eye(p), eye(a))
        ).sort((a,b)=>Number(!!b.riverPost)-Number(!!a.riverPost))[0];
        if (b) {
          p.yaw = bearing(p, b);
          p.pitch = Math.atan2(eye(b).y - 0.21 - eye(p).y, dist(p, b));
          moves.fire = true;
        }
        wait(0.28);
        moves.fire = false;
        wait(0.52);
      }
      check(g.playing && active(s) !== startGoal && !s.mount && !s.transition, 'defence stalled');
      check(phases.size === (mg ? 5 : 4), 'skipped a phase');
      if (mg) check(s.actors.filter(a => a.group === 'counter').length >= 90, 'missing counterattack reinforcements');
      check(mg ? !actions.length && s.radio && s.support && s.beach.counterattackRepelled :
        s.flags.evacSafe && (detours ? !actions.length && s.flags.bridgeOperator :
          actions.join() === 'bridgeCall'), 'missed crew action ' + actions);
      check(
        mg ? s.delivery && s.vehicles.find((v) => v.id === 'armour')?.destroyed : s.flags.evacSafe,
        'missing defence event'
      );
    } else if (q.mode === 'relay') {
      walk(q);
      for (let j = 0; j < 150 && active(s) === q; j++) {
        const b = s.actors.find((a) => a.group === 'relay' && a.hp > 0 && w.sight(eye(p), eye(a)));
        if (b) {
          p.yaw = bearing(p, b);
          p.pitch = Math.atan2(eye(b).y - 0.15 - eye(p).y, dist(p, b));
          moves.fire = true;
        }
        wait(0.36);
        moves.fire = false;
        wait(0.64);
      }
      check(active(s) !== q && s.relayWave === 4 && s.flags.relaySent, 'relay stalled');
    } else if (q.mode === 'flak') {
      walk(q);
      interact();
      check(s.mount === 'aa', 'no flak');
      for (let i = 0; i < 100 && active(s) === q; i++) {
        const b = s.vehicles.find((a) => a.kind === 'foePlane' && !a.passed && !a.destroyed && Math.abs(a.x) < 65 && a.z < -447);
        if (b) {
          p.yaw = bearing(p, b);
          p.pitch = Math.atan2(b.y - eye(p).y, dist(p, b));
          moves.fire = true;
        }
        wait(0.32);
        moves.fire = false;
        wait(0.68);
      }
      check(active(s) !== q && s.stats.planes >= 3 && s.flags.convoySaved >= 1, 'flak stalled');
    } else if (q.mode === 'ride') {
      for (let i = 0; i < 90 && active(s) === q; i++) {
        const truck = s.vehicles.filter(v=>v.chaser && !v.destroyed && !v.lost)
          .sort((a,b)=>dist(a,p)-dist(b,p))[0];
        const foe = truck || s.actors.filter(a=>a.group==='sector6' && a.hp>0 && !a.retreat &&
          dist(a,p)<85 && w.sight(eye(p),eye(a))).sort((a,b)=>dist(a,p)-dist(b,p))[0];
        if (foe) {
          p.yaw=bearing(p,foe);
          p.pitch=Math.atan2((truck ? truck.y+1.16 : eye(foe).y)-eye(p).y,dist(p,foe));
          moves.fire=true;
        }
        wait(0.5);
        moves.fire = false;
        wait(0.5);
      }
      check(active(s) !== q && s.flags.convoyDelivered && s.flags.convoyHealth > 0, 'drive stalled');
    } else if (startGoal.mode === 'escort') {
      // Stay beside the slower civilians and fire from the alley when they take cover.
      for (let n=0; n<90 && active(s)===startGoal; n++) {
        const order=g.mission.target();
        if (order.enemy) {
          const b=s.actors.find(a=>a.id===order.id);
          if (!w.sight(eye(p),eye(b))) walk(b,6);
          p.yaw=bearing(p,b);
          p.pitch=Math.atan2(eye(b).y-eye(p).y,dist(p,b));
          moves.fire=true;
          wait(.35);
          moves.fire=false;
          wait(.15);
        } else {
          walk(order,2.2);
          wait(.3);
        }
      }
      check(s.rescued.family && active(s) !== startGoal, 'escort stalled ' + JSON.stringify(s.actors.filter(a=>a.side==='civil')));
    } else if (q.field === 'lookout' || q.field === 'spot') {
      walk(q,.8);
      const tank=q.field==='spot';
      const goal=tank ? s.vehicles.find(v=>v.id==='estatePanzer') : {x:0,z:-1060,y:6};
      const rocket=tank && s.flags.power==='guns';
      if (rocket) {
        check(p.gear[1].id==='bazooka','no anti-tank supply');
        moves.action('Digit2');
        wait(.7);
      }
      p.yaw=bearing(p,goal);
      p.pitch=Math.atan2(goal.y+(rocket ? 2.03 : 1.7)-eye(p).y,dist(p,goal));
      moves.aim=true;
      if (rocket) {
        wait(.42);
        moves.fire=true;
        wait(.14);
        moves.fire=false;
        wait(.18);
        check(s.flags.tankStop==='direct' && goal.disabled,'missed turret');
        moves.action('Digit1');
      } else wait(2);
      moves.aim=false;
      check(active(s)!==startGoal && (tank ? s.flags.tankStop : s.flags.spottedBridge),
        'observation failed '+JSON.stringify([goal,p.y,p.pitch,p.yaw,s.observation]));
    } else if (q.enemy) {
      walk(q, 3);
      const a = s.actors.find((a) => a.id === q.id);
      for (let i = 0; i < 12 && a.hp > 0; i++) {
        if (dist(a, p) > 1.85) walk(a, 1.6);
        p.yaw = bearing(p, a);
        p.pitch = Math.atan2(eye(a).y - eye(p).y, dist(a, p));
        g.combat.fire(true);
        wait(0.66);
      }
    } else {
      walk(q, q.upper ? 0.9 : q.action ? 1.9 : 2.42);
      if (active(s) !== startGoal) continue;
      if (g.mission.target().enemy) continue;
      if (s.ch === 6 && s.step === 0) wait(9);
      if (q.crew || (q.field && q.field !== 'gate')) {
        for (let n=0;n<55 && active(s)===startGoal && !g.mission.target().enemy;n++) {
          const watch=s.actors.find(a=>a.hp>0 && !a.retreat && a.side==='axis' &&
            (s.ch!==10 || s.flags.alarm) && dist(a,p)<43 && w.sight(eye(p),eye(a)));
          if (watch) {
            p.yaw=bearing(p,watch);
            p.pitch=Math.atan2(eye(watch).y-eye(p).y,dist(p,watch));
            moves.fire=true;
          }
          wait(.3);
          moves.fire=false;
          wait(.2);
          if (n>20 && g.mission.target().action && g.mission.nearby()?.text===g.mission.target().action) interact();
        }
        check(active(s)!==startGoal || g.mission.target().enemy,
          'worker stalled '+JSON.stringify([s.assignment,g.mission.target()]));
      } else if (q.action) {
        if (!g.mission.nearby() && dist(p,q) > .7) walk(q,.62);
        if (s.ch===11 && s.step===4 && detours) {
          moves.action('KeyQ');
          check(s.flags.power==='guns','wrong supplies at the dyke');
        } else interact();
      }
    }
  }
  check(s.finished, 'campaign stalled');
  return s.stats;
}
