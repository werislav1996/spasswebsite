"""Manueller 240-Hz-Takt in einem frischen Chrome-Profil. Kein Zugriff auf echte Spielstände."""

from pathlib import Path

from playwright.sync_api import sync_playwright


URL = (Path(__file__).resolve().parents[1] / "ted-pinball/index.html").as_uri()
MANUAL = """const raf = window.requestAnimationFrame.bind(window);
window.requestAnimationFrame = cb => cb.name === 'frame' ? 1 : raf(cb);"""

# Unveränderte Diagnosen zum Vergleich mit Blob 13e8aa1a7460.
# Ohne gemeinsame Fahrt bleibt auch "exit" bei null. Echte Austritte messen wir separat.
RAMPS = """() => {
  const out=[];
  data.seen=true;data.miniEnabled=false;data.music=data.fx=0;mode=0;
  data.miniWins=data.bossWins=1;
  for(let id=0;id<8;id++) for(let side=0;side<2;side++){
    if(playing)shell(false);
    select(id);start();
    if(index!==id)throw Error('Tisch nicht aktiv');
    const r=ramps[side];
    balls=[-11,11].map(dx=>({x:r.x+dx,y:r.y+14,vx:0,vy:-480,aimed:true}));
    const [a,b]=balls;
    const dist=()=>Math.hypot(a.x-b.x,a.y-b.y);
    let exit=0, same=0, active=0;
    for(let n=1;n<=400;n++){
      step(1/240);
      if(a.ramp && b.ramp)active++;
      if(active && !a.ramp && !b.ramp && !exit)exit=n;
      if(exit && balls.includes(a) && balls.includes(b) && dist()<1e-6)same++;
    }
    out.push([index+1,side,active,exit,same]);
  }
  return out;
}"""

RING = """() => {
  const out=[];
  for(const press of ['early','tap','hold','late','wrong','none']){
   if(playing)shell(false);
   data.seen=true;data.miniEnabled=false;data.music=data.fx=0;mode=0;select(0);start();
   const r=ramps[0];balls=[{x:r.x,y:r.y+14,vx:0,vy:-480,aimed:true}];
   const b=balls[0];
   for(let n=1;n<=210;n++){
      const key=press==='wrong'?'l':'r';
      if(n===({early:90,tap:126,hold:126,late:160,wrong:126})[press]){
        control(key,true,'A');
        if(press==='tap')control(key,false,'A');
      }
      step(1/240);
   }
   out.push([press,!!b.awarded]);
   control('r',false,'A'); control('l',false,'A');
  }
  return out;
}"""

# Die Tests zählen die tatsächlich begonnenen und beendeten Fahrten pro Kugel.
PHYSICS = """() => {
  const dt = 1/240, diameter = 20, tolerance = 1e-5;
  data.seen = true;
  data.miniEnabled = false;
  data.miniWins = data.bossWins = 1;
  data.music = data.fx = 0;
  let scenario;
  function check(ok, message) {
    if (!ok) throw Error(scenario + ' · ' + message);
  }
  function reset(id, name) {
    scenario = name;
    if (playing) shell(false);
    mode = 0;
    select(id);
    start();
    check(index === id, 'falscher Tisch');
    balls = [];
  }
  const shot = (r, id, dx=0, dy=14) =>
    ({id, x:r.x+dx, y:r.y+dy, vx:0, vy:-480, aimed:true});
  const dist = (a,b) => Math.hypot(a.x-b.x, a.y-b.y);
  const free = b => !b.ramp && !b.held && !b.lift && !b.trap && !b.catchTime;
  const atExit = b => b.ramp && b.z>.8 && Math.hypot(
    b.x-b.ramp.path[6][0], b.y-b.ramp.path[6][1]) < diameter-.01;
  const atEntry = b => b.ramp && b.z<.2 && Math.hypot(
    b.x-b.ramp.path[0][0], b.y-b.ramp.path[0][1]) < diameter-.01;
  const min = {rail: Infinity, field: Infinity, entry: Infinity, exit: Infinity};
  function spacing(tick) {
    for (const [i,a] of balls.entries()) for (const b of balls.slice(i+1)) {
      const layer = free(a) && free(b) ? 'field' :
        (free(a) && atEntry(b)) || (free(b) && atEntry(a)) ? 'entry' :
        (free(a) && atExit(b)) || (free(b) && atExit(a)) ? 'exit' :
        a.ramp && b.ramp && a.ramp.side === b.ramp.side &&
          !!a.ramp.bonus === !!b.ramp.bonus ? 'rail' : null;
      if (!layer) continue;
      const d = dist(a,b);
      check(d >= diameter-tolerance, layer + ' Abstand ' + d + ' bei Tick ' + tick);
      min[layer] = Math.min(min[layer], d);
    }
  }
  const originalScore = score, originalTask = task;
  let awards = 0, tasks = [];
  score = (amount, ...args) => {
    if (amount === 2200) awards++;
    return originalScore(amount, ...args);
  };
  task = (kind, side) => {
    if (kind === 3 && side !== undefined) tasks.push(side);
    return originalTask(kind, side);
  };
  function ride(id, side, delay, reverse, warpRoute=false) {
    reset(id, [id+1,side,delay,reverse,warpRoute].join('/'));
    const r = ramps[side], a = shot(r, 1,-11), b = shot(r, 2,11);
    if (warpRoute) {
      a.x = side ? 264 : 236;
      b.x = side ? 266 : 234;
      a.y = b.y = 560;
      p.freePass = 10;
    }
    const before = data.ramps, points = awards, order = tasks.length;
    balls = [a];
    const history = [], active = new Map();
    for (let n=1; n<=400 || active.size; n++) {
      check(n <= 800, 'Fahrt ohne Austritt');
      if (n === 1+delay) {
        if (warpRoute) p.freePass = 10;
        if (reverse) balls.unshift(b);
        else balls.push(b);
      }
      const prior = balls.slice();
      step(dt);
      spacing(n);
      for (const ball of prior) {
        check(balls.includes(ball) || (!active.has(ball) && ball.y>=848), 'Kugel verloren bei ' + n);
        if (!active.has(ball) && ball.ramp) {
          active.set(ball, ball.ramp);
          history.push([ball.id,n]);
        } else if (active.has(ball) && !ball.ramp) {
          const rail = active.get(ball);
          active.delete(ball);
          const leg = history.find(h => h[0] === ball.id && h.length === 2);
          leg.push(n);
          if (ball === a && !warpRoute) {
            const [x,y] = rail.path[6], [u,v] = rail.path[5];
            check(Math.hypot(ball.x-x,ball.y-y)<0.1, 'Auslauf neben Schiene');
            check(Math.abs(ball.railSpeed/Math.hypot(ball.vx,ball.vy)-1)<.13, 'Sprung im Auslauftempo');
            check(Math.abs((x-u)*ball.vy-(y-v)*ball.vx) <
              0.01*Math.hypot(x-u,y-v)*Math.hypot(ball.vx,ball.vy) && ball.vy>0,
              'Auslauf gegen Tangente');
          }
        }
      }
      if (n === 1) check(a.ramp && a.ramp.side === side && !!a.ramp.bonus === warpRoute, 'erste Kugel');
      if (n === 1+delay) {
        check(balls.includes(b), 'zweite Kugel');
        if (delay <= 1) {
          check(!b.ramp && b.vy>0, 'kein Abprall');
          if (warpRoute) check(p.freePass > gameTime, 'Freipass verloren');
        }
        if (delay === 12) {
          check(a.ramp && b.ramp, 'Spur trotz Platz gesperrt');
          if (warpRoute) check(a.ramp !== b.ramp && !p.freePass, 'Warp-Pfade');
        }
        check(p.tasks[3] === history.length && tasks.length-order === history.length &&
          tasks.slice(order).every(bank => bank === side), 'Rampenauftrag');
      }
      check(data.ramps-before === history.length && awards-points === history.length &&
        p.locked === history.length%3, 'Wertung bei Tick ' + n);
    }
    check(history[0][2] === 251, 'Einzelfahrtdauer ' + history[0][2]);
    return history;
  }
  const exits = [];
  let runs = 0;
  for (let id=0; id<8; id++) for (let side=0; side<2; side++) {
    for (const delay of [0,1,3,12]) {
      const forward = ride(id,side,delay,false), backward = ride(id,side,delay,true);
      check(JSON.stringify(forward) === JSON.stringify(backward), 'abhängig von Array-Reihenfolge');
      if (!delay) exits.push(forward[0][2]);
      runs += 2;
    }
  }
  for (const side of [0,1]) for (const delay of [1,12]) ride(5,side,delay,false,true);

  // Der ganze Zug muss auch aus der engsten Kehre wieder herauskommen.
  for (let id=0; id<8; id++) for (const side of [0,1]) {
    reset(id, 'Fünf Kugeln ' + [id,side]);
    const convoy = [], exited = [];
    for (let n=0; n<450; n++) {
      if (n<=48 && n%12===0) {
        const b = shot(ramps[side],convoy.length+1);
        convoy.push(b);
        balls.unshift(b);
      }
      step(dt);
      spacing(n);
      for (const b of convoy) {
        check(balls.includes(b) || b.y>=848, 'Kugel verschwunden');
        if (!b.ramp && !exited.includes(b)) exited.push(b);
      }
      if (n===48) check(convoy.every(b => b.ramp===ramps[side]), 'fünf gleichzeitige Fahrten');
    }
    check(exited.length===5 && exited.every((b,i) => b===convoy[i]), 'Reihenfolge am Auslauf');
  }

  // Tie-breaks mit widersprechenden Kriterien und vertauschter Array-Reihenfolge.
  for (const reverse of [false,true]) {
    for (const [dx,dy,other,aID] of [[20,13.25,-3,2],[5,14,-17,2],[11,14,-11,1]]) {
      reset(0, 'Vorrang ' + [dx,reverse]);
      const a = shot(ramps[0],aID,dx,dy), b = shot(ramps[0],3-aID,other);
      balls = reverse ? [b,a] : [a,b];
      step(dt);
      check(a.ramp && !b.ramp && p.score===2200 && p.locked===1, 'falsche Einfahrt');
    }
  }
  reset(2, 'Ungezielter Sieger');
  p.tasks[3] = 1;
  balls = [{...shot(ramps[0],1,-11), aimed:false},shot(ramps[0],2,11)];
  step(dt);
  check(balls[0].ramp && p.tasks[3]===1 && p.locked===1 && p.score===2200,
    'abgewiesener Flipperschuss zählt für die Mission');

  reset(0, 'Sensor und erneuter Anlauf');
  const r = ramps[0], first = shot(r,1,-11), second = shot(r,2,11);
  balls = [first,second];
  step(dt);
  check(!second.ramp && second.vy>0, 'Rückprall fehlt');
  for (let i=0; i<15; i++) {
    Object.assign(second, {x:r.x+21, y:r.y+10, vx:0, vy:-300});
    step(dt);
    check(!second.ramp && p.locked===1, 'Dauerbelegung zählt erneut');
  }
  second.y = r.y+26;
  step(dt);
  Object.assign(second, shot(r,2));
  step(dt);
  check(second.ramp && p.locked===2, 'neuer Anlauf gesperrt');
  for (const [aimed,previous,expected] of [[false,0,1],[false,1,1],[true,1,2]]) {
    reset(2, 'Auftrag ' + [aimed,previous]);
    p.tasks[3] = previous;
    balls = [{...shot(ramps[1],1), aimed}];
    step(dt);
    check(balls[0].ramp && !balls[0].aimed && p.tasks[3]===expected &&
      p.score===2200 && p.locked===1, 'gezielter oder freier Schuss');
  }
  for (const [vy,tilt] of [[-120,0],[200,0],[-480,2]]) {
    reset(0, 'Sperre ' + [vy,tilt]);
    tilted = tilt;
    balls = [{...shot(ramps[0],1,0,4),vy}];
    step(dt);
    check(!balls[0].ramp && !p.locked && !p.score && !p.tasks[3], 'unzulässige Einfahrt');
  }

  function freshBalls(initial,count) {
    check(balls.length===count, 'falsche Kugelzahl');
    const spawned = balls.slice(initial);
    check(spawned.every(b => b.y===40), 'zusätzlicher Schritt beim Erzeugen');
    extraBalls(count);
    check(balls.length===count, 'doppelte Zusatzkugel');
    step(dt);
    check(spawned.every(b => b.y>40 && b.y<41.1), 'erster Schritt');
    for (let i=0; i<350; i++) {
      step(dt);
      spacing(i);
    }
  }
  for (const separate of [false,true]) {
    reset(2, 'Dritter Lock ' + separate);
    p.locked = 2;
    const before = data.multi;
    balls = [shot(ramps[0],1,-11),shot(ramps[+separate],2,11)];
    step(dt);
    check(data.multi===before+1 && p.locked===+separate && p.tasks[3]===1+separate &&
      p.score===2200*(1+separate), 'Locks oder getrennte Rampen');
    freshBalls(2,3);
  }
  reset(0, 'Finale über Bosstreffer');
  const finals = data.finals;
  Showdown.beginBoss(3);
  balls = [{x:250, y:468, vx:0, vy:-250}];
  step(dt);
  check(p.won && !p.boss && data.finals===finals+1, 'Finale fehlt');
  freshBalls(1,5);
  reset(0, 'Besetzter Kugelauswurf');
  balls = [{id:1,x:163,y:40,vx:0,vy:0}];
  extraBalls(5);
  spacing(0);
  check(balls.length===5 && balls.every(b=>b.y===40), 'Platz beim Auswurf');

  reset(0, 'Unter der Schiene');
  const top = shot(ramps[0],1);
  balls = [top];
  for (let i=0; i<46; i++) step(dt);
  const [x,y] = curve(top.ramp,top.z+dt*.96);
  const bottom = {x,y,vx:0,vy:0};
  balls.push(bottom);
  step(dt);
  check(top.ramp && free(bottom) && dist(top,bottom)<1, 'Kollision zwischen Ebenen');

  reset(5, 'Belegter Auslauf');
  const lead = shot(ramps[0],1);
  balls = [lead];
  for (let n=0; n<238; n++) step(dt);
  const [endX,endY] = ramps[0].path[6];
  const blocker = {id:2, x:endX, y:endY, vx:0, vy:-55};
  balls.push(blocker);
  for (let i=0; i<100; i++) {
    step(dt);
    spacing(i);
    check(balls.includes(lead) && balls.includes(blocker), 'Auslauf verliert Kugel');
  }
  check(free(lead), 'Auslauf bleibt blockiert');
  for (const [id,vy] of [[0,-1200],[5,-300],[5,-500],[5,-900]]) {
    reset(id, 'Gegenverkehr ' + vy);
    const r = ramps[0], a = shot(r,1,-11), b = shot(r,2,11,16);
    balls = [a,b];
    for (let n=1; n<=240; n++) {
      step(dt);
      spacing(n);
    }
    check(a.ramp && balls.includes(b), 'Anfahrt');
    const obstacle = {id:3,x:id ? 416 : 419,y:id ? 365 : 363,vx:0,vy};
    balls.push(obstacle);
    for (let i=0; i<100; i++) {
      step(dt);
      spacing(i);
    }
    check(free(a) && balls.includes(a) && balls.includes(obstacle), 'Auslauf bleibt blockiert');
  }

  const sound = tone;
  let clicks = 0;
  for (const [x,y,count] of [[250,620,2],[32.1,460,2],[79.1,553,2],[250,620,5],[39,600,2],[39,600,5]]) {
    reset(0,'Deckung ' + [x,y,count]);
    tone = (...args) => { clicks++; return sound(...args); };
    balls = Array.from({length:count},(_,i)=>({id:i+1,x,y,vx:0,vy:0}));
    step(dt);
    spacing(1);
    check(balls.every(b => Math.abs(b.vx)<1e-6 && b.vy>0 && b.vy<5), 'Energiegewinn');
    if (x<40) check(balls.every(b => b.x>=32-tolerance), 'Bande');
    if (x===39) check(balls.every(b => b.x<=44+tolerance), 'schmale Seitengasse');
    if (x===79.1) check(balls.every(b => dist(b,posts[0])>=20-tolerance), 'Pfosten');
    if (x===250 && count===2) {
      const [a,b] = balls;
      check(Math.abs((a.x+b.x)/2-x)<1e-5 && Math.abs((a.y+b.y)/2-y)<.03, 'asymmetrisch');
      for (let i=0; i<10; i++) { step(dt); spacing(i); }
    }
    tone = sound;
    check(!clicks, 'Klick bei ruhendem Kontakt');
  }
  for (const sign of [-1,1]) {
    reset(0, 'Relativstoss ' + sign);
    const a = {x:241,y:620,vx:sign*100,vy:0}, b = {...a,x:259,vx:-a.vx};
    balls = [a,b];
    step(dt);
    spacing(1);
    check(a.vx<-90 && b.vx>90 && Math.abs(a.vx+b.vx)<1e-6 &&
      Math.abs(a.vx)<=100, 'Annäherung oder Trennung');
  }
  reset(0, 'Nebeneinander in der Seitengasse');
  balls = [35,42].map(x=>({x,y:600,vx:0,vy:0}));
  step(dt);
  spacing(1);
  check(balls.every(b => b.x>=32 && b.x<=44 && !b.vx && b.vy<5), 'Gasse oder Energiegewinn');
  score = originalScore;
  task = originalTask;
  check(Object.values(min).every(Number.isFinite), 'fehlende Abstandsmessung');
  return {runs, exits, min};
}"""


def main():
    with sync_playwright() as api:
        browser = api.chromium.launch(channel="chrome")
        page = browser.new_page(reduced_motion="reduce")
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.add_init_script(MANUAL)
        page.goto(URL)
        ramps = page.evaluate(RAMPS)
        ring = page.evaluate(RING)
        print("Rampen [Tisch, Seite, gemeinsam, Austritt nach gemeinsamer Fahrt, identisch]", ramps)
        print("Ring", ring)
        assert ramps == [[table, side, 0, 0, 0] for table in range(1, 9) for side in range(2)]
        assert dict(ring) == dict(early=False, tap=True, hold=True, late=False, wrong=False, none=False)
        print("Physik", page.evaluate(PHYSICS))
        assert not errors, errors
        browser.close()


if __name__ == "__main__":
    main()
