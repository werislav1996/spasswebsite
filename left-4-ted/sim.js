'use strict';
// Gemeinsamer Spielkern für Browser und Koop-Server. Alle Zeiten in Sekunden.
// Karten, Suchpfade, Eingabeflanken und KI-Gedächtnis gehören nicht ins Netzbild.
(function (L4) {
  const names = ['Martin', 'Diana', 'Lara', 'Ted'];
  const attackTimes=L4.attackTimes=Object.freeze({
    melee:.265, smash:.55, leap:.46, pull:.67, spray:.48, rock:.89, lunge:.48, rise:.23, charge:.95, lob:1.1
  });
  const types = {
    common:    { name: 'Infizierte', hp: 58, height: 1.80, speed: 3.95, damage: 6 },
    rammer:    { name: 'Rammbock', hp: 240, height: 2.08, speed: 3.35, damage: 8 },
    acid:      { name: 'Ätzer', hp: 115, height: 1.87, speed: 3.05, damage: 5 },
    springer:  { name: 'Springer', hp: 148, height: 1.55, speed: 4.8, damage: 9 },
    faenger:   { name: 'Fänger', hp: 135, height: 1.98, speed: 3.2, damage: 6 },
    blaeh:     { name: 'Aufgeblähter', hp: 85, height: 1.95, speed: 2.25, damage: 8 },
    koloss:    { name: 'Koloss', hp: 1600, height: 2.55, speed: 3.35, damage: 27 },
    trauernde: { name: 'Trauernde', hp: 520, height: 1.70, speed: 6, damage: 43 }
  };
  function gun(name, mag, reserve, interval, reload, damage, spread, kick, pellets = 1, automatic = false) {
    return { name, mag, reserve, interval, reload, damage, spread, kick, pellets, automatic };
  }
  const weapons = L4.weapons = {
    pistol: gun('Pistole M1911', 12, -1, .185, 1.48, 33, .008, .018),
    dual: gun('Doppelpistolen', 24, -1, .121, 2.16, 33, .016, .016),
    uzi: gun('Uzi', 32, 384, .083, 1.95, 23, .017, .009, 1, true),
    pump: gun('Pumpflinte 870', 8, 64, .79, .52, 21, .068, .054, 10),
    m16: gun('Sturmgewehr M16', 30, 330, .092, 2.22, 38, .009, .014, 1, true),
    auto: gun('Selbstladeflinte M4', 10, 80, .295, .39, 18, .062, .033, 9),
    mini: gun('Jagdgewehr Mini-14', 15, 135, .32, 2.42, 96, .003, .024),
    turret: gun('Mehrlauf-MG', 100, -1, .049, 0, 47, .021, .009, 1, true)
  };
  // Erholung pro Sekunde, seitlicher Anteil und mechanischer Anschlag.
  // Das Abklingen bleibt bei beiden Simulationsschrittweiten exponentiell.
  const recoil = {
    pistol:[8.3,.23,.065], dual:[7.1,.43,.072], uzi:[5.8,.31,.091],
    pump:[6.9,.14,.105], m16:[6.5,.19,.088], auto:[6.1,.19,.112],
    mini:[8.8,.12,.071], turret:[9.1,.32,.058]
  };
  const labels = {
    molotov: 'Molotowcocktail', pipe: 'Rohrbombe', kit: 'Erste-Hilfe-Set', pills: 'Schmerztabletten',
    ammo: 'Munition', rescue: 'Schutzkammer', turret: 'Mehrlauf-MG bedienen', alarm: 'Alarmanlage',
    gas: 'Gasflasche', fuel: 'Benzinkanister', extinguisher: 'Feuerlöscher'
  };
  const primary = ['uzi', 'pump', 'm16', 'auto', 'mini'];
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const finite = (n, d = 0) => Number.isFinite(n) ? n : d;
  // Eingabe und Netzbild bleiben unberührt. Kamera und Strahl verwenden
  // diesen Winkel genau einmal, einschliesslich der Anschläge des MGs.
  const aimAngles = L4.aimAngles = (p, look=p) => {
    let yaw = finite(look.yaw,finite(p.yaw)) + finite(p.recoilYaw);
    let pitch = finite(look.pitch,finite(p.pitch)) + finite(p.recoilPitch);
    if (p.mounted!=null) {
      const center=finite(p.mountYaw,finite(p.yaw));
      yaw=center+clamp(delta(yaw,center),-1.14,1.14);
      pitch=clamp(pitch,-.45,.55);
    } else pitch=clamp(pitch,-1.48,1.48);
    return { yaw,pitch };
  };
  function resetRecoil(p) { p.recoilYaw=p.recoilPitch=0; }
  function kick(p,w) {
    const [,lateral,limit]=recoil[p.weapon];
    const scale = p.zoom?.54:p.crouch?.73:1;
    const side = p.weapon==='dual' ? (p.side%2?1:-1) : Math.sin(p.shots*2.11+p.id*1.7);
    const pitch = Math.min(limit,p.recoilPitch+w.kick*scale);
    p.recoilYaw = clamp(p.recoilYaw + w.kick*scale*side*lateral,-limit*.32,limit*.32);
    p.recoilPitch = pitch;
  }
  function relax(p,dt) {
    const factor=Math.exp(-(recoil[p.weapon]?.[0] ?? 10)*dt);
    p.recoilPitch*=factor; p.recoilYaw*=factor;
    if (Math.abs(p.recoilPitch)+Math.abs(p.recoilYaw)<.00001) resetRecoil(p);
  }
  const dist = (a, b) => Math.hypot(a.x - b.x, a.z - b.z);
  const delta = (a, b) => Math.atan2(Math.sin(a - b), Math.cos(a - b));
  const bearing = (a, b) => Math.atan2(b.x - a.x, a.z - b.z);
  const close = (a, b, r) => dist(a, b) <= r && Math.abs(a.y - b.y) < 1.7;
  const active = p => !p.dead && !p.down && p.pinned == null;
  const forward = (a, b) => Math.cos(bearing(a, b) - a.yaw);
  const point = (a, h = 0) => ({ x: a.x, y: a.y + h, z: a.z });
  const offset = (a, v, d) => ({ x: a.x + v.x*d, y: a.y + v.y*d, z: a.z + v.z*d });
  const direction = (yaw, pitch = 0) => ({
    x: Math.sin(yaw)*Math.cos(pitch), y: Math.sin(pitch), z: -Math.cos(yaw)*Math.cos(pitch)
  });
  const wallDistance = (p, b) => Math.hypot(Math.max(Math.abs(p.x-b.x) - b.w/2, 0), Math.max(Math.abs(p.z-b.z) - b.d/2, 0));
  const countdown = (o, k, dt) => { o[k] = Math.max(0, o[k] - dt); };

  // Erster Schnitt mit einem achsenparallelen Ellipsoid. Auch bei steilen
  // Schüssen von Treppen entscheidet die vordere getroffene Körperpartie.
  function ellipse(o, d, x, y, z, radius, height) {
    const a = (o.x-x)/radius, b = (o.y-y)/height, c = (o.z-z)/radius;
    const u = d.x/radius, v = d.y/height, w = d.z/radius;
    const A = u*u + v*v + w*w, B = a*u + b*v + c*w, C = a*a + b*b + c*c - 1;
    const disc = B*B - A*C;
    return disc < 0 || (C > 0 && B >= 0) ? Infinity : Math.max(0, (-B - Math.sqrt(disc))/A);
  }

  // Dieselbe Tafelfläche liegt der Schussprüfung und dem Modell zugrunde.
  // Die linke obere Ecke (aus Sicht des Trägers) ist abgebrochen.
  const shieldRaised=L4.shieldRaised=e=>e.gear==='shield' && e.shield>0 && !e.dead &&
    !(e.shieldOpen>0 || e.wind>0 || e.attack>0 || e.climb>0);
  const shieldFaces=(e,from)=>forward(e,from)>.32;
  const shieldPose=L4.shieldPose=e=>({
    ...offset(point(e,1.105),direction(e.yaw),.43),yaw:e.yaw,w:.93,h:1.17
  });
  function shieldDistance(origin,dir,e,limit){
    const a=shieldPose(e),normal=direction(a.yaw);
    const dot=normal.x*dir.x+normal.z*dir.z;
    if(Math.abs(dot)<1e-7)return Infinity;
    const t=((a.x-origin.x)*normal.x+(a.z-origin.z)*normal.z)/dot;
    if(t<0 || t>=limit)return Infinity;
    const y=origin.y+t*dir.y-a.y;
    const x=(origin.x+t*dir.x-a.x)*Math.cos(a.yaw)+(origin.z+t*dir.z-a.z)*Math.sin(a.yaw);
    if(Math.abs(x)>a.w/2 || Math.abs(y)>a.h/2 || x<-.225 && y>.345)return Infinity;
    return t;
  }

  // Dieselbe Kopfhöhe und Vorneigung für Darstellung und Schussprüfung.
  // Vor dem ersten Netzbild mit Zeitangaben gelten die bisherigen Grundposen.
  // Kopf, Mündung der Bots und Skelett benutzen dieselbe Aufstehkurve.
  // Auch bei späterem Beitritt hängt die Pose allein von der Spielzeit ab.
  L4.habitPose=function(e,time){
    if(!e.habit || e.kind!=='common' || e.gear)return null;
    const t=Math.max(0,time-e.habitAt),sit=e.habit==='sit',search=e.habit==='search',knock=e.habit==='knock';
    const u=e.wakeAt==null?0:clamp((time-e.wakeAt)/(sit?.61:search?.47:.29),0,1);
    const weight=1-u*u*(3-2*u),drop=weight*(sit?.655:search?.34:.018);
    const bend=weight*((sit?.22:search?.93:knock?.17:.39)+.035*Math.sin(t*2.7)+.34*Math.sin(u*Math.PI));
    const lean=Math.sin(bend)*.73,eye=1.38-drop-.61*(1-Math.cos(bend));
    const beat=Math.floor((t-.42)/(knock?2.25:6.2));
    return {weight,drop,bend,eye,lean,beat,t};
  };

  L4.bodyPose=function bodyPose(e,time){
    const smooth=x=>(x=clamp(x,0,1),x*x*(3-2*x));
    let height=types[e.kind]?.height || 1.8, lean=0;
    const wind=e.wind>0 && e.windDuration>0 ? smooth(Number.isFinite(time) && e.windAt!=null ?
      (time-e.windAt)/e.windDuration : 1-e.wind/e.windDuration) : 0;
    if(e.kind==='trauernde'){
      if(!(e.rage>=1))height=1;
      else if(e.rageAt!=null && Number.isFinite(time))height=1+.7*smooth((time-e.rageAt)/attackTimes.rise);
      if(e.attackKind==='lunge'){height-=.26*wind;lean=.15*wind;}
    }else if(e.kind==='rammer'){
      const k=e.charge>0 ? 1 : e.attackKind==='charge' ? wind : 0;
      height-=.52*k;lean=.36*k;
    }else if(e.kind==='springer'){
      if(e.victim!=null)height=1.22;
      else if(e.attackKind==='leap'){height-=.38*wind;lean=.18*wind;}
    }
    if(e.habit){
      const rest=L4.habitPose(e,time);
      if(rest)return {height:height-rest.drop-.74*(1-Math.cos(rest.bend)),lean:rest.lean,rest};
    }
    return {height,lean};
  };

  function traceBody(o, d, e, limit, time) {
    const dx = e.x - o.x, dz = e.z - o.z;
    if (dx*dx + dz*dz > (limit+1)**2 || Math.abs(d.x*dz - d.z*dx) > .88) return null;
    const {height:h,lean,rest}=L4.bodyPose(e,time);
    const scale = rest?1:h/1.8, bulk = e.kind === 'blaeh' ? 1.58 : e.kind === 'koloss' ? 1.44 : e.kind==='rammer' ? 1.32 : 1;
    const sx = Math.cos(e.yaw)*scale*bulk, sz = Math.sin(e.yaw)*scale*bulk;
    let zone, hitSide=0;
    function part(key, side, y, radius, half) {
      let offset=lean*(key==='head'?1:key==='leg'?0:.47);
      if(rest){
        if(key==='leg'){
          const seated=e.habit==='sit'?rest.weight:0;
          y-=.46*rest.drop;half-=.45*rest.drop;
          offset=.28*seated+.2*rest.drop;
        }else y-=rest.drop+(key==='head'?.74:.28)*(1-Math.cos(rest.bend));
      }
      // Abstützen und Ducken senken die Schultern, ziehen die Gliedmassen
      // aber nicht im gleichen Verhältnis zur Körpermitte.
      const spring=e.kind==='springer' && (e.victim!=null || e.attackKind==='leap' && e.wind>0);
      const lunge=e.kind==='trauernde' && e.attackKind==='lunge' && e.wind>0;
      let width=scale;
      if(side && (spring||lunge)){
        width=types[e.kind].height/1.8;
        const lateral=key==='arm'?(spring?.255:.26):(spring?.135:.115);
        side=Math.sign(side)*lateral/scale;
      }
      const t = ellipse(o, d, e.x + side*sx + offset*Math.sin(e.yaw), e.y + y*scale,
        e.z + side*sz - offset*Math.cos(e.yaw), radius*width, half*scale);
      if (t < limit) { zone = key; hitSide=Math.sign(side); limit = t; }
    }
    part('head', 0, 1.64, .174, .18);
    part('body', 0, 1.14, .247*bulk, .402);
    for (const side of [-1, 1]) {
      part('leg', side*.115, .465, .123, .465);
      part('arm', side*.285, 1.145, .102, .34);
    }
    return zone ? { enemy: e, distance: limit, zone, side:hitSide } : null;
  }

  // Ein Einsatz zieht seine Karten vor der ersten Eingabe. Eigene Folgen je
  // Kategorie halten die Verteilung unabhängig von Schüssen und KI-Takten.
  L4.newRunSeed=()=>globalThis.crypto?.getRandomValues?.(new Uint32Array(1))[0] ??
    Math.floor(Math.random()*4294967296);
  L4.runRandom=function(seed,level,key){
    let n=(seed^Math.imul(level+1,0x9e3779b9))>>>0;
    for(let i=0;i<key.length;i++)n=Math.imul(n^key.charCodeAt(i),0x01000193);
    return ()=>{
      n=(n+0x9e3779b9)>>>0;
      let v=Math.imul(n^(n>>>16),0x21f0aaad);
      v=Math.imul(v^(v>>>15),0x735a2d97);
      return ((v^(v>>>15))>>>0)/4294967296;
    };
  };
  const outageZones={0:'garage',2:'carriage',3:'generator',4:'workshop',5:'fashion',
    6:'reception',8:'inn',9:'mill',10:'niche',11:'winch'};
  const alarmLevels=[[2,3],[4,5],[8,11]];
  const ambushZones=['garage','pharmacy','luggage','generator','workshop','fashion',
    'ward',null,'inn','mill','niche','winch'];
  const zoneKind=q=>q.bend?.theme||q.kind;
  L4.variation=function(runSeed,level){
    const seed=runSeed>>>0,campaign=level>>2,first=campaign*4;
    const room=L4.runRandom(seed,campaign,'supply');
    const gate=L4.runRandom(seed,campaign,'road');
    const rare=L4.runRandom(seed,campaign,'incident');
    const index=(draw,n)=>Math.floor(draw()*n);
    const stash=room()<.65 && first+index(room,4)===level;
    const lane=gate()<.60 && first+index(gate,4)===level?index(gate,2):null;
    const roll=rare(),type=roll<.2?'blackout':roll<.4?'alarm':null;
    const sites=type==='alarm'?alarmLevels[campaign]:Object.keys(outageZones).map(Number).filter(i=>(i>>2)===campaign);
    const incident=type && sites[index(rare,sites.length)]===level?type:null;
    const ambush=!incident && !!ambushZones[level] && L4.runRandom(seed,level,'interior')()<.35;
    // Die beiden normalen Waffentische rotieren nach Kapitel. Im Atrium
    // liegt ausserdem schon ein Jagdgewehr in der Westgalerie.
    const cache=stash?(level===5?'auto':['mini','m16','auto'][level%3]):null;
    return {seed,version:1,lane,incident,ambush,cache,
      medical:room()<.68?'kit':'pills',throwable:room()<.5?'molotov':'pipe'};
  };

  function game({ level = 0, difficulty = 1, mode = 'campaign', humans = [0], seed, carry = null,
    runSeed,variant:requested,balanceRound=4 } = {}) {
    level = clamp(level|0, 0, 11);
    difficulty = clamp(difficulty|0, 0, 3);
    const survival = mode === 'survival', finale = level % 4 === 3;
    const rootSeed=(runSeed??requested?.seed??seed??L4.newRunSeed())>>>0;
    const variant=survival||requested===null?null:requested?{...requested,seed:rootSeed}:L4.variation(rootSeed,level);
    const map = L4.map(level,variant), exit = map.exit;
    // Zähler gehören zum Kapiteleinstieg. Bei einer Wiederholung wieder
    // von dessen Kopie ausgehen, ohne den gespeicherten Anfang zu verändern.
    // Gleiche Regeln für jedes Team, unabhängig vom Schussverhalten der Menschen.
    const measuredBots=!!variant && balanceRound>=1 && difficulty>0;
    // Nur die Kampagne ab Normal. Die Taschen der Begleiter enthalten
    // wenige Nachladungen. Ein Steuerungswechsel verändert kein Inventar.
    const teamBalance=measuredBots && balanceRound>=4;
    // Auf Experte trifft jeder Schlag mit dem 2,14-fachen Schaden.
    // Dort bleibt der bisherige Reaktions- und Versorgungstakt erhalten.
    const supportTeam=teamBalance && difficulty!==3;
    const packs={pump:10,auto:10,uzi:64,m16:60,mini:21};
    const reserveFor=(p,gun=p.primary)=>teamBalance && p.bot ? packs[gun] : weapons[gun].reserve;
    const grabber=e=>e?.kind==='faenger' || e?.kind==='springer';
    const prior=variant && carry?.[0]?.teamPlan;
    const teamPlan={
      shields:clamp(prior?.shields|0,0,2),extras:clamp(prior?.extras|0,0,2),
      seen:['rammer','acid'].filter(kind=>Array.isArray(prior?.seen)&&prior.seen.includes(kind)),
      cooldown:clamp(finite(prior?.cooldown),0,45)
    };
    if(variant){
      if(!map.barrier)variant.lane=null;
      if(!map.cache)variant.cache=null;
      if(variant.incident==='alarm' && !map.sensor)variant.incident=null;
    }
    const ambushZone=variant?.ambush&&!variant.incident?
      map.zones.find(q=>zoneKind(q)===ambushZones[level] && q.inside)||null:null;
    const pickup = finale && !survival ? map.rescue : null;
    const rescue = pickup ? {
      kind:pickup.kind, phase:'idle', phaseAt:0, arrivalAt:0, target:null,
      progress:0, contested:false, latched:false
    } : null;
    const station=!survival && map.tasks[0]?.relay;
    const relay=station?{stage:0,done:false,ready:['manual','fuse'].includes(station.mode),target:null}:null;
    const s = {
      level, difficulty, mode: survival ? 'survival' : 'campaign', time: 0, status: 'playing',
      heroes: [], enemies: [], items: [], events: [], projectiles: [], stage: 0, open: {},
      variant, incident:null, warning:null,
      rescue, relay, defend: 0, objective: '', wave: 0, intensity: 0, phase: 'Erkundung', boss: false, alarm: 0
    };
    if (Number.isInteger(exit.doorIndex)) s.open[exit.doorIndex] = true;
    // Überleben spielt am jeweiligen Verteidigungsort. Die Sperren stehen
    // offen, damit Angreifer und Überlebende beide Flanken nutzen können.
    if (survival) s.stage = map.tasks.length;
    const scene=map.scene;
    if(scene){
      const {id,kind,x,y,z,zone}=scene;
      s.scene={id,kind,x,y,z,zone,phase:'armed',at:0,until:0,progress:0,
        rare:L4.runRandom(rootSeed,level,'scene')()<.25};
    }
    const nav = L4.nav(map, s), heroes = s.heroes;
    const doors = [], breakable = [], gates = [];
    map.blocks.forEach((b, i) => {
      if (b.door && !b.safe) doors.push(i);
      if (b.gate != null) gates.push(b);
      if (b.weak || b.low) breakable.push(i);
    });
    let rng = (seed ?? L4.runRandom(rootSeed,level,'combat')()*4294967296) >>> 0 || 1;
    function random() {
      rng ^= rng << 13; rng ^= rng >>> 17; rng ^= rng << 5;
      return (rng >>> 0) / 4294967296;
    }
    const choose = a => a[Math.floor(random()*a.length)];
    const ground = a => ({ x: a.x, z: a.z, y: map.floor(a.x, a.z) });
    const isInside = p => Math.abs(p.x - exit.x) < exit.w/2 && Math.abs(p.z - exit.z) < exit.d/2;
    const relief = [0.55, 1, 1.46, 2.14][difficulty];
    let counter = 4, sequence = 0;
    const memory = new WeakMap();
    const mind = a => memory.get(a);

    function event(kind, a = map.start, fields = {}) {
      const ev = { id: ++sequence, kind, time: s.time, x: a.x, y: finite(a.y, map.floor(a.x,a.z)), z: a.z, who: a.id, ...fields };
      s.events.push(ev);
      if (s.events.length > 48) s.events.shift();
    }
    let speech = 0;
    function say(text, a, important = false, reason = 'info', enemy) {
      if (!important && speech > s.time) return;
      speech = s.time + 2.6;
      const speaker=a?.id<4 && !a.dead ? a.id : heroes.find(active)?.id;
      event('say', a, { text, reason, speaker, enemy,
        finalCall:reason==='defend'?rescue?.phase==='defend':undefined });
    }
    function base(id, pos, yaw, hp, kind, variant) {
      const a = {
        id, ...ground(pos), yaw, pitch: 0, hp, kind, variant, dead: false, down: false,
        pinned: null, hit: 0, attack: 0, speed: 0, hitZone: '', death: 0
      };
      memory.set(a, { cooldown: 0, step: 0, blocked: 0, vx: 0, vz: 0, pathAt: 0, hurtAt: -10 });
      return a;
    }
    function place(pos, radius = .32) {
      return nav.free(pos.x, pos.z, radius) ? pos : nav.nearest(pos.x,pos.z) || map.start;
    }
    function loadout(p) {
      if (p.mounted != null) {
        p.weapon = 'turret';
        p.mag = Math.round(100*(1-p.heat)); p.reserve = -1;
      } else {
        p.weapon = [null, p.primary, p.dual ? 'dual' : 'pistol', p.throwable, 'kit', 'pills'][p.slot];
        p.mag = p.slot === 1 ? p.loaded : p.slot === 2 ? p.side : 1;
        p.reserve = p.slot === 1 ? p.stock : p.slot === 2 ? -1 : 0;
      }
    }
    const rally = survival ? map.tasks.at(-1) || map.start : map.start;
    for (let i = 0; i < 4; i++) {
      const old = carry?.[i], yaw = survival ? Math.PI : map.start.yaw || 0;
      const lateral = (i - 1.5) * .81;
      const start = place({ x: rally.x + Math.cos(yaw)*lateral, z: rally.z + Math.sin(yaw)*lateral });
      const gun = primary.includes(old?.primary) ? old.primary : survival ? ['m16','pump','mini','uzi'][i] : i%2 === 1 ? 'pump' : 'uzi';
      const p = base(i, start, yaw, clamp(finite(old?.hp, 100), 1, 100), 'survivor', i);
      Object.assign(p, {
        name: names[i], bot: !humans.includes(i), temp: clamp(finite(old?.temp), 0, 100-p.hp),
        bleed: 0, downs: clamp(old?.downs|0, 0, 2), critical: false, primary: gun, dual: !!old?.dual,
        throwable: ['pipe','molotov'].includes(old?.throwable) ? old.throwable : null,
        kit: old?.kit !== false, pills: !!old?.pills, slot: 1, loaded: weapons[gun].mag,
        stock: reserveFor({bot:!humans.includes(i)},gun), side: old?.dual ? 24 : 12, mounted: null, heat: 0, overheat: false,
        recoilYaw: 0, recoilPitch: 0, mountYaw: null,
        lift: 0, vy: 0, airborne: false, landedAt: null, impact: 0,
        reload: 0, flash: 0, shove: 0, light: false, zoom: false, marked: 0, progress: 0, prompt: '', useKind: '', healTarget: null, aidTarget: null,
        kills: 0, shots: 0, headshots: 0, hits: 0, revives: 0, eye: i === 3 ? 1.42 : 1.62, hurtYaw: 0
      });
      Object.assign(mind(p), { prev: {}, reload: 0, shove: 0, aid: null, aidKind: null, assist: 0, botAt: 0, focus: 0 });
      loadout(p);
      heroes.push(p);
    }
    for (const item of map.items) {
      const a = { id: counter++, yaw: 0, ...ground(item), ...item };
      if (a.kind === 'burn') s.projectiles.push({ ...a, kind: 'fire', life: 1e6, radius: 1.75, owner: -1 });
      else s.items.push(a);
    }
    if (survival) {
      for (const [i,kind] of ['ammo','kit','pipe','pills','molotov','auto','dual'].entries()) {
        const pos = place({x:rally.x+(i%2 ? -2.6:2.6),z:rally.z+Math.floor(i/2)*1.34-1.75});
        if (!s.items.some(a=>dist(a,pos)<.56)) s.items.push({id:counter++,kind,...ground(pos),yaw:0});
      }
    }
    const health = p => Math.max(0, p.hp + p.temp);
    function carryOver() {
      return heroes.map(p => ({
        ...(variant && balanceRound>=3 && p.id===0 ? {teamPlan:{...teamPlan,seen:[...teamPlan.seen]}} : {}),
        hp: p.dead || p.down ? 50 : Math.max(1, p.hp), temp: p.dead || p.down ? 0 : p.temp,
        downs: p.dead || p.down ? 0 : p.downs, primary: p.primary, dual: p.dual, throwable: p.throwable, pills: p.pills, kit: p.kit
      }));
    }
    function setHumans(ids) {
      for (const p of heroes) {
        if (p.bot === !ids.includes(p.id)) continue;
        p.bot = !p.bot;
        mind(p).prev = {};
        p.prompt=p.useKind=''; p.healTarget=null;
        cancelAid(p);
        mind(p).patient=null;
        if (p.bot) { dismount(p); select(p, 1); }
      }
    }
    function unlock(i, source) {
      if (s.open[i]) return;
      s.open[i] = true;
      nav.invalidate();
      const b = map.blocks[i];
      event(b.mat === 'glass' ? 'glass' : 'door', b, { who: source?.id, mat: b.mat });
    }
    function visible(a, b) {
      return nav.sight(a, b);
    }
    // Dichten Löschnebel nur bei der Zielerfassung berücksichtigen.
    // Projektile, Rettungsgriffe und Schaden bleiben davon unabhängig.
    function clearSight(a,b){
      if(!visible(a,b))return false;
      const x=b.x-a.x,z=b.z-a.z,span=x*x+z*z;
      if(span<4)return true;
      for(const q of s.projectiles){
        if(q.kind!=='foam' || q.life<1.7)continue;
        const u=clamp(((q.x-a.x)*x+(q.z-a.z)*z)/span,0,1);
        const h=a.y+(a.eye??1.38);
        if(Math.hypot(a.x+u*x-q.x,a.z+u*z-q.z)<q.radius*.48 &&
            Math.abs(h+u*(b.y+(b.eye??1.38)-h)-q.y-1.2)<1.17)return false;
      }
      return true;
    }
    function nearDoor(a, reach = 1.55) {
      for (const i of doors) {
        const b = map.blocks[i];
        if (!s.open[i] && wallDistance(a, b) < reach && a.y + 1.6 > b.y && a.y < b.y+b.h && b.gate == null) return i;
      }
      return -1;
    }
    function walk(a, dx, dz) {
      const x = a.x, z = a.z;
      nav.move(a, dx, dz, .32);
      const travelled = Math.hypot(a.x - x, a.z - z);
      if (a.id<4 && active(a) && !a.airborne) mind(a).step+=travelled;
      return travelled;
    }
    function resetMotion(p) {
      const m=mind(p);
      m.step=m.vx=m.vz=0; m.knockback=null;
      p.lift=p.vy=p.impact=p.speed=0; p.airborne=false; p.landedAt=null;
      p.y=map.floor(p.x,p.z);
    }
    // Einmal pro Figur und Tick, auch bei Steuerungswechsel, Griff und Tod.
    // Die Höhe vor dem Fall entscheidet, auf welcher Kante die Füsse landen.
    function vertical(p,dt) {
      if (p.mounted!=null) return;
      const ground=map.floor(p.x,p.z), m=mind(p);
      let top=0, mat;
      if (p.lift>0) for (const i of breakable) {
        const b=map.blocks[i];
        if (!b.low || s.open[i] || wallDistance(p,b)>=.32 || ground+p.lift+.15<b.y+b.h) continue;
        if (b.weak && b.mat==='glass') unlock(i,p);
        else if (b.y+b.h-ground>top) {
          top=b.y+b.h-ground;
          mat=b.mat==='metal'?'steel':b.mat;
        }
      }
      const falling=p.airborne || p.lift>top;
      if (falling) {
        m.step=0;
        // Exakte Bahn bei konstanter Schwerkraft. Bei 60 Hz entspricht der
        // erste Weg weiterhin 5,9 / 60 m, unabhängig von der Eingabe danach.
        const lift=p.lift+(p.vy-7.5*dt)*dt;
        if (lift>top) {
          p.airborne=true;
          p.lift=lift; p.vy-=15*dt;
          p.y=ground+lift;
          return;
        }
        p.impact=p.vy<0 ? Math.sqrt(Math.max(0,p.vy*p.vy+30*(p.lift-top))) : 0;
        p.landedAt=s.time;
      }
      p.airborne=false; p.vy=0; p.lift=top; p.y=ground+top;
      if (falling && p.impact>=1) {
        event('land',p,{mat:mat || map.surface(p.x,p.z),impact:p.impact});
      } else if (m.step>(p.hp<30?1.04:1.64) && active(p)) {
        m.step=0;
        event('step',p,{mat:mat || map.surface(p.x,p.z)});
      }
    }
    function shoveVector(a, yaw, speed) {
      mind(a).vx = Math.sin(yaw)*speed;
      mind(a).vz = -Math.cos(yaw)*speed;
    }
    function impulse(a, dt) {
      const m = mind(a);
      if (Math.abs(m.vx)+Math.abs(m.vz) > .05) {
        walk(a, m.vx*dt, m.vz*dt);
        const decay = Math.exp(-dt*7.8);
        m.vx *= decay; m.vz *= decay;
      }
    }

    // Regie. Die kurzfristige Belastung und der längerfristige Verlauf werden
    // getrennt erfasst, damit ein einzelner Treffer keine Ruhephase überspringt.
    // Benachbarte Kapitelstartwerte ergeben beim ersten xorshift fast
    // dieselbe Sekunde. Den Kapitelrhythmus separat einmischen, ohne die
    // Folge für die Vorbelegung und den Kampf zu verschieben.
    const offsetTime=variant?L4.runRandom(variant.seed,level,'waveStart')():0;
    const director = {
      next: survival ? 6 : 16 + (random()+offsetTime)%1*10, queue: [], at: 0, waveAt: -90, attackEnd: 0,
      entry:null, narrow:false, strain:0, reinforceUntil:0,
      recent: 0, combat: 0, quiet: 0, pressure: 0, review: 0, progress: 0, pace: 0,
      supply: 0, lastSpecial: '', lastMarked: -30, scripted: [],
      free:null, rest:0, lastForm:null, repeats:0, splitUsed:false, room:null
    };
    const draw=L4.runRandom(variant?.seed??1,level,'waves');
    const densityDraw=L4.runRandom(variant?.seed??1,level,'crowd');
    const roleDraw=L4.runRandom(variant?.seed??1,level,'specialRoles');
    const shieldDraw=L4.runRandom(variant?.seed??1,level,'shields');
    const extraLimit=variant && balanceRound>=2?[0,3,4,4][difficulty]:0;
    const spawns = map.spawns.map(ground).filter(a => nav.free(a.x,a.z));
    const route = map.route.map(ground);
    const humanPlayers = () => heroes.filter(p => !p.bot && !p.dead);
    function unseen(pos, viewers) {
      // Auch über einem Fahrzeug darf kein Kopf im Blickfeld aufpoppen.
      const top = { ...pos, eye: 2.56 };
      return viewers.every(p => dist(pos,p)>8 && (forward(p,pos)<-.1 || !visible(p,pos) && !visible(p,top)));
    }
    const spawnSites=spawns.concat(route);
    function spawnPoint(viewers, near = 12, far = 34, attack = false) {
      if (!viewers.length) viewers = heroes.filter(p => !p.dead);
      if (!viewers.length) return null;
      const candidates=[];
      const rescue=s.items.find(item=>item.kind==='rescue');
      const last=attack ? director.entry : null;
      const lead=viewers.find(active) || viewers[0];
      for (const a of spawnSites) {
        if (isInside(a) || !nav.free(a.x,a.z)) continue;
        // Die Querwege und Kehren zweigen immer vor oder hinter einer
        // Missionssperre ab. Jenseits davon wartet nur die Vorbelegung.
        if (gates.some(b=>b.gate>=s.stage && a.z<b.z)) continue;
        const range = Math.min(...viewers.map(p => dist(p, a)));
        if (range < near || range > far || !unseen(a, viewers)) continue;
        if (attack && (rescue && dist(rescue,a)<3 || dist(exit,a)<Math.max(exit.w,exit.d)*.68)) continue;
        if (heroes.some(p => !p.dead && dist(p,a) < 6) || s.enemies.some(e => !e.dead && dist(e,a) < .9)) continue;
        const bearingChange=last==null ? 0 : Math.abs(delta(bearing(lead,a),last));
        const score=random()*4 - Math.abs(range-16)*.45 + Math.min(bearingChange,1.7)*3.5;
        // Die Regie bevorzugt eine Seite. Sichtschutz und erreichbare Wege
        // bleiben auch beim Seitenwechsel auf dem Dach verpflichtend.
        const flank=attack && rescue && s.defend && director.flank || 0;
        candidates.push({a, score:score+clamp((a.x-exit.x)*flank,-6,6)});
      }
      candidates.sort((a,b)=>b.score-a.score);
      // Verschiedene Startorte können in denselben Gang münden. Für die
      // zweite Flanke zählt die Richtung, aus der die Gruppe sie kommen sieht.
      let fallback=null;
      for (const {a} of candidates) {
        const path=nav.path(lead,a);
        if (!path.length || dist(path.at(-1),a)>.54) continue;
        if (!attack) return a;
        const approach=path.find(q=>dist(lead,q)>3) || a;
        const angle=bearing(lead,approach);
        if (!fallback) fallback={a,angle};
        if (last==null || Math.abs(delta(angle,last))>.98) {
          fallback={a,angle};
          break;
        }
        // Eine enge Passage nicht mit unbeschränkten Wegsuchen belasten.
        if (candidates.length>3 && a===candidates[3].a) break;
      }
      if (!fallback) return null;
      director.narrow=candidates.length<3 || last!=null && Math.abs(delta(fallback.angle,last))<.56;
      director.entry=fallback.angle;
      return fallback.a;
    }
    // Aussenkanten von Fahrzeugen, Gebäuden und Trennwänden. Ein Zugang
    // hinter Deckung muss schon beim Erscheinen für die ganze Gruppe
    // unsichtbar sein. Die offene Rückseite allein ist kein Versteck.
    let corners;
    function coverCorners() {
      if(!corners){
        corners=[];
        for(const b of map.blocks){
          if(b.h<1.8 || b.door || b.gate!=null || b.weak || Math.max(b.w,b.d)<1.5)continue;
          for(const sx of [-1,1])for(const sz of [-1,1]){
            const x=b.x+sx*b.w/2,z=b.z+sz*b.d/2;
            if(b.w>1.4)corners.push(ground({x:x-sx*.88,z:z+sz*.72}));
            if(b.d>1.4)corners.push(ground({x:x+sx*.72,z:z-sz*.88}));
          }
        }
        // Die äusseren Gebäudeecken jenseits der begehbaren Räume liegen
        // ebenfalls innerhalb der Kartengrenzen. Keine Wegsuche ins Leere.
        corners=corners.filter(a=>map.zones.some(z=>a.x>z.left && a.x<z.right && a.z>z.back && a.z<z.front));
      }
      return corners;
    }
    function coveredApproach(viewers) {
      const lead=viewers.find(active);
      if(!lead)return null;
      const team=heroes.filter(p=>!p.dead);
      const side=rescue && s.defend ? director.flank : 0;
      const candidates=coverCorners().filter(a=>{
        const d=dist(a,lead);
        if(d<=8 || d>17 || side && (a.x-exit.x)*side<0 || isInside(a) ||
           dist(exit,a)<Math.max(exit.w,exit.d)*.68 || !nav.free(a.x,a.z,.38))return false;
        if(gates.some(b=>b.gate>=s.stage && a.z<b.z) ||
           s.items.some(q=>q.kind==='rescue' && dist(q,a)<3) ||
           s.enemies.some(e=>!e.dead && dist(e,a)<.95))return false;
        return team.every(p=>dist(a,p)>(p.bot?6:8) && !visible(p,a) && !visible(p,{...a,eye:2.56}));
      }).sort((a,b)=>dist(a,lead)-dist(b,lead));
      let best,score=Infinity;
      for(const a of candidates.slice(0,8)){
        const path=nav.path(lead,a);
        if(!path.length || dist(path.at(-1),a)>.54)continue;
        let length=0,prev=lead;
        for(const pt of path){length+=dist(prev,pt);prev=pt;}
        // Kurzer Fussweg und ein letzter Knick nahe der Gruppe sind günstiger
        // als die kürzeste Luftlinie auf der anderen Seite einer langen Wand.
        const value=length*.38+dist(lead,path[0]);
        if(length<21 && value<score){score=value;best=a;}
      }
      return best;
    }
    // Je zwei lokale Berufe pro Kapitel. Die normale Variante bleibt
    // für Gesicht, Ausrüstung und ältere Clients erhalten.
    const jobs=[[17,16],[17,18],[16,17],[16,20],[18,17],[18,18],[19,17],[19,17],[21,20],[20,20],[20,21],[21,21]][level];
    const wardrobe=L4.runRandom(rootSeed,level,'wardrobe');
    function spawn(a, kind, alerted = true, roll=random) {
      const stats = types[kind];
      const hp = stats.hp * [.8, 1, 1.12, 1.27][difficulty] * (survival ? 1+Math.min(1.65,s.wave*.075) : 1);
      const e = base(counter++, a, roll()*6.28, hp, kind, Math.floor(roll()*16));
      Object.assign(e, {
        target:null, victim:null, rage:0, action:'idle', wind:0, leap:0, climb:0,
        attackKind:null, windAt:0, windDuration:0
      });
      Object.assign(mind(e), {
        alert: alerted && kind !== 'trauernde', stun: 0, slow: 0, special: .6+roll(),
        pace: .88+roll()*.21, idle: 1+roll()*3, direction: roll()*6.28,
        voice: 1+roll()*4, lock: 0, smashing: 0
      });
      if(variant && kind==='common' && wardrobe()<.37)e.occupation=jobs[Number(wardrobe()<.3)];
      s.enemies.push(e);
      return e;
    }
    function placeMourner(e){
      // Am längsten Querstück des kürzeren Wegs ist der Ruf schon von der
      // Abzweigung her hörbar. Die gegenüberliegende Gasse bleibt passierbar.
      const bend=map.zones.find(q=>q.bend?.loop)?.bend;
      if(!bend?.lanes)return;
      const [first,last]=[bend.lanes[0][0],bend.lanes[0].at(-1)];
      if(map.barrier){
        // Die freie Gasse und ihre beiden Zugänge bleiben ausserhalb des
        // Reizradius. Auch die kürzere Route der Bots muss Abstand halten.
        const blocked=bend.lanes[map.barrier.lane],free=bend.lanes[1-map.barrier.lane];
        const routes=[free,[first,...nav.path(first,last)]];
        const clear=(a,b,c)=>{
          const x=c.x-b.x,z=c.z-b.z;
          const t=clamp(((a.x-b.x)*x+(a.z-b.z)*z)/(x*x+z*z||1),0,1);
          return Math.hypot(a.x-b.x-t*x,a.z-b.z-t*z)>6;
        };
        for(const t of [.55,.66,.45,.74,.39]){
          const a=ground({x:first.x+(last.x-first.x)*t,z:blocked[2].z});
          if(!nav.free(a.x,a.z,.55) || dist(a,map.barrier)<3 ||
             s.items.some(q=>dist(q,a)<1.75) || s.enemies.some(q=>q!==e && dist(q,a)<1.6))continue;
          if(!routes.every(path=>path.every((q,i)=>!i || clear(a,path[i-1],q))))continue;
          Object.assign(e,a);e.yaw=bearing(e,last);
          return;
        }
        // Nie die ursprüngliche Zufallsposition auf dem Pflichtweg belassen.
        s.enemies.splice(s.enemies.indexOf(e),1);
        return;
      }
      let prev=first,from,to,span=0;
      for(const pt of nav.path(first,last)){
        const width=Math.abs(pt.x-prev.x);
        if(width>span){from=prev;to=pt;span=width;}
        prev=pt;
      }
      if(span<8)return;
      for(const t of [.5,.38,.62,.28,.72]){
        const a=ground({x:from.x+(to.x-from.x)*t,z:from.z+(to.z-from.z)*t});
        if(!nav.free(a.x,a.z,.52) || s.enemies.some(q=>q!==e && dist(q,a)<1.6) ||
           s.items.some(q=>dist(q,a)<1.75))continue;
        if(!bend.lanes.some(lane=>Math.abs(lane[2].z-a.z)>7 &&
           Math.min(Math.abs(first.x-a.x),Math.abs(last.x-a.x))>6))continue;
        Object.assign(e,a);e.yaw=bearing(e,from);
        return;
      }
    }
    // Umherstreifende Infizierte existieren bereits vor dem ersten Bild.
    function populate() {
      if (survival) return;
      const candidates = spawns.filter(a => dist(a,map.start) > 12 && !isInside(a));
      const occupied = a => s.enemies.some(e => dist(e,a) < 2.2);
      for (const x of route) {
        if (dist(x,map.start) < 16 || isInside(x) || !nav.free(x.x,x.z) || occupied(x)) continue;
        if (random() < .42 && s.enemies.length < 12) spawn(x, 'common', false);
      }
      const count = Math.min(candidates.length, 13 + difficulty*2 + level%4);
      const rare = random() < .42 ? 'trauernde' : choose(['springer','faenger','blaeh']);
      for (let n = 0; n < count*3 && s.enemies.length < count; n++) {
        const a = choose(candidates);
        if (!occupied(a)) spawn(a, s.enemies.every(e=>e.kind==='common') && dist(a,map.start)>29 ? rare : 'common', false);
      }
      const mourner=s.enemies.find(e=>e.kind==='trauernde');
      if(mourner)placeMourner(mourner);
      // Erst die Grundbelegung festlegen, dann daraus den Hinterhalt wählen.
      // Zusätzliche Läufer dürfen diese Auswahl nicht nachträglich verschieben.
      placeListeners();
      if(ambushZone)prepareAmbush(ambushZone);
      if(extraLimit)addRoamers();
    }
    function addRoamers(){
      // Erst nach der eigentlichen Vorbelegung und der verdeckten Gruppe.
      // Kein neuer Körper beansprucht einen Durchgang oder den Rückweg.
      const protectedSites=[...map.tasks,...s.items.filter(q=>q.kind==='rescue')];
      if(station)protectedSites.push(station);
      if(pickup)protectedSites.push(pickup.point);
      if(map.sensor)protectedSites.push(map.sensor);
      const entry=director.room?.entry;
      const candidates=[];
      for(const a of spawns){
        const zone=map.zoneAt(a.x,a.z);
        if(zone===map.zones[0] || zone===ambushZone || zone.bend?.loop ||
           zone.w<10 || zone.rise || isInside(a) || dist(a,exit)<9 || dist(a,map.start)<20 ||
           map.cache && inWing(a) || entry && dist(a,entry)<9 ||
           protectedSites.some(q=>dist(q,a)<5) || doors.some(i=>wallDistance(a,map.blocks[i])<3) ||
           s.enemies.some(e=>dist(e,a)<2.4) || route.some(q=>dist(q,a)<1.7))continue;
        let near;
        for(const pt of route)if(!near || dist(pt,a)<dist(near,a))near=pt;
        if(!near)continue;
        const score=densityDraw()*3+(zone.inside?0:1)+(visible(near,a)?0:1.5);
        candidates.push({a,near,score});
      }
      const placed=[];
      for(const {a,near} of candidates.sort((a,b)=>b.score-a.score)){
        if(placed.some(q=>dist(a,q)<6))continue;
        const path=nav.path(near,a);
        if(!path.length || dist(path.at(-1),a)>.55)continue;
        const e=spawn(a,'common',false,densityDraw);
        mind(e).additional=true;
        placed.push(a);
        if(placed.length===extraLimit)break;
      }
    }
    function prepareAmbush(zone){
      // Reserve aus der Vorbelegung. Standort und Stärke hängen allein vom
      // Kapitelplan ab. Die Gruppe ist von Beginn an sichtbar und verwundbar.
      const entry=route.find(a=>a.z<zone.front && a.z>zone.front-4);
      if(!entry || zone.bend?.loop)return;
      const roll=L4.runRandom(variant.seed,level,'ambush');
      const count=2+Math.floor(roll()*3),spots=[],start={...entry,eye:1.65};
      const points=map.tasks.flatMap(t=>t.relay?[t,t.relay]:[t]);
      if(map.cache)points.push(map.cache);
      for(let z=zone.front-3;z>zone.back+.8;z-=.65){
        for(let x=zone.left+.85;x<zone.right-.85;x+=.7){
          const a=ground({x,z}),d=dist(entry,a);
          if(d<5 || d>18 || !nav.free(x,z,.42) || visible(start,{...a,eye:1.78}) ||
             points.some(q=>dist(q,a)<5) || s.items.some(q=>dist(q,a)<1.2) ||
             s.enemies.some(e=>e.kind!=='common' && dist(e,a)<2))continue;
          spots.push({a,score:Math.abs(d-9)+roll()*4});
        }
      }
      const placed=[];
      for(const {a} of spots.sort((u,v)=>u.score-v.score)){
        if(placed.length && (dist(a,placed[0])>4.6 || placed.some(q=>dist(q,a)<.95)))continue;
        const path=nav.path(entry,a);
        if(path.length && dist(path.at(-1),a)<.5)placed.push(a);
        if(placed.length===count)break;
      }
      if(placed.length<2)return;
      const enemies=s.enemies.filter(e=>e.kind==='common');
      if(enemies.length<placed.length)return;
      const group=placed.map(a=>{
        enemies.sort((u,v)=>dist(u,a)-dist(v,a));
        const e=enemies.shift();
        Object.assign(e,a);e.yaw=bearing(e,entry);
        mind(e).waiting=true;
        return e;
      });
      director.room={zone,entry,group,until:0};
    }
    function finishRoom(wake,reason){
      const room=director.room;
      for(const e of room.group){
        const m=mind(e);
        if(!m.waiting)continue;
        m.waiting=false;
        if(wake)m.alert=true;
      }
      director.room=null;
      if(room.until){
        cancelWarning();
        restAfterSpecial();
      }
      if(reason)event('skip',room.entry,{form:'ambush',reason});
    }
    function ambushTick(){
      const room=director.room;
      if(!room)return;
      const {zone,group,entry}=room;
      const remaining=group.filter(e=>!e.dead && mind(e).waiting && s.enemies.includes(e));
      if(!remaining.length)return finishRoom(false,'discovered');
      if(room.until){
        if(!dangerAllowed(true))return finishRoom(false,'protected');
        if(s.time>=room.until)finishRoom(true);
        return;
      }
      const person=humanPlayers().find(p=>p.z<zone.front-.35 && p.z>zone.back && p.x>zone.left && p.x<zone.right);
      if(!person)return;
      if(!dangerAllowed() || director.free?.form==='flank')return finishRoom(false,'protected');
      // Ein Rückweg ins Freie muss noch offen sein. Ein Tor hinter dem
      // Spieler oder eine Gruppe vor dem Eingang macht den Versuch ungültig.
      const previous=route.findLast(a=>a.z>zone.front && a.z<zone.front+6);
      if(!previous || !nav.path(person,previous).length ||
         s.enemies.some(e=>!e.dead && mind(e).alert && dist(e,entry)<2.8))
        return finishRoom(false,'retreat');
      if(director.free)endFree('ambush');
      const duration=difficulty===0?2:1.55;
      room.until=s.time+duration;
      announce('ambush',remaining[0],duration);
      director.next=Math.max(director.next,room.until+15);
    }
    const splitAngle=Math.PI*70/180;
    function safeEntry(a,viewers){
      if(!nav.free(a.x,a.z,.38) || isInside(a) || dist(a,exit)<Math.max(exit.w,exit.d)*.68 ||
         gates.some(b=>b.gate>=s.stage && a.z<b.z) || doors.some(i=>wallDistance(a,map.blocks[i])<1.5) ||
         heroes.some(p=>!p.dead && dist(p,a)<6) || s.items.some(q=>q.kind==='rescue' && dist(q,a)<3))return false;
      return viewers.every(p=>dist(p,a)>8 && !visible(p,a) && !visible(p,{...a,eye:2.56}));
    }
    function entryRoute(lead,a,limit=29){
      const path=nav.path(lead,a);
      if(!path.length || dist(path.at(-1),a)>.54)return null;
      let prev=lead,length=0;
      for(const q of path){length+=dist(prev,q);prev=q;}
      // Zwei Endpunkte hinter derselben Ecke sind nur ein Zugang.
      const first=path.find(q=>dist(lead,q)>.32);
      return first && length<limit?{a,angle:bearing(lead,first),length}:null;
    }
    function projectedPosition(lead,seconds){
      // Nur die tatsächliche Bewegung zählt. Beim Stehenbleiben, Rückzug
      // oder Abbiegen ins Nebenzimmer gibt es keine Vorhersage nach vorn.
      const goal=relay?.target || map.tasks[s.stage] || exit;
      if(lead.speed<1 || !director.motion)return lead;
      const path=nav.path(lead,goal);
      if(!path.length || Math.cos(delta(director.motion.angle,bearing(lead,path[0])))<.35)return lead;
      let left=Math.min(lead.speed,director.motion.speed)*seconds,prev=lead;
      for(const q of path){
        const d=dist(prev,q);
        if(d>left)return ground({x:prev.x+(q.x-prev.x)*left/d,z:prev.z+(q.z-prev.z)*left/d});
        left-=d;prev=q;
      }
      return ground(prev);
    }
    function splitRoutes(delay){
      const viewers=humanPlayers(),lead=viewers.find(active);
      if(!lead)return null;
      const paths=[],later=delay>0?projectedPosition(lead,delay):lead;
      // Nahe Ecken und vorhandene Eintrittsorte gemeinsam prüfen. Die
      // kürzesten Wege kommen zuerst, lange Umwege durchs Gebäude entfallen.
      const candidates=spawnSites.concat(coverCorners()).filter(a=>dist(lead,a)<(later===lead?24:36) &&
        safeEntry(a,viewers) && !s.enemies.some(e=>!e.dead && dist(e,a)<.95));
      candidates.sort((a,b)=>Math.abs(dist(a,lead)-13)-Math.abs(dist(b,lead)-13));
      if(later!==lead){
        // Ein gedeckter Zugang hinter der Gruppe bleibt für den ersten
        // Schub frei. Die Flanke muss sowohl am jetzigen Punkt als auch am
        // erwarteten nächsten Wegstück aus einer anderen Richtung kommen.
        const warning=projectedPosition(lead,delay-(difficulty===0?1.65:1.25));
        const tail=projectedPosition(lead,delay+1.5);
        const hidden=(p,a)=>dist(p,a)>9 && !visible({...p,eye:lead.eye},a) &&
          !visible({...p,eye:lead.eye},{...a,eye:2.56});
        const future=candidates.filter(a=>dist(later,a)<24 && hidden(later,a) && hidden(warning,a))
          .map(a=>({a,score:Math.abs(dist(a,later)-14)+(hidden(tail,a)?0:8)}))
          .sort((a,b)=>a.score-b.score);
        const front=future.slice(0,10).map(({a})=>({now:entryRoute(lead,a,42),then:entryRoute(later,a)}))
          .filter(q=>q.now && q.then);
        if(front.length)for(const a of candidates.filter(q=>dist(later,q)>dist(lead,q)).slice(0,10)){
          const first=entryRoute(lead,a),from=entryRoute(later,a,48);
          if(!first || !from)continue;
          const second=front.find(({now,then})=>dist(a,now.a)>5 &&
            Math.abs(delta(first.angle,now.angle))>=splitAngle &&
            Math.abs(delta(first.angle,then.angle))>=splitAngle &&
            Math.abs(delta(from.angle,then.angle))>=splitAngle);
          if(second)return [first,second.now];
        }
      }
      for(const a of candidates.slice(0,24)){
        const b=entryRoute(lead,a);
        if(!b)continue;
        const first=paths.find(q=>Math.abs(delta(q.angle,b.angle))>=splitAngle && dist(q.a,b.a)>5);
        if(first)return first.length<=b.length?[first,b]:[b,first];
        paths.push(b);
      }
      return null;
    }
    function validFlank(wave,group,viewers){
      const lead=viewers.find(active);
      if(!lead || !safeEntry(group.a,viewers))return false;
      const approach=entryRoute(lead,group.a,42);
      if(!approach)return false;
      if(group.index===2){
        const first=entryRoute(lead,wave.first.a,48);
        if(!first || Math.abs(delta(first.angle,approach.angle))<splitAngle ||
           Math.abs(delta(wave.first.angle,approach.angle))<splitAngle)return false;
      }
      if(!group.started)group.angle=approach.angle;
      return true;
    }
    function dropSide(push){
      const d=director,remaining=d.queue.filter(q=>q.push!==push);
      if(!remaining.length)return endFree('route');
      event('skip',push.a,{wave:s.wave,form:'flank',index:push.index,reason:'route',count:d.queue.length-remaining.length});
      d.queue=remaining;
      if(push.index===2){
        d.free.second=null;
        if(s.warning?.kind==='flank')cancelWarning();
      }
    }
    function nearbyEntry(first,viewers){
      // Der erste Trupp kann sich entlang seiner Deckung verteilen.
      // Der zweite behält immer seinen angekündigten Zugang.
      const lead=viewers.find(active);
      if(!lead)return null;
      for(const a of spawnSites.concat(coverCorners())){
        if(dist(a,first.a)>5 || !safeEntry(a,viewers) || s.enemies.some(e=>!e.dead && dist(e,a)<.9))continue;
        const entry=entryRoute(lead,a,42);
        if(entry && Math.abs(delta(entry.angle,first.angle))<.44)return a;
      }
      return null;
    }
    function endFree(reason){
      const d=director,w=d.free;
      if(!w)return;
      if(reason)event('skip',heroes.find(active),{wave:s.wave,form:w.form,reason,count:d.queue.length});
      if(w.form==='flank'){
        if(s.warning?.kind==='flank')cancelWarning();
        restAfterSpecial();
      }
      d.queue.length=0;
      d.free=null;
      d.rest=w.rest;
      d.next=s.time+w.rest;
      d.attackEnd=s.time;
    }
    function lightPressure(){
      return director.pressure<.38 && director.strain<.34 && !s.warning && dangerAllowed(true);
    }
    function beyondEntrance(){
      const lead=heroes.find(p=>!p.bot && active(p)) || heroes.find(active);
      return lead && map.zoneAt(lead.x,lead.z)!==map.zones[0];
    }
    function planFree(roles){
      const d=director;
      const candidate=roles.length>=10 && roles[0]!=='koloss' && !d.splitUsed &&
        dangerAllowed() && draw()<.25;
      const intent=draw(),timing=draw(),offset=3+timing*1.96;
      const split=candidate && splitRoutes(offset);
      if(candidate && !split)event('skip',heroes.find(active),{form:'flank',reason:'route'});
      let form=split?'flank':intent<.5?'rush':'staged';
      if(form===d.lastForm && d.repeats>=2)form=form==='rush'?'staged':'rush';
      d.repeats=form===d.lastForm?d.repeats+1:1;d.lastForm=form;
      const rest=split?20+intent*8:form==='rush'?16+timing*6:20+timing*8;
      // Auch auf dem nächsten 30-Hz-Schritt innerhalb des Zeitfensters.
      const delay=split?offset:form==='staged'?4+draw()*1.96:0;
      if(form==='rush')roles.length=Math.round(roles.length*.8);
      const pivot=delay?Math.ceil(roles.length*(difficulty===0?.7:.6)):roles.length;
      const first={index:1,at:s.time,...split?.[0]};
      const second=delay?{index:2,at:s.time+delay,...split?.[1]}:null;
      if(split){
        d.splitUsed=true;
        // Erst die Schritte der Gruppe, dann die Spezialrolle. So rücken
        // selbst zwei Festhalter getrennt an und eröffnen nie gemeinsam.
        const specials=roles.filter(kind=>kind!=='common');
        roles.fill('common');
        roles[pivot-1]=specials[0];
        if(specials.length>1)roles[roles.length-1]=specials[1];
      }
      // Die Wahl von Form und Spezialrollen ist abgeschlossen. Zwischen
      // den vorhandenen Reihen verteilen, ohne den ersten Läufer zu verdrängen.
      const base=roles.length,ordinary=roles.filter(k=>k==='common').length;
      const additional=extraLimit && !split && !roles.includes('koloss') && beyondEntrance() && lightPressure() ?
        Math.min(extraLimit,55-base,Math.round(ordinary*(difficulty===3?.15:.2))) : 0;
      const firstExtra=second?Math.round(additional*.6):additional;
      const group=(push,list,extra)=>{
        let placed=0;
        for(let i=0;i<list.length;i++){
          d.queue.push({kind:list[i],push});
          if(placed<extra && i+1>=Math.round(list.length*(placed+1)/(extra+1))){
            d.queue.push({kind:'common',push,additional:true});
            placed++;
          }
        }
      };
      group(first,roles.slice(0,pivot),firstExtra);
      if(second)group(second,roles.slice(pivot),additional-firstExtra);
      // Erst im zweiten Schub oder ganz am Ende eines langen Vorstosses.
      // Die zusätzlichen Läufer eröffnen keine neuen Spezialplätze.
      if(balanceRound>=4 && difficulty>0 && !split && base>=10 &&
          base-ordinary===1 && !roles.includes('koloss') && d.pressure<.38 &&
          teamPlan.extras<2 && !teamPlan.cooldown){
        const regular=q=>q.kind==='common' && !q.additional;
        const slot=second?d.queue.find(q=>q.push===second && regular(q)):d.queue.findLast(regular);
        if(slot)slot.offer=true;
      }
      d.free={form,first,second,rest,until:s.time+delay+d.queue.length*.56+4};
      d.attackEnd=d.free.until;d.at=s.time;
      event('horde',heroes.find(active),{wave:s.wave,form,count:d.queue.length,delay,rest,base,additional});
    }
    // Nur für ausgerufene Pflichtziele. Jeder Auftritt belegt einen Platz
    // der laufenden Horde. Weder Alarm noch Rettung erzeugen weitere Wellen.
    function onHospitalRoof(){
      return level===7 && rescue?.calledAt!=null;
    }
    function canPress(){
      // Zwei getrennte menschliche Gruppen haben keine gemeinsame Flanke.
      // Dort gilt der normale gedeckte Auftakt mit Warnruf, ohne Reserven.
      const lead=heroes.find(p=>!p.bot && active(p));
      return !!lead && heroes.every(p=>p.bot || dist(p,lead)<22) && s.defend>0 &&
        director.pressure<.55 && director.strain<(onHospitalRoof() ? .70 : .42) &&
        !s.alarm && !s.boss && !s.warning && !incidentRunning() &&
        heroes.every(p=>active(p) && !p.marked && !isInside(p)) &&
        !s.enemies.some(e=>!e.dead && e.kind==='trauernde' && e.rage>=1);
    }
    function objectiveAssault(roles){
      const roof=onHospitalRoof();
      const pair=splitRoutes(0);
      if(pair && director.flank && (pair[1].a.x-pair[0].a.x)*director.flank>0)pair.reverse();
      const routes=pair?.map((r,i)=>({...r,index:i+1,started:false}));
      // Auf dem Spitaldach bleibt die Flanke auch für angeschlagene Teams
      // aktiv. Besetzung, Reihenfolge und Tempo der Pflichtwelle bleiben gleich.
      if(roof && director.strain>=.42)return routes?{routes,reserve:0,roof,routeOnly:true}:null;
      // Der erste Spezialist hat einen Sichtschirm. Bei einer zweiten
      // Rolle greift nur einer nach Überlebenden, der andere markiert.
      const first=roles.shift();
      roles.splice(3,0,first);
      const j=roles.findIndex((k,i)=>i>3 && k!=='common');
      if(j!==-1){
        if(first!=='blaeh')roles[j]='blaeh';
        else if(roles[j]==='blaeh')roles[j]=s.wave%2?'faenger':'springer';
      }
      const slots=Math.max(0,55-director.queue.length-roles.length);
      const reserve=Math.min(slots,roof?6:3);
      for(let i=0;i<reserve;i++)roles.push('common');
      return {routes,reserve,roof};
    }
    function assaultEntry(plan,index,viewers){
      const routes=plan.routes;
      if(!routes)return;
      const side=routes[index],lead=viewers.find(active);
      if(!lead || !safeEntry(side.a,viewers))return;
      if(s.enemies.some(e=>!e.dead && dist(e,side.a)<.95))return;
      const path=entryRoute(lead,side.a);
      if(!path || Math.abs(delta(path.angle,side.angle))>.5 ||
          index && Math.abs(delta(path.angle,routes[0].angle))<splitAngle)return;
      director.entry=path.angle;director.narrow=false;
      return side.a;
    }
    function horde(n, forced = null, extra = false, free=false, sensor=false) {
      const d = director;
      if(!free && variant){
        endFree(extra?'alarm':'mission');
        if(d.room?.until)finishRoom(false,extra?'alarm':'mission');
        // Die Sirene darf einer Mission oder einem ausgelösten Autoalarm
        // keine unsichtbare Reserve mitgeben. Bereits Erschienene bleiben.
        // Vor einer neuen Welle verfallen noch nicht eingesetzte Reserven.
        // Die regulären Angreifer verlieren nur ihre gemeinsame Flankenwahl.
        for(const q of d.queue)if(q.assault)q.assault.released=true;
        d.queue=d.queue.filter(q=>!q.reserve && (sensor || !q.sensor));
        d.rest=0;
        restAfterSpecial();
      }
      // Gesundheit und Vorräte beeinflussen auch Auftragswellen. Nach kurzem
      // Abstand gibt es weniger Nachzügler, nach langer Ruhe einen kräftigen Auftakt.
      const rest=clamp((s.time-d.attackEnd+d.quiet*.4)/18,0,1);
      const scale=clamp(.97+.17*rest-.37*d.strain-.1*(1-rest),.56,1.14);
      // Frisch ausgerüsteten Gruppen setzt die Regie länger nach. Der
      // Zuschlag entfällt mit erlittenen Treffern und schwindendem Vorrat.
      const strength=!extra && !survival && difficulty>0 && forced!=='koloss'
        ? clamp(1-d.strain*2,0,1) : 0;
      let size = Math.ceil(n*scale*(1+.35*strength));
      if (extra) size = sensor?n:Math.min(9, size);
      if (!d.queue.length) d.entry=null;
      if (!extra || sensor) s.wave++;
      const pick=free?list=>list[Math.floor(draw()*list.length)]:choose;
      const roles=[];
      const special = forced || pick(['springer','faenger','blaeh'].filter(k => k !== d.lastSpecial));
      if (!extra || forced) {
        roles.push(special);
        d.lastSpecial = special;
      }
      // Eine gut versorgte Gruppe kann bei mittleren Angriffen eine zweite,
      // andersartige Gefahr erwarten. Keine Verstärkung für Alarmketten,
      // Koloss-Runden, erschöpfte Teams, Einfach oder den Wellentakt im Überleben.
      const support=!extra && !survival && difficulty>0 && special!=='koloss' &&
        size>=10 && d.strain<.34;
      for (let i = 0; i < size && d.queue.length+roles.length < 55; i++) {
        if (i === 6 && (size > 14 || support)) roles.push(pick(
          ['springer','faenger','blaeh'].filter(k=>!support || k!==special)));
        if(d.queue.length+roles.length<55)roles.push('common');
      }
      d.waveAt = s.time;
      if(free)return planFree(roles);
      const assault=!extra && teamBalance &&
        special!=='koloss' && roles.length>=6 && canPress() && !d.queue.length ?
        objectiveAssault(roles):null;
      for(let i=0;i<roles.length && d.queue.length<55;i++){
        const slot={kind:roles[i],sensor};
        if(assault){
          slot.assault=assault;
          slot.lane=Math.floor(i/(assault.routeOnly?2:4))%2;
          slot.reserve=i>=roles.length-assault.reserve;
        }
        d.queue.push(slot);
      }
      d.attackEnd = Math.max(d.attackEnd, s.time+8+size*.46);
      if(variant)restAfterSpecial(d.attackEnd);
      // Eine alarmierte Gruppe ist eine Verstärkung, keine neue Runde.
      // Im Überleben bestimmt weiterhin der Wellentakt den nächsten Angriff.
      if (survival && extra) d.reinforceUntil=d.attackEnd+1.5;
      else d.next = d.attackEnd + 16 + d.strain*14 + random()*12;
      event('horde', heroes.find(active), { wave: s.wave, ...(sensor?{form:'alarm',count:size}:assault?
        {form:'objective',count:roles.length,lanes:assault.routes?2:1,reserve:assault.reserve}:{}) });
    }
    function updateWaves(engaged,living){
      const d=director,t=s.time;
      if(s.defend)restAfterSpecial();
      if(d.free && (s.defend || incidentRunning() || s.alarm || living.some(p=>p.marked>0)))
        endFree('priority');
      ambushTick();
      if(d.rest && engaged.some(e=>living.some(p=>dist(p,e)<4.5 && visible(p,e))))
        d.next=Math.max(d.next,t+d.rest);
      if(!d.free)return;
      const w=d.free,b=w.second;
      if(d.queue.some(q=>q.offer) && (d.pressure>=.38 || !dangerAllowed(true) ||
          s.warning || d.room?.until))for(const q of d.queue)q.offer=false;
      if(d.queue.some(q=>q.additional) && !lightPressure()){
        const n=d.queue.length;
        d.queue=d.queue.filter(q=>!q.additional);
        event('skip',living[0],{wave:s.wave,form:w.form,reason:'pressure',count:n-d.queue.length});
        if(!d.queue.length)return endFree();
      }
      if(t>w.until)return endFree('timeout');
      if(!b)return;
      if(w.form==='flank'){
        const warning=difficulty===0?1.65:1.25;
        if(!b.started && t>w.first.at+5)return dropSide(b);
        if(!b.warned && t>=b.at-warning){
          if(!dangerAllowed())return endFree('protected');
          if(!validFlank(w,b,humanPlayers()))return dropSide(b);
          b.warned=true;
          announce('flank',b.a,b.at-t);
        }
        if(b.warned && !dangerAllowed(true))return endFree('protected');
      }else if(t>=b.at && !b.started && !dangerAllowed(true))endFree('protected');
    }
    // Erst am echten Eintritt entscheiden, wenn Platz, Deckung und Druck
    // bekannt sind. Ein verworfener Versuch hinterlässt keine Nachzügler.
    function waveRole(next,pos,specials){
      const d=director,w=d.free;
      if(balanceRound<3 || !variant || !w || w.form==='flank' || next.additional ||
          next.push.introduced || d.room?.until || newAttackBlocked() || attackInProgress() ||
          s.enemies.some(e=>!e.dead && (e.kind==='rammer' || e.kind==='acid' || e.shield>0)))return;
      if(!beyondEntrance())return;
      if(next.kind==='common' && !next.offer){
        if(d.shieldTested || teamPlan.shields>=2 || !lightPressure() || !canUseNewRole('shield',pos))return;
        d.shieldTested=true;
        return shieldDraw()<.45?'shield':null;
      }
      if(next.kind==='koloss' || w.changed && !next.offer)return;
      if(next.offer){
        const pending=d.queue.filter(q=>q.kind!=='common').length;
        if(d.pressure>=.38 || specials+pending>=2+difficulty || teamPlan.cooldown>0 ||
            teamPlan.extras>=2 || !w.first.started || s.time-w.first.enteredAt<3)return;
      }
      // Beim Kennenlernen kommt zuerst eine noch nicht gezeigte Rolle.
      // Später bekommen auch die drei bisherigen Spezialisten wieder Raum.
      const kinds=roleDraw()<.5?['rammer','acid']:['acid','rammer'];
      const options=kinds.filter(kind=>canUseNewRole(kind,pos));
      const unseen=options.find(kind=>!teamPlan.seen.includes(kind));
      if(unseen)return unseen;
      if(next.offer || roleDraw()<.45)return options[0];
    }
    function dispatch(specials){
      const d=director,w=d.free,t=s.time;
      if(!d.queue.length || s.enemies.length>=45)return;
      // Beide Schübe teilen die Obergrenzen und den Rundenzähler. Ein
      // langsamer erster Austritt darf die angekündigte Flanke nicht stauen.
      const early=w?.second && !w.second.started && t>=w.second.at;
      if(t<d.at && !early)return;
      const index=early?d.queue.findIndex(q=>q.push===w.second):0;
      const next=d.queue[index],push=next.push;
      if(push && t<push.at)return;
      // Bei einem Griff oder einer Verletzung die Reserve endgültig
      // streichen. Die bestehende Auftragswelle wird normal zu Ende geführt.
      const plan=next.assault;
      if(plan && !plan.released){
        if(!canPress())plan.released=true;
        if(!plan.routeOnly && (plan.released || d.strain>=.42)){
          plan.routeOnly=true;
          d.queue=d.queue.filter(q=>q.assault!==plan || !q.reserve);
          if(next.reserve)return;
        }
      }
      const routed=plan && !plan.released;
      const pressing=routed && !plan.routeOnly;
      const viewers=humanPlayers();
      let pos,concealed=false,kind=next.kind;
      if(w?.form==='flank'){
        if(validFlank(w,push,viewers))pos=push.a;
        else if(push.index===1 && push.started)pos=nearbyEntry(push,viewers);
        if(!pos)return dropSide(push);
        // Noch anwesende Mitglieder desselben Schubs erst vorbeilassen.
        if(s.enemies.some(e=>!e.dead && dist(e,pos)<.9)){d.at=t+.08;return;}
        concealed=kind==='blaeh';
      }else{
        if(routed)pos=assaultEntry(plan,next.lane,viewers);
        if(!pos && !survival && kind==='blaeh' && specials<2+difficulty)pos=coveredApproach(viewers);
        concealed=kind==='blaeh' && !!pos;
        pos=pos || spawnPoint(viewers,8,42,true);
      }
      if(pos){
        if(kind!=='common' && kind!=='koloss' && specials>=2+difficulty){
          if(w){d.at=t+.15;return;}
          kind='common';
        }
        const role=waveRole(next,pos,specials);
        if(role && role!=='shield')kind=role;
        d.queue.splice(index,1);
        const e=spawn(pos,kind,true,next.additional?densityDraw:random);
        mind(e).fromWave=s.wave;
        if(next.additional)mind(e).additional=true;
        if(routed && plan.routes){
          const lane=plan.routes[next.lane];
          if(lane.a===pos && !lane.started){
            lane.started=true;
            event('push',e,{wave:s.wave,form:'objective',index:lane.index,angle:d.entry});
          }
        }
        if(role){
          push.introduced=true;
          mind(e).substitute=next.kind;
          if(role==='shield'){
            equipShield(e);
            teamPlan.shields++;
          }else{
            w.changed=true;
            if(!teamPlan.seen.includes(role))teamPlan.seen.push(role);
            if(next.offer){
              mind(e).addedRole=true;
              teamPlan.extras++;
              teamPlan.cooldown=45;
            }
          }
        }
        if(push && !push.started){
          push.started=true;
          push.enteredAt=t;
          if(push.index===2 && w.form==='flank')cancelWarning();
          event('push',e,{wave:s.wave,index:push.index,form:w.form,angle:push.angle??d.entry});
        }
        if(role || concealed){
          if(concealed && !role)mind(e).ambush=true;
          mind(e).voice=3;
          warn(e,'call');
        }
        if(w && !d.queue.length)endFree();
      }else if(!w && t>d.attackEnd+4)d.queue.length=0;
      const spacing=survival?Math.max(.085,.17-s.wave*.008):pressing?(plan.roof?.09:.12):.145;
      d.at=t+(pos ? spacing+random()*(survival||pressing?.09:.17)+(d.narrow && w?.form!=='flank'?.31:0)+d.strain*.085 : .6);
    }
    function direct(dt) {
      const d = director, time = s.time;
      if(balanceRound>=4 && teamPlan.cooldown>0)teamPlan.cooldown=Math.max(0,teamPlan.cooldown-dt);
      d.recent = Math.max(0, d.recent - dt*.032);
      const living = heroes.filter(p=>!p.dead);
      if (!living.length) return;
      const engaged = s.enemies.filter(e => !e.dead && mind(e).alert && living.some(p => dist(p,e)<18));
      const specials = engaged.filter(e => e.kind !== 'common').length;
      s.boss = engaged.some(e => e.kind === 'koloss');
      if (engaged.length || d.recent > .1) { d.combat += dt; d.quiet = 0; }
      else if ((d.quiet += dt) > 4) d.combat = 0;
      if (time >= d.review) {
        d.review = time + .65;
        const lead = living.find(p=>!p.bot) || living[0];
        if(variant){
          const prev=d.lastLead;
          d.motion=prev?.id===lead.id?{angle:bearing(prev,lead),speed:dist(prev,lead)/(time-prev.t)}:null;
          d.lastLead={id:lead.id,x:lead.x,z:lead.z,t:time};
        }
        let index = d.progress;
        for (let i = d.progress; i < route.length; i++) if (dist(lead, route[i]) < 5) index = i;
        d.pace = d.pace*.81 + Math.min(1,(index - d.progress)*.25);
        d.progress = index;
        const injuries = heroes.reduce((v,p)=>v + (p.dead ? 1 : 1-health(p)/100),0)/4;
        const isolated = Math.min(1,Math.max(...living.map(p=>dist(lead,p)))/26);
        const need = living.reduce((v,p)=>v + Math.max(0,1-p.stock/reserveFor(p)),0)/living.length;
        const aid = living.filter(p=>p.kit || p.pills).length;
        d.strain = clamp(injuries*.74 + need*.29 + (1-aid/4)*.24 +
          heroes.filter(p=>!active(p)).length*.17 + d.recent*.3,0,1);
        d.pressure = clamp(injuries*.27 + need*.12 + isolated*.15 + d.recent*.39 +
          engaged.length*.032 + specials*.066 + heroes.filter(p=>!active(p)).length*.15 +
          (1-aid/4)*.08 + Math.min(.15,d.combat/150) - Math.min(.07,d.pace*.06), 0, 1);
        if (d.pressure > .38 && time > d.supply && (need > .5 || (injuries > .33 && aid <= 1))) {
          const pos = spawnPoint(humanPlayers(), 8, 23);
          if (pos) {
            s.items.push({ id: counter++, ...pos, kind: need > .5 ? 'ammo' : 'kit', yaw: 0 });
            d.supply = time + 48;
          }
        }
      }
      const threat=d.scripted[0];
      if (threat?.kind==='koloss' && !threat.warned && time>=threat.at-3) {
        threat.warned=true;
        say('Ein Koloss kommt! Sucht Deckung!',heroes.find(active),true,'warning','koloss');
      }
      if (d.scripted.length && time >= d.scripted[0].at) {
        const wave = d.scripted.shift();
        director.flank=wave.side;
        horde(wave.count, wave.kind);
      }
      if(variant)updateWaves(engaged,living);
      if (survival && time >= Math.max(d.next,d.reinforceUntil) && d.queue.length === 0 && (engaged.length < 4 || time > d.next+8)) {
        horde(Math.min(42, 8 + s.wave*3 + difficulty*2), (s.wave+1)%3 === 0 ? 'koloss' : null);
        d.next = time + 21 + Math.min(11, s.wave);
        if (s.wave % 3 === 0) {
          for (const item of map.items.filter(a=>a.kind === 'kit' || a.kind === 'pills')) {
            if (!s.items.some(b=>dist(item,b)<.8)) s.items.push({ id: counter++, yaw: 0, ...ground(item), ...item });
          }
        }
      } else if (variant && !d.queue.length && time>=d.next) {
        d.rest=0;
        if(dangerAllowed(true) && !s.warning){
          const hard=difficulty+Math.floor(level%4/2);
          horde((7+hard*2+d.pace*2+draw()*4)*(1-d.pressure*.54),
            !finale && level%4>=1 && s.wave && draw()<.18?'koloss':null,false,true);
        }else{
          d.next=time+8;
          event('skip',heroes.find(active),{form:'recovery',reason:d.pressure>=.55?'pressure':'protected'});
        }
      } else if (!variant && !survival && !s.defend && !d.queue.length && time >= d.next) {
        const sinceLast = time - d.waveAt;
        if (d.pressure < .61 && sinceLast > 18 || sinceLast > 68 && d.pressure < .76) {
          const hard = difficulty + Math.floor(level%4/2);
          horde((7 + hard*2 + d.pace*2 + random()*4)*(1-d.pressure*.54),
            !finale && level%4 >= 1 && s.wave && random() < .18 ? 'koloss' : null);
        } else d.next = time + 4;
      }
      // Ein bereits gerufener Angreifer knapp ausserhalb des Nahbereichs
      // belegt bis zum Ende der Warnung ebenfalls einen Platz.
      const announced=balanceRound>=3 && variant && d.free?s.enemies.filter(e=>
        !e.dead && e.kind!=='common' && mind(e).warnAt>time-1.5 && !engaged.includes(e)).length:0;
      dispatch(specials+announced);
      const phase = d.attackEnd > time || d.queue.length
        ? (time-d.waveAt > 4 || d.pressure > .55 ? 'Höhepunkt' : 'Angriff')
        : time < d.attackEnd + 12 && d.attackEnd > 0 ? 'Erholung'
        : d.next - time < 7 || engaged.length > 2 ? 'Spannungsaufbau' : 'Erkundung';
      const target = Math.max(s.boss ? 1 : 0, Math.min(1,d.pressure*.85),
        ({ Erkundung: .055, Spannungsaufbau: .33, Angriff: .69, Höhepunkt: .93, Erholung: .15 })[phase]);
      s.phase = phase;
      s.intensity += (target - s.intensity)*Math.min(1,dt*1.15);
    }
    // Absprachen zwischen freien Angriffen und lokalen Zwischenfällen.
    // Nur diese Simulation verbraucht ein Ereignis. Browser lesen den Stand
    // einschliesslich der Frist auch bei einer verspäteten Verbindung.
    director.specialUntil=0;
    let specialsUsed=0,cacheVisited=false,reserved=false;
    const incidentDraw=L4.runRandom(rootSeed,level,'duration');
    const inWing=p=>Math.abs(p.x-map.wing.x)<map.wing.w/2 &&
      p.z>=map.wing.back && p.z<=map.wing.front;
    if(variant?.incident){
      const alarm=variant.incident==='alarm';
      const zone=alarm?map.sensor.zone:map.zones.findIndex(q=>zoneKind(q)===outageZones[level]);
      if(zone>=0){
        const origin=alarm?map.sensor:map.zones[zone];
        s.incident={kind:variant.incident,zone,x:origin.x,z:origin.z,phase:'armed',at:0,until:0};
      }
    }
    const incidentRunning=()=>s.incident?.phase==='warning'||s.incident?.phase==='active';
    function stressed(){
      return s.status!=='playing' || s.defend>0 || (rescue && rescue.phase!=='idle') ||
        s.boss || s.alarm>0 || director.pressure>=.55 ||
        heroes.some(p=>!p.dead && (!active(p) || p.marked>0 || isInside(p) ||
          p.progress>0 && mind(p).aid!==s.incident)) ||
        s.enemies.some(e=>!e.dead && (e.kind==='koloss'||e.kind==='trauernde'&&e.rage>=1));
    }
    const sceneRunning=()=>s.scene?.phase==='warning'||s.scene?.phase==='active';
    function changeScene(phase,seconds=0,reason){
      const a=s.scene;
      a.phase=phase;a.at=s.time;a.until=s.time+seconds;
      if(phase==='done')a.progress=1;
      if(reason)a.reason=reason;
      if(phase==='cancelled'||phase==='done'){
        for(const e of s.enemies){
          const m=mind(e);
          if(m?.distraction){m.distraction=null;m.pathAt=0;}
        }
        if(a.danger)restAfterSpecial();
      }
      nav.syncScene();
      event('scene',a,{cue:phase,sceneKind:a.kind,rare:a.rare,stopped:reason==='switch',until:a.until});
    }
    // Der Schall lockt nur eine kleine Gruppe im selben Raum an. Kein Gegner
    // wird ersetzt, auf die andere Seite einer Tür versetzt oder neu erzeugt.
    function drawBySound(){
      const a=s.scene,control=scene.control;
      const q=nav.nearest(control?.x??a.x,control?.z??a.z);
      if(!q)return;
      const target=ground(q);
      let n=0;
      for(const e of s.enemies){
        if(e.kind!=='common'||e.dead||e.hit||e.attack||e.wind||dist(e,target)>14 ||
           heroes.some(p=>!p.dead&&dist(p,e)<3) || !visible(e,target))continue;
        const m=mind(e);
        if(m.ambush || director.room?.group.includes(e) || !a.danger&&!m.alert)continue;
        m.distraction=target;m.pathAt=0;m.alert=true;
        if(++n===3)break;
      }
      a.drawn=n;
    }
    function followSound(e,m,dt){
      if(!m.distraction || e.hit>0 || heroes.some(p=>!p.dead&&dist(e,p)<2.4&&visible(e,p))){
        m.distraction=null;m.pathAt=0;
        return false;
      }
      e.action='hunt';
      steer(e,m.distraction,3.25,dt,.7);
      return true;
    }
    function sceneOccupied(){
      const {x,z,w,d,dx,dz,kind}=scene;
      if(!dx&&!dz&&kind!=='grille')return false;
      const inside=p=>p&&!p.dead && Math.abs(p.x-x-dx/2)<(w+Math.abs(dx))/2+.48 &&
        Math.abs(p.z-z-dz/2)<(d+Math.abs(dz))/2+.48;
      return heroes.some(inside)||s.enemies.some(inside)||s.items.some(inside)||
        map.tasks.some(inside)||inside(station)||inside(rescue?.target)||inside(exit);
    }
    function sceneAccessible(lead){
      if(sceneOccupied())return false;
      if(!scene.dx&&!scene.dz&&scene.kind!=='grille')return true;
      const task=map.tasks[s.stage],zone=map.zones[scene.zone];
      const back=map.route.find(p=>p.z<zone.front && p.z>zone.back);
      const goals=[...heroes.filter(p=>!p.dead&&p!==lead),task||exit,task?.relay,back].filter(Boolean);
      return nav.sceneRoutes(lead,goals);
    }
    function sceneTick(){
      const a=s.scene;
      if(!sceneRunning()&&a.phase!=='armed')return;
      const zone=map.zones[a.zone],humans=humanPlayers().filter(active);
      // In den drei Finalen kündigt die Kulisse nur einen vorhandenen
      // Angriff an. Dessen Seite, Termin und Besetzung bleiben unverändert.
      const finaleCue=!!rescue;
      if(a.phase==='armed'){
        if(finaleCue){
          if(rescue.phase==='idle')return;
          const wave=director.scripted[0];
          if(!wave||rescue.phase!=='defend')return changeScene('skipped',0,'passed');
          const beforeAction=rescue.calledAt+pickup.plan.delay-.2;
          if(s.time<Math.min(wave.at,beforeAction)-scene.warning-scene.duration)return;
          a.side=wave.side;
        }else{
          if(!humans.length)return;
          if(humans.every(p=>p.z<a.z-3.5 || p.z<zone.back))
            return changeScene('skipped',0,'passed');
          if(s.time<15 || gates.some(b=>b.gate>=s.stage && a.z<b.z))return;
          const early=a.kind==='grille'||a.kind==='logs';
          const lead=humans.find(p=>!inWing(p)&&p.z>=a.z-1 &&
            p.z<=zone.front+(early?10:4) && dist(p,a)<(early?21:15));
          if(!lead)return;
          if(!dangerAllowed(true)||s.warning||director.room?.until)return;
          if(!sceneAccessible(lead))return changeScene('skipped',0,'occupied');
          if(a.kind==='smoke')a.ventilated=!relay?.done;
          if(['bell','glass','logs'].includes(a.kind)){
            // In der Erholung darf nur ein schon angreifender Gegner
            // abgelenkt werden. Die leise Sicherung bleibt immer leise.
            a.danger=dangerAllowed()&&!director.queue.length&&director.attackEnd<=s.time&&
              !(a.kind==='bell'&&relay?.done);
            if(a.danger){specialsUsed++;restAfterSpecial(s.time+scene.warning+scene.duration);}
          }
        }
        if(finaleCue && (!humans.length||!sceneAccessible(humans[0])))
          return changeScene('skipped',0,'occupied');
        return changeScene('warning',scene.warning);
      }
      if((!finaleCue&&a.kind!=='snow'&&a.kind!=='smoke'&&
          (!dangerAllowed(true)||s.warning||director.room?.until)) ||
          (finaleCue&&rescue.phase!=='defend') || sceneOccupied())
        return changeScene('cancelled',0,'protected');
      if(a.phase==='warning'){
        if(s.time+1e-7<a.until)return;
        changeScene('active',scene.duration);
        if(a.danger!=null && !(a.kind==='bell'&&relay?.done))drawBySound();
        return;
      }
      if(s.time+1e-7>=a.until)return changeScene('done');
      a.progress=clamp((s.time-a.at)/scene.duration,0,1);
      nav.syncScene();
    }
    function dangerAllowed(continuing=false){
      return !!variant && s.time>=15 && !incidentRunning() && !attackInProgress() && !stressed() &&
        (continuing || !s.warning && specialsUsed<2 && s.time>=director.specialUntil);
    }
    function restAfterSpecial(until=s.time){
      director.specialUntil=Math.max(director.specialUntil,until+15);
    }
    function announce(kind,point,duration){
      const until=s.time+duration;
      s.warning={kind,x:point.x,z:point.z,until};
      event('approach',point,{effect:kind,until});
      specialsUsed++;
      restAfterSpecial(until);
    }
    function cancelWarning(){
      s.warning=null;
    }
    function changeIncident(phase,seconds=0){
      const a=s.incident;
      a.at=s.time;a.until=s.time+seconds;a.phase=phase;
      // Die Zeit mehrerer Teammitglieder wird nie zusammengerechnet.
      for(const p of heroes){
        if(mind(p).aid===a)cancelAid(p);
        if(p.prompt==='Alarm abschalten')p.prompt=p.useKind='';
      }
      event('incident',a,{effect:a.kind,phase,until:a.until});
      if(phase==='done'||phase==='cancelled')restAfterSpecial();
      // Die erfolgreiche Abschaltung muss auch dann hörbar Ruhe bringen,
      // wenn der ursprüngliche Wellentermin direkt hinter dem Sensor lag.
      if(phase==='cancelled')director.next=Math.max(director.next,s.time+15);
    }
    function disarm(p,dt){
      const a=s.incident,m=mind(p);
      if(p.hit>0 || a?.phase!=='warning'){cancelAid(p);return;}
      if(m.aid!==a){cancelAid(p);stopReload(p);m.aid=a;}
      p.progress=Math.min(1,p.progress+dt/1.2);
      if(p.progress>=1-1e-8)changeIncident('cancelled');
    }
    function incidentTick(){
      const a=s.incident;
      if(!a || a.phase==='done'||a.phase==='cancelled'||a.phase==='skipped')return;
      const alarm=a.kind==='alarm';
      if(a.phase==='armed'){
        const zone=map.zones[a.zone];
        const humans=heroes.filter(p=>!p.bot && active(p));
        if(humans.length && humans.every(p=>p.z<zone.back-.5)){
          a.phase='skipped';
          event('skip',a,{form:a.kind,reason:'passed'});
          return;
        }
        if(!dangerAllowed() || director.queue.length || director.attackEnd>s.time)return;
        // Den direkten Anmarsch kurz freihalten. Stehenbleiben vor der
        // Schwelle darf den normalen Wellentakt nicht dauerhaft anhalten.
        if(!reserved && humans.some(p=>p.z>=zone.front && p.z<zone.front+14)){
          reserved=true;
          director.next=Math.max(director.next,s.time+4);
        }
        if(!humans.some(p=>p.z<zone.front-.2 && p.z>zone.back && p.x>zone.left &&
           p.x<zone.right && !inWing(p) && (!alarm || dist(p,a)<5.8 && visible(p,a))))return;
        specialsUsed++;
        changeIncident('warning',alarm?3:2);
        return;
      }
      if(a.phase==='active'){
        if(s.time+1e-7>=a.until || s.defend || s.alarm>0)changeIncident('done');
        return;
      }
      // Ein anderer Auftrag hat inzwischen Vorrang. Auch bei einer schon
      // sichtbaren Warnung wird kein zweiter Angriff hinterhergeschickt.
      if(s.defend || s.alarm>0 || heroes.some(p=>!p.dead&&p.marked>0)){
        changeIncident('done');return;
      }
      if(s.time+1e-7<a.until)return;
      if(alarm){
        changeIncident('active',8);
        if(!stressed() && !director.queue.length && director.attackEnd<=s.time){
          noise(a,36);
          horde(6+Math.floor(incidentDraw()*3),null,true,false,true);
        }
        director.next=Math.max(director.next,a.until+15);
      }else if(!stressed()){
        changeIncident('active',10+Math.floor(incidentDraw()*6));
      }else changeIncident('done');
    }
    function noise(a, r) {
      for (const e of s.enemies) {
        if (e.dead || mind(e).waiting || dist(e,a) > r) continue;
        if (e.kind === 'trauernde' && e.rage < 1) {
          if (dist(e,a) < r*.55 && visible(e,a)) {
            provoke(e,heroes[a.id] || heroes[a.owner],.095);
          }
        } else mind(e).alert = true;
      }
    }

    function cancelAid(p) {
      const m=mind(p);
      if(p.bot && p.kit && m.aidKind==='heal'){
        m.treatAfter=s.time+.95;
        m.patient=null;
      }
      m.aid=m.aidKind=null; p.aidTarget=null; p.progress=0;
    }
    // Auch früher im selben Tick ausgewertete Helfer sofort lösen. Bei einem
    // Sturz steht so bereits die neue Aktion auf der Touch-Taste.
    function stopHelpers(patient) {
      for (const p of heroes) {
        if (mind(p).aid!==patient) continue;
        cancelAid(p);
        p.prompt=p.useKind=''; p.healTarget=null;
        if (!p.bot && active(p)) showUse(p);
      }
    }
    function stopReload(p) {
      if (mind(p).reload>0) event('reloadCancel',p,{weapon:p.weapon,mag:p.mag});
      mind(p).reload = 0;
      p.reload = 0;
    }
    function dismount(p) {
      if (p.mounted == null) return;
      const item = s.items.find(a=>a.id === p.mounted);
      if (item) item.user = null;
      resetRecoil(p); p.mountYaw=null;
      p.mounted = null; p.heat = 0; p.overheat = false;
      loadout(p);
    }
    function select(p, slot) {
      if (!(slot >= 1 && slot <= 5) || !Number.isInteger(slot) || p.down && slot !== 2) return;
      if (slot === 3 && !p.throwable || slot === 4 && !p.kit || slot === 5 && !p.pills) return;
      dismount(p);
      if (p.slot === slot) return;
      stopReload(p); cancelAid(p);
      resetRecoil(p);
      p.zoom = false; p.slot = slot;
      mind(p).cooldown = Math.max(.15, mind(p).cooldown);
      loadout(p);
      event('switch',p,{weapon:p.weapon});
    }
    function release(e, reason='contact', helper=null) {
      if (e.victim == null) return;
      const p = heroes[e.victim];
      if (p.pinned === e.id) p.pinned = null;
      e.victim = null;
      const m = mind(e);
      m.stun = .95; m.special = 4;
      if (!e.dead) e.action = 'stun';
      event('release',p,{source:e.id,reason,helper:helper?.id});
    }
    function breakGrip(p,helper=null) {
      const e = s.enemies.find(a => a.id === p.pinned);
      if (e) release(e,helper?'shove':'fall',helper);
      p.pinned = null;
    }
    function fall(p) {
      resetRecoil(p);
      dismount(p); stopReload(p); cancelAid(p); breakGrip(p);
      p.zoom = false; p.hp = p.temp = 0; p.speed = 0;
      if (p.down || p.downs >= 2) {
        p.down = false; p.dead = true; p.bleed = 0; p.light = false;
        p.hit = p.marked = p.flash = p.shove = p.attack = 0;
        event('dead',p,{airborne:p.airborne}); say(p.name + ' ist gefallen.',p,true,'fallen');
      } else {
        p.down = true; p.downs++; p.bleed = 120;
        p.eye=.62;
        select(p, 2);
        event('down',p,{airborne:p.airborne}); say(p.name + ' braucht Hilfe!',p,true,'help');
      }
      stopHelpers(p);
    }
    function hurt(p, damage, source, ceiling=Infinity) {
      if (p.dead || mind(p).assist > 0) return false;
      const n = Math.min(ceiling,damage*relief*(survival ? 1+Math.min(1.5,s.wave*.078) : 1));
      if (p.down) p.bleed = Math.max(0,p.bleed - n);
      else {
        p.hp = Math.max(0, p.hp - Math.max(0, n - p.temp));
        p.temp = Math.max(0, p.temp - n);
      }
      cancelAid(p);
      p.hit = .28; p.hurtYaw = bearing(p, source);
      const m=mind(p);
      m.hurtAt=s.time;
      // Mehrere Treffer hintereinander verlängern die Erholung nicht beliebig.
      if(supportTeam && p.bot && s.time>=(m.recoverAt??-1)+.48)m.recoverAt=s.time+.86;
      director.recent = Math.min(1, director.recent + n/105);
      event('hit',p,{source:source.id});
      if (p.down ? p.bleed <= 0 : !health(p)) fall(p);
      return true;
    }
    function mark(a, radius) {
      let affected = false;
      for (const p of heroes) {
        if (p.dead || !close(a,p,radius) || !visible(a,p)) continue;
        p.marked = 7.5; affected = true;
      }
      if (affected && s.time-director.lastMarked > 10) {
        director.lastMarked = s.time;
        horde(6+difficulty,null,true);
        say('Die Flüssigkeit lockt sie an!', a, true,'marked');
      }
    }
    function damage(e, amount, owner, zone = 'body', dir=null, side=0) {
      if (e.dead) return;
      const m = mind(e);
      m.waiting=false;
      m.alert = true;
      e.hp = Math.max(0,e.hp-amount);
      if (e.kind==='trauernde' && e.hp>0) provoke(e,owner,1);
      if(e.kind==='acid' && e.attackKind==='lob' && e.wind>0){
        endAttack(e);m.stun=.55;m.special=4;
      }
      e.hit = .28; e.hitZone = zone;
      // Dieselbe Trefferseite und Impulsrichtung für jeden Client, auch wenn
      // ein Zwischenbild mit dem ursprünglichen Projektil ausgelassen wurde.
      e.hitSide=side;
      e.impactYaw=dir?Math.atan2(dir.x,-dir.z):owner?bearing(owner,e):e.yaw+Math.PI;
      e.impactPower=clamp(amount/80,0,1);
      if (zone === 'leg') e.slow=m.slow=1.6;
      if (zone === 'arm' && e.victim != null && e.kind === 'faenger') release(e,'arm',owner);
      if (e.hp <= 0) {
        e.deathSpeed=e.speed;
        e.dead = true; e.action = 'dead'; e.speed = 0;
        endAttack(e); e.climb=0;
        release(e,'kill',owner);
        if (owner) {
          owner.kills++;
          if (zone === 'head') owner.headshots++;
        }
        if (e.kind === 'blaeh') burst(e,'death');
      } else if (e.kind === 'common' && (zone === 'leg' || amount > 34)) m.stun = .29;
    }

    // Flugkörper und Feuerflächen verwenden dieselbe Kollisionswelt wie Kugeln.
    const hazards = ['gas','fuel','extinguisher'];
    function projectile(kind, pos, owner, life, radius, velocity = {}) {
      const a = { id: counter++, kind, ...point(pos), yaw: 0, owner: owner?.id ?? -1,
        life, radius, vx: 0, vy: 0, vz: 0, ...velocity };
      s.projectiles.push(a);
      return a;
    }
    function equipShield(e){
      e.gear='shield';e.shield=100;e.shieldOpen=0;
      mind(e).pace*=.83;
    }

    // Ein Schutzabstand gilt auch seitlich an einem Tor oder einer Leiter.
    // Die Zone vor dem eigentlichen Bedienpunkt muss zum Helfen frei bleiben.
    const protectedPoints=map.tasks.flatMap(t=>t.relay?[t,t.relay]:[t]);
    protectedPoints.push(...[map.sensor,map.cache,map.rescue?.point,map.rescue?.control,
      ...map.items.filter(q=>q.kind==='rescue')].filter(Boolean));
    function criticalSite(a,r){
      const q=map.zoneAt(a.x,a.z);
      return q.rise!==0 || q.kind==='safe' || q.kind==='bridge' ||
        dist(a,exit)<Math.max(exit.w,exit.d)/2+r ||
        protectedPoints.some(b=>dist(a,b)<r) ||
        gates.some(b=>wallDistance(a,b)<r*.7) ||
        doors.some(i=>wallDistance(a,map.blocks[i])<r*.6);
    }
    const hotFloor=a=>s.projectiles.some(q=>q.life>0 && q.kind==='fire' &&
      Math.abs(q.y-a.y)<.6 && dist(q,a)<q.radius+.34);
    function runOut(a,yaw,reach,r=.35){
      const v=direction(yaw),from=map.floor(a.x,a.z);
      for(let d=.2;d<reach+.199;d+=.2){
        const step=Math.min(reach,d),x=a.x+v.x*step,z=a.z+v.z*step;
        if(!nav.free(x,z,r) || Math.abs(map.floor(x,z)-from)>.34 ||
            hotFloor({x,z,y:from}))return false;
      }
      return true;
    }
    function canUseNewRole(kind,a){
      if(!a || !variant || balanceRound<3 || s.time<15 || stressed() || s.warning ||
          incidentRunning() || criticalSite(a,3.15) || dist(a,map.start)<18 ||
          !nav.free(a.x,a.z,.38) || inWing(a) || hotFloor(a))return false;
      const q=map.zoneAt(a.x,a.z);
      if(q.w<6 || (kind==='rammer' && ['roof','walkway','solar','heliport'].includes(q.bend?.theme||q.kind)))return false;
      // Auch wenn nur eine Gasse offen ist, darf der erste Kontakt kein
      // unvermeidlicher Treffer sein. Zwei getrennte begehbare Richtungen.
      const open=[];
      for(let i=0;i<8;i++){
        const yaw=i*Math.PI/4;
        if(runOut(a,yaw,1.8)){
          if(open.some(b=>Math.cos(yaw-b)<.05))return true;
          open.push(yaw);
        }
      }
      return false;
    }
    function newAttackBlocked(e){
      return s.defend>0 || rescue && rescue.phase!=='idle' || s.boss || s.alarm>0 ||
        incidentRunning() || s.warning || director.free?.form==='flank' ||
        heroes.some(p=>!p.dead && (!active(p) || p.marked>0 || isInside(p) || p.progress>0)) ||
        s.enemies.some(q=>q!==e && !q.dead && (q.kind==='koloss' || q.kind==='trauernde' && q.rage>=1 ||
          q.charge>0 || q.leap>0 || q.wind>0 && ['charge','pull','leap','lob','spray'].includes(q.attackKind)));
    }
    function attackInProgress(){
      return s.projectiles.some(a=>a.life>0 && ['acid','acidTarget','canister'].includes(a.kind)) ||
        s.enemies.some(e=>!e.dead && (e.charge>0 || e.attackKind==='charge' && e.wind>0));
    }
    function chargeLane(e,p){
      if(criticalSite(p,3.1) || Math.abs(e.y-p.y)>.5 ||
         (map.zoneAt(p.x,p.z).bend?.theme==='solar') ||
         ['walkway','roof','bridge','heliport'].includes(map.zoneAt(p.x,p.z).kind))return false;
      const side=Math.PI/2;
      return (runOut(p,e.yaw-side,1.95) || runOut(p,e.yaw+side,1.95)) &&
        runOut(e,e.yaw,Math.min(10,dist(e,p)-.65),.37);
    }
    function finishCharge(e,wall){
      const m=mind(e);
      endAttack(e);
      m.stun=e.stun=wall?1.6:.48;
      m.special=9;e.action='stun';
      if(wall)event('charge',e,{cue:'wall'});
    }
    function driveCharge(e,dt){
      if(newAttackBlocked(e))return finishCharge(e,false);
      const u=direction(e.yaw),m=mind(e);
      const length=10*Math.min(dt,e.charge);
      // Kurze Teilstrecken verhindern Durchtunneln und seitliches Rutschen
      // entlang geschlossener Türen. Pro Person genau ein Kontakt.
      for(let n=0;n<length;n+=.12){
        const part=Math.min(.12,length-n),next=ground(offset(e,u,part));
        if(!nav.free(next.x,next.z,.37) || Math.abs(next.y-m.chargeY)>.4 ||
            criticalSite(next,1.35) || hotFloor(next))return finishCharge(e,true);
        Object.assign(e,next);
        for(const p of heroes){
          if(!active(p) || m.rammed.has(p.id) || !close(e,p,.96) || !visible(e,p))continue;
          m.rammed.add(p.id);
          if(!hurt(p,10,e))continue;
          event('charge',e,{cue:'hit',target:p.id});
          if(!active(p))return finishCharge(e,false);
          // Keine Bewegung durch Deckung, über eine Kante oder ins Feuer.
          // Die Richtung bleibt spielbar, der Blick wird nie übernommen.
          mind(p).knockback={u,y:map.floor(p.x,p.z),left:1.8};
        }
      }
      e.charge-=dt;
      if(e.charge<1e-7)finishCharge(e,false);
    }

    function displace(p,dt){
      const m=mind(p),k=m.knockback;
      if(!k)return;
      let step=Math.min(k.left,dt*9);
      while(step>1e-6 && active(p)){
        const d=Math.min(.12,step),to=ground(offset(p,k.u,d));
        if(!nav.free(to.x,to.z,.34) || Math.abs(to.y-k.y)>.32 ||
            criticalSite(to,1.1) || hotFloor(to)){
          m.knockback=null;return;
        }
        walk(p,k.u.x*d,k.u.z*d);
        step-=d;k.left-=d;
      }
      if(k.left<1e-6 || !active(p))m.knockback=null;
    }

    function acidSite(a){
      if(!nav.free(a.x,a.z,.36) || criticalSite(a,4.1) || inWing(a) || hotFloor(a) ||
        heroes.some(p=>!p.dead && !active(p) && dist(p,a)<4.2))return false;
      // Zwei Auswege müssen auch mit gesperrter Mitte verbunden bleiben.
      // So darf der Wurf in einer schmalen Gasse keinen Weg abschneiden.
      const rim={...ground(a),radius:1.9},exits=[];
      for(let i=0;i<8;i++){
        const yaw=i*Math.PI/4;
        if(runOut(a,yaw,2.55))exits.push(ground(offset(a,direction(yaw),2.55)));
      }
      if(exits.length<3 || !exits.some(q=>dist(q,exits[0])>3.55))return false;
      for(let i=1;i<exits.length;i++){
        const path=nav.path(exits[0],exits[i],rim);
        if(!path.length || path.some(q=>dist(q,a)>8.5))return false;
      }
      return true;
    }
    function throwCanister(e){
      const m=mind(e),a=m.preview;
      m.special=12;
      if(!a || newAttackBlocked(e) || !acidSite(a)){endAttack(e);return;}
      const origin=point(e,1.51),flight=clamp(dist(e,a)/15,.45,.88);
      // Integration mit derselben Fallbeschleunigung wie bei Wurfobjekten.
      const bottle=projectile('canister',origin,e,flight+.35,.115,{
        vx:(a.x-origin.x)/flight,vz:(a.z-origin.z)/flight,
        vy:(a.y+.1-origin.y)/flight+7*flight,mark:a.id
      });
      a.life=flight+.4;m.preview=null;
      e.action='throw';
      event('acid',bottle,{cue:'throw',who:e.id});
    }
    function tickAcid(a,dt){
      if(a.kind==='acidTarget')return;
      if(a.kind==='canister'){
        const d={x:a.vx*dt,y:a.vy*dt-7*dt*dt,z:a.vz*dt},length=Math.hypot(d.x,d.y,d.z);
        const u={x:d.x/length,y:d.y/length,z:d.z/length};
        const wall=nav.ray(a,u,length+.06);
        const next=offset(a,u,length),q=map.zoneAt(next.x,next.z);
        const ceiling=q.inside && next.y>q.y+3.35;
        if(!wall && !ceiling && a.life>0){
          Object.assign(a,next);a.vy-=14*dt;a.yaw+=dt*8;
          if(a.y>map.floor(a.x,a.z)+.12)return;
        }
        a.life=0;
        const mark=s.projectiles.find(p=>p.id===a.mark);
        if(mark)mark.life=0;
        const landing=ground(a);
        if(wall || ceiling || !mark || dist(landing,mark)>.5 || newAttackBlocked() || !acidSite(landing)){
          event('acid',a,{cue:'fizzle',who:a.owner});return;
        }
        const area=projectile('acid',landing,{id:a.owner},4.2,1.5,{warn:.7});
        memory.set(area,{next:s.time+.7,damage:[0,0,0,0]});
        event('acid',area,{cue:'land',who:a.owner});
        return;
      }
      if(a.life<=0 || newAttackBlocked()){a.life=0;return;}
      a.warn=Math.max(0,a.warn-dt);
      const m=mind(a);
      if(s.time+1e-8<m.next)return;
      m.next+=.5;
      for(const p of heroes){
        if(!active(p) || m.damage[p.id]>=15 || Math.abs(p.y-a.y)>.55 || dist(p,a)>a.radius ||
          !visible({...a,eye:.18},{...p,eye:.22}))continue;
        if(hurt(p,3,a,15-m.damage[p.id]))m.damage[p.id]+=Math.min(15-m.damage[p.id],3*relief);
      }
    }
    function avoidThreat(p,dt,goal){
      if(!active(p))return false;
      const ram=s.enemies.find(e=>!e.dead && (e.charge>0 || e.attackKind==='charge' && e.wind>0));
      if(ram && visible(p,ram)){
        const d=dist(ram,p),angle=bearing(ram,p)-ram.yaw;
        if(Math.cos(angle)>0 && d<11.3 && Math.abs(d*Math.sin(angle))<1.47){
          const side=ram.yaw+(Math.sin(angle)>=0?1:-1)*Math.PI/2;
          for(const yaw of [side,side+Math.PI]){
            if(!runOut(p,yaw,.6))continue;
            const v=direction(yaw);
            walk(p,v.x*dt*4.35,v.z*dt*4.35);return true;
          }
        }
      }
      const a=s.projectiles.find(a=>a.life>0 && (a.kind==='acidTarget'||a.kind==='acid'));
      if(!a || Math.abs(p.y-a.y)>.55 || dist(p,a)>4.1)return false;
      const m=mind(p);
      if(m.evadeId!==a.id || s.time>=m.evadeAt || m.evade && dist(p,m.evade)<.2){
        m.evadeId=a.id;m.evadeAt=s.time+.24;m.evade=null;
        if(dist(p,a)<2){
          const out=bearing(a,p);
          for(const k of [0,1,-1,2,-2,3,-3,4]){
            const yaw=out+k*Math.PI/4,at=offset(p,direction(yaw),1.18);
            if(dist(at,a)>dist(p,a) && runOut(p,yaw,1.18)){m.evade=at;break;}
          }
        }else if(goal && dist(goal,a)>2){
          m.evade=nav.path(p,goal,{...a,radius:1.91})[0];
        }
      }
      if(!m.evade)return !!goal && dist(goal,a)<2;
      const v=direction(bearing(p,m.evade)),step=Math.min(dist(p,m.evade),dt*4.1);
      walk(p,v.x*step,v.z*step);return true;
    }

    function ignite(a, owner, radius) {
      projectile('fire',ground(a),owner,8.8,radius);
      event('fire',a);
    }
    function explode(a, owner, radius, power) {
      event('explosion',a,{who:owner?.id});
      noise(a,38);
      for (const e of s.enemies) {
        const d = dist(a,e);
        if (e.dead || d > radius || !visible(a,e)) continue;
        damage(e,power*(1-d/(radius*1.15)),owner,'body',direction(bearing(a,e)));
        shoveVector(e,bearing(a,e),e.kind==='koloss'?2:13);
      }
      for (const p of heroes) {
        const d = dist(a,p);
        if (!p.dead && d < radius*.68 && visible(a,p)) hurt(p,30*(1-d/radius),a);
      }
      for (const i of breakable) {
        const b = map.blocks[i];
        if (b.weak && !s.open[i] && wallDistance(a,b) < radius*.7) unlock(i,a);
      }
    }
    function removeItem(item) {
      const i = s.items.indexOf(item);
      if (i >= 0) s.items.splice(i,1);
    }
    function breakItem(item, owner) {
      removeItem(item);
      if (item.kind === 'alarm') {
        s.alarm = 11;
        event('alarm',item);
        noise(item,45); horde(9,null,true);
        say('Alarmanlage! Deckung suchen!',owner,true,'alarm');
      } else if (item.kind === 'extinguisher') {
        projectile('foam',ground(item),owner,5.2,4.5);
        event('foam',item);
      } else if (item.kind === 'gas') explode(item,owner,6.7,340);
      else ignite(item,owner,4.1);
    }
    function toss(p) {
      const v = direction(p.yaw,p.pitch+.14), kind = p.throwable;
      projectile(kind,point(p,p.eye-.08),p,kind==='pipe'?4.6:3, .13, {vx:v.x*15,vy:v.y*15+2,vz:v.z*15});
      p.throwable = null; p.attack = .35;
      event('throw',p,{weapon:kind});
      select(p,1); mind(p).cooldown = .46;
    }
    function projectiles(dt) {
      for (const a of s.projectiles) {
        const owner = heroes[a.owner];
        a.life -= dt;
        if(a.kind==='acidTarget'||a.kind==='canister'||a.kind==='acid'){
          tickAcid(a,dt);
          continue;
        }
        if (a.kind === 'foam') {
          for (const fire of s.projectiles) if (fire.kind === 'fire' && dist(fire,a) < a.radius) fire.life = 0;
          for (const e of s.enemies) if (!e.dead && dist(e,a) < a.radius) mind(e).slow = 1.2;
          continue;
        }
        if (a.kind === 'fire') {
          if (a.life <= 0) continue;
          for (const e of s.enemies) if (!e.dead && close(a,e,a.radius) && visible(a,e)) damage(e,dt*85,owner,'body',direction(bearing(a,e)));
          for (const p of heroes) {
            if (!p.dead && close(a,p,a.radius) && mind(p).hurtAt < s.time-.42 && visible(a,p)) hurt(p,4.5,a);
          }
          continue;
        }
        if (!a.landed) {
          const speed = Math.hypot(a.vx,a.vy,a.vz);
          const wall = nav.ray(a,{x:a.vx/speed,y:a.vy/speed,z:a.vz/speed},speed*dt+.08);
          if (!wall) {
            a.x+=a.vx*dt; a.y+=a.vy*dt; a.z+=a.vz*dt;
            a.vy-=dt*14; a.yaw+=dt*8;
          }
          const floor = map.floor(a.x,a.z);
          if (a.kind === 'rock') {
            const p = heroes.find(p=>!p.dead && dist(a,p)<.68 && a.y>p.y && a.y<p.y+1.9 && visible(a,p));
            if (p) { hurt(p,21,a); shoveVector(p,Math.atan2(a.vx,-a.vz),14); a.life=0; }
          }
          if (wall || a.y <= floor+.13) {
            a.landed = true;
            a.y = Math.max(floor+.12,a.y);
            if (a.kind === 'pipe') a.y=floor+.12;
            else a.life = 0;
          }
        }
        if (a.kind === 'pipe' && Math.floor((a.life+dt)*3) !== Math.floor(a.life*3)) event('beep',a);
        if (a.life <= 0) {
          if (a.kind === 'pipe') explode(a,owner,8.7,470);
          if (a.kind === 'molotov') { event('glass',a); ignite(a,owner,4); }
          if (a.kind === 'rock') event('impact',a,{mat:'stone'});
        }
      }
      s.projectiles = s.projectiles.filter(a=>a.life>0);
    }
    function traceTerrain(origin,dir,block) {
      // Jeder Kartenabschnitt ist entlang Z eben oder eine lineare Steigung.
      // Schnitt am Abschnittsende prüfen, dann die genaue Distanz auflösen.
      let limit=block?.distance ?? 110;
      let hit=block;
      for (const q of map.zones) {
        const slope=q.rise/q.d;
        const vertical=dir.y+slope*dir.z;
        if (vertical>=-1e-8) continue;
        const t=(q.y+slope*(q.front-origin.z)-origin.y)/vertical;
        if (t<0 || t>limit) continue;
        const z=origin.z+dir.z*t;
        if (z<q.back || z>q.front) continue;
        limit=t;
        hit={...offset(origin,dir,t),distance:t,block:{mat:q.surface}};
      }
      return hit;
    }
    function bullet(p, origin, dir, weapon, report) {
      const wall = traceTerrain(origin,dir,nav.ray(origin,dir,110));
      let limit = wall?.distance ?? 110, hit = null;
      for (const e of s.enemies) {
        if (e.dead) continue;
        if(shieldRaised(e)){
          const distance=shieldDistance(origin,dir,e,limit);
          if(distance<limit){limit=distance;hit={shield:e};}
        }
        const body = traceBody(origin,dir,e,limit,s.time);
        if (body) { hit = body; limit = body.distance; }
        if (e.victim != null && e.kind === 'faenger') {
          // Dünne, durchschiessbare Greifverbindung in 16-cm-Abschnitten.
          const victim = heroes[e.victim], length = dist(e,victim), n = Math.ceil(length/.16);
          for (let i=1; i<n; i++) {
            const f=i/n, t = ellipse(origin,dir,e.x+(victim.x-e.x)*f,
              e.y+1.54+(victim.y+1.12-e.y-1.54)*f,e.z+(victim.z-e.z)*f,.112,.112);
            if (t < limit) { hit = { tether:e }; limit = t; }
          }
        }
      }
      if (!p.bot) for (const a of s.items) {
        if (!hazards.includes(a.kind)) continue;
        const t=ellipse(origin,dir,a.x,a.y+.35,a.z,.27,.39);
        if (t < limit) { hit={item:a}; limit=t; }
      }
      if (hit?.tether) { release(hit.tether,'tether',p); return true; }
      if (hit?.item) { breakItem(hit.item,p); return true; }
      if(hit?.shield){
        const e=hit.shield,m=mind(e);
        m.alert=true;
        if(p.bot)mind(p).knownShield=e;
        e.shield=Math.max(0,e.shield-weapon.damage);
        if(!report.shield || !e.shield){
          event('shield',offset(origin,dir,limit),{cue:e.shield?'hit':'break',who:e.id});
          report.shield=true;
        }
        return true;
      }
      if (hit?.enemy) {
        const e = hit.enemy;
        const multiplier = { head: e.kind==='koloss' ? 1.55 : 2.9, body:1, arm:.68, leg:.61 }[hit.zone];
        const falloff = weapon.pellets>1 ? clamp(1-(limit-5)/24,.22,1) : clamp(1-(limit-22)/100,.52,1);
        damage(e,weapon.damage*multiplier*falloff,p,hit.zone,dir,hit.side);
        if (!report.blood) {
          report.blood=true;
          event('blood',offset(origin,dir,limit),{who:p.id,zone:hit.zone,target:e.id});
        }
        return true;
      }
      if (wall) {
        const b = wall.block;
        if (b.alarm && !p.bot) {
          const alarm = s.items.find(a=>a.kind==='alarm' && dist(a,b)<3);
          if (alarm) breakItem(alarm,p);
        }
        if (b.weak && b.mat === 'glass') unlock(wall.index,p);
        if (!report.impact) {
          report.impact=true;
          event('impact',wall,{mat:b.mat,who:p.id});
        }
      }
      return false;
    }
    function startReload(p) {
      const w = weapons[p.weapon], m = mind(p);
      if (!w || p.mounted != null || m.reload || p.mag >= w.mag || p.reserve === 0) return;
      p.zoom = false;
      m.reload = w.reload;
      p.reload = .001;
      event('reload',p,{weapon:p.weapon,mag:p.mag});
    }
    function reloading(p,dt) {
      const m = mind(p);
      if (m.reload <= 0) return;
      const w = weapons[p.weapon];
      m.reload -= dt;
      p.reload = clamp(1-m.reload/w.reload,.001,1);
      if (m.reload <= 0) {
        stopReload(p);
        if (p.slot === 2) p.side = w.mag;
        else {
          const count = Math.min(w.mag-p.loaded,p.stock,w.pellets>1?1:w.mag);
          p.stock -= count; p.loaded += count;
        }
        loadout(p);
        event('reloadSeat',p,{weapon:p.weapon,mag:p.mag});
        if (w.pellets > 1) startReload(p);
      }
    }
    function fire(p) {
      const m = mind(p), w = weapons[p.weapon];
      if (!w || m.cooldown > 0 || p.shove > .14 || p.overheat) return;
      if (m.reload && w.pellets > 1 && p.mag > 0) stopReload(p);
      if (m.reload) return;
      if (p.mag <= 0) { startReload(p); return; }
      if (p.mounted != null) {
        const item = s.items.find(a=>a.id===p.mounted);
        p.heat = item.heat = Math.min(1,p.heat+.014);
        if (p.heat >= 1) p.overheat = item.overheat = true;
      } else if (p.slot === 1) p.loaded--;
      else p.side--;
      p.shots++; p.flash = .085; p.attack = .22;
      // Die Begleiter nehmen die Waffe zwischen gezielten Schüssen zurück.
      // Im Nahkampf und bei einer Befreiung bleibt der kurze Takt erhalten.
      // Auf gewöhnliche Ziele in der Distanz nehmen sich Begleiter
      // mehr Zeit zum Nachzielen. Im Gedränge und bei Spezialangriffen
      // bleiben die bisherigen Reaktions- und Befreiungszeiten erhalten.
      const distanceShot=m.target?.kind==='common' && !m.target.gear && dist(p,m.target)>6;
      const recovery=measuredBots && p.bot && !m.urgent && !grabber(m.target) ?
        (distanceShot?2.48:1.82) : 1;
      m.cooldown = w.interval*(p.bot ? 1.64*recovery : 1);
      // Auch die Selbstladeflinte muss nach einer Salve wieder in
      // Anschlag kommen. Bei Griffen zählt weiterhin jede Zehntelsekunde.
      if(supportTeam && p.bot && p.weapon==='auto' && !m.rescueJob && m.target?.kind==='common')
        m.cooldown=Math.max(.97,m.cooldown);
      if (p.bot && w.automatic) {
        // Kurze Feuerstösse, dann die Waffe wieder einfangen. Bei einem
        // Angreifer im Nahbereich oder einem Griff hat die Hilfe Vorrang.
        if (s.time > (m.lastRound??-1)+.34) m.rounds=0;
        m.lastRound=s.time;
        m.cooldown=w.interval*1.38*recovery;
        if (++m.rounds >= (p.weapon==='uzi'?4:3)) {
          m.rounds=0;
          const farMoving=measuredBots && m.target?.speed>1 &&
            m.target.victim==null && dist(p,m.target)>=9;
          m.restUntil=s.time+(p.weapon==='uzi'?.48:.43)+(farMoving?.08:0);
        }
      }
      loadout(p);
      const aim=aimAngles(p);
      const running=clamp(p.speed/4.85,0,1);
      const settling=p.bot ? clamp((m.steadyAt-s.time)/.48,0,1) : 0;
      // Bei wechselnder Entfernung auch bei der Flinte die ganze
      // Garbe versetzen. Reine Pelletstreuung trifft in der Gruppe immer.
      if(supportTeam && p.bot && !m.urgent && !m.rescueJob && m.target && !m.legs){
        const range=dist(p,m.target);
        const drift=clamp((range-1.9)/5,0,1);
        const sway=drift*(.094+.065*running+.04*settling);
        aim.yaw+=sway*Math.sin(s.time*5.6+p.id*2.4);
        aim.pitch+=sway*.63*Math.cos(s.time*4.3+p.id*3.4);
      }
      const spread = w.spread*(p.zoom?.18:p.crouch?.69:1)*(1+p.speed*.13) +
        (p.bot ? .019 + (m.urgent ? 0 : running*.033+settling*.025+m.farAim*(.017+running*.019)) : 0);
      event('shot',p,{weapon:p.weapon,aimYaw:aim.yaw,aimPitch:aim.pitch});
      noise(p,p.weapon==='pistol'?15:24);
      const origin = point(p,p.eye);
      const report = { blood:false, impact:false };
      for (let n=0;n<w.pellets;n++) {
        const angle = random()*Math.PI*2, radius = Math.sqrt(random())*spread;
        const dir = direction(aim.yaw+Math.cos(angle)*radius,aim.pitch+Math.sin(angle)*radius);
        bullet(p,origin,dir,w,report);
      }
      if (report.blood) p.hits++;
      if (!p.dead && p.pinned==null && weapons[p.weapon]===w) kick(p,w);
    }
    function bash(p) {
      const m = mind(p);
      if (m.shove > 0 || p.mounted != null || p.down) return;
      p.shove=.35; m.shove=.72;
      // Kein pausenloses Wegstossen gewöhnlicher Läufer durch denselben Bot.
      // Die normale Abklingzeit bleibt für Notrettungen verfügbar.
      if(measuredBots && p.bot && !m.rescueJob)m.nextDefence=s.time+(supportTeam?2.45:1.7);
      event('shove',p);
      for (const q of heroes) {
        if (q !== p && q.pinned != null && close(p,q,2.15) && forward(p,q)>.12 && visible(p,q)) breakGrip(q,p);
      }
      for (const e of s.enemies) {
        if (e.dead || !close(p,e,2.12) || forward(p,e)<.2 || !visible(p,e)) continue;
        if (e.kind === 'koloss' || e.charge>0) continue;
        // Begleiter schaffen sich gezielt Platz vor dem Lauf.
        if (supportTeam && p.bot && !m.rescueJob && e.kind==='common' && e!==m.target)continue;
        release(e,'shove',p);
        const b = mind(e);
        if(e.shield>0){
          e.shieldOpen=1.2;
          event('shield',e,{cue:'open'});
        }
        const enraged=e.kind==='trauernde' && e.rage>=1 && !b.lunged;
        // Der erste Stoss unterbricht den Anlauf. Kurz darauf kann eine
        // Stosskette die Trauernde nicht mehr auf der Stelle festhalten.
        if (!enraged || !(s.time<b.bracedUntil)) {
          if (enraged) b.bracedUntil=s.time+.82;
          b.stun = e.kind === 'trauernde' ? .13 : 1.24;
          endAttack(e); e.action = 'stun';
          shoveVector(e,bearing(p,e),e.kind === 'trauernde'?2:14);
        }
        damage(e,10,p,'body',direction(bearing(p,e)));
      }
    }

    function canTake(p,item) {
      const k = item.kind;
      // Erst den Menschen die Wahl im Lager lassen, auch wenn die Bots
      // vor ihnen hineingehen. Notversorgung hat weiterhin Vorrang.
      if(p.bot && item.bonus && primary.includes(k) &&
         (!cacheVisited || heroes.some(q=>!q.bot && !q.dead && inWing(q))))return false;
      if (primary.includes(k)) return p.primary !== k || p.stock < (item.stock ?? reserveFor(p,k));
      if (k === 'dual' || k === 'pistol') return !p.dual;
      if (k === 'kit' || k === 'pills') return !p[k];
      // Der Bot holt pro Kiste einmal Nachschub. Menschen können dieselbe
      // Kiste weiter benutzen, auch nach einer Übernahme im Koop.
      if (k === 'ammo') return p.stock < reserveFor(p) &&
        !(supportTeam && p.bot && mind(p).usedAmmo?.has(item));
      if (k === 'pipe' || k === 'molotov') return p.throwable !== k;
      if (k === 'rescue') return heroes.some(a=>a.dead);
      return k === 'turret' && item.user == null;
    }
    function drop(p,kind,ammo){
      const item={id:counter++,kind,...ground(p),yaw:p.yaw,...ammo};
      // Beim schnellen Plündern zuerst die übrigen Funde anbieten. Wer
      // die alte Waffe sofort zurückwill, kann sie weiterhin aufnehmen.
      memory.set(item,{owner:p,until:s.time+2});
      s.items.push(item);
    }
    function take(p,a) {
      if (!canTake(p,a) || !s.items.includes(a)) return;
      const kind = a.kind;
      stopReload(p); cancelAid(p);
      if (primary.includes(kind)) {
        if (p.primary !== kind) drop(p,p.primary,{loaded:p.loaded,stock:p.stock});
        p.loaded = a.loaded ?? weapons[kind].mag;
        p.stock = a.stock ?? reserveFor(p,kind);
        resetRecoil(p);
        p.primary = kind; p.zoom = false; select(p,1);
      } else if (kind === 'dual' || kind === 'pistol') {
        resetRecoil(p);
        p.dual = true; p.side += weapons.pistol.mag;
        select(p,2);
      } else if (kind === 'ammo') {
        p.stock = reserveFor(p);
        if(supportTeam && p.bot)(mind(p).usedAmmo ??= new Set()).add(a);
      } else if (kind === 'pipe' || kind === 'molotov') {
        if (p.throwable) drop(p,p.throwable);
        p.throwable = kind;
      } else if (kind === 'rescue') {
        const ally = heroes.find(q=>q.dead && !q.bot) || heroes.find(q=>q.dead);
        Object.assign(ally,ground(a),{dead:false,down:false,critical:false,bleed:0,hp:45,temp:0,downs:0,death:0});
        cancelAid(ally); resetMotion(ally);
        mind(ally).assist=2; p.revives++;
        select(ally,1); event('revive',ally); say(ally.name+' ist wieder dabei.',p,true,'rescue');
      } else if (kind === 'turret') {
        resetRecoil(p); p.mountYaw=a.yaw;
        a.user = p.id; a.heat = a.heat || 0; p.mounted = a.id;
        const back = offset(a,direction(a.yaw),-.68);
        if (nav.free(back.x,back.z) && visible(p,back)) Object.assign(p,ground(back));
        resetMotion(p);
        p.heat = a.heat; p.overheat = !!a.overheat;
        p.zoom = false; p.yaw = a.yaw; p.pitch = 0;
      } else p[kind] = true;
      if (!['ammo','turret'].includes(kind)) removeItem(a);
      loadout(p);
      event('pickup',p,{weapon:kind});
    }
    function teamReady() {
      return !survival && s.stage===map.tasks.length && !s.defend && (!rescue || rescue.phase==='boarding') &&
        heroes.some(active) && heroes.every(p=>p.dead || active(p) && isInside(p));
    }
    function finish(status) {
      if (s.status !== 'playing' || status==='won' && !teamReady()) return;
      if(sceneRunning())changeScene('cancelled',0,'end');
      if(incidentRunning())changeIncident('done');
      cancelWarning();
      s.status = status;
      if (status==='won' && rescue) {
        rescuePhase('depart');
        const lead=heroes.find(active);
        say(lead.name+': Alle drin! Los!',lead,true,'depart');
      }
      if (status === 'won' && Number.isInteger(exit.doorIndex)) {
        delete s.open[exit.doorIndex]; nav.invalidate(); event('door',exit);
      }
      event(status === 'won' ? 'victory' : 'loss',heroes[0]);
    }
    function taskStart(p) {
      const task = map.tasks[s.stage];
      if (!task || s.defend || survival) return;
      const quiet=task.relay?.mode==='fuse' && relay.done;
      const bypass=task.relay?.mode==='manual' && relay.done;
      s.defend = quiet?4:bypass?5:task.seconds;
      if(task.relay && !relayReady())stopRelay();
      event('task',bypass?station:task,{text:task.label,who:p.id,stage:s.stage,taskKind:task.kind,duration:s.defend});
      const last = finale && s.stage === map.tasks.length-1;
      if(task.relay?.mode==='winch')relay.target=station;
      if(last){
        const plan=pickup.plan;
        rescue.calledAt=s.time;
        director.flank=plan.side;
        horde((level===7?7:9)+difficulty*2,plan.first);
        director.scripted=plan.waves.map(([offset,n,kind,side])=>({
          at:s.time+offset,count:n+difficulty*2,kind,side
        }));
        rescuePhase('defend');
        const warning = {train:'Haltet die Gleise! Dann deckt mich an der Weiche.',
          heli:'Haltet das Dach! Wir müssen die Landezone sichern.',
          gondola:'Haltet die Halle! Die Bremse ist noch angezogen.'};
        say(warning[rescue?.kind] || 'Haltet die Stellung bis zur Rettung!',p,true,'defend');
      } else if(!quiet){
        horde((bypass?8:5)+difficulty*2,task.kind==='vent'?'blaeh':task.kind==='bridge'?'faenger':null);
        say('Das hören sie. Sichert den Zugang!',p,true,'defend');
      }
    }
    function relayReady(){
      if(!station || s.stage!==relay.stage || relay.done)return false;
      const k=station.mode;
      return k==='fuse'||k==='manual'?!s.defend:k==='express'?s.defend>4:s.defend>0;
    }
    function stopRelay(){
      for(const q of heroes)if(mind(q).aid===relay){
        cancelAid(q);q.prompt=q.useKind='';
      }
    }
    function workRelay(p,dt){
      if(!relayReady() || p.hit>0){cancelAid(p);return;}
      const m=mind(p),mode=station.mode;
      if(m.aid!==relay){
        stopReload(p);cancelAid(p);m.aid=relay;
      }
      p.progress=Math.min(1,p.progress+dt/(mode==='winch'?1.8:mode==='fuse'?2:1.2));
      if(p.progress<1)return;
      relay.done=true;relay.target=null;
      stopRelay();
      event('relay',station,{who:p.id,active:true,taskKind:map.tasks[s.stage].kind,stage:s.stage});
      if(mode==='express'){
        s.defend=3;
        horde(4+2*difficulty,'springer',true);
      }else if(mode==='manual')taskStart(p);
    }
    // Die Freigabe und die anrückenden Gruppen haben getrennte Uhren.
    // Eine verzögerte Freigabe verkürzt die eigentliche Anfahrt nie unter 8 s.
    function rescuePhase(phase) {
      rescue.phase=phase;
      rescue.phaseAt=s.time;
      rescue.target=phase==='action' ? pickup.point : phase==='approach' || phase==='boarding' ? exit : null;
      event('rescue',rescue.target || exit,{vehicle:rescue.kind,phase,arrivalAt:rescue.arrivalAt});
    }
    function atControl(p,radius) {
      return active(p) && p.mounted==null && close(p,ground(pickup.point),radius) && visible(p,pickup.point);
    }
    function operate(p,dt) {
      const m=mind(p);
      if (p.hit>0) { cancelAid(p); return; }
      if (m.aid!==rescue) {
        stopReload(p); cancelAid(p);
        m.aid=rescue;
        p.progress=rescue.latched?.5:0;
      }
      const brake=rescue.kind==='gondola';
      p.progress=Math.min(1,p.progress+dt/(brake?3.6:2.4));
      if (brake && !rescue.latched && p.progress>=.5) {
        rescue.latched=true;
        say('Erste Raste! Die Bremse weiter lösen!',p,true,'brake');
      }
    }
    function secureZone(dt) {
      // Nur eine Person vor Ort sichert den Landeplatz. Ein ferner Gegner
      // hinter Deckung oder ein steckengebliebener Nachzügler blockiert ihn nie.
      const guards=heroes.filter(p=>!p.bot && atControl(p,3));
      rescue.contested=guards.length>0 && guards.every(p=>p.hit>0 || s.enemies.some(e=>
        !e.dead && close(p,e,3) && dist(e,pickup.point)<=3 && visible(p,e) &&
        (e.speed>.15 || e.attack>0 || e.victim!=null || dist(e,p)<1.45)));
      if (!guards.length) rescue.progress=0;
      else if (!rescue.contested) rescue.progress=Math.min(1,rescue.progress+dt/7);
    }
    // Vier Sekunden nach der regulären Fahrzeit kann der Antrieb einmal
    // einen Suchtrupp anlocken. Die Warnung erlischt bei einem neuen Notfall.
    let brakeWarning=0;
    function delayedBrake(){
      if(!supportTeam || s.time-rescue.calledAt<map.tasks[s.stage].seconds+4 || brakeWarning<0)return '';
      const clear=!s.boss && !s.alarm && !s.warning && !incidentRunning() &&
        !director.scripted.length && !director.queue.length &&
        heroes.every(p=>active(p) && !p.marked && !p.hit) &&
        !s.enemies.some(e=>!e.dead && (e.kind!=='common' || heroes.some(p=>close(p,e,10))));
      if(!clear){
        if(brakeWarning)brakeWarning=-1;
        return '';
      }
      if(!brakeWarning){
        brakeWarning=s.time+5;
        say('Der Antrieb lockt sie an! Löst die Bremse!',pickup.point,true,'action');
      }
      if(s.time<brakeWarning)return ' · Horde in '+Math.ceil(brakeWarning-s.time)+' s';
      brakeWarning=-1;
      director.flank=-1;
      horde(14+2*difficulty,'faenger');
      return '';
    }
    function rescueTick(dt) {
      const kind=rescue.kind;
      if (rescue.phase==='defend' || rescue.phase==='action') s.defend=Math.max(8,s.defend-dt);
      if (rescue.phase==='defend') {
        const delay=pickup.plan.delay;
        const left=rescue.phaseAt+delay-s.time;
        if (left>1e-6) {
          const hold={train:'Gleise verteidigen',heli:'Dach verteidigen',gondola:'Gondelhalle halten'};
          s.objective=hold[kind]+' · '+Math.ceil(left)+' s';
          return true;
        }
        rescuePhase('action');
        const call={train:'Die Weiche rechts klemmt! Gebt mir Deckung!',
          heli:'Links bei den Lüftern! Haltet den Landekreis frei!',
          gondola:'Links an die Bahnsteigkante! Löst die Bremse!'};
        say(call[kind],heroes.find(active),true,'action');
      }
      if (rescue.phase==='action') {
        if (kind==='heli') secureZone(dt);
        else {
          // Jede Person arbeitet für sich. Niemand reserviert den Hebel bis
          // zur Rückkehr und mehrere Personen können die Zeit nicht addieren.
          rescue.progress=rescue.latched?.5:0;
          for (const p of heroes) if (mind(p).aid===rescue && atControl(p,2)) {
            rescue.progress=Math.max(rescue.progress,p.progress);
          }
        }
        if (rescue.progress<1) {
          if (kind==='heli') {
            const name=rescue.contested?'Landezone umkämpft':pickup.point.label;
            s.objective=name+' · '+Math.ceil((1-rescue.progress)*7)+' s';
          } else {
            const left=Math.ceil((kind==='train'?29:20)+rescue.calledAt-s.time);
            const extra=left>0?(kind==='train'?' · Flanke in ':' · Eilfahrt ')+left+' s':'';
            const warning=kind==='gondola'?delayedBrake():'';
            s.objective=pickup.point.label+(rescue.latched?' · 1/2':extra)+warning;
          }
          return true;
        }
        for (const p of heroes) if (mind(p).aid===rescue) {
          cancelAid(p); p.prompt=p.useKind='';
        }
        // Eine rasch gestellte Weiche sperrt den Nachschub auf Gleis West.
        // Wer die Bremse früh löst, tauscht Zeit gegen eine zusätzliche Flanke.
        if(kind==='train' && s.time-rescue.calledAt<29){
          director.scripted=director.scripted.filter(w=>w.kind!=='blaeh');
          rescue.trackClear=true;
        }
        if(kind==='gondola' && s.time-rescue.calledAt<20){
          rescue.express=true;
          s.defend=Math.max(8,s.defend-7);
          director.flank=-1;
          horde(4+difficulty,'faenger',true);
        }
        rescue.arrivalAt=s.time+s.defend;
        rescuePhase('approach');
        const call={train:'Weiche frei! Die Lok fährt ein.',heli:'Landezone frei! Der Heli setzt zur Landung an.',
          gondola:'Bremse gelöst! Die Gondel kommt.'};
        say(call[kind],heroes.find(active),true,'approach');
      }
      if (rescue.phase==='approach') {
        s.defend=Math.max(0,rescue.arrivalAt-s.time);
        if (s.defend>0) {
          const move={train:'Lok fährt ein',heli:'Heli im Anflug',gondola:'Gondel fährt ein'};
          s.objective=(rescue.trackClear?'Westgleis gesperrt':rescue.express?'Eilfahrt':move[kind])+' · '+Math.ceil(s.defend)+' s';
          return true;
        }
        s.stage=map.tasks.length;
        nav.invalidate();
        rescuePhase('boarding');
        event('door',exit);
        say('Rettung bereit! Zusammen einsteigen!',heroes.find(active),true,'boarding');
      }
      return false;
    }
    function mission(dt) {
      if (survival) {
        s.objective = s.wave ? (s.boss ? 'Koloss abwehren' : s.phase==='Erholung' ? 'Vorräte auffüllen' : 'Stellung halten') : 'Stellung beziehen · '+Math.max(0,Math.ceil(6-s.time))+' s';
        return;
      }
      if (rescue && s.defend && rescue.phase!=='idle' && rescueTick(dt)) return;
      if (s.defend>0) {
        const task = map.tasks[s.stage];
        const mode=task.relay?.mode;
        const needsWinch=mode==='winch' && !relay.done;
        s.defend = Math.max(needsWinch?8:0,s.defend-dt);
        if(needsWinch){
          s.objective='Winde B rechts entriegeln';
          return;
        }
        if(mode==='express' && !relay.done && s.defend<=4){
          stopRelay();
        }
        if (s.defend<=0) {
          s.stage++;
          nav.invalidate();
          event('door',task,{taskKind:task.kind,stage:s.stage-1});
          restAfterSpecial(Math.max(s.time,director.attackEnd));
          if (task.kind === 'vent' && !relay?.done) for (const a of s.projectiles) if (a.kind === 'fire' && a.life > 30) a.life=.8;
          say(finale && s.stage === map.tasks.length ? 'Rettung bereit! Zusammen einsteigen!' : 'Der Weg ist frei!',heroes.find(active),true,'move');
        } else {
          const action = mode==='express'?(relay.done?'Expressfahrt':s.defend>4?'Warten / Express links':'Lift öffnet'):
            mode==='manual' && relay.done?'Notöffnung · Brand':
            mode==='fuse' && relay.done?'Leise entriegeln':task.kind === 'bridge' ? 'Brückenkopf halten' : task.kind === 'lift' ? 'Auf den Lift warten' :
            task.kind === 'vent' ? 'Lüftung sichern' : task.kind === 'radio' ? 'Gleise verteidigen' :
            task.kind === 'signal' ? 'Landefläche sichern' : task.kind === 'gondola' ? 'Gondelhalle halten' : 'Stellung halten';
          s.objective = action+' · '+Math.ceil(s.defend)+' s';
          return;
        }
      }
      const task = map.tasks[s.stage];
      const alive = heroes.filter(p=>!p.dead);
      const arrived = alive.filter(p=>active(p) && isInside(p)).length;
      const choice=task?.relay?.mode;
      s.objective = choice==='manual'?'Abzug oder Notzug':choice==='fuse'?(relay.done?'Marktsperre öffnen':'Marktsperre · Sicherung optional'):
        task ? task.label : (finale ? exit.label : 'Schutzraum erreichen')+' · '+arrived+'/'+alive.length;
    }
    function nextUse(p) {
      if (p.down || p.dead || p.pinned != null) return null;
      if (p.mounted != null) return { label:'MG verlassen', run:()=>dismount(p) };
      const down = heroes.find(q=>q.down && q.pinned==null && close(p,q,2.18) && visible(p,q));
      if (down) return { label:down.name+' aufhelfen', aid:down };
      if (rescue?.phase==='action' && rescue.kind!=='heli' && atControl(p,2)) {
        return { label:pickup.point.label, hold:true };
      }
      if(s.incident?.phase==='warning' && s.incident.kind==='alarm' &&
         close(p,ground(s.incident),2.15) && visible(p,s.incident))
        return {label:'Alarm abschalten',hold:true,sensor:true};
      if(relayReady() && close(p,ground(station),2.15) && visible(p,station))
        return {label:station.label,hold:true,relay:true};
      const task = map.tasks[s.stage];
      if (!survival && !s.defend) {
        if (task && close(p,ground(task),2.7) && visible(p,task)) return { label:task.label, run:()=>taskStart(p) };
        if (!task && isInside(p) && teamReady()) return { label:exit.label, run:()=>finish('won') };
      }
      const door = nearDoor(p,2);
      if (door !== -1) return { label:'Tür öffnen',run:()=>unlock(door,p) };
      let best = Infinity, item;
      for (const a of s.items) {
        if (!close(p,a,2.08) || !canTake(p,a) || !visible(p,a)) continue;
        const recent=mind(a);
        const value = dist(p,a) - forward(p,a)*.87 + (recent?.owner===p && recent.until>s.time?4:0);
        if (value < best) { best=value; item=a; }
      }
      if (item) return { label:weapons[item.kind]?.name || labels[item.kind],loot:true,run:()=>take(p,item) };
      const control=scene?.control;
      if(!p.bot && control && sceneRunning() && close(p,control,2.4) && visible(p,control))
        return {label:control.label,run:()=>changeScene('cancelled',0,'switch')};
      if (rescue?.phase==='action' && rescue.kind==='heli' && atControl(p,3)) {
        return { zone:true,wait:'Im Landekreis bleiben' };
      }
      if (rescue && rescue.phase!=='boarding' && isInside(p)) return { wait:'Einstieg gesperrt' };
      if (!survival && !task && isInside(p)) return { wait: 'Auf das Team warten' };
      return null;
    }
    function allyForKit(p) {
      return heroes.filter(q=>q!==p && active(q) && q.hp < 100 && close(p,q,2.35) && forward(p,q)>.68 && visible(p,q))
        .sort((a,b)=>forward(p,b)-forward(p,a))[0];
    }
    function help(p,q,revive,dt) {
      const m = mind(p);
      if (p.hit>0 || !active(p) || q.dead || q.pinned!=null || q.down!==revive || !close(p,q,2.4) ||
          p!==q && !visible(p,q) || !revive && (!p.kit || q.hp>=100)) {
        cancelAid(p); return;
      }
      const kind = revive ? 'revive' : 'heal';
      if (m.aid!==q || m.aidKind!==kind) {
        stopReload(p); p.zoom=false;
        m.aid=q; m.aidKind=kind; p.progress=0;
      }
      p.aidTarget=q.id;
      p.progress = Math.min(1,p.progress + dt/(revive ? 3.1 : 3.75));
      p.useKind=kind;
      p.prompt = revive ? q.name+' aufhelfen' : q===p ? 'Verband anlegen' : q.name+' versorgen';
      if (p.progress >= 1-1e-8) {
        if (revive) {
          q.down = false; q.bleed = 0; q.hp=1; q.temp=34;
          q.eye=(q.id===3 ? 1.42 : 1.62) - (q.crouch?.48:0);
          mind(q).assist=1.8; p.revives++;
          event('revive',q,{ helper:p.id });
          say(q.name+': Bin wieder auf den Beinen!',q,true,'revived');
        } else {
          q.hp = Math.min(100,q.hp+Math.ceil((100-q.hp)*.85)); q.downs=0; q.temp=0;
          p.kit=false; event('heal',q,{helper:p.id}); select(p,p.bot && !p.stock && !p.loaded?2:1);
          p.prompt=p.useKind=''; p.healTarget=null;
        }
        stopHelpers(q);
      }
    }
    function pills(p) {
      if (!p.pills || health(p)>=100) return;
      p.temp = Math.min(100-p.hp,p.temp+49); p.pills=false;
      event('heal',p,{weapon:'pills'}); select(p,p.bot && !p.stock && !p.loaded?2:1);
    }
    function showUse(p) {
      p.useKind=p.prompt=''; p.healTarget=null;
      const use=nextUse(p);
      if (p.slot===4 && p.kit && !p.down) p.healTarget=allyForKit(p)?.id ?? null;
      if (p.down) p.prompt='Am Boden · Pistole verfügbar';
      else if (use) {
        p.useKind=use.aid?'revive':use.hold?'task':use.zone?'zone':use.wait?'wait':use.loot?'loot':'use';
        p.prompt=use.wait || (use.aid || use.hold?'E halten · ':'E · ')+use.label;
      } else if (p.slot===4) {
        p.useKind='heal';
        p.prompt=p.healTarget!=null?'Feuer · Mich heilen   |   Stoss · Team heilen':'Feuer halten · Mich heilen';
      } else if (p.slot===5 || p.slot===3) p.prompt=p.slot===5?'Feuer · Tabletten nehmen':'Feuer · Werfen';
      return use;
    }
    function movePlayer(p,input,dt) {
      const m=mind(p), prev=m.prev;
      m.prev={...input};
      const pressed = key => input[key] && !prev[key];
      p.yaw = finite(input.yaw,p.yaw)%(Math.PI*2);
      p.pitch = clamp(finite(input.pitch,p.pitch),-1.48,1.48);
      if (p.pinned!=null) { p.prompt='Festgehalten · Hilfe nötig'; return; }
      if (pressed('light')) p.light=!p.light;
      if (input.slot && input.slot!==prev.slot) select(p,input.slot);
      if (pressed('zoom') && p.weapon==='mini' && !m.aidKind) p.zoom=!p.zoom;
      if (p.mounted!=null) {
        const item = s.items.find(a=>a.id===p.mounted);
        p.yaw = item.yaw+clamp(delta(p.yaw,item.yaw),-1.14,1.14);
        p.pitch = clamp(p.pitch,-.45,.55);
      }
      if (!p.down && p.mounted==null) {
        p.crouch=!!input.crouch;
        const f=clamp(finite(input.forward),-1,1), r=clamp(finite(input.right),-1,1);
        const speed=(health(p)<30 ? 2.28 : 4.85)*(p.crouch?.5:p.zoom?.55:1)*(m.aid?.14:1);
        const stride=dt*speed/Math.max(1,Math.hypot(f,r));
        if (pressed('jump') && !p.airborne && !m.aid) { p.vy=6.025; p.airborne=true; }
        walk(p,(f*Math.sin(p.yaw)+r*Math.cos(p.yaw))*stride,(-f*Math.cos(p.yaw)+r*Math.sin(p.yaw))*stride);
      }
      return pressed;
    }
    function player(p,input,pressed,dt) {
      const m=mind(p);
      const use=showUse(p);
      if (input.use && use?.aid) { help(p,use.aid,true,dt); return; }
      if (input.use && use?.hold) {
        if(use.sensor)disarm(p,dt);
        else if(use.relay)workRelay(p,dt);
        else operate(p,dt);
        return;
      }
      if (pressed('use') && use?.run) { cancelAid(p); use.run(); return; }
      if (p.mounted==null && p.slot===4 && (input.fire || input.shove)) {
        const q=input.shove?heroes[p.healTarget]:p;
        if (q) { help(p,q,false,dt); return; }
      }
      cancelAid(p);
      if (input.shove) { bash(p); return; }
      if (input.reload) startReload(p);
      // Einen bereits beim Ziehen der Waffe gehaltenen Abzug einmal auslösen.
      // Loslassen, Waffenwechsel und eine neue Aktion verwerfen die Eingabe.
      if (!input.fire || m.triggerWeapon !== p.weapon) m.triggerUntil = 0;
      if (pressed('fire') && weapons[p.weapon] && !weapons[p.weapon].automatic && m.cooldown > 0 && m.cooldown <= .16) {
        m.triggerUntil = s.time + .18;
        m.triggerWeapon = p.weapon;
      }
      const ready = m.triggerUntil > s.time && m.cooldown <= 0;
      if (input.fire && (pressed('fire') || ready || weapons[p.weapon]?.automatic)) {
        if (ready) m.triggerUntil = 0;
        if (p.slot===3 && p.throwable && p.mounted==null) toss(p);
        else if (p.slot===5 && p.mounted==null) pills(p);
        else fire(p);
      }
    }

    // Wege werden pro Figur kurz gespeichert. Das Nachsteuern und die
    // Abstandskorrektur laufen mit jedem Simulationsschritt.
    function steer(a, goal, speed, dt, radius = .5) {
      const m = mind(a), d = dist(a,goal);
      if (d < radius && visible(a,goal)) return;
      const door=nearDoor(a,1.36);
      if (door>=0) {
        if (a.id<4) unlock(door,a);
        else {
          m.smashing+=dt; a.action='attack'; a.attack=.33;
          if (m.smashing>.85 || a.kind==='koloss') { unlock(door,a); m.smashing=0; m.pathAt=0; }
          return;
        }
      }
      if (m.pathAt <= s.time) {
        m.pathAt = s.time + .22 + random()*.16;
        m.path = nav.next(a,goal);
        if (!m.path) m.pathAt = s.time + 1.24;
      }
      if (!m.path) return;
      const left = dist(a,m.path);
      if (left < .12) { m.pathAt=0; return; }
      const yaw=bearing(a,m.path);
      if (a.id>=4) a.yaw+=clamp(delta(yaw,a.yaw),-dt*8.5,dt*8.5);
      else { m.walkYaw=yaw; m.walkUntil=s.time+.16; }
      const step=Math.min(left,speed*dt);
      let u=0, v=0;
      const group = a.id < 4 ? heroes : s.enemies;
      for (const q of group) {
        if (q===a || q.dead || Math.abs(q.y-a.y)>1.4) continue;
        const x=a.x-q.x, z=a.z-q.z, d2=x*x+z*z;
        if (d2 > .72 || d2 < .000001) continue;
        const sep=Math.sqrt(d2), pressure = (.85-sep)/sep;
        u+=x*pressure; v+=z*pressure;
      }
      const travelled = walk(a, (Math.sin(yaw)+clamp(u,-.74,.74))*step, (-Math.cos(yaw)+clamp(v,-.74,.74))*step);
      if (travelled<step*.2) {
        m.blocked+=dt;
        if (m.blocked>.26) {
          m.pathAt=0; m.blocked=0;
          walk(a,Math.sin(yaw)*step, -Math.cos(yaw)*step);
        }
      } else m.blocked=0;
    }
    // Bei freier Zielwahl nicht quer durch Rücken oder Kopf der eigenen
    // Gruppe feuern. Über eine geduckte Figur hinweg bleibt der Weg frei.
    function screened(p,e,distance){
      const dx=e.x-p.x,dz=e.z-p.z;
      const muzzle=p.y+p.eye;
      return heroes.some(q=>{
        if(q===p || !active(q))return false;
        const x=q.x-p.x,z=q.z-p.z;
        const along=(x*dx+z*dz)/distance;
        if(along<=.15 || along>=distance-.25 || Math.abs(x*dz-z*dx)>.38*distance)return false;
        const height=muzzle+(e.y+1.32-muzzle)*along/distance;
        return height>q.y+.55 && height<q.y+q.eye+.2;
      });
    }
    // Ein Griff bindet genau einen Helfer. Die Aufträge gehören der
    // Simulation und werden vor dem ersten Bot desselben Schrittes verteilt.
    const assignments=new Map();
    const reaction=L4.runRandom(variant?.seed??1,level,'rescue');
    function rescueDistance(p,victim,enemy){
      const distance=dist(p,victim);
      if(close(p,victim,2.15) && visible(p,victim))return distance;
      const shot=dist(p,enemy)<26 && visible(p,enemy) && p.mag>0 && !p.reload && p.slot<=2;
      const path=nav.path(p,victim);
      let length=0,prev=p;
      if(!path.length || dist(path.at(-1),victim)>.55)length=Infinity;
      else for(const a of path){length+=dist(prev,a);prev=a;}
      return shot ? Math.min(length,dist(p,enemy)+1) : length;
    }
    function leaveRescue(job){
      if(!job.helper)return;
      const m=mind(job.helper);
      m.rescueJob=null;m.pathAt=0;m.path=null;m.botAt=0;
      job.helper=null;
    }
    function coordinateRescues(){
      if(!assignments.size && !heroes.some(p=>p.pinned!=null))return;
      const free=heroes.filter(active),bots=free.filter(p=>p.bot);
      for(const [victim,job] of assignments){
        if(victim.pinned===job.enemy.id && job.enemy.victim===victim.id && !job.enemy.dead)continue;
        leaveRescue(job);assignments.delete(victim);
      }
      for(const victim of heroes){
        if(victim.pinned==null || assignments.has(victim))continue;
        const enemy=s.enemies.find(e=>e.id===victim.pinned && !e.dead && e.victim===victim.id);
        if(!enemy)continue;
        const aiming=bots.filter(p=>{
          const m=mind(p);
          return m.target===enemy && m.aligned>0 && !p.reload && visible(p,enemy);
        });
        assignments.set(victim,{enemy,victim,aiming,retry:0});
      }
      const tasks=[];
      for(const job of assignments.values()){
        const {victim,enemy,helper}=job;
        if(helper){
          const sight=visible(helper,enemy) || visible(helper,victim);
          let valid=bots.includes(helper) && !(job.sight && !sight);
          if(valid && s.time>=job.check){
            const left=rescueDistance(helper,victim,enemy);
            valid=Number.isFinite(left) && (left<job.left-.18 || enemy.hp<job.hp);
            job.check=s.time+.6;job.left=left;job.hp=enemy.hp;
          }
          if(valid){
            job.sight=sight;
            if(free.length===1)job.readyAt=s.time;
            continue;
          }
          job.previous=helper;job.retry=0;
          leaveRescue(job);
        }
        if(s.time<job.retry)continue;
        const choices=bots.filter(p=>!mind(p).rescueJob).map(p=>({
          p,d:rescueDistance(p,victim,enemy)
        })).filter(q=>Number.isFinite(q.d));
        choices.sort((a,b)=>Number(a.p===job.previous)-Number(b.p===job.previous) || a.d-b.d);
        tasks.push({job,choices});
      }
      // Bei zwei Opfern zuerst den Auftrag mit weniger möglichen Helfern
      // besetzen. Ein verlorener Weg wird spätestens nach 0,6 s neu geprüft.
      tasks.sort((a,b)=>a.choices.length-b.choices.length || a.choices[0]?.d-b.choices[0]?.d);
      for(const {job,choices} of tasks){
        const best=choices.find(q=>!mind(q.p).rescueJob);
        if(!best){job.retry=s.time+.15;continue;}
        const p=best.p,m=mind(p),{enemy,victim}=job;
        const quick=balanceRound<1 || !difficulty || free.length===1;
        job.readyAt=s.time+(quick?0:.18+reaction()*.12);
        job.helper=p;job.left=best.d;job.hp=enemy.hp;job.check=s.time+.6;
        job.sight=visible(p,enemy) || visible(p,victim);
        m.rescueJob=job;m.botAt=0;m.pathAt=0;m.path=null;
        event('responder',p,{target:victim.id,source:enemy.id,readyAt:job.readyAt});
      }
    }
    function coverShot(p,e){
      if(e.victim==null || !variant || balanceRound<.5)return true;
      const job=assignments.get(heroes[e.victim]);
      return job?.helper===p || job?.aiming.includes(p) && mind(p).target===e;
    }
    // Eine Hörprobe merkt sich nur den Ort zum Zeitpunkt des Geräuschs.
    // Um die Ecke oder hinter dem Rücken liefert sie keine Feuerfreigabe.
    function closestThreat(p) {
      const m=mind(p);
      let target=null, best=Infinity, sound=null, loudest=0;
      for (const e of s.enemies) {
        if (e.dead || e.kind==='trauernde' && e.rage<1 || !coverShot(p,e)) continue;
        const d=dist(p,e), b=mind(e);
        if (d>26) continue;
        const near=d<2.45;
        const inView=forward(p,e)>(d<6?.24:.52);
        const warning=b.warnAt>s.time-.65;
        const audible=warning ? 19 : e.attack>0 ? 11 : e.speed>2.1 ? 9.6 : e.speed>.2 ? 3.4 : 0;
        if (!near && !inView && audible<d) continue;
        const seen=clearSight(p,e);
        const volume=audible*(seen?1:.42)-d;
        if (volume>loudest) {
          loudest=volume;
          sound=point(e);
        }
        if (!seen || !near && !inView || !b.alert && d>8) continue;
        if(e.kind==='common' && d>3.8 && screened(p,e,d))continue;
        const emergency=e.victim!=null;
        // Bei einem gewöhnlichen Fernziel deckt ein Schütze diesen Sektor.
        // Die anderen suchen weitere Gefahren. Sobald der erste nachlädt,
        // die Sicht verliert oder ein Gegner herankommt, dürfen alle helfen.
        if(e.kind==='common' && d>5.5 && heroes.some(q=>q!==p && q.bot && active(q) &&
          mind(q).target===e && !q.reload && q.mag && q.aidTarget==null && visible(q,e)))continue;
        const bias=emergency?-60:near?-8:e.kind==='common'?0:e.kind==='koloss'?-2:-4;
        const commitment=m.target===e ? (s.time<m.holdUntil?6:1.8) : 0;
        const score=d+bias-commitment;
        if (score<best) { target=e; best=score; }
      }
      if (sound) { m.sound=sound; m.listenUntil=s.time+.88; }
      return target;
    }
    function face(p,yaw,pitch,dt,urgent=false) {
      const turn=dt*(urgent?5.05:3.5);
      p.yaw+=clamp(delta(yaw,p.yaw),-turn,turn);
      p.pitch+=clamp(pitch-p.pitch,-turn*.75,turn*.75);
    }
    function tend(p,dt,safe) {
      const m=mind(p);
      if(m.aidKind==='heal'){
        // Der engere Radius gilt nur für den Beginn. Danach prüft help
        // denselben Kontakt und dieselbe Sicht wie beim manuellen Verband.
        if(safe){
          help(p,m.aid,false,dt);
          if(m.aid || !p.kit)return true;
        }else cancelAid(p);
      }
      if(!safe || !p.kit || m.treatAfter>s.time){
        m.patient=null;return false;
      }
      // Erst anhalten und den Verbandskasten ziehen, wenn der Patient
      // stehen bleibt. Eine zweite helfende Person bleibt in Deckung.
      // Das letzte unbenutzte Set für kritische Verletzungen behalten.
      // Bei zwei Stürzen hat der Verband Vorrang vor der Schmerztablette.
      const lastKit=supportTeam && !heroes.some(q=>q!==p && !q.dead && q.kit);
      const patient=heroes.filter(q=>active(q) && health(q)<(lastKit && !q.critical?26:40) &&
        (q===p || q.speed<.35 && close(p,q,4.5) && visible(p,q)) &&
        !heroes.some(a=>a!==p && mind(a).aid===q)).sort((a,b)=>health(a)-health(b)+(supportTeam?30*(Number(b.critical)-Number(a.critical)):0))[0];
      if(m.patient!==patient){
        m.patient=patient;
        m.readyAt=s.time+.24;
      }
      if(!patient || s.time<m.readyAt || !close(p,patient,2.15))return false;
      // Vor dem Wegstecken der Waffe den Nahbereich beider Personen noch
      // einmal prüfen. Die normale Zielwahl kann bis zu 250 ms alt sein.
      if(s.enemies.some(e=>!e.dead && mind(e).alert &&
        (dist(p,e)<8.5 || dist(patient,e)<7) &&
        (visible(p,e) || mind(e).warnAt>s.time-.65)))return false;
      select(p,4);
      help(p,patient,false,dt);
      return true;
    }
    function bot(p,dt) {
      const m=mind(p);
      if (p.pinned!=null) return;
      const team = heroes.filter(q=>q!==p && !q.dead);
      const leader = team.find(q=>!q.bot && active(q)) || team.find(q=>!q.bot) || team.find(active);
      const job=m.rescueJob;
      const pinned = variant && balanceRound>=.5 ?
        (job && job.victim.pinned===job.enemy.id ? job.victim : null) : team.find(q=>q.pinned!=null);
      const canShove=!job || s.time>=job.readyAt;
      const down = team.find(q=>q.down && q.pinned==null);
      if (s.time>=m.botAt || pinned && m.distress!==pinned.id) {
        m.distress=pinned?.id;
        m.botAt=s.time+.13+random()*.12;
        const enemy=pinned && job && dist(p,job.enemy)<26 && visible(p,job.enemy)?
          job.enemy:closestThreat(p);
        if (m.target!==enemy) {
          m.focus=s.time+(enemy?.victim!=null?.1:.27+random()*.21);
          // Beim Sektorwechsel braucht auch der Stoss eine Reaktion.
          // Für einen entfernten Läufer zuerst die Bewegung einschätzen.
          m.shoveAt=s.time;
          if(enemy?.kind==='common'){
            m.shoveAt+=.2;
            m.focus+=clamp((dist(p,enemy)-3)*.045,0,.29);
            // Im Gedränge muss der Lauf erst vom letzten Gegner zum
            // nächsten wandern. Der erste freie Schuss bleibt schnell.
            if(supportTeam && !pinned && !enemy.gear && m.target)
              m.focus+=.52+.24*clamp((dist(p,enemy)-3)/4,0,1);
          }
          if(measuredBots && enemy && !grabber(enemy) && enemy.victim==null && !pinned){
            const moving=clamp(p.speed/4,0,1);
            m.focus+=0.52*clamp(dist(p,enemy)/4,0,1)*(.5+.5*moving);
          }
          m.holdUntil=s.time+.54;
          m.aligned=0; m.target=enemy;
          m.track=null;
          const turn=enemy ? Math.abs(delta(bearing(p,enemy),p.yaw)) : 0;
          m.steadyAt=s.time+.45+Math.min(.38,turn*.22);
          if (enemy && enemy.kind!=='common' && mind(enemy).notice==null) {
            mind(enemy).notice=s.time;
            say(names[p.id]+': '+types[enemy.kind].name+'!',p,false,'warning',enemy.kind);
          }
        }
      }
      const target=m.target && !m.target.dead && !(m.target.kind==='trauernde' && m.target.rage<1) &&
        coverShot(p,m.target) && visible(p,m.target) ? m.target : null;
      const danger=target ? dist(p,target) : Infinity;
      if (!p.down) {
        const rescuers=heroes.filter(q=>active(q) && q.bot && !mind(q).rescueJob);
        const responder = down && (rescuers.find(q=>mind(q).aid===down) ||
          rescuers.sort((a,b)=>dist(a,down)-dist(b,down))[0]);
        const treating=team.find(q=>mind(q).aid===p && mind(q).aidKind==='heal');
        const safe=!pinned && !assignments.size && !down && danger>7 && m.hurtAt<s.time-1.2;
        if(tend(p,dt,safe && !treating))return;
        if(p.slot>2)select(p,!p.stock && !p.loaded?2:1);
        if (pinned && close(p,pinned,2) && visible(p,pinned) &&
            (!job || canShove && !m.shove || target!==job.enemy)) {
          face(p,bearing(p,pinned),0,dt,true);
          if (canShove && forward(p,pinned)>.47) bash(p);
          return;
        }
        if (!pinned && p===responder && close(p,down,1.9) && visible(p,down) && (danger>1.65 || m.aid)) {
          face(p,bearing(p,down),-.48,dt,true);
          help(p,down,true,dt); return;
        }
        if(safe && p.pills && (!p.kit || supportTeam && !p.critical && !m.patient) && health(p)<30)pills(p);
        cancelAid(p);
        if (p.slot===1 && !p.stock && !p.loaded) select(p,2);
        if (p.slot===2 && (p.stock || p.loaded)) select(p,1);
        if (danger>3 && !job) {
          const supply = s.items.find(a=>close(p,a,1.52) && visible(p,a) && canTake(p,a) &&
            ((a.kind==='ammo' && (!supportTeam || p.stock<=reserveFor(p)*.5)) || a.kind==='rescue' ||
              a.kind==='kit' && !p.kit && (!supportTeam || health(p)<30 ||
                !team.some(q=>!q.bot && !q.kit && dist(q,a)<4.5)) || a.kind==='pills' && health(p)<55 ||
              ['m16','auto','mini'].includes(a.kind) && ['uzi','pump'].includes(p.primary) &&
              (!supportTeam || a.kind!=='mini' || !p.stock) && !humanPlayers().some(q=>dist(q,a)<3)));
          if (supply) take(p,supply);
        }
        let goal=null, gap=1.02;
        if (pinned) goal=pinned;
        else if (p===responder) goal=down;
        else if (safe && (treating || m.patient)) {
          if(!treating && m.patient!==p)goal=m.patient;
          gap=1.46;
        }
        else if (leader) {
          if (!survival && isInside(leader) && s.stage===map.tasks.length) {
            goal={x:exit.x+[-1.25,1.25,-1.25,1.25][p.id], z:exit.z+(p.id<2?-.9:.9)};
            gap=.62;
          } else {
            const tight = s.intensity>.54;
            const side = [-1.42,1.42,-.78,.78][p.id] * (tight ? 1.52 : 1);
            const back = p.id<2 ? 1.35 : 2.43;
            const x=leader.x+Math.cos(leader.yaw)*side-Math.sin(leader.yaw)*back;
            const z=leader.z+Math.sin(leader.yaw)*side+Math.cos(leader.yaw)*back;
            goal=nav.free(x,z) && visible(leader,{x,z}) ? {x,z} : leader;
            if (goal===leader) gap=1.5;
            if (!target && !p.stock) goal=s.items.find(a=>a.kind==='ammo' && dist(a,p)<6 && canTake(p,a) && visible(p,a)) || goal;
          }
        }
        if (!job && (!leader || leader.dead || heroes.some(q=>!q.bot && q.dead))) {
          const rescue=s.items.find(a=>a.kind==='rescue');
          if (rescue && (!humanPlayers().length || dist(rescue,p)<17)) {
            goal=rescue;
            if (close(p,rescue,1.65) && visible(p,rescue)) take(p,rescue);
          }
        }
        const avoiding=balanceRound>=3 && variant && avoidThreat(p,dt,goal);
        if (goal && !avoiding) {
          const speed = health(p)<30 ? 3.45 : dist(goal,p)>5 ? 5.65 : 4.5;
          steer(p,goal,speed,dt,gap);
        }
      }
      if (target) {
        const regular=supportTeam && target.kind==='common' && !target.gear && !job;
        const urgent=m.urgent=target.victim!=null || danger<(regular?1.65:2.45);
        // Auch ein schneller Angriff mit wenig Zeit bis zum Kontakt zählt
        // als Nahgefahr. Hier weiter zügig aus der Bewegung feuern.
        const closeRange=Math.max(6,types[target.kind].speed*1.4);
        m.farAim=clamp((danger-closeRange)/5,0,1);
        // Das Auge korrigiert in kurzen Abständen. Eine abrupte Richtungs-
        // änderung des Ziels wirkt sich auch nach dem Anvisieren aus.
        // Erst nach einem selbst abgefangenen Treffer auf die offen
        // sichtbaren Beine wechseln. Seitlich bleibt die Körpermitte frei.
        const legs=target===m.knownShield && shieldRaised(target) && shieldFaces(target,p);
        if (urgent || legs || !m.track || legs!==m.legs || s.time>=m.nextTrack) {
          m.legs=legs;
          const rest=target.habit && L4.habitPose(target,s.time);
          m.track=rest?offset(point(target,rest.eye-.13),direction(target.yaw),rest.lean*.58):
            point(target,legs?.23:types[target.kind].height*(p.id===2?.76:.69));
          if(legs){
            m.track.x+=Math.cos(target.yaw)*.12;
            m.track.z+=Math.sin(target.yaw)*.12;
          }
          m.nextTrack=s.time+(regular?.225:.115)+m.farAim*.145;
        }
        const yaw=bearing(p,m.track), pitch=Math.atan2(m.track.y-p.y-p.eye,Math.max(.01,dist(p,m.track)));
        face(p,yaw,pitch,dt,urgent);
        m.lastSeen=point(target);m.searchUntil=s.time+.66;
        const aim=aimAngles(p);
        const error=Math.hypot(delta(yaw,aim.yaw),aim.pitch-pitch);
        const tolerance=clamp(.32/Math.max(1,danger),.032,.19);
        m.aligned=error<tolerance?m.aligned+dt:0;
        const rescueShot=target.victim!=null && variant && balanceRound>=.5;
        if (danger<1.6 && target.kind!=='koloss' && forward(p,target)>.65 && s.time>=m.shoveAt &&
            (target.kind!=='common' || !(s.time<m.nextDefence)) &&
            (!rescueShot || canShove && job?.enemy===target))bash(p);
        // Über Kimme und Korn erst nach dem Abbremsen bzw. einer kurzen
        // Zielruhe abdrücken. Bei einem Griff oder nahen Feind sofort helfen.
        const steady=danger<=closeRange || s.time>=m.steadyAt || p.speed<1;
        const ready=urgent || steady && (!weapons[p.weapon]?.automatic || !(m.restUntil>s.time));
        const reacted=!rescueShot || !job || canShove || job.aiming.includes(p);
        // Nach einem Treffer erst den Lauf stabilisieren. Ein Stoss und
        // der Schuss zur Befreiung eines Teammitglieds bleiben möglich.
        const recovering=supportTeam && !job && !rescueShot && (s.time<m.recoverAt || regular && m.shove>0);
        const outOfReach=supportTeam && p.down && !rescueShot && danger>6;
        if (ready && !recovering && !outOfReach && reacted && s.time>=m.focus && m.aligned>(urgent?.05:.125) && visible(p,target)) fire(p);
      } else {
        m.aligned=0;
        const attention=pinned || (s.time<m.listenUntil && m.sound) || (s.time<m.searchUntil && m.lastSeen);
        if (attention) face(p,bearing(p,attention),0,dt,!!pinned);
        else if (s.time<m.walkUntil) face(p,m.walkYaw,0,dt);
        if (p.mag < weapons[p.weapon]?.mag*.72) startReload(p);
      }
    }

    function controlHero(p,dt,input) {
      const m = mind(p);
      p.useKind=''; p.healTarget=null;
      if (p.dead) { p.death+=dt; p.prompt='Gefallen · Schutzkammer nötig'; return; }
      p.prompt='';
      for (const k of ['flash','attack','hit','shove']) countdown(p,k,dt);
      for (const k of ['cooldown','shove','assist']) countdown(m,k,dt);
      if (p.down) {
        p.bleed-=dt*3.8;
        if (p.bleed <= 0) { fall(p); return; }
      } else p.temp = Math.max(0,p.temp-dt*.245);
      p.critical = p.downs>=2 && !p.down;
      p.eye=p.down || p.pinned!=null ? .62 : (p.id===3 ? 1.42 : 1.62) - (p.crouch?.48:0);
      reloading(p,dt);
      if (p.mounted==null) {
        impulse(p,dt);
        displace(p,dt);
      }
      if (p.bot) bot(p,dt);
      else return movePlayer(p,input,dt);
    }
    function heroTick(p,dt,input) {
      input ||= {};
      const x=p.x, z=p.z, pressed=controlHero(p,dt,input);
      vertical(p,dt);
      if (p.dead) return;
      if (pressed) player(p,input,pressed,dt);
      if (mind(p).aidKind && !p.useKind) cancelAid(p);
      relax(p,dt);
      p.speed=Math.min(9,Math.hypot(p.x-x,p.z-z)/dt);
      loadout(p);
    }
    function chooseTarget(e) {
      let best=Infinity, pick=null;
      for (const p of heroes) {
        if (p.dead) continue;
        const d = dist(e,p), sees = visible(e,p);
        const value = d + (p.down ? 10 : p.pinned!=null ? 15 : 0) - (p.marked && e.kind==='common' ? 12 : 0) +
          (sees ? 0 : 6) - (e.target===p.id?1.75:0);
        if (value<best) { pick=p; best=value; }
      }
      return pick;
    }
    function warn(e,cue) {
      // Der neue Atemlaut vor dem gewöhnlichen Schlag ist für Menschen
      // bestimmt. Er ändert weder die Hörweite der Bots noch den Zufallsstrom.
      if (!(cue==='wind' && e.kind==='common' && e.attackKind==='melee')) mind(e).warnAt=s.time;
      const enemy=e.shield>0?'shield':e.kind;
      event('warn',e,cue==='wind'?{enemy,cue,attackKind:e.attackKind,duration:e.windDuration}:
        {enemy,cue});
    }
    function burst(e,mode) {
      const radius=mode==='spray'?5.5:4.3;
      mark(e,radius);
      event('burst',e,{mode,radius});
    }
    function endAttack(e){
      if(e.attackKind==='lob' && mind(e).preview){
        mind(e).preview.life=0;mind(e).preview=null;
      }
      if(e.charge)e.charge=0;
      e.wind=e.windAt=e.windDuration=e.attack=0;
      e.attackKind=null;
      if(e.leap){
        e.leap=0;
        e.y=map.floor(e.x,e.z);
      }
    }
    function provoke(e,person,amount){
      if(e.rage>=1 || e.dead)return;
      const m=mind(e);
      if(person && active(person))e.target=person.id;
      e.rage=Math.min(1,e.rage+amount);
      if(e.rage<1)return;
      const target=heroes[e.target];
      if(!target || !active(target))e.target=heroes.find(active)?.id ?? null;
      e.rageAt=s.time;
      m.alert=true;m.lunged=false;m.pathAt=0;m.path=null;m.stuck=0;
      m.voice=Math.max(m.voice,3);
      e.action='hunt';
      warn(e,'rage');
    }
    function settle(e){
      endAttack(e);
      e.rage=0;e.rageAt=null;e.target=null;e.action='idle';
      const m=mind(e);
      m.alert=false;m.notice=null;m.path=null;m.restUntil=s.time+2;
    }
    function unrest(e,dt){
      const m=mind(e);
      e.action='idle';
      if(s.time<m.restUntil)return;
      let source=null,highest=0;
      for(const q of heroes){
        if(!active(q))continue;
        const r=dist(e,q);
        // Beim ersten Betreten der Hörweite einen Ruf vorziehen. So kann
        // man sich noch an der Abzweigung für den längeren Weg entscheiden.
        if(!m.heard && r<17){
          m.heard=true;
          if(!(m.warnAt>s.time-1))m.voice=Math.min(m.voice,.18);
        }
        if(r>14 || !visible(e,q))continue;
        const beam=q.light && forward(q,e)>.93 &&
          Math.abs(q.pitch-Math.atan2(e.y+.8-q.y-q.eye,r))<.57;
        const near=r<2.6?1.25:r<5?(q.crouch?.09:.33):0;
        const stimulus=near+(beam?.43:0);
        if(stimulus>highest){source=q;highest=stimulus;}
      }
      if(source)provoke(e,source,dt*highest);
      else e.rage=Math.max(0,e.rage-dt*.16);
      if(e.rage<1 && m.voice<=0){warn(e,'call');m.voice=4.3-e.rage*3;}
    }
    function grab(e,p) {
      if (!active(p) || mind(p).assist > 0) return;
      // Ein Springer kniet dem Opfer gegenüber. Bei einem Volltreffer
      // Platz für die Kamera lassen, ohne durch ein Hindernis zu versetzen.
      if(e.kind==='springer' && dist(e,p)<.55){
        const from=mind(e).jumpFrom||e, yaw=bearing(p,from);
        const knee=ground(offset(p,direction(yaw),.55));
        if(nav.free(knee.x,knee.z,.32)&&Math.abs(knee.y-p.y)<.38&&visible(p,knee)){
          Object.assign(e,knee);e.yaw=bearing(e,p);
        }
      }
      e.action='grab'; e.victim=p.id; e.attack=.4;
      resetRecoil(p);
      p.pinned=e.id;
      cancelAid(p); stopHelpers(p); dismount(p); stopReload(p);
      p.zoom=false;
      mind(e).cooldown=.54;
      event('grab',e,{enemy:e.kind,target:p.id});
      say(p.name+' befreien!',p,true,'grab',e.kind);
    }
    function windUp(e,kind) {
      const duration=attackTimes[kind==='melee' && e.kind==='koloss'?'smash':kind];
      e.wind=e.windDuration=duration; e.windAt=s.time;
      e.attackKind=kind; e.action='wind'; e.attack=0;
      if(e.shield>0)e.shieldOpen=.8;
      if(kind==='lunge')mind(e).stride=clamp(dist(e,heroes[e.target])-.76,0,1.82);
      warn(e,'wind');
    }
    function launch(e,p,kind) {
      const m=mind(e), d=dist(e,p);
      e.action='attack'; e.attack=.42;
      m.cooldown=.98+random()*.39;
      if(kind==='charge'){
        if(newAttackBlocked(e))return finishCharge(e,false);
        m.chargeY=e.y;m.rammed=new Set();
        e.charge=1;e.action='charge';m.special=9;
        event('charge',e,{cue:'run'});
      }else if(kind==='lob'){
        throwCanister(e);
      }else if (kind==='melee' || kind==='lunge') {
        const lunge=kind==='lunge';
        if(lunge){m.lunged=true;e.attack=.68;}
        const arc=bearing(e,p)-e.yaw;
        const inLine=!lunge || d<.42 || Math.cos(arc)>.48 && Math.abs(Math.sin(arc)*d)<.78;
        const range=lunge?1.63:e.kind==='koloss'?2.65:1.77;
        const contact=inLine && close(e,p,range) && Math.abs(p.y-e.y)<(lunge?1.35:1.6) && visible(e,p);
        // Auch die höchste Skalierung lässt bei voller Gesundheit eine
        // Reaktion nach dem ersten Ausfall zu. Folgeschläge bleiben regulär.
        const landed=contact && hurt(p,lunge?58:types[e.kind].damage,e,lunge?94:Infinity);
        if (landed && e.kind==='koloss') shoveVector(p,bearing(e,p),22);
        event('strike',e,{enemy:e.kind,attackKind:kind,target:p.id,landed});
      } else if (kind==='leap') {
        m.jumpFrom=point(e); m.jumpTo=point(p); e.leap=.001;
        m.special=4; e.action='leap';
      } else if (kind==='pull') {
        if (d<16 && visible(e,p)) grab(e,p);
        m.special=5;
      } else if (kind==='spray') {
        burst(e,'spray'); m.special=8;
      } else if (kind==='rock') {
        const flight = clamp(d/13,.45,1.5);
        e.action='throw';
        projectile('rock',point(e,2),e,flight+.6,.32,{
          vx:(p.x-e.x)/flight, vz:(p.z-e.z)/flight, vy:(p.y+.91-e.y-2)/flight+7*flight
        });
        event('throw',e,{weapon:'rock'}); m.special=5.2;
      }
    }
    // Keine zusätzliche Gruppe. Der Einstieg und die Garderobe sind vom
    // Kampfzufall und von den Verstecken des Hinterhalts unabhängig.
    const propAt=new Map(map.props.filter(q=>q.index>=0).map(q=>[q.index,q]));
    function streetLife(){
      if(!variant)return;
      const roll=L4.runRandom(rootSeed,level,'streetLife');
      const taken=[];
      for(const e of s.enemies){
        const m=mind(e);
        if(e.kind!=='common' || m.alert || m.waiting || e.gear)continue;
        const start=point(e),zone=map.zoneAt(e.x,e.z);
        if(zone.rise || dist(e,map.start)<10 || dist(e,exit)<5)continue;
        let best=Infinity,plan;
        for(let i=0;i<map.blocks.length;i++){
          const b=map.blocks[i],q=propAt.get(i);
          if(s.open[i] || b.safe || b.gate!=null || b.scene || b.h<1.36 ||
             Math.abs(e.y-b.y)>.18 || wallDistance(e,b)>4.8)continue;
          const vehicle=q?.kind==='car';
          if(!vehicle && !b.door && !(b.mat==='glass' || !q && (b.w<.46||b.d<.46)))continue;
          const x=clamp(e.x,b.x-b.w/2,b.x+b.w/2),z=clamp(e.z,b.z-b.d/2,b.z+b.d/2);
          if((e.x!==x)===(e.z!==z))continue; // Keine schrägen Ecken.
          if(vehicle && Math.abs(q.angle)>.23)continue;
          const yaw=bearing(e,{x,z}),gap=vehicle?.55:.49;
          const a=offset({x,y:e.y,z},direction(yaw),-gap);
          const d=dist(a,e),score=d-(b.door?4:vehicle?1.5:0);
          if(score>=best || map.zoneAt(a.x,a.z)!==zone ||
              taken.some(k=>dist(k,a)<1.2) || map.tasks.some(k=>dist(k,a)<2))continue;
          const hit=nav.ray(point(a,1.24),direction(yaw),.72);
          if(hit?.index!==i || !clearWay(e,a))continue;
          plan={...a,yaw,index:i,kind:b.door?'knock':'lean',start};
          best=score;
        }
        if(plan?.kind!=='knock' && roll()>.6)continue;
        if(!plan){
          const yaw=e.yaw,kind=roll()<.53?'sit':'search';
          if(!clearWay(e,offset(e,direction(yaw),.87)))continue;
          plan={...start,yaw,kind,start};
        }
        m.habit=plan;
        taken.push(plan);
      }
    }
    function clearWay(a,b){
      const n=Math.max(1,Math.ceil(dist(a,b)/.18));
      for(let i=1;i<=n;i++){
        const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n;
        if(!nav.free(x,z,.335) || Math.abs(map.floor(x,z)-a.y)>.14)return false;
      }
      return true;
    }
    function startHunting(e,m){
      m.habit=null;
      if(!e.habit)return false;
      if(e.wakeAt==null){
        e.wakeAt=s.time;
        event('habit',e,{cue:'rise'});
      }
      const pose=L4.habitPose(e,s.time);
      if(!pose || pose.weight<=0){
        delete e.habit;delete e.habitAt;delete e.wakeAt;delete e.eye;
        return false;
      }
      e.eye=pose.eye;e.action='rise';
      return true;
    }
    function restInPlace(e,m,d,dt){
      const a=m.habit;
      if(!a || m.alert)return false;
      if(e.kind!=='common' || e.gear || a.index!=null && s.open[a.index] ||
          !a.begun && dist(e,a.start)>.01 || a.begun && dist(e,a)>5){
        if(e.habit){m.alert=true;return startHunting(e,m);}
        m.habit=null;return false;
      }
      a.begun=true;
      if(dist(e,a)>.035){
        if(e.habit){m.alert=true;return startHunting(e,m);}
        e.action='walk';e.yaw=bearing(e,a);
        const speed=Math.min(.66*dt,dist(e,a));
        if(walk(e,Math.sin(e.yaw)*speed,-Math.cos(e.yaw)*speed)<speed*.4)m.habit=null;
        return true;
      }
      e.yaw=a.yaw;e.action='idle';
      if(!e.habit){
        e.habit=a.kind;e.habitAt=s.time;m.beat=-1;
      }
      const pose=L4.habitPose(e,s.time);
      e.eye=pose.eye;
      if(m.beat!==pose.beat){
        m.beat=pose.beat;
        if(pose.beat>=0 && d<21)event('habit',e,{cue:e.habit});
      }
      return true;
    }
    function tryVault(e,goal) {
      if (e.kind==='koloss' || e.kind==='blaeh' || dist(e,goal)<2.7) return false;
      const m=mind(e), dir=direction(bearing(e,goal));
      const low=nav.ray(point(e,.68),dir,1.08);
      if (!low?.block.low || low.block.h>1.35 || nav.ray(point(e,1.6),dir,2.8)) return false;
      for (let r=1.1;r<=3.1;r+=.2) {
        const land=offset(e,dir,r);
        if (wallDistance(land,low.block)<.37 || (land.x-low.x)*dir.x+(land.z-low.z)*dir.z<.5) continue;
        if (!nav.free(land.x,land.z) || Math.abs(map.floor(land.x,land.z)-e.y)>.4) continue;
        if (low.block.mat==='glass' && low.block.weak) unlock(low.index,e);
        m.jumpFrom=point(e); m.jumpTo=ground(land); e.climb=.001;
        if(e.kind==='common')event('habit',e,{cue:propAt.get(low.index)?.kind==='sill'?'drop':'vault'});
        e.action='climb'; return true;
      }
      return false;
    }
    function airborne(e,dt) {
      const m=mind(e), key=e.leap?'leap':'climb';
      const t = e[key] = Math.min(1,e[key]+dt/(e.leap?.55:.76));
      const a=m.jumpFrom,b=m.jumpTo;
      const x=a.x+(b.x-a.x)*t, z=a.z+(b.z-a.z)*t;
      if (e.leap) walk(e,x-e.x,z-e.z);
      else { e.x=x; e.z=z; }
      e.y=a.y+(b.y-a.y)*t+Math.sin(t*Math.PI)*(e.leap?1.16:1.36);
      if (t>=1) {
        e.y=map.floor(e.x,e.z);
        if (e.leap) {
          const p=heroes[e.target];
          if (p && close(e,p,1.7) && visible(e,p)) grab(e,p);
        }
        e[key]=0;
      }
    }

    function infected(e,dt) {
      const m=mind(e);
      if(m.waiting){e.action='idle';return;}
      for (const k of ['hit','attack']) countdown(e,k,dt);
      for (const k of ['stun','slow','cooldown','special','voice','idle','lock']) countdown(m,k,dt);
      if(e.slow>0)e.slow=m.slow;
      if(e.shieldOpen>0)countdown(e,'shieldOpen',dt);
      if(e.kind==='rammer'){
        e.stun=m.stun;
        if(e.charge>0){driveCharge(e,dt);return;}
      }
      if (e.leap || e.climb) { airborne(e,dt); return; }
      if(e.attackKind && !e.attack && !e.wind){
        endAttack(e);
        if(e.action==='attack' || e.action==='throw')e.action='hunt';
      }
      impulse(e,dt);
      if(m.alert && (m.habit || e.habit) && startHunting(e,m))return;
      if (m.stun>0) { e.action='stun'; endAttack(e); return; }
      if (e.victim!=null) {
        const p=heroes[e.victim];
        if (p.dead || p.pinned!==e.id || !visible(e,p)) { release(e); return; }
        e.yaw=bearing(e,p); e.action='grab';
        if (e.kind==='faenger' && dist(e,p)>1.1) {
          walk(p,-Math.sin(e.yaw)*dt*2.6,Math.cos(e.yaw)*dt*2.6);
        }
        if (m.cooldown<=0) { hurt(p,types[e.kind].damage,e); m.cooldown=.83; e.attack=.42; }
        return;
      }
      const mourner=e.kind==='trauernde';
      if(mourner && e.rage<1){
        unrest(e,dt);
        if(e.rage<1)return;
      }
      let p=heroes[e.target];
      if(mourner){
        if(!p || !active(p))return settle(e);
        m.alert=true;
        if(s.time-e.rageAt<attackTimes.rise){e.yaw=bearing(e,p);e.action='hunt';return;}
        if(e.attackKind==='lunge' && e.attack>0)return;
        // Kein Wechsel auf einen unbeteiligten Überlebenden hinter einem Tor.
        // Anhaltender Stillstand trotz Wegsuche beendet die Verfolgung.
        if(!e.wind && e.speed<.14 && !m.smashing &&
            (dist(e,p)>1.65 || Math.abs(p.y-e.y)>=1.6 || !visible(e,p)))m.stuck=(m.stuck||0)+dt;
        else m.stuck=0;
        if(m.stuck>2.5)return settle(e);
      }else if (!p || p.dead || !m.lock && !e.wind) {
        if(e.wind)endAttack(e);
        p=chooseTarget(e);
        if (!p) return;
        e.target=p.id; m.lock=.37+random()*.26;
      }
      const d=dist(e,p);
      const sees=d<32 && clearSight(e,p);
      // Der angekündigte Anlauf endet an der ersten freien Sichtlinie.
      // Danach gilt auch bei einem Zielwechsel wieder das normale Tempo.
      if(sees)m.ambush=false;
      if (!m.alert) {
        if (d<1.6 || sees && d < (p.light?14:9.4) || p.marked>0 && d<23) {
          m.alert=true; m.stun=.24; e.action='hit'; warn(e,'alert');
          if(e.habit)startHunting(e,m);
        } else {
          if(restInPlace(e,m,d,dt))return;
          if (!m.idle) { m.idle=3+random()*4; m.direction=random()*6.28; }
          if (m.idle>4.8 && d<27) {
            e.action='walk'; e.yaw=m.direction;
            walk(e,Math.sin(e.yaw)*dt*.58,-Math.cos(e.yaw)*dt*.58);
          } else e.action='idle';
        }
        return;
      }
      if (e.wind>0) {
        const before=e.wind;
        e.wind=Math.max(0,e.wind-dt);
        if(e.wind<1e-8)e.wind=0;
        if(e.attackKind==='lunge'){
          // Die Laufrichtung steht bereits beim ersten Atemzug fest. Nur
          // die zweite Hälfte des Fensters bewegt den Körper nach vorn.
          const travel=t=>Math.max(0,1-2*t/e.windDuration);
          const delta=m.stride*(travel(e.wind)-travel(before));
          walk(e,Math.sin(e.yaw)*delta,-Math.cos(e.yaw)*delta);
        }
        if (!e.wind) launch(e,p,e.attackKind);
        return;
      }
      if (m.voice<=0 && d<25) { warn(e,'call'); m.voice=5+random()*8; }
      if (e.kind==='koloss') {
        for (const i of breakable) {
          const b=map.blocks[i];
          if (!s.open[i] && b.weak && wallDistance(e,b)<1.3) unlock(i,e);
        }
      }
      if (e.kind==='common') {
        const lure=s.projectiles.find(a=>a.kind==='pipe' && dist(e,a)<29);
        if (lure) { e.action='hunt'; steer(e,lure,4.8,dt,.6); return; }
        if(m.distraction && followSound(e,m,dt))return;
      }
      if (sees && !m.special && active(p)) {
        e.yaw=bearing(e,p);
        if((e.kind==='rammer' || e.kind==='acid') && d>=6 && d<14.5 && !e.attack &&
            !attackInProgress() && !newAttackBlocked(e) && s.time>=15 && director.pressure<.55){
          if(e.kind==='rammer' && d>=7 && d<=13 && chargeLane(e,p))return windUp(e,'charge');
          if(e.kind==='acid' && Math.abs(p.y-e.y)<.75 && acidSite(p)){
            m.preview=projectile('acidTarget',ground(p),e,attackTimes.lob+.2,1.5);
            return windUp(e,'lob');
          }
          m.special=.32;
        }
        if(['springer','faenger','blaeh'].includes(e.kind) && attackInProgress())m.special=.4;
        else if (e.kind==='springer' && d>=2.6 && d<10) return windUp(e,'leap');
        else if (e.kind==='faenger' && d>1.5 && d<14.5) return windUp(e,'pull');
        else if (e.kind==='blaeh' && d<5.05) return windUp(e,'spray');
        if (e.kind==='koloss' && d>5 && d<22) return windUp(e,'rock');
      }
      if(mourner && !m.lunged && sees && d<2.4 && Math.abs(p.y-e.y)<1.35){
        e.yaw=bearing(e,p);
        return windUp(e,'lunge');
      }
      const range=e.kind==='koloss'?2.15:1.24;
      if (sees && d<range && Math.abs(p.y-e.y)<1.6) {
        e.yaw=bearing(e,p);
        if (m.cooldown<=0) windUp(e,'melee');
        return;
      }
      if (sees && tryVault(e,p)) return;
      e.action='hunt';
      const speed=types[e.kind].speed*m.pace*(m.slow?.5:1)*(survival ? 1+Math.min(.38,s.wave*.024) : 1);
      steer(e,p,speed*(m.ambush?1.35:1),dt,range*.68);
    }
    // Bei einem ausgeschiedenen Solospieler laufen die Bots zur Rettung.
    // Eine verbrauchte oder hinter einer verriegelten Sperre unerreichbare
    // Kammer darf niemanden endlos im Zuschauermodus zurücklassen.
    let retryRescue=0;
    function possibleRescue() {
      if (humanPlayers().length || !heroes.some(p=>!p.bot)) return true;
      if (retryRescue>s.time) return true;
      retryRescue=s.time+1;
      const closet=s.items.find(a=>a.kind==='rescue');
      return !!closet && heroes.some(p=>active(p) && (dist(p,closet)<1.7 || nav.next(p,closet)));
    }
    function tick(dt,inputs) {
      const phase=rescue?.phase;
      s.time+=dt;
      countdown(s,'alarm',dt);
      for (const a of s.items) {
        if (a.kind!=='turret') continue;
        if (a.heat>0) a.heat=Math.max(0,a.heat-dt*(a.overheat?.148:.066));
        if (a.heat<.12) a.overheat=false;
        if (a.user!=null) { heroes[a.user].heat=a.heat||0; heroes[a.user].overheat=!!a.overheat; }
      }
      // Ein platzender Gegner kann schon beim Schuss der ersten Person
      // markieren. Alle Betroffenen erhalten dieselbe volle Wirkungsdauer.
      for(const p of heroes)countdown(p,'marked',dt);
      if(balanceRound>=.5 && variant)coordinateRescues();
      for (const p of heroes) {
        heroTick(p,dt,inputs[p.id]);
        if (s.status!=='playing') return;
      }
      projectiles(dt);
      for (const e of s.enemies) {
        if (e.dead) { e.death+=dt; continue; }
        const x=e.x,z=e.z;
        infected(e,dt);
        e.speed=Math.min(10,Math.hypot(e.x-x,e.z-z)/dt);
      }
      s.enemies=s.enemies.filter(e=>!e.dead || e.death<2.2);
      if (!heroes.some(active) || !possibleRescue()) { finish('lost'); return; }
      mission(dt);
      if(relay)relay.ready=relayReady();
      if(map.cache && !cacheVisited)cacheVisited=heroes.some(p=>!p.bot&&active(p)&&inWing(p));
      incidentTick();
      if(scene)sceneTick();
      // Nach dem letzten Schritt der Bots und der Freigabe im selben Bild
      // den richtigen Hinweis zeigen. Eingaben verarbeitet nur player().
      if (rescue && (phase!==rescue.phase || rescue.phase==='boarding')) {
        for (const p of heroes) if (!p.bot && active(p) && !mind(p).aid) showUse(p);
      }
      direct(dt);
    }
    function step(dt,inputs={}) {
      const total=clamp(finite(dt),0,.25);
      const count=Math.ceil(total*30);
      for (let i=0;i<count && s.status==='playing';i++) tick(total/count,inputs);
      return s;
    }
    // Höchstens zwei der bereits vorhandenen Umherstreifenden stehen beim
    // Laden seitlich der Schallquelle. Die Zuteilung ist vor dem ersten Bild
    // abgeschlossen. Reservierte Gruppen, Ausrüstung und Rollen bleiben gleich.
    function placeListeners(){
      const spots={glass:[[-24,-116.4],[-25.6,-113.5]],bell:[[21.1,-68],[18,-74]],
        logs:[[15.5,-129],[21.4,-123]]}[scene?.kind];
      if(!spots)return;
      const candidates=s.enemies.filter(e=>e.kind==='common' && !e.gear && dist(e,scene)<36)
        .sort((a,b)=>dist(a,scene)-dist(b,scene));
      for(const [x,z] of spots){
        const p=ground({x,z});
        if(!nav.free(x,z,.55) || s.enemies.some(e=>dist(e,p)<2.2))continue;
        const e=candidates.shift();
        if(e)Object.assign(e,p);
      }
    }
    populate();
    streetLife();
    mission(0);
    return { map,nav,state:s,step,setHumans,carry:carryOver };
  }
  L4.game=game;
})(globalThis.L4=globalThis.L4||{});
