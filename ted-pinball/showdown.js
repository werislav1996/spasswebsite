// LED games share the flipper controls. The main physics clock is suspended
// during a game, including ball protection and the timed challenge.
const Showdown = (() => {
  const matrix = document.getElementById('matrix'),
    panel = matrix.getContext('2d');
  const grid = document.createElement('canvas');
  grid.width = grid.height = 5;
  const tile = grid.getContext('2d');
  tile.fillStyle = '#100a1a';
  tile.fillRect(0, 0, 5, 5);
  tile.fillStyle = '#592849';
  tile.fillRect(1, 1, 1, 1);
  const screenPattern = panel.createPattern(grid, 'repeat');
  const bosses = [
    ['Futterdieb Ted', 0, 'PFOTEN WEG!'],
    ['Burgerbaron', 1, 'DEN ESS ICH!'],
    ['Diana Deluxe', 2, 'DOPPELT HÄLT!'],
    ['Chefin Lara', 3, 'ABGELEHNT!'],
    ['Spuk-Ted', 0, 'BUUUH!'],
    ['Kater Kosmos', 0, 'MIAU IM ALL!'],
    ['Grillmeister', 1, 'GUT DURCH!'],
    ['Passkönigin', 2, 'VOLLGAS!'],
  ];
  // Stage numbers 0..3 are also the old campaign save format. Each step
  // stands alone, so a resumed shot never depends on an unsaved combo.
  const goals = {
    bump: ['BUMPER', 0], leftBump: ['BUMPER LINKS', 0, 0], rightBump: ['BUMPER RECHTS', 0, 1],
    plate: ['FALLZIEL', 1], leftPlate: ['FALLZIEL LINKS', 1, 0], rightPlate: ['FALLZIEL RECHTS', 1, 1],
    sling: ['SCHLEUDER', 2], leftSling: ['SCHLEUDER LINKS', 2, 0], rightSling: ['SCHLEUDER RECHTS', 2, 1],
    ramp: ['RAMPE', 3], leftRamp: ['RAMPE LINKS', 3, 0], rightRamp: ['RAMPE RECHTS', 3, 1],
    boss: ['TRIFF DEN BOSS!', 4], rotor: ['ROTOR', 5], gate: ['TOR OBEN', 6],
    launch: ['SCHLEUDER / RAMPE', 7],
  };
  const orders = [
    ['bump', 'bump', 'launch'],
    ['leftSling', 'bump', 'rightSling'],
    ['rotor', 'gate', 'rotor'],
    ['leftPlate', 'rightPlate', 'ramp'],
    ['gate', 'bump', 'plate'],
    ['bump', 'rotor', 'ramp'],
    ['rightBump', 'leftBump', 'rotor'],
    ['leftRamp', 'sling', 'rightRamp'],
  ];
  function currentGoal() {
    return goals[orders[index][p.boss.stage] || 'boss'];
  }
  function matches(kind, side) {
    const [, required, bank] = currentGoal();
    return (required === kind || (required === 7 && (kind === 2 || kind === 3))) &&
      (bank === undefined || side === bank);
  }
  const matrixFont = 'pixel, monospace';
  const ledColor = '#ffc361',
    teal = '#5effda',
    pink = '#ff5e87';
  let mini = null,
    slow = 0,
    lastBreak = -10;
  function reset() {
    mini = null;
    matrix.hidden = true;
    slow = 0;
    lastBreak = -10;
    document.getElementById('machine').classList.remove('burst');
  }
  function jackpot() {
    if (!reduceMotion.matches) {
      const machine = $('machine');
      machine.classList.remove('burst');
      void machine.offsetWidth;
      machine.classList.add('burst');
      slow = 0.9;
    }
    if (data.bossWins === 1) react(2, 'NEONPASS OFFEN!');
    [0, 4, 7, 11, 12, 16, 19, 24].forEach((note, j) =>
      setTimeout(() => {
        if (playing && !paused && finalWait > 0) tone(220 * 2 ** (note / 12), 0.42, 'triangle', 0.31);
      }, j * 86),
    );
  }
  function rate(dt) {
    if (!slow) return 1;
    slow = Math.max(0, slow - dt);
    return 1 - 0.62 * Math.sin((Math.PI * slow) / 0.9);
  }
  function phrase(txt, x, y, size, col = ledColor) {
    panel.fillStyle = col;
    panel.textAlign = 'center';
    panel.textBaseline = 'middle';
    panel.font = size + 'px ' + matrixFont;
    panel.fillText(txt, x, y, 410);
  }
  function dots(x, y, rows, col, s) {
    panel.fillStyle = col;
    rows.forEach((row, r) =>
      [...row].forEach((v, k) => {
        if (v === '#')
          panel.fillRect(
            Math.round(x + (k - row.length / 2) * s),
            Math.round(y + (r - rows.length / 2) * s),
            s,
            s,
          );
      }),
    );
  }
  const fish = ['...####..#', '..######.#', '###.######', '..######.#', '...####..#'];
  const heart = ['.##..##.', '########', '########', '.######.', '..####..', '...##...'];
  function renderMini() {
    const m = mini;
    panel.fillStyle = screenPattern;
    panel.fillRect(0, 0, 432, 300);
    phrase(m.rhythm ? 'NEON-TAKT' : 'FISCHFANG', 216, 28, 39, t.a);
    phrase(m.rhythm ? 'Im Ring den Pfeil drücken' : 'Fang 3 Fische mit dem Korb', 216, 59, 22);
    if (m.done) {
      dots(216, 114, heart, m.won ? teal : pink, 9);
      phrase(m.won ? '+ 10 000 PUNKTE' : 'WEITER GEHT’S!', 216, 175, 36, m.won ? teal : pink);
      phrase(m.open ? 'MITTERNACHTSGRILL OFFEN!' : 'KUGELSCHUTZ · 4 SEKUNDEN', 216, 211, 24);
    } else {
      if (m.rhythm) {
        const x = m.dir ? 315 : 117;
        panel.strokeStyle = m.judge || teal;
        panel.lineWidth = 5;
        panel.beginPath();
        panel.arc(x, 148, 32, 0, Math.PI * 2);
        panel.stroke();
        panel.strokeStyle = m.judge || ledColor;
        panel.lineWidth = 3;
        panel.beginPath();
        panel.arc(x, 148, Math.max(6, 77 - 56 * m.progress), 0, Math.PI * 2);
        panel.stroke();
        phrase(m.dir ? '▶' : '◀', x, 148, 39, Math.abs(m.progress - 0.8) < 0.23 ? teal : ledColor);
        phrase('3 Treffer', 216, 228, 23);
      } else {
        const dest = m.dir ? 315 : 117;
        dots(dest, 98 + 111 * Math.max(0, m.progress), fish, ledColor, 5);
        const x = m.player ? 315 : 117;
        panel.fillStyle = m.judge || teal;
        panel.fillRect(x - 48, 209, 96, 7);
        panel.fillRect(x - 38, 216, 76, 13);
        panel.fillStyle = '#322436';
        for (let j = -3; j <= 3; j++) panel.fillRect(x + j * 10, 218, 4, 8);
      }
      for (let j = 0; j < 5; j++) {
        panel.fillStyle = j < m.sequence.length ? (m.sequence[j] ? teal : pink) : '#653949';
        panel.fillRect(107 + j * 45, 245, 37, 7);
      }
      phrase('◀     FLIPPER     ▶     ·     ZUG überspringt', 216, 276, 20, '#ffd7bd');
    }
    panel.fillStyle = '#04000d2e';
    for (let y = 0; y < 300; y += 4) panel.fillRect(0, y, 432, 1);
  }
  function launch() {
    clearControls();
    p.miniPlayed = true;
    mini = {
      rhythm: index % 2 === 1,
      sequence: [],
      progress: -0.65,
      dir: Math.floor(Math.random() * 2),
      player: 0,
      judge: null,
    };
    matrix.hidden = false;
    relay();
    announce('');
    renderMini();
  }
  function finishMini() {
    mini = null;
    matrix.hidden = true;
    saveBall = Math.max(4, saveBall);
    clearControls();
    announce('KUGELSCHUTZ', 0.64);
  }
  function inputEvent(key, after) {
    if (!mini) return false;
    if (!after) return true;
    if (key === 'fire') {
      finishMini();
      return true;
    }
    if (key !== 'l' && key !== 'r') return true;
    const side = Number(key === 'r');
    mini.player = side;
    if (mini.rhythm && !mini.judge && mini.progress >= 0) {
      mini.judge = side === mini.dir && Math.abs(mini.progress - 0.8) < 0.24 ? teal : pink;
      tone(mini.judge === teal ? 840 : 120, 0.19, 'triangle', 0.42);
    } else relay(0.45);
    return true;
  }
  function tick(dt) {
    if (
      !mini &&
      data.miniEnabled &&
      mode !== 2 &&
      !p.miniPlayed &&
      !p.boss &&
      !p.won &&
      p.hits >= 5 &&
      balls.length === 1 &&
      !balls[0].held &&
      !balls[0].ramp &&
      balls[0].y < 510 &&
      gameTime > 1.6
    )
      launch();
    if (!mini) return false;
    const m = mini;
    if (m.done) {
      if ((m.done -= dt) <= 0) finishMini();
      return true;
    }
    m.progress += dt / (m.rhythm ? 1.18 : 0.98);
    if (m.progress >= (m.rhythm ? 1.07 : 1)) {
      const good = m.rhythm ? m.judge === teal : m.dir === m.player;
      tone(good ? 660 : 145, 0.13, 'triangle', 0.37, good ? 1000 : 72);
      m.sequence.push(good);
      m.progress = 0;
      m.judge = null;
      m.dir = Math.random() < 0.64 ? 1 - m.dir : m.dir;
      if (m.sequence.length >= 5) {
        m.done = 1.5;
        m.won = m.sequence.filter(Boolean).length >= 3;
        if (m.won) {
          m.open = !isUnlocked(6);
          data.miniWins++;
          p.score += 10000;
          save();
          confetti();
          jingle();
          react(t.host, 'BONUS GEKNACKT!');
        }
      }
    }
    if (Math.floor(m.progress * 45) !== m.lastFrame || m.done) {
      renderMini();
      m.lastFrame = Math.floor(m.progress * 45);
    }
    return true;
  }
  function beginBoss(stage = 0) {
    if (p.boss || p.won) return;
    p.miniPlayed = true;
    p.boss = { stage, flash: 0 };
    const [name, host, quote] = bosses[index];
    announce(name.toUpperCase(), 1.25);
    react(host, quote);
    saveBall = Math.max(saveBall, 10);
    tone(110, 0.85, 'sawtooth', 0.14, 46);
    lastBreak = -10;
  }
  function restore() {
    if (p.tasks.every((n, i) => n >= t.targets[i]) && !p.won && !p.boss)
      beginBoss(mode === 1 ? data.bossStage[index] : 0);
  }
  function advance(kind, side) {
    const boss = p.boss;
    if (!boss || tilted > 0 || gameTime - lastBreak < 0.1) return;
    if (!matches(kind, side)) return;
    boss.stage++;
    lastBreak = gameTime;
    boss.flash = gameTime + 0.28;
    score(2500, 250, 456, t.b);
    relay();
    tone(260 + boss.stage * 115, 0.21, 'triangle', 0.45, 1160);
    if (boss.stage === 4) {
      finale();
      return;
    }
    if (mode === 1 && !data.wins[index]) {
      data.bossStage[index] = boss.stage;
      save();
    }
    if (boss.stage > 1) {
      announce(goal(), 0.9);
      saveBall = Math.max(saveBall, 6);
    }
  }
  function goal() {
    return currentGoal()[0];
  }
  function markGoals() {
    const radius = reduceMotion.matches ? 4 : 4 + Math.sin(time * 6);
    function mark(kind, side, x, y) {
      if (!matches(kind, side)) return;
      circle(x, y, radius + 3, '#0c0826', teal, 2);
      circle(x, y, radius, ledColor);
    }
    for (const b of bumpers) if (!(b.restoreAt > gameTime))
      mark(0, b.x === 250 ? null : Number(b.x > 250), b.x, b.y - b.r);
    for (const w of walls) {
      if (w.kind === 'target' && !w.down) mark(1, w.side, w.x + (w.side ? -12 : 12), w.y + 16);
      if (w.kind === 'sling' && w.y === 578) mark(2, w.side, w.x, w.y);
    }
    for (const r of ramps) mark(3, r.side, r.x, r.y);
    mark(5, null, ...kits[index].spinner);
    for (const g of gates) mark(6, null, g.x, g.y);
  }
  function target() {
    return [
      250 + Math.sin(gameTime * (1.1 + index * 0.09)) * [100, 122, 81, 72, 116, 105, 126, 119][index],
      446 + Math.cos(gameTime * 2) * 22,
    ];
  }
  function strike(b) {
    if (!p.boss || tilted > 0) return;
    if (p.boss.stage !== 3) {
      // Stage one and two defend the centre. The action is signalled by
      // the moving prop and never captures more than one ball at a time.
      const tool = guard();
      if (gameTime < p.boss.nextGuard || Math.hypot(tool.x - b.x, tool.y - b.y) > 30) return;
      p.boss.nextGuard = gameTime + 2.5;
      if (tool.host === 1) {
        b.catchTime = 0.95;
        b.fromX = b.x;
        b.fromY = b.y;
        b.vx = b.vy = 0;
        castCue(ac, data.fx, 'martin');
      } else {
        b.vy = -Math.max(550, Math.abs(b.vy) * 0.9);
        b.vx = tool.host === 3 ? (b.x < 250 ? -220 : 220) : b.x < 250 ? 330 : -330;
        if (tool.host === 0) meow(1.16);
        else relay();
      }
      score(800, tool.x, tool.y, t.a);
      return;
    }
    const [x, y] = target();
    if (Math.hypot(x - b.x, y - b.y) > 49) return;
    advance(4);
    if (!p.boss) {
      b.vy = -710;
      b.vx = b.x < 250 ? 235 : -235;
    }
  }
  function hud() {
    if (!p.boss) return;
    $('hint').textContent = bosses[index][0] + ' · ' + goal();
    $('timer').textContent = 'BOSS ' + (p.boss.stage + 1) + ' / 4';
  }
  function guard() {
    const host = bosses[index][1],
      wave = Math.sin(gameTime * (host === 2 ? 2.3 : 1.72));
    return {
      host,
      x: 250 + wave * (host === 1 ? 66 : 131),
      y: host === 3 ? 463 + Math.cos(gameTime * 2) * 46 : 451 + Math.sin(gameTime * 3) * 20,
    };
  }
  function draw() {
    if (!p.boss) return;
    const [, host] = bosses[index];
    const [x, y] = p.boss.stage === 3 ? target() : [250, 460];
    glow(t.b, 9);
    circle(x, y, 46, '#080629', p.boss.flash > gameTime ? 'white' : t.b, 4);
    off();
    portrait(host, x, y, 83, 0.12 * Math.sin(time * 4));
    if (p.boss.stage < 3 && !(gameTime < p.boss.nextGuard)) {
      const prop = guard();
      c.save();
      c.translate(prop.x, prop.y);
      if (prop.host === 0) {
        circle(0, 0, 22, '#c4cdd7', '#150c1a', 3);
        circle(0, 6, 10, '#9d657b');
        for (const x of [-11, 0, 11]) circle(x, -8 + Math.abs(x) * 0.19, 4, '#9d657b');
      } else if (prop.host === 1) {
        box(-22, -17, 44, 16, 9, '#ffa53a');
        box(-24, -2, 48, 7, 3, '#99e33a');
        box(-23, 4, 46, 9, 4, '#73271d');
        box(-22, 12, 44, 8, 4, '#faab47');
      } else if (prop.host === 2) portrait(prop.x < 250 ? 4 : 5, 0, 0, 55, Math.sin(gameTime * 5) * 0.25);
      else {
        box(-25, -15, 50, 30, 4, t.b, '#0c0c2a', 2);
        label('VIP', 0, 0, 24, '#221231');
      }
      c.restore();
    }
    for (let i = 0; i < 4; i++)
      box(167 + i * 42, 549, 38, 9, 2, i >= p.boss.stage ? t.a : '#341b32', '#070a12', 2);
    box(111, 510, 278, 34, 7, '#0c0826', t.a, 2);
    label(goal(), 250, 528, Math.min(24, 375 / goal().length), t.b);
    if (p.boss.stage < 3) markGoals();
    if (p.boss.stage === 3) {
      for (let k = 0; k < 4; k++) {
        const a = (k * Math.PI) / 2 + time * 3;
        line(x + 49 * Math.cos(a), y + 49 * Math.sin(a), x + 57 * Math.cos(a), y + 57 * Math.sin(a), t.a, 4);
      }
    }
  }
  return {
    reset,
    rate,
    jackpot,
    restore,
    beginBoss,
    tick,
    advance,
    strike,
    hud,
    draw,
    input: inputEvent,
    busy: () => !!mini,
  };
})();
