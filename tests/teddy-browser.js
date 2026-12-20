// Nur in den isolierten Playwright-Antworten. Der Pilot bedient die Eingabehandler.
// Er liest die Welt für die Wegsuche und setzt weder Positionen noch Missionszustände.
(() => {
  const touch = navigator.maxTouchPoints > 0;
  const panel = id => document.getElementById(id);
  const held = new Set();
  // Künstliche Pointer haben keinen registrierten Browserkontakt. Die echten
  // Touch-Tipps von Playwright behalten ihre native Pointer Capture.
  const capture = Element.prototype.setPointerCapture;
  Element.prototype.setPointerCapture = function (id) {
    if (id < 9001 || id > 9003) capture.call(this, id);
  };
  Element.prototype.requestPointerLock = undefined;
  function press(id, pointerId, on, forward = false) {
    if (held.has(id) === on) return;
    if (on) held.add(id); else held.delete(id);
    if (id.startsWith('Key')) {
      document.body.dispatchEvent(new KeyboardEvent(on ? 'keydown' : 'keyup', {code:id, bubbles:true}));
      return;
    }
    const node = panel(id), box = node.getBoundingClientRect();
    if (on && !box.width) throw Error('Verdeckte Eingabe ' + id);
    node.dispatchEvent(new PointerEvent(on ? 'pointerdown' : 'pointerup', {
      pointerType: touch ? 'touch' : 'mouse', pointerId, bubbles:true, cancelable:true,
      clientX:box.x + box.width / 2, clientY:box.y + box.height * (forward ? .08 : .5)
    }));
  }
  function controls(terminal, walk, shoot) {
    press(touch ? (terminal ? 'pad' : 'movePad') : 'KeyW', 9001, walk, true);
    press(terminal ? (touch ? 'fire' : 'look') : (touch ? 'fireBtn' : 'gameCanvas'), 9002, shoot);
  }
  // Breitensuche auf den tatsächlich begehbaren Zellen beider Karten.
  function path(x, y, u, v, radius, grid, open) {
    const queue = [{x,y}], seen = new Set();
    for (const node of queue) {
      if (Math.hypot(node.x-u,node.y-v) < radius) {
        const steps = [];
        for (let n=node; n.parent; n=n.parent) steps.push(n);
        return steps.reverse();
      }
      for (const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]]) {
        const a=node.x+i*grid, b=node.y+j*grid, key=Math.round(a/grid)+':'+Math.round(b/grid);
        if (seen.has(key) || !open(a,b)) continue;
        seen.add(key); queue.push({x:a,y:b,parent:node});
      }
    }
    throw Error('Kein Weg ' + [x,y,u,v,radius]);
  }
  function collect() {
    const g=driver.game, s=g.s, p=s.player, phases=new Set();
    const distance = e => Math.hypot(e.x-p.x,e.y-p.y);
    for (let i=0; i<3000 && !s.objective.collected && s.status==='playing'; i++) {
      phases.add(s.phase);
      const live=s.enemies.filter(e=>!e.dead && (!e.boss || s.bossActive)).sort((a,b)=>distance(a)-distance(b));
      const target=live.find(e=>distance(e)<13 && g.lineOfSight(p.x,p.y,e.x,e.y));
      const goal=live[0] || s.objective;
      const cell=n=>Math.floor(n)+.5;
      const point=target || path(cell(p.x),cell(p.y),cell(goal.x),cell(goal.y),.1,1,(x,y)=>!g.isWall(x,y))[0] || goal;
      driver.face(Math.atan2(point.y-p.y,point.x-p.x));
      controls(false,!target,!!target);
      driver.frame();
    }
    controls(false,false,false);
    return {phases:[...phases], ...TeddyGame.getState()};
  }
  function escape(index) {
    const {player:p}=driver.game.s;
    controls(false,true,false);
    for (const [x,y] of TeddyModel.returns[index].points) {
      for (let i=0; i<160 && Math.hypot(x-p.x,y-p.y)>.10 && driver.game.s.status==='playing'; i++) {
        driver.face(Math.atan2(y-p.y,x-p.x));
        driver.frame();
      }
      if (Math.hypot(x-p.x,y-p.y)>.81) throw Error('Wegpunkt ' + [x,y,p.x,p.y]);
    }
    controls(false,false,false);
    return TeddyGame.getState();
  }
  function terminal(stop) {
    const p=driver.player;
    let route=[], last='', stuck=0, pickup=null;
    for (let i=0; i<2500 && driver.mode==='play' && driver.stage<stop; i++) {
      const shoot=driver.stage===6, id=driver.stage+':'+driver.search;
      if (shoot) {
        driver.face(Math.atan2(driver.captain.x-p.x,p.z-driver.captain.z),-.018);
      } else {
        const [,x,z,r]=driver.task();
        if (id!==last || stuck>24) {
          route=path(p.x,p.z,x,z,r*.86,.25,driver.walkable);
          last=id; stuck=0;
        }
        while (route.length && Math.hypot(route[0].x-p.x,route[0].y-p.z)<.14) route.shift();
        if (route.length) driver.face(Math.atan2(route[0].x-p.x,p.z-route[0].y),0);
      }
      if(driver.stage===7&&!pickup){
        const [,x,z,r]=driver.task();
        if(Math.hypot(x-p.x,z-p.z)<r+1.3){
          document.body.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyR',bubbles:true}));
          document.body.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyR',bubbles:true}));
          if(!p.reload)throw Error('Nachladen vor Aufnahme nicht gestartet');
          pickup={ammo:p.ammo,weapon:p.weapon,reload:p.reload};
        }
      }
      controls(true,!shoot && route.length>0,shoot);
      const x=p.x,z=p.z;
      driver.step(.02);
      stuck=Math.hypot(x-p.x,z-p.z)<.001 ? stuck+1 : 0;
    }
    controls(true,false,false);
    driver.frame();
    return {...driver.state(),pickup};
  }
  window.pilot = {collect, escape, terminal};
})();
