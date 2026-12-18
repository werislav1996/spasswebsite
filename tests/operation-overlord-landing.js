// Browser pilot. No teleportation, damage injection or changes to the simulation.
// Movement, fire, aim, stance, magazine changes and interactions go through gameplay.
export async function landingPilot(g, seed, { east = false, rescue = false, through = true, event = () => {} } = {}) {
  const { navigation } = await import('../operation-overlord/navigation.js');
  const { active, bearing, dist, clamp, angle } = await import('../operation-overlord/campaign.js');
  const { approaches } = await import('../operation-overlord/coast.js');
  const { current, eye } = await import('../operation-overlord/weapons.js');
  const { dormant } = await import('../operation-overlord/beach.js');
  const w = g.world, input = g.input, s = g.s, p = s.p;
  const nav = navigation((x,z) => !w.blocked(x,z));
  const start = s.t;
  let n = seed, hp = p.hp, damage = 0, visible = 0, quiet = 0, maxQuiet = 0;
  const log = [], prev = Math.random;
  Math.random = () => ((n = Math.imul(n,1664525)+1013904223)>>>0)/4294967296;
  const sprint = down => window.dispatchEvent(new KeyboardEvent(down ? 'keydown' : 'keyup', {code:'ShiftLeft'}));
  function rest() {
    input.dx = input.dz = 0;
    input.aim = input.fire = false;
    sprint(false);
  }
  let step = '', changed = start;
  function advance(dt) {
    g.advance(dt);
    damage += Math.max(0,hp - p.hp);
    hp = p.hp;
    const key = s.ch + '.' + s.step;
    if (step !== key) {
      step = key;
      changed = s.t;
      log.push([s.ch,s.step,Math.round(hp),+s.t.toFixed(1),active(s).text]);
      event(log.at(-1));
    }
    if (!g.playing || s.t - changed > 95 || s.t - start > 800) throw Error(!g.playing ? 'Tod' : 'Stillstand');
  }
  function targets() {
    const a = eye(p);
    const list = s.actors.filter(b => b.side === 'axis' && b.hp > 0 && !b.retreat &&
      !dormant(b,s) && dist(b,p) < 145 && w.sight(a,eye(b)));
    visible = Math.max(visible,list.length);
    if (list.length) quiet = s.t;
    maxQuiet = Math.max(maxQuiet,s.t-(quiet || start));
    const cost = b => dist(p,b) * (b.station ? .22 : b.gun === 'mg34' ? .55 : 1);
    return list.sort((b,c) => cost(b)-cost(c));
  }
  function aimAt(b) {
    p.yaw = bearing(p,b);
    p.pitch = Math.atan2(eye(b).y - .04 - eye(p).y,dist(p,b));
  }
  function volley(seconds, cover = false) {
    rest();
    const until = s.t + seconds;
    while (s.t < until) {
      const k = current(s);
      if (!k.ammo || k.reload || (cover && p.hp < 45)) {
        if (cover && !p.stance) input.action('KeyC');
        if (!k.ammo && !k.reload && k.reserve) input.action('KeyR');
        advance(.3);
        if (!k.reserve && !k.ammo && !k.reload) break;
        continue;
      }
      if (cover && p.stance) {
        input.action('KeyC');
        advance(.22);
      }
      const b = targets()[0];
      if (!b) break;
      input.aim = true;
      aimAt(b);
      advance(.14);
      aimAt(b);
      input.fire = true;
      advance(.15);
      input.fire = false;
      if (cover && (k.ammo % 3 === 0 || p.hp < 65)) {
        input.action('KeyC');
        advance(.86);
      }
    }
    rest();
  }
  function walk(x,z, radius = .48, fight = false) {
    const goal = {x,z}, begin = s.t;
    if (p.stance) input.action(p.stance === 1 ? 'KeyC' : 'KeyX');
    let last = 0;
    while (dist(p,goal) > radius) {
      if (s.t - begin > 38) throw Error('Weg ' + x + '/' + z);
      if (fight && s.t > last && targets().some(b => dist(p,b)<54)) {
        volley(1.4);
        last = s.t + .8;
      }
      const route = nav.route(p.x,p.z,x,z);
      const local = route.find(([u,v]) => Math.hypot(p.x-u,p.z-v) > .12);
      const to = local ? {x:local[0],z:local[1]} : goal;
      const d = dist(p,to);
      sprint(d > 1.35);
      p.yaw = bearing(p,to);
      p.pitch = 0;
      input.dz = -clamp(d * 2,.28,1);
      advance(.068);
    }
    rest();
    advance(.16);
  }
  function shelter(prone = false) {
    if (!p.stance) input.action(prone ? 'KeyX' : 'KeyC');
    if (current(s).ammo < 5) input.action('KeyR');
    advance(.55);
    for (let i=0; i<55 && (p.hp < 91 || current(s).reload); i++) advance(.38);
  }
  let failure = '';
  try {
    advance(.02);
    const path = approaches[+east];
    walk(0,9,1);
    walk(...path[0],.23);
    shelter();
    volley(28,true);
    shelter();
    for (let i=1;i<5;i++) {
      walk(...path[i],.4,true);
      shelter(i === 2 && east);
      volley(10,true);
      shelter();
    }
    while (s.ch === 1) {
      volley(4,true);
      advance(.4);
    }
    if (rescue) {
      walk(14,-87,1,true);
      input.action('KeyE');
      advance(.3);
      if (!s.rescued.baker) throw Error('Baker');
    }
    walk(4,-97,1,true);
    while (!s.broken.breach) {
      volley(2);
      advance(.46);
    }
    walk(4,-115,1,true);
    while (s.ch === 2) advance(.4);
    for (const [x,z] of [[4,-138],[4,-162],[4,-187],[4,-192.5], [4,-198],[-8,-202]]) {
      walk(x,z,.7,true);
      volley(4);
      if (z === -192.5 && !s.broken.door) input.action('KeyE');
      if (z === -162) while (s.step === 1) {volley(1);advance(.3)}
    }
    if (s.step !== 4) throw Error('Karte');
    if (east) input.action('KeyQ');
    while (s.step === 4) {
      const q = g.mission.target();
      walk(q.x,q.z,1.6,true);
      volley(2);
      if (!g.mission.target().enemy) input.action('KeyE');
      advance(.34);
    }
    walk(0,-215.6,.62,true);
    if (s.ch !== 4) throw Error('Bunker');
    if (through) {
      input.action('KeyE');
      advance(.78);
      if (s.mount !== 'nest') throw Error('MG');
      while (!s.step) {
        const b = targets().find(a => a.group === 'counter' && Math.abs(angle(bearing(p,a))) < 1.09);
        if (b && !current(s).hot) {
          aimAt(b);
          input.aim = input.fire = true;
        }
        advance(.27);
        input.fire = false;
        advance(.34);
        if (s.phase !== log.phase) { log.phase = s.phase; changed = s.t; }
      }
    }
  } catch(e) { failure = e.message; }
  finally { rest(); Math.random = prev; }
  return { seed, east, rescue, failure, log, damage: Math.round(damage), visible, maxQuiet: Math.round(maxQuiet),
    seconds: Math.round(s.t - start), x: +p.x.toFixed(1), z: +p.z.toFixed(1), hp: Math.round(p.hp),
    shots:s.stats.shots, personal:s.stats.personal||0, allied:s.stats.allied||0, beach:s.beach,
    threats: failure ? targets().map(a=>[a.group,Math.round(a.x),Math.round(a.z)]) : [] };
}

// A/B test rendered IDs and visibility separately. The simulation deliberately keeps
// hidden enemy reserves on the map, so a distance count alone is insufficient.
export async function beachChecks(g) {
  const { eye } = await import('../operation-overlord/weapons.js');
  const { dormant } = await import('../operation-overlord/beach.js');
  const { dist } = await import('../operation-overlord/campaign.js');
  const check = (condition,why) => { if (!condition) throw Error(why); };
  const quality = g.opts.quality, random = Math.random, views = [], runs = [], exposed = [];
  const seed = n => { Math.random = () => ((n = Math.imul(n,1664525)+1013904223)>>>0)/4294967296; };
  g.frozen = true;
  try {
    for (let q=0;q<4;q++) {
      seed(44);
      g.opts.quality = q;
      g.start(0,1);
      g.renderer.resize();
      g.advance(67.8);
      const s=g.s, seen=new Set(), shots=new Set(), posts=new Set(), replies=new Set();
      const active = s.actors.filter(a=>a.side==='axis' && dist(a,s.p)<152 && !dormant(a,s));
      for (let i=0;i<9;i++) {
        g.draw(.025);
        const visible=g.renderer.visibleActors(), fire=g.renderer.visibleFlashes();
        for (const a of active) if (visible.includes(a.id) && g.world.sight(eye(s.p),eye(a))) {
          seen.add(a.id);
          if (a.station) posts.add(a.id);
          if (fire.includes(a.id)) shots.add(a.id);
        }
        for (const a of s.actors) if (a.side==='us' && fire.includes(a.id)) replies.add(a.id);
        g.advance(.4);
      }
      const b=s.beach;
      const view={quality:q,active:active.length,seen:seen.size,posts:posts.size,flashes:shots.size,
        replies:replies.size,impacts:b.impacts,hits:[b.axisHits,b.usHits]};
      views.push(view);
      check(s.p.hp===100 && posts.size===4 && seen.size>=8 && shots.size && replies.size &&
        b.impacts>0 && b.axisHits && b.usHits,'landing render '+JSON.stringify(view));
    }
    g.opts.quality=quality;
    for(let i=1;i<=20;i++) {
      seed(i);
      g.start(1,1);
      const s=g.s,p=s.p;
      g.input.dz=-1;
      window.dispatchEvent(new KeyboardEvent('keydown',{code:'ShiftLeft'}));
      let health=p.hp, damage=0, visible=0, latest=s.t, maxQuiet=0;
      for (let j=0;j<250 && g.playing && p.z>-87;j++) {
        g.advance(.1);
        damage+=Math.max(0,health-p.hp);
        health=p.hp;
        const origin=eye(p);
        const seen=s.actors.filter(b=>b.side==='axis' && b.hp>0 && !b.retreat && !dormant(b,s) &&
          dist(p,b)<145 && g.world.sight(origin,eye(b))).length;
        visible=Math.max(visible,seen);
        if (seen) latest=s.t;
        maxQuiet=Math.max(maxQuiet,s.t-latest);
      }
      exposed.push({seed:i,damage:Math.round(damage),visible,maxQuiet:+maxQuiet.toFixed(1),
        personal:s.stats.personal||0,allied:s.stats.allied||0});
      window.dispatchEvent(new KeyboardEvent('keyup',{code:'ShiftLeft'}));
      check(s.stats.shots===0 && !s.beach.sectorSecured && (!p.hp || p.z<=-87),'blocked unaided run '+i);
      runs.push([i,Math.round(p.z),Math.round(p.hp),+s.t.toFixed(1)]);
    }
    check(runs.filter(r=>!r[2]).length>=16,'unopposed sprint succeeded too often');
    return {views,runs,exposed};
  } finally {
    Math.random=random;
    g.opts.quality=quality;
    g.renderer.resize();
  }
}

// E. Separate legacy/save fixtures from the input-only pilots.
export async function recoveryChecks(g) {
  const { active, slotKey, store, read, pt } = await import('../operation-overlord/campaign.js');
  const check = (condition,why) => { if (!condition) throw Error(why); };
  g.frozen=true;
  for (const [ch,step] of [[0,0],[1,0],[1,3],[2,1],[2,4],[3,0],[3,2],[4,0],[7,0],[10,0],[11,0]]) {
    g.start(ch,1);
    const old=JSON.parse(g.checkpoint);
    delete old.beach;
    old.step=step;
    if(ch===2) { old.detour='supply'; old.actors=old.actors.filter(a=>a.id!=='cole'); }
    if(ch===3 && step===2) Object.assign(old.p,pt(4,-163));
    const slot=slotKey(1+step%3);
    store(old,slot);
    g.restore(read(slot));
    const s=g.s;
    check(s.ch===ch && active(s)?.text && !s.detour,'lost chapter '+ch);
    check(!g.world.blocked(s.p.x,s.p.z,s.p.y),'invalid spawn '+ch);
    if (ch===2) check(s.actors.some(a=>a.id==='cole' && !a.wounded),'missing radio operator');
    g.advance(.1);
    check(g.playing,'restore '+ch);
  }
  const previous = Math.random;
  let state = 19440606;
  Math.random = () => ((state=Math.imul(state,1664525)+1013904223)>>>0)/4294967296;
  try {
    g.start(2,0);
    const s = g.s;
    check(!s.actors.some(a=>a.group==='shore' && a.line<2 || a.station && (a.post>>1)===s.beach.route),
      'cleared shore repopulated at chapter selection');
    for (const id of ['cole','mason','baker']) {
      const a = s.actors.find(a=>a.id===id);
      a.down=s.t+45;
    }
    s.step=1;
    s.beach.approachSecured=true;
    g.input.action('KeyX');
    g.advance(18);
    check(g.playing && s.beach.signal && s.beach.signal!=='cole' && s.beach.cut && s.broken.breach,
      'relief crew '+JSON.stringify([s.p.hp,s.t,s.beach]));
    return {relief:[s.beach.signal,s.beach.cut],legacy:11};
  } finally {
    Math.random=previous;
  }
}
