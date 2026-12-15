// The hall is a live view of the same cabinet catalogue, scores and unlocks as the game.
(() => {
  const open = document.createElement('button');
  open.id = 'openHall';
  open.innerHTML = '<span aria-hidden="true">▦</span> Automaten';
  document.querySelector('header strong').replaceWith(open);
  document.querySelector('header a').textContent = '‹ Zur Website';
  const hall = document.createElement('dialog');
  hall.id = 'arcadeHall';
  hall.setAttribute('aria-label', 'Spielhalle');
  hall.innerHTML = `<div class="hallBar"><button data-close>‹ Zurück</button><strong>TED <em>ARCADE</em></strong><button data-shop>Werkstatt</button></div>
 <div class="gallery">
  <div class="showroom"></div>
  <button class="hallArrow" data-step="-1" aria-label="Vorheriger Automat">‹</button>
  <button class="hallArrow" data-step="1" aria-label="Nächster Automat">›</button>
 </div>
 <div class="hallInfo" aria-live="polite"><small></small><h2></h2><p></p><div class="bulbs"></div>
 <button class="primary" data-go>Automat wählen</button></div>
 <section class="custom" hidden><h2>Werkstatt</h2><div class="styles"></div><p></p><button data-reset>Originalfarben</button></section>`;
  document.body.append(hall);
  const el = (s) => hall.querySelector(s);
  const machines = [];
  const playerNames = ['ted', 'martin', 'diana', 'lara'];
  let current = 0,
    shop = false;
  const skins = [
    ['Original', '', () => true, ''],
    ['Kirschrot', '#ff405b', () => true, ''],
    ['Eisblau', '#71eaff', () => data.shots >= 5, '5 Kugeln abschiessen'],
    ['Violett', '#ae79ff', () => data.ramps >= 3, '3 Rampenfahrten schaffen'],
    ['Limette', '#caff4e', () => data.multi > 0, 'Multiball auslösen'],
    [
      'Gold',
      '#ffbd2b',
      () => data.bossWins > 0 || data.wins.some(Boolean),
      'Einen Boss oder Kampagnentisch besiegen',
    ],
  ];
  const parts = [
    ['Kugel', 'ballColor'],
    ['Flipper', 'flipperColor'],
    ['Gehäuse', 'trimColor'],
  ];
  function paintDeck(canvas, q, i) {
    const p = canvas.getContext('2d');
    p.setTransform(0.5, 0, 0, 0.5, 0, 0);
    p.fillStyle = q.ink;
    p.fillRect(0, 0, 540, 900);
    function stroke(col, width, pts) {
      p.strokeStyle = col;
      p.lineWidth = width;
      p.lineJoin = p.lineCap = 'round';
      p.beginPath();
      pts.forEach(([x, y]) => p.lineTo(x, y));
      p.stroke();
    }
    function light(x, y, r, fill, border) {
      p.fillStyle = fill;
      p.strokeStyle = border;
      p.lineWidth = 8;
      p.beginPath();
      p.arc(x, y, r, 0, Math.PI * 2);
      p.fill();
      p.stroke();
    }
    p.save();
    p.translate(270, 410);
    for (let j = 0; j < 16; j++) {
      p.rotate(Math.PI / 8);
      stroke('#ffffff0d', 23, [
        [0, 0],
        [0, 530],
      ]);
    }
    p.restore();
    for (const side of [0, 1]) {
      const x = (n) => (side ? 540 - n : n);
      const rail = [
        [x(121), 510],
        [x(57), 340],
        [x(65), 170],
        [x(132), 80],
        [x(263), 62],
      ];
      stroke('#070b21', 48, rail);
      stroke('#c2b9cb', 35, rail);
      stroke(q.a, 17, rail);
      for (let j = 0; j < 8; j++) light(x(30), 383 + j * 32, 9, j % 2 ? q.b : q.a, '#211438');
      stroke(q.a, 12, [
        [x(64), 553],
        [x(88), 681],
        [x(151), 722],
      ]);
      const blade = [
        [x(157), 739],
        [x(239), 789],
      ];
      stroke('#160920', 46, blade);
      stroke(data.flipperColor || '#ed4168', 34, blade);
      stroke('#fffde0', 14, blade);
    }
    for (const [x, y] of q.bumps) {
      light(x, y, 46, q.ink, q.b);
      light(x, y, 28, q.a, 'white');
    }
    light(270, 480, 88, '#120e26', q.a);
    p.fillStyle = q.b;
    p.font = '76px pixel,monospace';
    p.textAlign = 'center';
    p.fillText(q.logo, 270, 503, 290);
    for (let j = 0; j < 5; j++) light(168 + j * 51, 618, 14, j % 2 ? q.a : q.b, '#100c25');
    light(345, 613, 20, data.ballColor || '#bcd6ec', 'white');
    p.fillStyle = '#060516';
    p.fillRect(20, 820, 500, 65);
    p.fillStyle = '#ffb43d';
    p.font = '50px pixel,monospace';
    p.fillText('★  ' + format(data.records[i]) + '  ★', 270, 870);
  }
  tables.forEach((q, i) => {
    const m = document.createElement('button');
    m.className = 'miniCab';
    m.innerHTML = `<div class="backBox"><div class="bulbRow"></div><img alt="" src="../assets/cast/${playerNames[q.host]}.webp"><b>${q.logo}</b><div class="bulbRow"></div></div>
   <div class="glass"><canvas width="270" height="450"></canvas></div>
   <div class="coinBox"><i></i><span></span><i></i></div><div class="legs"></div>`;
    m.style.setProperty('--tone', q.a);
    m.style.setProperty('--light', q.b);
    m.style.setProperty('--ink', q.ink);
    m.onclick = () => {
      if (current === i) {
        if (!shop) choose();
      } else goto(i);
    };
    el('.showroom').append(m);
    machines.push(m);
    const dot = document.createElement('button');
    dot.textContent = '0' + (i + 1);
    dot.onclick = () => goto(i);
    el('.bulbs').append(dot);
  });
  function sync() {
    const q = tables[current],
      available = isUnlocked(current);
    machines.forEach((m, i) => {
      const offset = ((i - current + tables.length + 4) % tables.length) - 4;
      m.style.setProperty('--offset', offset);
      m.style.setProperty('--depth', Math.abs(offset));
      m.classList.toggle('sealed', !isUnlocked(i));
      m.classList.toggle('central', offset === 0);
      m.style.visibility = Math.abs(offset) > 2 ? 'hidden' : 'visible';
      m.tabIndex = -1;
      m.style.setProperty('--trim', data.trimColor || tables[i].a);
      m.setAttribute('aria-label', isUnlocked(i) ? tables[i].name : 'Geheimautomat');
      const dot = el('.bulbs').children[i];
      dot.setAttribute('aria-pressed', String(i === current));
      dot.textContent = isUnlocked(i) ? '0' + (i + 1) : '?';
      dot.setAttribute('aria-label', 'Automat ' + (i + 1));
      if (Math.abs(offset) <= 2) paintDeck(m.querySelector('canvas'), tables[i], i);
    });
    hall.style.setProperty('--a', q.a);
    hall.style.setProperty('--b', q.b);
    el('.hallInfo small').textContent =
      (current >= 6 ? 'BONUSAUTOMAT' : 'AUTOMAT') +
      ' 0' +
      (current + 1) +
      ' / 0' +
      tables.length +
      (data.wins[current] ? '  ★' : '');
    el('.hallInfo h2').textContent = available ? q.name : 'Geheimautomat';
    el('.hallInfo p').textContent = available ? q.desc : unlockHint(current);
    el('[data-go]').disabled = !available;
    el('[data-go]').textContent = available ? 'Automat wählen' : 'Gesperrt';
  }
  function goto(i) {
    current = (i + tables.length) % tables.length;
    sync();
    audioStart();
    tone(390 + current * 38, 0.085, 'triangle', 0.23, 720);
    noise(0.04, 0.12);
  }
  function choose() {
    if (!isUnlocked(current)) return;
    if (mode === 1 && (current >= 6 || ($('prev').disabled && current !== index))) {
      $('mode').selectedIndex = 0;
      $('mode').onchange();
    }
    select(current);
    hall.close();
  }
  function setShop(on) {
    shop = on;
    hall.classList.toggle('workshop', shop);
    el('.custom').hidden = !on;
    el('.hallInfo').hidden = on;
    el('[data-shop]').textContent = shop ? 'Zur Auswahl' : 'Werkstatt';
    if (!on) return;
    el('.styles').replaceChildren();
    el('.custom p').textContent = 'Wähle eine Farbe. Änderungen bleiben gespeichert.';
    for (const [title, key] of parts) {
      const row = document.createElement('fieldset');
      row.innerHTML = '<legend>' + title + '</legend>';
      skins.forEach(([name, col, owned, hint]) => {
        const b = document.createElement('button');
        b.style.setProperty('--swatch', col || '#ece7ff');
        b.setAttribute('aria-label', title + ' · ' + name);
        b.title = name + (owned() ? '' : ' · ' + hint);
        b.setAttribute('aria-pressed', String((data[key] || '') === col));
        b.textContent = owned() ? ((data[key] || '') === col ? '✓' : col ? '' : '↶') : '×';
        b.onclick = () => {
          if (!owned()) {
            el('.custom p').textContent = name + ' freischalten · ' + hint;
            return;
          }
          data[key] = col;
          save();
          sync();
          setShop(true);
          el('.custom p').textContent = title + ' · ' + name;
          tone(540, 0.15, 'triangle', 0.19, 910);
        };
        row.append(b);
      });
      el('.styles').append(row);
    }
  }
  el('[data-reset]').onclick = () => {
    for (const [, key] of parts) data[key] = '';
    save();
    sync();
    setShop(true);
  };
  el('[data-go]').onclick = choose;
  el('[data-shop]').onclick = () => setShop(!shop);
  el('[data-close]').onclick = () => hall.close();
  hall
    .querySelectorAll('[data-step]')
    .forEach((b) => (b.onclick = () => goto(current + Number(b.dataset.step))));
  open.onclick = () => {
    if (playing) return;
    current = index;
    setShop(false);
    sync();
    hall.showModal();
    el('[data-go]').focus({ preventScroll: true });
  };
  hall.addEventListener('keydown', (e) => {
    e.stopPropagation();
    if (['ArrowLeft', 'ArrowRight'].includes(e.key)) {
      e.preventDefault();
      goto(current + (e.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  hall.addEventListener('close', () => {
    showcase = 0;
    select(index);
  });
  let touchX,
    swiped = false;
  el('.gallery').addEventListener('pointerdown', (e) => {
    touchX = e.clientX;
    swiped = false;
  });
  el('.gallery').addEventListener(
    'click',
    (e) => {
      if (swiped && e.detail) {
        e.stopImmediatePropagation();
        swiped = false;
      }
    },
    true,
  );
  el('.gallery').addEventListener('pointerup', (e) => {
    if (Math.abs(e.clientX - touchX) > 44) {
      goto(current + (e.clientX < touchX ? 1 : -1));
      swiped = true;
    }
  });
})();
