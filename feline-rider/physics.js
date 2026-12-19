/* Kartonphysik. Längen in Zeichenpunkten, Zeiten in Sekunden, y nach unten.
   Nur der Zustand wandert in die Zeitleiste. Das Gelände bleibt unverändert. */
(() => {
  'use strict';
  const FR = globalThis.FR = globalThis.FR || {};
  const { sin, cos, abs, min, max, hypot, PI, floor } = Math;
  const H = 1 / 120, G = 600, BOOST = 550, CELL = 96, TAU = 2 * PI;
  const limit = (x, n) => max(-n, min(n, x));
  const angle = x => Math.atan2(sin(x), cos(x));
  const pawOffsets = [[-13, 6], [6, 7], [-10, -12], [14, -12]];
  const hull = [
    [-21,13], [21,13], [-23.8,10], [23.8,10], [0,13], [-11,13], [11,13],
    [-24,0], [24,0], [-24,-12], [24,-12], [0,-12]
  ];
  const body = (x, y, vx = 0, vy = 0) => ({ x, y, vx, vy, a:0, w:0 });
  function spawn(track) {
    const { x, y, dir = 1, speed = 85 } = track.start;
    const v = dir * speed;
    return {
      tick:0, dir, box:body(x, y, v), cat:body(x, y - 12, v),
      head:body(x + 2 * dir, y - 27, v),
      paws:pawOffsets.map(([u,w]) => body(x + dir * u, y + w, v)),
      scarf:Array.from({length:11}, (_, i) => body(x - dir * (10 + 8*i), y - 19 - 3*sin(i*.6), v)),
      balls:(track.objects || []).flatMap((o,index) =>
        o.type === 'ball' ? [{ ...body(o.x,o.y), index }] : []),
      detached:false, freeTime:0, grounded:false, impact:0, hitObject:-1, boosted:false,
      supports:[], releases:[],
      nearFood:0, scared:0, alertness:0, collected:[], carrots:[], flags:[], pillows:[],
      turns:0, turnStart:0, airtime:0, flight:0, landed:false,
      lean:0, leanSpeed:0, squat:0, squatSpeed:0, nod:0, nodSpeed:0
    };
  }

  // Dünne Diagonalen nur in den durchquerten Rasterzellen indexieren.
  // Extrem lange Importlinien bleiben als Einzelobjekt erhalten.
  function compile(track) {
    const cells = new Map(), long = [], objects = track.objects || [];
    function add(e, x, y) {
      const key = x + ',' + y;
      let list = cells.get(key);
      if (!list) cells.set(key, list = []);
      list.push(e);
    }
    function edge(x1,y1,x2,y2,type,index,object=-1) {
      const l = hypot(x2-x1, y2-y1);
      if (!(l > 1e-6)) return;
      const tx = (x2-x1)/l, ty = (y2-y1)/l;
      const e = {x1,y1,x2,y2,tx,ty,nx:ty,ny:-tx,l,type,index,object};
      if (l > 2048 * CELL) { long.push(e); return; }
      let x = floor(x1/CELL), y = floor(y1/CELL);
      const dx = Math.sign(tx), dy = Math.sign(ty);
      let nextX = dx ? ((x + (dx > 0))*CELL - x1)/tx : Infinity;
      let nextY = dy ? ((y + (dy > 0))*CELL - y1)/ty : Infinity;
      add(e,x,y);
      while (min(nextX,nextY) < l) {
        if (nextX < nextY) { x += dx; nextX += CELL/abs(tx); }
        else { y += dy; nextY += CELL/abs(ty); }
        add(e,x,y);
      }
    }
    track.lines.forEach(({x1,y1,x2,y2,type},i) => {
      if (type !== 'green') edge(x1,y1,x2,y2,type,i);
    });
    objects.forEach(({x,y,type},i) => {
      if (type === 'spring' || type === 'pillow') edge(x-24,y-7,x+24,y-7,type,-1,i);
      if (type !== 'box' && type !== 'tree') return;
      const h = type === 'box' ? 14 : 36;
      edge(x-18,y-h,x+18,y-h,type,-1,i);
      edge(x+18,y-h,x+18,y+h,type,-1,i);
      edge(x+18,y+h,x-18,y+h,type,-1,i);
      edge(x-18,y+h,x-18,y-h,type,-1,i);
    });
    function query(x1,y1,x2,y2) {
      const result = new Set(long);
      for (let j=floor(y1/CELL);j<=floor(y2/CELL);j++) {
        for (let i=floor(x1/CELL);i<=floor(x2/CELL);i++) {
          const entries = cells.get(i + ',' + j);
          if (entries) for (const e of entries) result.add(e);
        }
      }
      return [...result];
    }
    return {objects,query};
  }

  // Schnitt des bewegten Kontaktpunktes mit der tragenden Halbebene.
  // Für Kreise ist der getestete Punkt um den Radius zur Kante versetzt.
  function sweep(edges,x,y,X,Y,radius=0) {
    let best = null, time = Infinity;
    for (const e of edges) {
      const u = x-e.x1, v = y-e.y1;
      const d = u*e.nx + v*e.ny - radius;
      if (d < -0.55) continue;
      const end = (X-e.x1)*e.nx + (Y-e.y1)*e.ny - radius;
      if (end > .016 || end > d+.0001) continue;
      const t = d <= 0 ? 0 : min(1, d / max(1e-12,d-end));
      const p = (u+(X-x)*t)*e.tx + (v+(Y-y)*t)*e.ty;
      if (p < -.35 || p > e.l+.35) continue;
      if (t < time || (t === time && end < best.end)) {
        best = {e,d,end}; time = t;
      }
    }
    return best;
  }

  function eject(s,normalX,normalY,force) {
    if (s.detached) return;
    s.detached = true;
    s.scared = 1;
    const b = s.box, C = cos(b.a), S = sin(b.a);
    for (const p of [s.cat,s.head,...s.paws]) {
      p.vx += .24*force*normalX + 82*S - b.w*(p.y-s.cat.y);
      p.vy += .24*force*normalY - 82*C + b.w*(p.x-s.cat.x);
    }
    s.cat.w = limit(b.w - normalX*5 + s.dir*2.5, 14);
    s.head.w = s.cat.w;
    b.w *= .8;
  }

  // Die Druckkräfte aller Ecken und Teilschritte einer Auflage zusammenfassen.
  // Der Angriffspunkt folgt der Last, der Schlag der Normalgeschwindigkeit.
  function support(s,h,x,y) {
    const {object,index,type,nx,ny,x1,y1} = h.e;
    let a = s.supports.find(p => p.object === object && p.index === index);
    if (!a) {
      a = {object,index,type,nx,ny,load:0,force:0,corner:0,x:0,y:0};
      s.supports.push(a);
    }
    a.load += h.impulse;
    a.force = max(a.force,h.force);
    const d = (x-x1)*nx + (y-y1)*ny, f = h.impulse/a.load;
    a.x += (x-d*nx-a.x)*f;
    a.y += (y-d*ny-a.y)*f;
    a.corner += (h.u-a.corner)*f;
  }

  function boxStep(s,dt,edges) {
    const b = s.box;
    const C = cos(b.a), S = sin(b.a);
    // Gemeinsamer Schwerpunkt von Karton (1) und Kater (1.6).
    const m = s.detached ? 1 : 2.6, f = (m-1)/m;
    const cx = f * s.lean, cy = f * (s.squat-12);
    const ox = cx*C - cy*S, oy = cx*S + cy*C;
    const invM = 1/m, invI = 1/(248+(m-1)*254+m*(ox*ox+oy*oy));
    b.vy += G*dt;
    const drag = 1 / (1 + (s.detached ? .08 : .01)*dt);
    b.vx *= drag; b.vy *= drag;
    b.w *= 1 / (1 + dt*(s.detached ? .65 : 1.5));
    const vx = b.vx, vy = b.vy;
    const c = cos(b.a + b.w*dt), t = sin(b.a + b.w*dt);
    const contacts = [];
    const px = b.x - 13*S, py = b.y + 13*C;
    const catTop = s.detached ? hull : hull.concat([[s.dir*2 + s.lean,-40+s.squat]]);
    for (const [u,v] of catTop) {
      const rx = u*C - v*S - ox, ry = u*S + v*C - oy;
      const x = b.x + ox + rx, y = b.y + oy + ry;
      const X = b.x + ox + vx*dt + (u-cx)*c - (v-cy)*t;
      const Y = b.y + oy + vy*dt + (u-cx)*t + (v-cy)*c;
      const hit = sweep(edges,x,y,X,Y);
      if (!hit) continue;
      const {e} = hit;
      const arm = rx*e.ny - ry*e.nx;
      const vn = vx*e.nx + vy*e.ny + arm*b.w;
      if (vn > .05) continue;
      const side = e.nx*S - e.ny*C;
      const soft = e.type === 'pillow', spring = e.type === 'spring';
      const force = -vn;
      if (e.object >= 0) s.hitObject = e.object;
      if (soft && !s.pillows.includes(e.object)) s.pillows.push(e.object);
      s.impact = max(s.impact,soft ? force*.18 : force);
      if (!soft && !spring && force > (side > .58 ? 650 : 350)) {
        eject(s,e.nx,e.ny,force);
      }
      const bounce = !spring && !soft && force > 100 && (side < .45 || s.detached);
      const target = bounce ? min(240,force*.34) : 0;
      contacts.push({ e, rx, ry, arm, side, u, force, target, mass:1/(invM+arm*arm*invI), impulse:0 });
    }
    // Sequentielle Stösse, nur Druckkräfte. Kein Zug in Richtung der Bahn.
    for (let k=0;k<6;k++) for (const h of contacts) {
      const {e,arm} = h;
      const vn = b.vx*e.nx + b.vy*e.ny + arm*b.w;
      const delta = max(-h.impulse,(h.target-vn)*h.mass);
      h.impulse += delta;
      b.vx += delta*e.nx*invM;
      b.vy += delta*e.ny*invM;
      b.w += delta*arm*invI;
    }
    let load = 0, red = null;
    for (const h of contacts) {
      if (!(h.impulse > 0)) continue;
      const e = h.e;
      const vt = b.vx*e.tx + b.vy*e.ty;
      const drag = limit(vt,(e.type==='pillow' ? .55 : s.detached || h.side < .35 ? .22 : .015)*h.impulse*invM);
      b.vx -= e.tx*drag;
      b.vy -= e.ty*drag;
      if (h.side > .35) {
        support(s,h,b.x+ox+h.rx,b.y+oy+h.ry);
        if (e.type === 'red') red = e;
      }
      load += h.impulse;
    }
    if (load) {
      s.grounded = true;
      if (red) {
        b.vx += red.tx*BOOST*dt; b.vy += red.ty*BOOST*dt;
        s.boosted = true;
      }
    }
    // Die breite Federplatte entlädt erst, wenn der Schwerpunkt darüber ist,
    // sonst würde allein die erste Ecke den ganzen Stoss erhalten.
    if (C > .55 && vy >= 0) for (const e of edges) {
      if (e.type !== 'spring' || px < e.x1 || px > e.x2) continue;
      if (py + vy*dt < e.y1-2 || py > e.y1+3) continue;
      b.vy = -450;
      s.springTick = s.tick; // Nur der tatsächliche Absprung zählt, kein Streifen der Kante.
      s.springIndex = e.object;
      s.launch = {tick:s.tick,object:e.object,type:e.type,x:px,y:e.y1};
      b.w *= .25;
      s.hitObject = e.object;
      break;
    }
    b.w = limit(b.w,30);
    b.a += b.w*dt;
    const nx = cos(b.a), ny = sin(b.a);
    b.x += b.vx*dt + ox - (cx*nx - cy*ny);
    b.y += b.vy*dt + oy - (cx*ny + cy*nx);
    for (const h of contacts) {
      const {e,rx,ry} = h;
      const d = (b.x + ox + rx - ry*b.w*dt - e.x1)*e.nx + (b.y + oy + ry + rx*b.w*dt - e.y1)*e.ny;
      if (d < 0) { b.x -= e.nx*d; b.y -= e.ny*d; }
    }
    if (!s.detached) {
      const ax = b.vx-vx, ay = b.vy-vy;
      s.leanSpeed -= .26*(ax*C+ay*S);
      s.squatSpeed -= .31*(ay*C-ax*S);
      if ((C < -.15 && s.flight > .24) || abs(b.w) > 17) eject(s,S,-C,90);
    }
  }


  function place(p,b,u,v,dt) {
    const C = cos(b.a), S = sin(b.a);
    const x = b.x + u*C-v*S, y = b.y + u*S+v*C;
    p.vx = (x-p.x)/dt; p.vy = (y-p.y)/dt;
    p.x = x; p.y = y; p.a = b.a; p.w = b.w;
  }

  function rider(s,dt) {
    const b = s.box;
    // Sitz- und Nackengelenke mit Feder, Dämpfung und Anschlägen.
    s.leanSpeed += (-135*s.lean - 16*s.leanSpeed)*dt;
    s.squatSpeed += (-230*s.squat - 20*s.squatSpeed)*dt;
    s.lean = limit(s.lean+s.leanSpeed*dt,5.8);
    s.squat = limit(s.squat+s.squatSpeed*dt,4.8);
    s.nodSpeed += (-95*s.nod - 14*s.nodSpeed - b.w*2.5 + s.leanSpeed*.05)*dt;
    s.nod = limit(s.nod+s.nodSpeed*dt,.35);
    place(s.cat,b,s.lean,s.squat-12,dt);
    s.cat.a += s.lean*.024;
    place(s.head,s.cat,2*s.dir+s.nod*8,-15,dt);
    s.head.a += s.nod;
    s.paws.forEach((p,i) => {
      const [x,y] = pawOffsets[i], f = i<2 ? .85 : .24;
      place(p,b,x*s.dir + f*s.lean,y + f*s.squat,dt);
    });
  }

  // Kreisförmige Kontaktflächen der Katze und des Spielballs. Beim Abrollen
  // tauschen Translation und Rotation durch die Reibung Impuls aus.
  function roll(p,r,edges,dt,restitution) {
    p.vy += G*dt;
    p.vx /= 1 + .035*dt; p.vy /= 1 + .035*dt;
    p.w = limit(p.w/(1+1.2*dt),48);
    const x = p.x + p.vx*dt, y = p.y + p.vy*dt;
    const hit = sweep(edges,p.x,p.y,x,y,r);
    p.x = x; p.y = y;
    if (hit) {
      const {e,end} = hit;
      const vn = p.vx*e.nx + p.vy*e.ny;
      if (vn < 0) {
        const bounce = e.type === 'pillow' || -vn < 48 ? 0 : restitution;
        const j = e.type === 'spring' ? 385-vn : -vn*(1+bounce);
        const friction = limit((p.vx*e.tx + p.vy*e.ty - p.w*r)/3, j*.28);
        p.vx += j*e.nx - friction*e.tx;
        p.vy += j*e.ny - friction*e.ty;
        p.w += 2*friction/r;
        p.x -= e.nx*min(0,end); p.y -= e.ny*min(0,end);
      }
    }
    p.a += p.w*dt;
  }

  // Rückstoss am Karton. Eine bereits im Inneren liegende Pfote kann durch
  // die offene Oberseite heraus, die Aussenwände und der Boden bleiben fest.
  function bump(s,p,r,mass,bounce,edges) {
    const b = s.box, C = cos(b.a), S = sin(b.a);
    const x = p.x-b.x, y = p.y-b.y, u = x*C+y*S, v = y*C-x*S;
    if (abs(u)>24+r || abs(v)>13+r) return;
    const side = abs(u) > 24, base = v >= 0;
    const qx = limit(u,24), qy = side ? limit(v,13) : base ? 13 : -13;
    const d = hypot(u-qx,v-qy);
    if (d < 1e-6 || d >= r || (v<0 && !side && v>-13)) return;
    const nx = ((u-qx)*C-(v-qy)*S)/d, ny = ((u-qx)*S+(v-qy)*C)/d;
    const lever = x*ny-y*nx;
    const vn = (p.vx-b.vx)*nx + (p.vy-b.vy)*ny - b.w*lever;
    const M = s.detached ? 1 : 2.6;
    const j = -min(0,vn)*(1+bounce)/(1/mass+(1+lever*lever/260)/M);
    p.vx += j*nx/mass; p.vy += j*ny/mass;
    b.vx -= j*nx/M; b.vy -= j*ny/M;
    b.w -= j*lever/(260*M);
    const X = p.x + (r-d)*nx, Y = p.y + (r-d)*ny;
    const hit = sweep(edges,p.x,p.y,X,Y,r);
    p.x = X; p.y = Y;
    if (hit && hit.end < 0) {
      // Bei einem eingeklemmten Körper den Karton anheben, nicht die
      // Kontaktfläche durchschieben.
      p.x -= hit.end*hit.e.nx; p.y -= hit.end*hit.e.ny;
      if (s.detached) {
        b.x -= hit.end*hit.e.nx*.25; b.y -= hit.end*hit.e.ny*.25;
      }
    }
    s.impact = max(s.impact,j/M);
    if (j > 0 && p.index != null) s.hitObject = p.index;
  }

  function nearby(world,p,d) {
    return world.query(p.x-d,p.y-d,p.x+d,p.y+d);
  }

  // Nach dem Abflug folgen Kopf und Pfoten ihren Gelenken frei. Der
  // Rumpf bekommt den Gegenimpuls, auch als Drehmoment um seine Mitte.
  function ragdoll(s,world,dt) {
    const b = s.cat, C = cos(b.a), S = sin(b.a);
    const edges = nearby(world,b,62 + hypot(b.vx,b.vy)*dt);
    s.freeTime += dt;
    const parts = [s.head,...s.paws];
    for (let i=0;i<parts.length;i++) {
      const p = parts[i], m = i ? .09 : .57;
      const [u,v] = i ? pawOffsets[i-1] : [2,-27];
      const rx = s.dir*u*C-(v+12)*S, ry = s.dir*u*S+(v+12)*C;
      const dx = p.x-b.x-rx, dy = p.y-b.y-ry;
      const k = i ? 175 : 480;
      const jx = limit((k*dx + 18*(p.vx-b.vx+b.w*ry))*dt,85)*m;
      const jy = limit((k*dy + 18*(p.vy-b.vy-b.w*rx))*dt,85)*m;
      p.vx -= jx/m; p.vy -= jy/m;
      b.vx += jx; b.vy += jy;
      b.w += (rx*jy - ry*jx)/186;
      p.w += (35*angle(b.a-p.a) - 8*(p.w-b.w))*dt;
      roll(p,i ? 4.5 : 13,edges,dt,.22);
      if (s.freeTime > .09) bump(s,p,i ? 4.5 : 13,m,.16,edges);
    }
    roll(b,16,edges,dt,.26);
    if (s.freeTime > .09) bump(s,b,16,1,.12,edges);
    // Beim Ausrollen schmiegt sich der Schwanz an dieselbe Unterlage wie der Rumpf.
    let clearance=32;
    s.tailAngle=b.a;
    for(const e of edges){
      const dx=b.x-e.x1,dy=b.y-e.y1,along=dx*e.tx+dy*e.ty;
      const d=dx*e.nx+dy*e.ny;
      if(along < -3||along>e.l+3||d<0||d>=clearance)continue;
      clearance=d;
      const mix=min(1,(32-d)/14);
      s.tailAngle=b.a+angle(Math.atan2(e.ty,e.tx)-b.a)*mix;
    }
    for (let i=0;i<parts.length;i++) {
      const p = parts[i], dx = p.x-b.x, dy = p.y-b.y;
      const d = hypot(dx,dy) || .001, length = i ? 25 : 20;
      if (d > length || (!i && d < 11)) {
        const scale = (d>length ? length : 11)/d;
        const X = b.x + dx*scale, Y = b.y + dy*scale;
        const hit = sweep(edges,p.x,p.y,X,Y,i ? 4.5 : 13);
        p.x = X; p.y = Y;
        if (hit && hit.end < 0) {
          p.x -= hit.end*hit.e.nx; p.y -= hit.end*hit.e.ny;
        }
      }
    }
  }

  // Kurze, nicht dehnbare Schalkette mit trägen Knoten. Der Luftwiderstand
  // wirkt im Weltsystem. Bei einem Richtungswechsel schwingt das Tuch nach.
  function cloth(s,world) {
    const a = s.scarf, b = s.cat, C = cos(b.a), S = sin(b.a);
    const x = b.x - 10*s.dir*C + 7*S, y = b.y - 10*s.dir*S - 7*C;
    const ox = a[0].x, oy = a[0].y;
    const n = max(2,min(8,Math.ceil(hypot(x-ox,y-oy)/4))), dt = H/n;
    const speed = hypot(b.vx,b.vy), lift = min(1,speed/90);
    const edges = nearby(world,b,112);
    for (let k=1;k<=n;k++) {
      a[0].x = ox + (x-ox)*k/n; a[0].y = oy + (y-oy)*k/n;
      for (let i=1;i<a.length;i++) {
        const p = a[i];
        p.ox = p.x; p.oy = p.y;
        const drag = 1/(1+dt*(2.6+.005*min(1500,hypot(p.vx,p.vy))));
        const flutter = sin(.105*s.tick-i*.62)*min(1,speed/240);
        p.vx = (p.vx - 155*s.dir*C*dt - 75*S*flutter*dt)*drag;
        p.vy = (p.vy + (345 - 293*lift + 75*C*flutter)*dt)*drag;
        p.x += p.vx*dt; p.y += p.vy*dt;
      }
      for (let iter=0;iter<5;iter++) for (let i=1;i<a.length;i++) {
        const p = a[i], q = a[i-1], dx = p.x-q.x, dy = p.y-q.y;
        const stretch = 1-8/(hypot(dx,dy) || 1);
        const f = iter === 4 || i === 1 ? 1 : .5;
        p.x -= stretch*dx*f; p.y -= stretch*dy*f;
        q.x += stretch*dx*(1-f); q.y += stretch*dy*(1-f);
        if (iter !== 4) continue;
        const hit = sweep(edges,p.ox,p.oy,p.x,p.y,3.5);
        if (!hit || hit.end >= 0) continue;
        const {e} = hit;
        const h = (q.x-e.x1)*e.nx + (q.y-e.y1)*e.ny-3.5;
        const side = dx*e.tx+dy*e.ty < 0 ? -1 : 1;
        const along = side*Math.sqrt(max(0,64-h*h));
        if (h >= -.1 && h <= 8) {
          p.x = q.x + e.tx*along - h*e.nx;
          p.y = q.y + e.ty*along - h*e.ny;
        } else {
          p.x -= hit.end*e.nx; p.y -= hit.end*e.ny;
        }
      }
      for (let i=1;i<a.length;i++) {
        const p = a[i];
        p.vx = (p.x-p.ox)/dt; p.vy = (p.y-p.oy)/dt;
      }
    }
  }

  function trigger(s,objects) {
    const b = s.box, p = s.cat;
    s.nearFood = max(0,s.nearFood-H*1.4);
    s.scared = max(0,s.scared-H);
    for (let i=0;i<objects.length;i++) {
      const {x,y,type} = objects[i];
      const food = type === 'food' || type === 'can';
      if (!food && type !== 'flag' && type !== 'carrot') continue;
      const d = min(hypot(x-b.x,y-b.y),hypot(x-p.x,y-p.y));
      if (food && d < 145 && !s.collected.includes(i)) s.nearFood = 1;
      if (type === 'carrot' && d < 88) s.scared = 1;
      if (d > (type === 'flag' ? 44 : 34) || s.detached) continue;
      const hits = food ? s.collected : type === 'flag' ? s.flags : s.carrots;
      if (!hits.includes(i)) { hits.push(i); s.hitObject = i; }
    }
  }

  function liftStart(s,edges) {
    // Beim Zeichnen direkt unter dem Karton kann eine Ecke bereits im
    // Gefälle stecken. Nur eine Überlappung auf der Oberseite auflösen.
    const b = s.box;
    let dx = 0, dy = 0;
    for (const e of edges) {
      if (e.ny > -.5) continue;
      const u = b.x - e.x1, v = b.y - e.y1;
      const centre = u*e.nx + v*e.ny;
      if (centre < 0 || centre > 30) continue;
      for (const [x,y] of hull) {
        if (y <= 0) continue;
        const p = (u+x+dx)*e.tx + (v+y+dy)*e.ty;
        if (p < 0 || p > e.l) continue;
        const depth = -(centre+(x+dx)*e.nx+(y+dy)*e.ny);
        if (depth > 0) { dx += e.nx*depth; dy += e.ny*depth; }
      }
    }
    if (dx || dy) for (const p of [b,s.cat,s.head,...s.paws,...s.scarf]) {
      p.x += dx; p.y += dy;
    }
  }

  function step(s,world) {
    const b = s.box;
    const previous = s.supports;
    s.supports = [];
    s.tick++; s.impact = 0; s.grounded = s.boosted = s.landed = false; s.hitObject = -1;
    const travel = (hypot(b.vx,b.vy)+32*abs(b.w))*H;
    const n = max(1,min(32,Math.ceil(travel/3.5))), dt = H/n;
    const r = 40 + travel;
    const edges = world.query(b.x-r,b.y-r,b.x+r,b.y+r);
    if (s.tick === 1) liftStart(s,edges);
    for (let k=0;k<n;k++) {
      boxStep(s,dt,edges);
      if (s.detached) ragdoll(s,world,dt);
      else rider(s,dt);
      for (const p of s.balls) {
        const local = nearby(world,p,26+hypot(p.vx,p.vy)*dt);
        roll(p,12,local,dt,.74);
        bump(s,p,12,.22,.72,local);
      }
    }
    // Nur auslaufende Bewegungen aufbewahren. Die Pause merkt sich unabhängig
    // davon den letzten Absprung und die letzte Landung.
    const launch = s.springTick === s.tick ? s.launch : null;
    s.releases = s.releases.filter(p => s.tick-p.tick < (p.type === 'spring' ? 18 : 24)
      && p.object !== launch?.object && !s.supports.some(a => a.object === p.object));
    if (launch) s.releases.push(launch);
    for (const p of previous) {
      if (p.type === 'pillow' && !s.supports.some(a => a.object === p.object))
        s.releases.push({...p,tick:s.tick});
    }
    if (s.grounded) {
      s.landed = s.flight > .1;
      if (s.landed && s.supports.length) {
        const contact = s.supports.reduce((a,p) => a.load >= p.load ? a : p);
        s.landing = {...contact,tick:s.tick,boxX:b.x};
      }
      s.flight = 0;
      if (!s.detached && abs(b.a-s.turnStart) >= TAU-.31 && abs(angle(b.a)) < .32) {
        s.turns++; s.turnStart = b.a;
      }
    } else {
      s.flight += H; s.airtime = max(s.airtime,s.flight);
      if (s.flight > .55) s.turnStart = b.a;
    }
    cloth(s,world);
    trigger(s,world.objects);
    // Die Mimik gehört zur Zeitleiste. Auch Einzelbild, Rücklauf und Video
    // sehen am selben Schritt denselben Blick, unabhängig von der Bildrate.
    const target=min(1,max(s.nearFood,s.scared,s.detached?1:0,
      (hypot(b.vx,b.vy)-450)/155,(s.flight-.025)/.12));
    s.alertness+=max(-H/.24,min(H/.16,target-s.alertness));
    return s;
  }
  Object.assign(FR,{compile,spawn,step});
})();
