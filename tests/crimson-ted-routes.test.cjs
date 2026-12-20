'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
require('./crimson-ted-run.cjs');
const {Game,missions,angle,dist} = CT;
for (const m of missions.filter(m => ['escape','escort'].includes(m.type))) {
  test('Sperre und beide Wege in Einsatz ' + (m.id+1), () => {
    const exits = [];
    for (const short of [false,true]) {
      const g = new Game({mode:0,mission:m.id,seed:7});
      const old = {...g.targets[2]};
      const travel = target => {
        const count = g.targets.length;
        for(let i=0;i<600 && g.targets.length===count && g.state==='play';i++) {
          if(dist(g.p,target)>4) g.move(g.p,angle(g.p,target),3.5);
          g.handleMission(1/60);
        }
        assert.ok(g.targets.length<count || g.state==='won');
      };
      travel(g.targets[0]);
      assert.ok(g.shortcut && g.props.filter(p=>p.shutter).length===5);
      const start={...g.p};
      const middle=g.props.filter(p=>p.shutter)[2];
      const probe={...start};
      for(let i=0;i<160;i++)g.move(probe,angle(start,middle),3.5);
      assert.ok(dist(probe,start)<dist(start,middle));
      if(g.ally) {
        Object.assign(g.p,g.shortcut);
        g.handleMission(1/60);
        assert.equal(g.targets.length,2);
        Object.assign(g.p,start);
      }
      travel(short ? g.shortcut : g.targets[0]);
      exits.push({...g.targets[0]});
      assert.ok(dist(old,g.targets[0])>150);
      assert.equal(!!g.usedShortcut,short);
      travel(g.targets[0]);
      assert.equal(g.state,'won');
    }
    assert.ok(dist(...exits)>300);
  });
}

// Vollständige Kämpfe mit festem Startwert. Die Sonde protokolliert nur die
// Ankunft, auch wenn ein Gegner noch im selben Schritt abgeschossen wird.
class MissionRun extends Game {
  constructor(mission) {
    super({ mode: 0, mission, seed: 71, difficulty: 1 });
    assert.equal(this.id, this.m.gun);
    assert.equal(this.rank, 0);
  }
  spawn(...args) {
    const e = super.spawn(...args);
    assert.ok(dist(e, this.p) > 240, e.name);
    if (this.ally) assert.ok(dist(e, this.ally) > 240, e.name);
    (this.arrivals ??= []).push({ x: e.x, y: e.y, time: this.time, mob: e });
    return e;
  }
  play(steer) {
    for (let frame = 0; frame < 60 * 50; frame++) {
      if (this.state === 'perk') {
        const keys = ['shield', 'double', 'power', 'load', 'mag', 'leech', 'hp', 'life', 'regen'];
        const choice = keys.map(k => this.choices.findIndex(c => c.key === k)).find(i => i >= 0);
        this.select(choice ?? 0);
      }
      if (this.state !== 'play') break;
      const p = this.p;
      const near = this.enemies.slice().sort((a, b) => dist(p, a) - dist(p, b))[0];
      const { goal, fire = !!near, special = near && dist(p, near) < 100, take } = steer(near);
      const dir = angle(p, goal), move = dist(p, goal) > 7;
      this.step(1 / 60, {
        x: move ? Math.cos(dir) : 0, y: move ? Math.sin(dir) : 0,
        aim: near ? angle(p, near) : 0, fire, special, take,
      });
    }
    assert.equal(this.state, 'won', this.reason);
  }
}

test('Pfoten vom Napf · Käfer abfangen und für die Waffe den Kreis verlassen', t => {
  const g = new MissionRun(4), ring = g.targets[0];
  assert.equal(ring.r, 158);
  assert.equal(g.m.goal, 35);
  assert.equal(g.enemies.length, 6);
  assert.ok(g.enemies.every(e => e.y > ring.r && dist(e, ring) < 280));
  const pot = g.props.find(o => o.fixed && o.x < 0 && Math.abs(o.y) < 1);
  let beetle, pulse, weapon, opening, count, outside, swap;
  g.play(near => {
    if (g.time < 10) {
      beetle ??= g.enemies.find(e => e.id === 79 && e.x < 0 && Math.abs(e.y) < 1);
      if (!pulse) {
        if (beetle && dist(g.p, beetle) < 234) pulse = g.time;
        return { goal: ring, fire: !!near && near !== beetle, special: !!pulse };
      }
      if (g.time - pulse < 0.02) {
        const gap = dist(beetle, pot) - beetle.r - pot.r;
        assert.ok(beetle.hp > 0 && beetle.x > pot.x && gap >= -1e-6 && gap < 2);
        assert.ok(g.p.special > 0);
      }
    }
    if (!weapon) {
      weapon = g.drops.find(d => d.weapon && d.rank === 2 && Math.abs(d.x) < 1 && d.y < -ring.r - 78);
      if (weapon) {
        opening = g.time;
        count = g.spawned;
      }
    }
    if (weapon && g.time - opening < 4.9) assert.equal(g.spawned, count);
    if (dist(g.p, ring) >= ring.r) {
      outside ??= g.progress;
      assert.equal(g.progress, outside);
    }
    if (weapon && weapon.life > 0) return { goal: weapon, take: g.nearDrop === weapon };
    if (weapon && !swap) {
      assert.equal(g.id, weapon.id);
      assert.ok(dist(g.p, ring) > ring.r);
      swap = g.time;
    }
    return { goal: g.progress > 9 ? CT.vec(ring, g.time * 1.6, 95) : ring };
  });
  assert.ok(pulse && swap && outside && opening >= 24 && opening < 25);
  assert.ok(g.arrivals.some(e => e.time >= 13 && e.time < 14 && e.x > 240 && e.mob.id === 59));
  assert.ok(g.arrivals.some(e => e.time >= opening + 5 && e.y > 240 && e.mob.id === 38));
  assert.ok(g.progress >= 35 && g.time > g.progress);
  t.diagnostic(`Impuls ${pulse.toFixed(2)} s, Tausch ${swap.toFixed(2)} s, Sieg ${g.time.toFixed(2)} s`);
});

for (const short of [false, true]) {
  test('Letzter Bus · ' + (short ? 'Servicetor' : 'Notausgang') + ' mit dem Sturmgewehr', t => {
    const g = new MissionRun(7);
    const stop = g.targets[0], route = g.routes[Number(short)];
    g.play(() => ({ goal: short && g.shortcut ? g.shortcut : g.targets[0] }));
    assert.equal(g.id, 4);
    assert.equal(!!g.usedShortcut, short);
    assert.ok(g.ally.hp > 0 && dist(g.ally, route.exit) < 110 && dist(g.p, route.exit) < 83);
    const sentries = g.arrivals.filter(e => e.mob.sentry);
    assert.equal(sentries.length, 3);
    assert.ok(sentries.every(e => e.mob.gait === 'block'));
    assert.equal(sentries.filter(e => dist(e, g.routes[1].gate) < 170).length, 2);
    assert.ok(sentries.some(e => Math.abs(e.y - stop.y) < 240 && Math.abs(e.x - stop.x) < 250));
    const couriers = g.arrivals.filter(e => e.mob.gait === 'cross' &&
      Math.abs(CT.segment(e, stop, g.routes[0].gate) - 275) < 1);
    assert.equal(couriers.length, short ? 0 : 3);
    if (!short) {
      assert.ok(couriers.every(e => e.time > sentries[0].time));
      assert.ok(couriers.some(e => CT.segment(e.mob, stop, route.gate) < 240));
    }
    t.diagnostic(`${route.exit.type} in ${g.time.toFixed(2)} s, Diana ${g.ally.hp}/${g.ally.max}`);
  });
}
