'use strict';
// Cosmetic choices never consume the seeded traffic generator.
const roadShow = (() => {
  const lines = {
    near: [
      'Das war mein Rückspiegel!',
      'Passt. Mit angelegten Ohren.',
      'Hesch Luft gholt? Ich nöd.',
      'Eine Briefmarke hätte noch Platz.',
    ],
    jump: ['Grüezi, Flugsicherung!', 'Wo löst man hier das Flugticket?', 'Landung bitte auf Gleis zwei.'],
    rain: ['Wer hat den See nach oben verlegt?', 'Visier beschlagen. Frisur sitzt.'],
    storm: ['Das Blitzfoto zahl ich nicht!', 'Grüezi, Wetteralarm!'],
    snow: ['Winterpneu? Ich hab zwei.', 'Jetzt fehlt nur noch der Skilift.'],
    fog: ['Hoi Nebel. Bisch du s Ziel?', 'Sicht bis zum Lenker. Immerhin.'],
    scrape: ['Nur Lack, gäll?', 'Das poliert Martin use.'],
    rear: ['Gopferdammi, de Bremswäg!', 'De Burger isch jetzt flach.'],
    spin: ['Einmal Kreisel längt!', 'Wo isch jetzt dä Gotthard?'],
    cutScrape: ['He, min Spiegel!', 'Chli meh Platz, merci!'],
    cutRear: ['Drängle chasch am Buffet!', 'Hesch es pressant?'],
    cutSpin: ['Säg mal, bisch im Slalom?', 'Das git es WG-Gspröch!'],
    martin: [
      'Meine Pommes! Brems doch sanft!',
      'Ich warte noch aufs Ketchup!',
      'Du kriegst die kleine Portion!',
    ],
    lara: ['Ich protokolliere das.', 'Einspruch! In dreifacher Kopie.', 'Dein Termin war erst morgen!'],
    ted: ['Mrrp! Sitzheizung bitte.', 'Schnurr. Das gibt ein Köpfchen.', 'Pfote drauf, Diana! ♥'],
    passMart: ['Wer hat den Drive-in verschoben?', 'Das war nur die Vorspeise!'],
    passLara: ['Überholen nur mit Formular!', 'Das besprechen wir am Montag.'],
    passTed: ['Miau! Ich seh den Dosenöffner!', 'Schnurr … ich geb dir Vorsprung.'],
    horn: ['JA, JA!', 'ICH FAHR JA!', 'HOI ZÄME!', 'NÖD SO LUUT!'],
    cow: ['Die Kuh blinkt aber spät!', 'Hat die eine Vignette?'],
    repair: ['Merci, Töff-Doktor!', 'Klebt wieder. Hält bis Basel.'],
    shortcut: ['Das Navi weiss von nichts.', 'Das bleibt unter uns, gäll?'],
    boost: ['Adieu, Tempolimit im Kopf!', 'Jetzt zieht’s mir die Socken aus!'],
    pickup: ['Proviant für die nächste Kurve!', 'Boxenstopp ohne Anhalten.', 'Gratis? Dann nehm ich zwei!'],
  };
  const calls = {
    cones: ['Baustelle', 'Die bauen hier seit meiner Fahrprüfung!', 'Den Kegel nehm ich als Hut.'],
    fruit: ['Apfelkiste', 'Öpfelchüechli auf der Überholspur!', 'Jetzt gibt’s Most.'],
    ice: ['Eisplatte', 'Wer hat die Passstrasse poliert?', 'Eine Zehn für die Kür.'],
    water: ['Pfütze', 'Der Vierwaldstättersee läuft aus!', 'Töffwäsche erledigt.'],
    hay: ['Heuballen', 'Rollt da mein Zmittag?', 'Jetzt riech ich nach Bauernhof.'],
    gelato: ['Gelati', 'Pistazie auf der Fahrbahn!', 'Zwei Kugeln im Profil.'],
    drum: ['Fasnacht', 'Wer lässt denn die Trommel frei?', 'Jetzt spiel ich auch Gugge!'],
  };
  const routes = [
    ['cones', 'water'],
    ['fruit', 'cones'],
    ['ice', 'cones'],
    ['water', 'fruit'],
    ['hay', 'fruit'],
    ['gelato', 'water'],
    ['drum', 'cones'],
    ['cones', 'ice', 'hay', 'drum'],
  ];
  function pick(key) {
    const list = lines[key];
    const n = g.quips[key] ?? (g.i + save.played) % list.length;
    g.quips[key] = (n + 1) % list.length;
    return list[n];
  }
  function say(key, who = g.driver || 'diana', priority = 1) {
    if (g.t < g.talkUntil && priority <= g.talkPriority) return;
    const text = lines[key] ? pick(key) : key;
    if (!text || g.lastLine === text) return;
    g.lastLine = text;
    g.speaker = who;
    g.talkPriority = priority;
    g.talkUntil = g.t + Math.max(2.2, text.length * 0.068);
  }
  function accident(a, type, cutIn) {
    const key = cutIn ? { scrape: 'cutScrape', rear: 'cutRear', spin: 'cutSpin' }[type] : type;
    const mild = type === 'scrape';
    if (a.id === 'ted' || g.driver === 'ted') say('Mrrp? Alles guet? ♥', 'ted', 4);
    else if (a.id === 'martin') say(mild ? 'Hä, das isch min Lack!' : 'Mis Zmittag isch im Fuessruum!', 'martin', 4);
    else if (a.id === 'lara') say(mild ? 'Kratzer protokolliert.' : 'Unfallrapport. Jetzt.', 'lara', 4);
    else say(key, g.driver || 'diana', 4);
  }
  function stage(side, z, authored, branch) {
    const n = g.eventIndex - 1;
    const route = routes[g.i],
      prop = authored || route[n % route.length];

    if (z > g.len - 38) return;
    const x = side * (prop === 'cones' ? 1.25 : 0.5);
    const rolling = prop === 'hay' || prop === 'drum';
    const speed = rolling ? 4 : 0;

    // Replace the inside vehicle, leaving the other half of the road free of event objects.
    g.traffic = g.traffic.filter((a) => Math.abs(a.z - z) > 16 || Math.abs(a.x - x) > 0.7);
    g.features.push({ prop, x, z, speed, kind: 15, passed: false });
    if (prop === 'cones') {
      for (let j = 0; j < 4; j++)
        g.features.push({ prop: 'cone', x: side * (1.86 - j * 0.18), z: z - 32 + j * 8, decor: true });
    }
    const gift = [6, 7, 14][(n + g.i) % 3];
    for (let j = 0; j < 3; j++) {
      const at = z - 43 + j * 15;
      const laneX = branch ? branch*(prop==='cones' ? .5 : 1.5) : -side * 1.5;
      if (
        !g.traffic.some(
          (a) =>
            Math.abs(a.z + (a.speed * (at - g.z)) / Math.max(15, g.speed) - at) < 14 &&
            Math.abs(a.x - laneX) < 0.8,
        )
      )
        g.features.push({ kind: gift, x: laneX, z: at, speed: 0, signal: 0 });
    }
    say(calls[prop][1], prop === 'hay' ? 'ted' : g.driver || 'diana', 2);
    tone(450, 0.085, 0.08, 'triangle');
    tone(675, 0.1, 0.09, 'triangle', 0.1);
    return prop;
  }
  function step(dt) {
    for (const a of g.features) {
      // Only round objects roll. Stationary features never enter traffic AI or horn handling.
      if (a.prop === 'hay' || a.prop === 'drum') a.z += a.speed * dt;
      resolve(a, a.z - g.z, Math.abs(a.x - g.x));
    }
    g.features = g.features.filter((a) => !a.collected && a.z > g.z - 5);
  }
  function hint(r) {
    const fork = raceRoad.hint(r);
    if (fork) return fork;
    const obstacle = r.features.find(
      (a) => a.prop && !a.decor && !a.passed && a.z > r.z && a.z - r.z < Math.max(60, r.speed * 2.1),
    );
    if (!obstacle) return '';
    const goLeft=raceRoad.forkAt(r,obstacle.z) ? obstacle.x>raceRoad.side(obstacle.x) : obstacle.x>0;
    return calls[obstacle.prop][0].toUpperCase() + (goLeft ? ' · ◀ LINKS' : ' · RECHTS ▶');
  }
  function resolve(a, d, dx) {
    if (a.decor || a.passed || d > 1.2 || d < -3) return;
    a.passed = true;
    if (!a.prop) {
      if (dx > 0.43 || g.crash || g.jump > 0.55) return;
      a.collected = true;
      g.snacks++;
      const combo = g.snacks % 3 === 0;
      anger(combo ? 12 : 5);
      tone(combo ? 1046 : 659, 0.14, 0.11, 'triangle', 0, combo ? 1568 : 880);
      if (combo) {
        say('pickup');
        notice('SNACK-TRIO! +12', 0.95);
      }
      return;
    }
    if (g.crash) return;
    const stunt = g.wheel > 1 || g.jump > 0.55 || g.boost || g.friendTime;
    if (dx < 0.49 && !stunt) {
      // A soft obstacle costs momentum only. Never take a life or cause a second crash.
      if (!g.hit) g.speed *= [0.97, 0.92, 0.86][g.difficulty];
      noise(0.19, 0.18);
      g.scatter = a.prop;
      g.scatterAt = g.t;
      say(calls[a.prop][2], g.driver || 'diana', 3);
      notice(['water', 'ice', 'gelato'].includes(a.prop) ? 'RUTSCHPARTIE!' : 'RUMMS!', 0.85);
    } else {
      const trick = dx < 0.49;
      if (trick) g.stunts++;
      anger(trick ? 25 : 8);
      notice(trick ? 'STUNT! +25' : 'SAUBER! +8', 1);
      tone(670, 0.12, 0.11, 'triangle', 0, 1000);
      if (trick) tone(960, 0.17, 0.1, 'triangle', 0.11, 1390);
    }
  }
  function show() {
    const box = $('quip');
    const active = g.t < g.talkUntil && state === 'play';
    box.hidden = !active;
    if (!active) return;
    if (box.dataset.speaker !== g.speaker) {
      box.dataset.speaker = g.speaker;
      box.querySelector('img').src = '../assets/cast/' + g.speaker + '.webp';
      box.querySelector('b').textContent = names[g.speaker] || 'Diana';
    }
    if (box.querySelector('span').textContent !== g.lastLine)
      box.querySelector('span').textContent = g.lastLine;
  }
  return { say, pick, stage, hint, step, show, resolve, accident };
})();

// Both cameras sample the same collision curve. No effects mutate actors.
function impactPose(r) {
  if (!r?.crash) return null;
  const calm = calmArcade.matches;
  const f = clamp((r.t - r.crashAt) / r.crashDuration, 0, 1);
  const swing = Math.sin(Math.PI * f);
  const spin = r.crashType === 'spin', scrape = r.crashType === 'scrape';
  const yaw = spin ? r.crashDir * swing * (calm ? .16 : 1.38 * Math.cos(f * 1.95) * 1.55) : 0;
  return {
    f, yaw, scrape,
    roll: r.crashDir * swing * (calm ? .04 : spin ? .52 : scrape ? .17 : .07),
    pitch: !spin && !scrape ? Math.sin(Math.PI * Math.min(1, f * 1.8)) * (calm ? .55 : 1) : 0,
    shake: calm || scrape ? 0 : Math.max(0, 1 - f * 4) * (spin ? 1 : .7),
  };
}
function indicatorLit(t) {
  return calmArcade.matches || Math.floor(t * 4) % 2 === 0;
}

// Shared sprite artwork for the retro camera and the optional 3D view.
const propArt = (() => {
  const sprites = new Map();
  function sprite(kind, lit = false) {
    const key = kind + lit;
    if (sprites.has(key)) return sprites.get(key);
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 192;
    const ctx = canvas.getContext('2d');
    ctx.scale(2, 2);
    ctx.translate(48, 94);
    const dark = '#19132f',
      cream = '#fff4d6',
      red = '#fa3546';
    function block(x, y, w, h, color) {
      ctx.fillStyle = color;
      ctx.fillRect(x, y, w, h);
    }
    function ellipse(x, y, w, h, color) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    function shape(color, ...xy) {
      ctx.fillStyle = color;
      ctx.beginPath();
      for (let i = 0; i < xy.length; i += 2) ctx.lineTo(xy[i], xy[i + 1]);
      ctx.closePath();
      ctx.fill();
    }
    ellipse(0, -4, 44, 5, '#180c3290');
    if (kind === 'cones') {
      for (const side of [-1, 1]) {
        const x = side * 30;
        block(x - 11, -7, 22, 7, dark);
        block(x - 4, -52, 8, 48, dark);
        block(x - 2, -43, 4, 35, '#9b86ac');
        ellipse(x, -54, 9, 9, dark);
        if (lit) ellipse(x, -54, 16, 16, '#ffc32150');
        ellipse(x, -54, 6, 6, lit ? '#fff487' : '#fc6d23');
      }
      for (let y of [-45, -25]) {
        block(-47, y, 94, 17, dark);
        block(-44, y + 3, 88, 11, cream);
        for (let j = -43; j < 34; j += 21) shape(red, j, y + 14, j + 7, y + 3, j + 18, y + 3, j + 11, y + 14);
      }
    } else if (kind === 'cone') {
      block(-24, -6, 48, 6, dark);
      shape(dark, -20, -6, -6, -55, 6, -55, 20, -6);
      shape('#ff6124', -16, -6, -4, -52, 4, -52, 16, -6);
      shape(cream, -10, -28, -7, -38, 7, -38, 10, -28);
      block(-15, -17, 30, 6, cream);
    } else if (kind === 'fruit') {
      for (let j = -2; j <= 2; j++) {
        const x = j * 14,
          y = -39 + (j % 2) * 4;
        ellipse(x, y, 10, 10, dark);
        ellipse(x, y, 8, 8, j % 2 ? red : '#aada42');
        block(x, y - 12, 3, 6, '#457a41');
        block(x - 4, y - 5, 3, 3, cream);
      }
      block(-40, -37, 80, 36, dark);
      for (let y of [-34, -18]) {
        block(-37, y, 74, 14, '#b65a31');
        block(-37, y, 74, 4, '#fbac5d');
      }
      for (let x of [-34, 27]) block(x, -35, 7, 33, '#f9cc79');
      block(-20, -29, 40, 20, '#fff3b3');
      block(-9, -22, 18, 6, red);
      block(-3, -27, 6, 16, red);
    } else if (kind === 'hay' || kind === 'drum') {
      const hay = kind === 'hay';
      ellipse(0, -38, 38, 38, dark);
      ellipse(0, -38, 35, 35, hay ? '#e59537' : red);
      ellipse(0, -38, 30, 30, hay ? '#ffce53' : cream);
      if (hay) {
        ctx.strokeStyle = '#bd7624';
        ctx.lineWidth = 3;
        ctx.beginPath();
        for (let t = 0; t < 17; t += 0.22) ctx.lineTo(t * 1.65 * Math.cos(t), -38 + t * 1.65 * Math.sin(t));
        ctx.stroke();
        block(-26, -61, 4, 46, '#815632');
        block(22, -61, 4, 46, '#815632');
      } else {
        block(-20, -44, 40, 12, red);
        block(-6, -58, 12, 40, red);
        block(-2, -70, 4, 5, dark);
      }
    } else if (kind === 'gelato') {
      ellipse(0, -6, 41, 6, '#ff88bb');
      for (const [x, y, col] of [
        [-16, -16, '#ffacd8'],
        [14, -16, '#95ea97'],
        [0, -36, '#fffaaa'],
      ]) {
        ellipse(x, y, 17, 16, dark);
        ellipse(x, y, 14, 13, col);
        block(x - 7, y - 7, 7, 4, cream);
      }
      shape('#f4af55', 8, -40, 21, -73, 34, -62);
      block(14, -57, 13, 3, '#bf5c2d');
    } else {
      const ice = kind === 'ice';
      shape(ice ? '#87e7ff' : '#449bf0', -47, -7, -28, -19, 18, -26, 46, -16, 30, -3, -19, 0);
      shape('#dbffff', -37, -8, -14, -18, 1, -18, -22, -8);
      block(4, -10, 20, 3, cream);
      if (ice) shape('#dffaff', -11, -20, 5, -43, 12, -19, 23, -31, 29, -14);
    }
    sprites.set(key, canvas);
    return canvas;
  }
  return sprite;
})();
function scatterFX(r) {
  const t = (r.t - r.scatterAt) / 0.55;
  if (!r.scatter || t < 0 || t >= 1 || calmArcade.matches) return;
  const palette = {
    cones: '#ff8122',
    hay: '#ffd448',
    water: '#65deff',
    fruit: '#f75449',
    ice: '#ddfbff',
    gelato: '#ff94e0',
    drum: '#fa376b',
  };
  c.save();
  c.globalAlpha = 1 - t;
  for (let j = 0; j < 18; j++) {
    const dx = (hash(j + 3) - 0.5) * 0.58;
    const y = 0.79 - t * (0.24 + hash(j) * 0.72) + t * t * 0.83;
    rect(W * (0.5 + dx * t), H * y, 4 + (j % 6), 3 + (j % 4), j % 3 ? palette[r.scatter] : '#fff5d8');
  }
  c.restore();
}
