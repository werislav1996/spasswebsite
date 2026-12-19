/* Teds Expresslieferung. Alle Konturen in Weltkoordinaten, die Gelenke kommen aus der Simulation. */
(() => {
  'use strict';
  const FR = globalThis.FR ||= {};
  const { sin, cos, atan2, hypot, min, max, PI } = Math;
  const ink = '#252535', blue = '#696877', light = '#b4c1cd', shade = '#474455';
  const paper = '#fff8df', red = '#ff4738', wine = '#a92032', gold = '#f8bd46', mint = '#40c0ab';
  const paths = new Map();
  const reduced = globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  function path(c, d, fill, edge = ink, w = 1.05) {
    let p = paths.get(d);
    if (!p) paths.set(d, p = new Path2D(d));
    if (fill) { c.fillStyle = fill; c.fill(p); }
    if (edge) { c.strokeStyle = edge; c.lineWidth = w; c.stroke(p); }
  }
  function stroke(c, d, w = .65, col = ink) { path(c, d, null, col, w); }
  function spot(c, x, y, rx, ry, fill, edge, w = .9, a = 0) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, a, 0, 2 * PI);
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (edge) { c.strokeStyle = edge; c.lineWidth = w; c.stroke(); }
  }
  function place(c, p, dir = 1) {
    c.save();
    c.translate(p.x, p.y);
    if (p.a) c.rotate(p.a);
    if (dir < 0) c.scale(-1, 1);
  }
  function line(c, col, w) { c.strokeStyle = col; c.lineWidth = w; c.stroke(); }
  const clamp = n => max(0, min(1, n));

  FR.drawPaper = (c,w,h,pale=false) => {
    const wash=c.createLinearGradient(0,0,0,h);
    wash.addColorStop(0,pale?'#bad1e1':'#233e5d');
    wash.addColorStop(1,pale?'#97b4ca':'#182a43');
    c.fillStyle=wash;c.fillRect(0,0,w,h);
  };

  // Ein durchgehendes Band entlang der Partikel. Die Gräten liegen in der jeweiligen Tangente.
  function scarf(c, nodes) {
    const last = nodes.length - 1, tip = nodes[last];
    c.beginPath();
    c.moveTo(nodes[0].x, nodes[0].y);
    for (let i = 1; i < last; i++) {
      const p = nodes[i], next = nodes[i + 1];
      c.quadraticCurveTo(p.x, p.y, (p.x + next.x) / 2, (p.y + next.y) / 2);
    }
    c.lineTo(tip.x, tip.y);
    c.lineCap = 'butt';
    line(c, '#fff8e9', 10.4);
    line(c, ink, 9);
    line(c, wine, 7);
    line(c, red, 5.9);
    c.lineCap = 'round';
    for (let i = 1; i <= last; i++) {
      const p = nodes[i - 1], q = nodes[i];
      c.save();
      c.translate((p.x + q.x) / 2, (p.y + q.y) / 2);
      c.rotate(atan2(q.y - p.y, q.x - p.x));
      if (i === last) {
        stroke(c, 'M1 -3.3V3.3 M-1 -3.3V3.3', .95, paper);
        stroke(c, 'M4 -3.65V3.65 M4 -2.9L8 -3.6 M4 -1L7.4 -1.5 M4 .8L9 1 M4 2.6L7.6 3.1', 1.65);
        stroke(c, 'M4 -2.9L8 -3.6 M4 -1L7.4 -1.5 M4 .8L9 1 M4 2.6L7.6 3.1', .85, red);
      } else {
        stroke(c, 'M-4.1 0H4.1 M-3.8 -2.25L-1.6 0L-3.8 2.25 M.2 -2.25L2.4 0L.2 2.25', .9, paper);
      }
      c.restore();
    }
  }

  // Die Konturen folgen direkt den Pixeln der beiden CATGPT-Szenen.
  // Der Ansatz jedes Ohrs liegt unter dem Kopf, damit er beim Drehen geschlossen bleibt.
  const portraits = {
    judge: {
      x:385, y:499, scale:.066, light:1.48,
      cheek:'M135 211 Q165 106 243 84 Q378 69 571 70 Q653 132 675 250 C760 454 668 606 466 674 Q360 711 239 646 C95 571 51 373 135 211Z',
      ears:[
        [176,163,'M147 233 C112 168 48 59 69 35 Q96 12 249 97 L273 209Z'],
        [607,165,'M533 111 C639 10 676 17 689 92 Q695 130 674 258 L545 221Z']
      ],
      // Pupillenmittelpunkte im Grundbild und im wachen Foto, Massstab und Neigung.
      eyes:[[224,378,383,201,1.97,.15],[457,390,495,194,2.13,-.12]],
      whiskers:'M218 538 Q112 542 28 602 M226 553 Q99 590 50 664 M391 551 Q543 504 733 541 M384 565 Q560 552 711 619 M373 580 Q564 600 643 694'
    },
    alert: {light:1.97}
  };

  // Die Fototexturen sind auch bei lokalem Dateistart für den Export lesbar.
  async function prepare(name) {
    const p=portraits[name], img=new Image();
    img.src=FR.tedPhotos[name];
    await img.decode();
    const photo=document.createElement('canvas');
    photo.width=img.naturalWidth;photo.height=img.naturalHeight;
    const c=photo.getContext('2d');
    c.filter='brightness('+p.light+') saturate('+(name==='judge'?1.1:.85)+')';
    c.drawImage(img,0,0);
    p.photo=photo;
  }
  // Nur die Augen wechseln. Die weiche Maske läuft im umgebenden Fell aus.
  function eyePatch([,,x,y,k,angle]){
    const eye=document.createElement('canvas');
    eye.width=184;eye.height=148;
    const c=eye.getContext('2d');
    c.translate(92,74);
    c.save();c.rotate(angle);c.scale(k,k);
    c.drawImage(portraits.alert.photo,-x,-y);c.restore();
    c.scale(92,74);
    const mask=c.createRadialGradient(0,0,.57,0,0,1);
    mask.addColorStop(0,'#fff');mask.addColorStop(1,'#fff0');
    c.globalCompositeOperation='destination-in';c.fillStyle=mask;
    c.fillRect(-1,-1,2,2);
    return eye;
  }
  FR.tedReady=Promise.all([prepare('judge'),prepare('alert')]).then(()=>{
    const p=portraits.judge;
    p.head=new Path2D(p.cheek);
    p.parts=p.ears.map(([x,y,shape])=>({x,y,mask:new Path2D(shape)}));
    p.open=p.eyes.map(eyePatch);
  });

  function face(c, t, attention, flight, confused, hungry) {
    const p=portraits.judge;
    const wide=attention*attention*(3-2*attention);
    c.save();
    c.scale(-p.scale,p.scale);c.translate(-p.x,-p.y);
    // Erst die gemeinsame Kontur, dann das Fell. Die Ohren drehen um ihren Ansatz.
    const angles=p.parts.map((_,i)=>{
      const side=i?1:-1;
      return side*(.13*flight+.11*confused+.14*max(0,sin(3.1*t+side*1.2))**18);
    });
    function layer(width,color) {
      function paint(mask) {
        if(width) c.stroke(mask);
        else { c.clip(mask);c.drawImage(p.photo,0,0); }
      }
      if(width){c.lineWidth=width/p.scale;c.strokeStyle=color}
      for (const [i,{x,y,mask}] of p.parts.entries()) {
        c.save();c.translate(x,y);c.rotate(angles[i]);c.translate(-x,-y);
        paint(mask);c.restore();
      }
      c.save();paint(p.head);c.restore();
    }
    layer(3.9,'#fff8e9');layer(1.45,ink);layer(0);
    stroke(c,p.whiskers,.29/p.scale,'#fff8e9c9');
    for (const [i,[x,y]] of p.eyes.entries()) {
      if(wide){
        c.save();c.globalAlpha*=wide;
        c.drawImage(p.open[i],x-92,y-74);c.restore();
      }
      c.save();c.translate(x,y);c.scale((i?1:-1)/p.scale,1/p.scale);
      // Kleine Reflexe bleiben bei der Streckenübersicht lesbar.
      spot(c,.42*(i?1:-1),-.72,.37,.37,'#fff9e9');
      const blink=(1-wide)*clamp((.096-Math.abs((t+i*.019)%4.67-3.86))*22);
      if (blink) {
        c.globalAlpha*=blink;
        c.rotate(-.29);
        c.beginPath();c.ellipse(0,0,4.6,2.65,0,0,2*PI);c.clip();
        c.drawImage(p.photo,x-70,y-118,140,82,-4.8,-2.8,9.6,5.6);
        stroke(c,'M-4 0Q0 2 4.3 -.3',.69,'#241e24');
      }
      c.restore();
    }
    c.restore();
    if (hungry>.5 && sin(t*8)>.25) {
      path(c,'M-2.4 7Q-.6 11.5 1.4 7Q-.4 6.55 -2.4 7Z','#f99aa4',ink,.4);
    }
  }

  function fish(c, fill, eye = ink) {
    path(c, 'M-3.1 -.2L-5 -2.17V2.12L-3 .43Q.5 4.8 5 0Q1 -4.55 -3.1 -.2Z', fill, ink, .52);
    spot(c, 2.35, -.45, .47, .47, eye);
    stroke(c, 'M.9 -1.6Q-.4 0 1 1.5', .4);
  }

  function flaps(c, speed, t, turn, flex, side) {
    path(c, 'M-23 -12.15L-17 -16.4L21 -16.1L23.8 -10L-19 -4Z', '#744735');
    for (const s of [-1, 1]) {
      c.save(); c.scale(s, 1); c.translate(20.1, -11.25);
      c.rotate(.115 * s + .26 * speed * sin(t * 28 + s) - .18 * Math.tanh(turn * .35));
      c.rotate(.48 * flex * (.6 + .4 * side * s));
      path(c, 'M-3 -3L11 -7L17 -1.35L3 3Z', '#f6c883', ink, 1.16);
      path(c, 'M3 1.55L15.6 -2.58L16.7 -1.6L3.2 2.54Z', '#b97842', null);
      stroke(c, 'M4.1 1L14.2 -2.26M8.1 -.15L10 .5 M10.1 -1.1L11.7 -.1', .39, '#8f5d39');
      stroke(c, 'M.5 -3L9.9 -5.8', .58, paper);
      c.restore();
    }
  }
  function carton(c, dir) {
    path(c, 'M-24 -11.5L-15.35 -9.45L-14.5 12.6L-23 11.4Z', '#ac6b3c');
    path(c, 'M-24 -11.5L-15.7 -9.35L-15.8 -7.25L-24 -8.7Z', '#764332', null);
    stroke(c, 'M-22 -7.75L-21.55 9M-20.6 -6.2L-20.3 7M-17.3 4L-17.2 10.2', .55, '#894f35');
    path(c, 'M-15.8 -10.62Q.6 -10.05 24 -11.6L23.5 11.6L19.6 12.45L-14.6 12.55L-15.45 8.6Z', '#e5a85f', ink, 1.2);
    path(c, 'M-15.1 -10L23.26 -10.99L23.17 -9Q2.6 -7.67 -15.1 -8.2Z', '#f8ce8f', null);
    path(c, 'M-14.2 10L-5.7 11L20.4 10.1L23 5.05L22.8 11.3L18.1 11.9L-14 11.9Z', '#c4874b', null);
    path(c, 'M-8 -10.45L-2.75 -10.55L-2.55 11.87L-7.5 11.94Z', '#fbe0a5', '#c58442', .43);
    stroke(c, 'M-6.95 -9L-6.7 -3 M-6.42 5L-6.4 10.9', .55, paper);
    stroke(c, 'M-13.5 -7L-11.3 -7.7 M-12.7 -6.15L-10.8 -6.9 M17.5 -7.8L20 -8.6L22 -7.85 M-13 9L-10.2 10.3 M16.8 10.6L20.4 9.8L22.15 7.65 M20 7.9L21.3 6.45', .52, '#874f32');
    // Leicht schief aufgeklebte Warenetikette, auch bei Gegenrichtung lesbar.
    c.save(); c.translate(1.04, .65); c.rotate(-.055); c.scale(.956 * dir, 1);
    path(c, 'M-12.9 -5.63L12.2 -5.55L12.45 4.15L10.75 5.75L-12.9 5.47Z', paper, ink, .69);
    path(c, 'M10.7 5.7L10.48 3.95L12.3 4.1Z', '#cdbd9e', ink, .35);
    c.scale(.055, .055); c.textAlign = 'center'; c.textBaseline = 'middle';
    c.font = '900 67px "Arial Black", Arial, sans-serif';
    c.fillStyle = ink; c.fillText('NASSFUTTER', -2, -36, 420);
    c.font = '900 88px "Arial Black", Arial, sans-serif';
    c.fillStyle = '#aa2b2b'; c.fillText('EXPRESS', -3, 42, 400);
    c.restore();
    c.save(); c.translate(17.81, -.34); c.rotate(.24); c.scale(.84,.84);
    spot(c, 0, 0, 5.4, 5.4, mint, ink, .75);
    spot(c, 0, 0, 4.65, 4.65, null, paper, .44);
    c.scale(.82, .82); fish(c, paper); c.restore();
    // Zwei Pfeile und das kleine Glas auf der schmalen Kartonseite.
    stroke(c, 'M-21.9 -.9L-20.96 -2.35L-19.91 -.55M-20.96 -2.2L-20.9 1.95M-19.25 -.45L-18.35 -1.97L-17.4 -.2M-18.35 -1.9L-18.2 2.3M-21.65 2.6L-17.25 3.15', .58);
    stroke(c, 'M-20.95 4.2L-18.37 4.56 Q-18.2 7.25 -19.57 6.8Q-20.8 6.45 -20.95 4.2M-19.57 6.8V8.45M-20.5 8.2L-18.65 8.53', .53);
    stroke(c, 'M13.7 5.53V8.64M14.85 5.59V8.61M15.56 5.58V8.59M17.25 5.6V8.58M18.1 5.64V8.54', .5);
  }

  function tail(c, t, speed, flying) {
    c.save();
    const lift = sin(t * 2.3) * (1 - speed * .5);
    c.translate(-10, 11); c.rotate(.26 * lift - speed * .31 + flying * .25);
    c.beginPath(); c.moveTo(0, 0);
    c.bezierCurveTo(-18, 3, -20, -8 + lift * 6, -21, -10 + lift * 5);
    c.quadraticCurveTo(-23, -17 + lift * 6, -29 - speed * 2, -13 + lift * 7);
    line(c, '#fff8e9', 10.6); line(c, ink, 9); line(c, blue, 6.52);
    c.beginPath(); c.moveTo(-20.7, -9 + lift * 5);
    c.quadraticCurveTo(-23, -17 + lift * 6, -29 - speed * 2, -13 + lift * 7);
    line(c, shade, 6.15);
    c.beginPath(); c.moveTo(-7.6, -2.7); c.lineTo(-9.2, 2.27);
    c.moveTo(-13, -3.57 + lift); c.lineTo(-15.2, .52 + lift);
    line(c, shade, 1.48);
    c.restore();
  }
  function fur(c,x,y,rx,ry,tuft=false) {
    c.save();
    spot(c,x,y,rx,ry,blue,ink,1.14);
    c.clip();
    const crop=tuft?[411,419,175,137]:[311,327,212,170];
    c.drawImage(tuft?portraits.judge.photo:portraits.alert.photo,...crop,x-rx,y-ry,2*rx,2*ry);
    const gloss=c.createLinearGradient(x,y-ry,x,y+ry);
    gloss.addColorStop(0,'#f2ecff70');gloss.addColorStop(1,'#18152c66');
    c.fillStyle=gloss;c.fill();c.restore();
  }
  function foot(c, rear, pads) {
    fur(c,0,0,rear?5.1:4.62,3.96,true);
    if (pads) {
      spot(c, -.4, .65, 1.83, 1.29, '#efadb0', ink, .35);
      for (const i of [-1, 0, 1]) spot(c, 2 * i, -1.85 + .61 * i * i, .6,.6,'#efadb0', ink, .27);
    } else stroke(c, 'M-.83 3.3Q-1.6 1.9 -.57 .97 M1.42 3.18Q.72 1.9 1.6 .74', .6);
  }
  function limb(c, s, index, t) {
    const {cat, dir} = s, p = s.paws[index], rear = index < 2;
    const isGrooming = s.detached && hypot(cat.vx, cat.vy) < 20 && index === 3;
    const ux = ((index % 2 ? 1 : -1) * 9 - 1) * dir, uy = rear ? 7 : -3;
    const x = cat.x + ux * cos(cat.a) - uy * sin(cat.a), y = cat.y + uy * cos(cat.a) + ux * sin(cat.a);
    const lift = isGrooming ? (1 + sin(t * 5)) * .4 : 0;
    const px = p.x + (s.head.x - p.x + dir * 4) * lift, py = p.y + (s.head.y - p.y + 3) * lift;
    c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo((x + px) / 2 - 2.4 * dir,(y + py) / 2 + 2, px,py);
    line(c, ink, 8.4); line(c, rear ? shade : blue, 6.3);
    c.save(); c.translate(px, py); c.rotate(cat.a + .3 * sin(t * 4 + index)); c.scale(dir, 1);
    foot(c, rear, s.detached && (rear || index === 2)); c.restore();
  }

  // Das Kopfgelenk kollidiert als kleiner Kreis. Beim Ausrollen die grösseren
  // Wangen und Ohrspitzen an der tragenden Seite abstützen, ohne die Fahrt zu ändern.
  function supportHead(head, world) {
    const {x,y,a}=head;
    let dx=0,dy=0;
    for(const e of world.query(x-38,y-38,x+38,y+38)){
      const along=(x-e.x1)*e.tx+(y-e.y1)*e.ty;
      const d=(x-e.x1)*e.nx+(y-e.y1)*e.ny;
      if(d<0||d>38||along< -3||along>e.l+3)continue;
      const u=e.nx*cos(a)+e.ny*sin(a), v=e.ny*cos(a)-e.nx*sin(a);
      const radius=max(22+11*v,19*Math.abs(u)+31*v+2);
      const push=max(0,radius-d-dx*e.nx-dy*e.ny);
      dx+=push*e.nx;dy+=push*e.ny;
    }
    return {x:x+dx,y:y+dy,a};
  }

  FR.drawTed = function drawTed(c, s, t = s.tick / 120, world) {
    const {box, cat, head, dir, detached} = s;
    const speed = clamp(hypot(box.vx, box.vy) / 640);
    // Einzelne kontaktfreie Schritte auf einer Kurve sind noch kein Sprung.
    const lift = clamp((s.flight - 1 / 120) * 8);
    const flight = lift * clamp((Math.abs(cat.vy) + Math.abs(cat.w) * 45) / 340);
    const confused = detached ? 1 : 0;
    const hungry = s.nearFood || 0;
    // Die Falz staucht sich zuerst über der belasteten Ecke. Nur die Pappe
    // verformt sich, Teds Gelenke und die Kollisionskontur bleiben unverändert.
    const hit=s.landing, age=hit?s.tick-hit.tick:Infinity;
    const side=hit?dir*hit.corner/24:0;
    const strength=age<19 ? clamp(hit.force/340)*(hit.type==='pillow' ? .26 : 1) : 0;
    const flex=strength ? strength*(1-age/19)*(reduced?.matches ? .35 : sin((age+1)*PI/10)) : 0;
    function fold(){
      place(c,box,dir);
      c.transform(1+.025*flex,.05*side*flex,0,1-.1*flex,0,0);
    }
    c.save(); c.lineJoin = c.lineCap = 'round';
    scarf(c, s.scarf);
    fold(); flaps(c, speed, t, box.w, flex, side); c.restore();
    place(c, detached ? {...cat,a:s.tailAngle ?? cat.a} : cat, dir);
    if (detached) { c.translate(0,-6); c.rotate(.15); }
    tail(c, t, speed, flight); c.restore();
    limb(c, s, 0, t);
    if (detached) limb(c, s, 2, t);
    place(c, cat, dir);
    if(detached)fur(c,0,0,15.6,15+.45*sin(3.1*t));
    else fur(c,-2,1,16.8,15+.45*sin(3.1*t));
    c.restore();
    limb(c, s, 1, t);
    if (!detached) {
      limb(c, s, 2, t); limb(c, s, 3, t);
    }
    // Der Knoten sitzt am Hals. Das Band folgt den elf unabhängigen Schalpunkten.
    place(c, cat, dir);
    path(c, 'M-15 -10Q-1 -6.6 13 -9.8Q17 -6.4 13.9 -1.7Q5 2.5 -13.55 -.85Q-16.8 -5 -15 -10Z', red, ink, 1.13);
    path(c, 'M-14.35 -6Q-3 -1 14.65 -6Q7.5 .3 -14.35 -2Z', wine, null);
    stroke(c, 'M-8.3 -1.24Q-2.5 .03 7.45 -1.25 M-3.7 -1L-2.5 -2.6M.3 -.9L1.55 -2.6M4.3 -1.24L5.6 -3', .61, paper);
    path(c, 'M-11 -8Q-19.7 -12 -19 -3.5Q-15.3 .75 -11 -3.1Z', red, ink, 1.05);
    stroke(c, 'M-17 -7L-14 -5.1 M-17.5 -3.7L-15 -4.3', .68, wine);
    c.restore();
    place(c, detached && world ? supportHead(head,world) : head, dir);
    c.translate(0, -2.2 - .5 * sin(t * 3.1) - 1.25 * hungry);
    c.rotate(.035 * sin(t * 2) - .08 * Math.tanh(cat.w * .3) + .14 * confused * sin(t * 3));
    if(!detached)c.rotate(.1*flight*Math.tanh(cat.vy/200));
    face(c, t, s.alertness, flight, confused, hungry);
    c.restore();
    if (detached) limb(c, s, 3, t);
    fold(); carton(c, dir); c.restore();
    if (!detached) {
      for (const i of [2, 3]) {
        c.save(); c.translate(s.paws[i].x, s.paws[i].y); c.rotate(box.a); c.scale(dir, 1);
        c.translate(0,.85*lift+flex*(1+side*(i===2?-.5:.65)));
        c.scale(1+.1*lift,1-.15*lift);
        foot(c, false, false); c.restore();
      }
    }
    c.restore();
  };


  function can(c) {
    path(c, 'M-10 -6L-9.5 6.8Q-8 11 0 10Q9 10 9.65 6L10 -6Z', '#e75839', ink, 1.26);
    path(c, 'M-9.2 3Q0 6.6 9.3 3.1L9.2 6.45Q0 10 -9 6.45Z', gold, null);
    path(c, 'M-9.6 5.6Q0 9.36 9.7 5.6L9.7 7.4Q-.35 12 -9.6 7.3Z', light, ink, .84);
    spot(c, 0, -6.5, 10, 3.22, '#d5e0e3', ink, 1.24);
    spot(c, 0, -6.4, 7.62, 1.94, '#96a2b2', shade, .55);
    spot(c, 1, -6.9, 3.25, 1.29, paper, ink, .65,-.15);
    stroke(c, 'M-7.36 -2.85V3.38', .93,paper);
    c.translate(.8, 1.7); c.rotate(-.12); c.scale(1.15,1.15); fish(c,paper);
  }
  function pillow(c) {
    path(c, 'M-23.8 -6.6Q-20 -8.4 -17 -5.8Q-4 -9.2 18 -5.8Q24 -9.1 24 -5L22.3 -1.2Q24.1 1.43 22.1 3.1Q26.4 8.9 19 6L16.2 5.58Q-4.8 8.75 -19 5.1Q-26 8.58 -22.6 2.93Q-24.6 -.62 -22.55 -2.64Z', '#8f83db', ink, 1.25);
    path(c, 'M-21 1Q-4 5.57 22 1.2L21.2 3.2Q3.8 8.9 -20.62 3.5Z', '#6558ad', null);
    stroke(c, 'M-20.5 .94Q-4.21 5.6 21.55 1.07 M-21.55 -5.1L-18 -2.75 M21.7 -5.6L17.7 -2.6 M-21.03 5.5L-16 2.46 M21.95 5.35L18 2.76', .76, paper);
    stroke(c, 'M-11.6 -1.5L-9 -.1 M-12.4 .5L-8.95 -1.93 M8.1 -1L11 0 M8.3 .5L11 -1.58', .6, shade);
  }
  function flag(c, t, reached) {
    path(c, 'M-9.85 23.6L-9.85 -21L-7.35 -21L-7.35 23.6Z', '#d09b65');
    spot(c, -8.53, -22.5, 2.4, 2.55, gold, ink, 1.24);
    path(c, 'M-18.5 25L-14.2 21.4L-4.3 21L2.05 24.95Z', '#e6b877');
    c.translate(-7.5, -19.7); c.transform(1, .04 * sin(t * 5), 0, 1, 0, 0);
    path(c, 'M0 .35Q4.6 -2 11.23 -.11Q20.8 2.43 27.25 -.12L22 8.43L26.26 17.62Q21.8 19.26 10.38 17.1Q4.73 15.54 0 17Z', reached ? mint : red, ink, 1.2);
    stroke(c, 'M2 1L2 14M20.2 1.72L17.12 7.7L19.43 15.3', .75,paper);
    c.translate(10.7, 8.5); c.rotate(.13);
    path(c, 'M-4 1Q-1 -4 2 -.96Q7 5 1.72 4.05Q.2 3.3 -1.8 4Q-6.8 4.34 -4 1Z',paper,null);
    for (let i = 0; i < 4; i++) spot(c, (i - 1.5) * 3.2, i === 1 || i === 2 ? -4.25 : -2.5, 1.12,1.65, paper,null,0,(i - 1.5)*.23);
  }
  function tree(c,t) {
    path(c, 'M-17 -28H17V31H-17Z', '#f4dfac', ink, 1.25);
    path(c, 'M8 -28H16.8V30H8Z', '#c99360', ink, .9);
    for (let y = -23; y <= 28; y += 4.5) {
      c.save(); c.translate(0,y);
      stroke(c, 'M-16 0L7 -2M9 -2L16 0', .7,'#ab754f'); c.restore();
    }
    path(c, 'M-18 -35.4Q0 -36.37 18 -35.58L17.17 -27.32Q0 -25 -17.88 -27Z M-18 28.58Q-2.3 27.9 18 28.35L17.8 35.42L-17.47 35.6Z',mint,ink,1.35);
    stroke(c, 'M-14 -32H13M-13 31H11', .85,paper);
    spot(c,-4,-3,9,12,'#7b503b',ink,1);
    spot(c,-3,-1,7.7,10,ink);
    stroke(c, 'M-13 -19.9L-6.5 -23.95 M-8.75 -18.4L-4.16 -22.29 M11.4 16.82L14.3 9 M12.86 21L15 14.14', .92, shade);
    c.translate(11.7,-27); c.rotate(.22 * sin(2.7*t));
    stroke(c,'M0 0L0 15',1); spot(c,0,18.73,4.43,4.69,'#e97e40',ink,1);
    stroke(c,'M-3.35 17.33Q1.35 19.16 3.45 17',.71,paper);
  }
  FR.drawObject = function drawObject(c,o,t = 0,pose) {
    place(c, o);
    const pressure=(pose?.compression||0)*(reduced?.matches ? .55 : 1);
    c.lineCap = c.lineJoin = 'round';
    switch (o.type) {
      case 'can': c.rotate(-.16 + .05 * sin(3*t)); can(c); break;
      case 'food':
        c.rotate(.09);
        path(c, 'M-10 -14H10L8.1 -9Q12 .6 10.34 13Q3.45 15 -10.43 13Q-12 6.53 -8.3 -9Z', gold,ink,1.2);
        path(c, 'M-8.63 -8.55L8 -8.5L10 1.33L-10.28 4.24Z',mint,ink,.86);
        stroke(c,'M-8.4 -11.68H8.6M-7.9 9L5 8M-7.3 11.3L2.1 10.6',.8);
        c.translate(0,-2.6);c.scale(1.45,1.45);fish(c,paper);break;
      case 'flag': flag(c,t,o.reached); break;
      case 'box':
        path(c,'M-18 -13.75L17.55 -13.57L17.68 13.5H-17.56Z','#e6ac69',ink,1.17);
        path(c,'M-17.64 -13.7L-10.45 -12.1L-10.17 13.36H-17.58Z','#af6b3d',ink,.88);
        path(c,'M-2.4 -13.4L4 -13.27V-5.45L1.4 -6.76L-.5 -5.44L-2.45 -6.54ZM-2.4 13L-2.6 8.44L-.22 7.32L1.83 8.71L4 7.36V13Z','#ffe0a9','#a36a45',.57);
        stroke(c,'M5 .65L8 -2.7L11 .65M8 -2.26V4M11.5 .47L13.36 -2.21L15 .4M13.36 -1.93V4M5 5.7H15',.93);
        stroke(c,'M-15 -10L-15 -2.2M-13 -9.54V.8M-15 8L-12 10.4M10 -10.85L15.4 -11.47',.7,'#7f523b');
        c.translate(-3.9,1); c.rotate(-.21); spot(c,0,0,5.47,5.47,paper,ink,.72); c.scale(.87,.87);fish(c,mint);break;
      case 'tree': tree(c,t);break;
      case 'pillow': {
        const offset=pose?(pose.x-o.x)/24:0;
        c.translate(0,-7);
        c.transform(1+.14*pressure,0,.3*offset*pressure,1-.26*pressure,0,0);
        c.translate(0,7);
        pillow(c);break;
      }
      case 'carrot':
        c.rotate(.44+.09*sin(t*3.8));
        path(c,'M-2 -8Q-14 -19 -4 -15L-1 -11Q-3 -20 1 -20Q4 -20 2 -10Q10 -19 11 -13Q9 -9 3 -7Z','#6cc06f',ink,1.16);
        path(c,'M-7.1 -5.8Q-7.1 -10.46 -.6 -10Q8.6 -10.6 7 -4Q6.4 3.56 .62 16Q-.7 17.7 -2.08 13.76Q-6.74 2.27 -7.1 -5.8Z','#fc8b31',ink,1.26);
        stroke(c,'M-6 -4L-1.95 -3.25M2 .46L6 -.41M-3.6 4.43L-.26 5M.2 9.38L2.2 9.12',.78,'#a4492e');
        stroke(c,'M-4.53 -6Q-3.9 -7.7 -1.23 -7.9',1,paper);break;
      case 'spring':
        // Oberkante bei y = -7 lassen. Wicklung und Fuss geben darunter nach.
        c.save();c.translate(0,-4);c.scale(1+.08*pressure,1-.32*pressure);c.translate(0,4);
        stroke(c,'M-15 6L14 2L-13 -1L15 -4M4 6L-11 3L14 -.4L-7 -4',2.52);
        stroke(c,'M-15 6L14 2L-13 -1L15 -4',1.04,light);
        c.restore();
        c.save();c.translate(0,-2.6*pressure);
        path(c,'M-22 4.1H22V7.1H-22Z',red,ink,1.12);c.restore();
        path(c,'M-23.7 -7H23.7V-3.2H-23.7Z',red,ink,1.12);
        stroke(c,'M-19 -5.28H-10M-7.45 -5.28H-5',.69,paper);break;
      case 'ball':
        spot(c,0,0,11.61,11.61,'#e97889',ink,1.24);
        stroke(c,'M-10 -4Q-4.6 -8 9.6 4M-11 -1Q-4 -4 8 7.5M-10.4 2.24Q-7 -1 6 9.3M-5.6 -8.94Q6 -12 10 .2M-1.2 -7Q-9 -4 -7 7.1M.65 -5.48Q-4.71 -2.7 -4.1 9M4.4 -3.54Q-1.79 -.5 -.71 10',1.05,wine);
        stroke(c,'M-6.2 -5.8Q-2.13 -9.3 .55 -8.5M4.75 3.33L6.15 4.7',.87,paper);break;
    }
    c.restore();
  };
})();
