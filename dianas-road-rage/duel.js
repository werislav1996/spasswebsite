// Two independent simulation states use the same route seed, tuning and clock.
// Input and save references are restored before the renderer or UI observes them.
(() => {
  const race = $('race'),
    wind = $('wind'),
    pen = wind.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const drivers = ['ted', 'martin', 'lara'];
  let duelHost,
    rival = 0,
    track = 0,
    peerKeys = {},
    peerPad = {},
    peerSave,
    matchEnded = false;
  window.duelPeer = null;
  const meters = [0, 1].map((n) => {
    const box = document.createElement('div');
    box.className = 'splitPanel';
    box.innerHTML =
      '<div class="splitReadout"><b></b><span></span><i></i><small></small></div><div class="splitCall"></div><div class="splitKeys"></div>';
    box.dataset.player = n;
    race.append(box);
    const keysNode = box.querySelector('.splitKeys');
    for (const [code, text] of [
      ['ArrowLeft', '◀'],
      ['ArrowDown', '▼'],
      ['ArrowRight', '▶'],
      ['KeyQ', 'L'],
      ['Space', 'Turbo'],
      ['KeyE', 'R'],
    ]) {
      const btn = document.createElement('button');
      btn.textContent = text;
      btn.dataset.split = code;
      btn.onpointerdown = (e) => {
        btn.setPointerCapture(e.pointerId);
        btn.classList.add('active');
        send(n, code, true);
      };
      btn.onlostpointercapture = () => {
        btn.classList.remove('active');
        send(n, code, false);
      };
      keysNode.append(btn);
    }
    return box;
  });
  window.duelMenu = () => {
    const driver = drivers[rival];
    dialog(
      'Duell am selben Gerät',
      '<div class="duelDrivers"><div><img src="../assets/cast/diana.webp" alt="">Diana</div><strong>VS</strong><div><img src="../assets/cast/' +
        driver +
        '.webp" alt="">' +
        names[driver] +
        '</div></div>' +
        '<div class="row">' +
        button('◀', 'changeDuel(-1)') +
        '<span>Spieler 2 wählen</span>' +
        button('▶', 'changeDuel(1)') +
        '</div>' +
        '<label class="routePick">Strecke<select id="duelTrack">' +
        tracks
          .map(
            ([name], i) =>
              '<option value="' + i + '" ' + (track === i ? 'selected' : '') + '>' + name + '</option>',
          )
          .join('') +
        '</select></label>' +
        '<p>Beide fahren mit ' +
        bikes[save.bike][0] +
        ' und gleicher Abstimmung. Wer zuerst im Ziel ist, gewinnt.</p>' +
        '<div class="matchKeys"><b>Diana</b><b>' +
        names[driver] +
        '</b><span>A / D · S bremsen</span><span>← / → · ↓ bremsen</span><span>Q / E · W Wheelie</span><span>J / L · ↑ Wheelie</span><span>Leertaste · Turbo</span><span>Enter · Turbo</span></div>' +
        (driver === 'ted'
          ? '<p class="pink">👍 Grüsst euch in der Nähe gleichzeitig für den Freundschaftsturbo.</p>'
          : '') +
        button('Duell starten', 'restartDuel()', 'primary'),
      modes,
    );
    $('duelTrack').onchange = (e) => (track = +e.target.value);
  };
  window.changeDuel = (delta) => {
    rival = (rival + delta + 3) % 3;
    duelMenu();
  };
  window.endDuel = () => {
    duelHost = null;
    race.classList.remove('split');
    window.duelPeer = null;
    peerSave = null;
    peerKeys = {};
    peerPad = {};
  };
  window.restartDuel = () => {
    endDuel();
    matchEnded = false;
    start('duel', track);
    const friend = drivers[rival] === 'ted';
    duelHost = g;
    Object.assign(g, {
      driver: 'diana',
      color: paints[save.paint],
      bike: save.bike,
      friendly: friend,
      npc: [],
      x: -0.5,
    });
    peerSave = structuredClone(save);
    peerSave.paint = save.paint === 1 ? 2 : 1;
    window.duelPeer = Object.assign(structuredClone(g), {
      driver: drivers[rival],
      color: paints[peerSave.paint],
      x: 0.5,
    });
    race.dataset.friendly = String(friend);
    race.classList.add('split');
    for (const btn of race.querySelectorAll(
      '[data-split="KeyQ"],[data-split="KeyE"],[data-key="KeyE"],[data-key="KeyQ"]',
    )) {
      const left = (btn.dataset.split || btn.dataset.key) === 'KeyQ';
      btn.textContent = (friend ? '👍 ' : '🖕 ') + (left ? 'L' : 'R');
      btn.setAttribute(
        'aria-label',
        (friend ? 'Daumen hoch ' : 'Stinkefinger ') + (left ? 'links' : 'rechts'),
      );
    }
    refreshDuel();
  };
  function asPeer(fn) {
    const player = g,
      originalKeys = keys,
      originalPad = pad,
      profile = save;
    try {
      g = window.duelPeer;
      keys = peerKeys;
      pad = peerPad;
      save = peerSave;
      fn();
    } finally {
      g = player;
      keys = originalKeys;
      pad = originalPad;
      save = profile;
    }
  }
  function send(n, code, on) {
    if (!window.duelPeer || state !== 'play') return;
    if (n === 0) press(code, on);
    else asPeer(() => press(code, on));
  }
  const keyMap = {
    ArrowLeft: 'ArrowLeft',
    ArrowRight: 'ArrowRight',
    ArrowUp: 'KeyW',
    ArrowDown: 'ArrowDown',
    KeyM: 'KeyV',
    KeyJ: 'KeyQ',
    KeyL: 'KeyE',
    KeyK: 'KeyH',
    Enter: 'Space',
    NumpadEnter: 'Space',
  };
  const routeKey = (e) => {
    if (!window.duelPeer || state !== 'play' || !keyMap[e.code]) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (!e.repeat) send(1, keyMap[e.code], e.type === 'keydown');
  };
  addEventListener('keydown', routeKey, true);
  addEventListener('keyup', routeKey, true);
  const originalPause = pause;
  pause = () => {
    peerKeys = {};
    peerPad = {};
    originalPause();
  };
  // In a local duel both racers can give each other a shared boost.
  const originalHand = triggerHand;
  triggerHand = (key) => {
    const wasReady = g.cool <= 0;
    originalHand(key);
    if (g.mode !== 'duel' || !g.friendly || !wasReady || !g.hand) return;
    g.note = g.driver === 'ted' ? 'PFOTE HOCH! ♥' : 'BRAVO TED!';
    const other = g === window.duelPeer ? duelHost : window.duelPeer;
    g.lastWave = g.t;
    if (other && g.t - other.lastWave < 1.1 && Math.abs(other.z - g.z) < 35) {
      for (const rider of [other, g]) {
        rider.friendTime = 2.4;
        rider.surge = 0.7;
        rider.note = 'FREUNDSCHAFTSTURBO ♥';
        rider.until = rider.t + 1.45;
        rider.lastWave = -10;
      }
      turboSound();
    }
  };
  const soloPoll = poll;
  poll = () => {
    soloPoll();
    if (!window.duelPeer || state !== 'play') return;
    let pad2;
    try {
      pad2 = navigator.getGamepads?.()[1];
    } catch {
      return;
    }
    if (!pad2) {
      peerPad = {};
      return;
    }
    for (const [code, key] of Object.entries({
      ArrowLeft: 14,
      ArrowRight: 15,
      ArrowDown: 1,
      KeyW: 3,
      KeyQ: 4,
      KeyE: 5,
      KeyH: 2,
      Space: 0,
    })) {
      const held = !!(
        pad2.buttons[key]?.pressed ||
        (code === 'ArrowLeft' && pad2.axes[0] < -0.23) ||
        (code === 'ArrowRight' && pad2.axes[0] > 0.23)
      );
      const previous = peerPad[code];
      peerPad[code] = held;
      if (!previous && held) asPeer(() => action(code));
    }
  };
  const tick = simulate;
  simulate = (dt) => {
    const peer = window.duelPeer;
    if (!peer || g?.mode !== 'duel') {
      tick(dt);
      return;
    }
    if (matchEnded) return;
    tick(dt);
    asPeer(() => tick(dt));
    if (g.finished || peer.finished) {
      matchEnded = true;
      state = 'result';
      const tied = !!(g.finished && peer.finished);
      const winner = g.finished ? g : peer,
        loser = g.finished ? peer : g;
      const title = tied
        ? 'Fotofinish · Gleichstand'
        : (winner === g ? 'Diana' : names[winner.driver]) + ' gewinnt!';
      refreshDuel();
      dialog(
        title,
        '<div class="row"><img class="portrait" src="../assets/cast/' +
          winner.driver +
          '.webp" alt=""><p>' +
          tracks[track][0] +
          '<br>' +
          displayTime(winner.t) +
          ' · ' +
          Math.round(Math.max(0, winner.len - loser.z)) +
          ' m Vorsprung</p></div>' +
          button('Revanche', 'restartDuel()', 'primary') +
          button('Neue Paarung', 'home();duelMenu()') +
          button('Hauptmenü', 'home()'),
        null,
      );
      tone(660, 0.23, 0.24);
      tone(990, 0.33, 0.21, 'triangle', 0.15);
    }
  };
  function refreshDuel() {
    [g, window.duelPeer].forEach((r, i) => {
      const box = meters[i],
        other = i ? g : window.duelPeer,
        delta = Math.round(r.z - other.z);
      box.querySelector('b').textContent =
        (i ? names[r.driver] : 'Diana') + ' · ' + Math.round(r.speed * 3.6) + ' km/h';
      box.querySelector('span').textContent =
        Math.max(0, Math.ceil(r.len - r.z)) + ' m · ' + (delta > 0 ? '+' : '') + delta + ' m';
      box.querySelector('i').style.setProperty('--fill', (r.boost || r.friendTime ? 100 : r.rage) + '%');
      box.querySelector('small').textContent =
        r.boost || r.friendTime ? 'TURBO' : r.rage >= 100 ? 'TURBO BEREIT' : Math.round(r.rage) + '%';
      box.querySelector('.splitCall').textContent =
        r.t < 0
          ? Math.ceil(-r.t)
          : roadShow.hint(r) || (r.until > r.t ? r.note : r.t < r.talkUntil ? r.lastLine : '');
    });
  }
  const baseHud = hud;
  hud = () => {
    if (window.duelPeer && g?.mode === 'duel') refreshDuel();
    else baseHud();
  };
  // Edge motion scales with *distance travelled*, so acceleration and braking
  // are visible even on a long straight. Leave the centre completely clear.
  function stream(r, x, y, w, h) {
    const surge = r.boost || r.friendTime || r.shortcut;
    const roadSpeed = Math.max(0, r.speed - 14);
    const strength = Math.min(
      1,
      roadSpeed / 120 +
        (0.46 * roadSpeed) / Math.max(25, maxSpeed() / 3.6 - 14) +
        Math.max(0, r.acceleration || 0) * 0.002,
    );
    if (!strength || r.crash > 0) return;
    const count = Math.floor(10 + strength * 24);
    pen.save();
    pen.beginPath();
    pen.rect(x, y, w, h);
    pen.clip();
    pen.translate(x + w * 0.5 - r.lean * w * 0.025, y + h * 0.43);
    for (let n = 0; n < count; n++) {
      const v = (n * 0.6180339 + r.z / (25 + 7 * (n % 5))) % 1,
        t = 0.55 + 0.66 * v * v;
      const tx = (n % 2 ? 1 : -1) * w * 0.51,
        ty = h * (((n * 0.75487766) % 1) - 0.38) * 1.35;
      const length = 0.024 + (0.09 + (surge ? 0.17 : 0)) * strength * v;
      pen.strokeStyle = surge ? (n % 2 ? '#68fff9' : '#f988ff') : '#fffbde';
      pen.globalAlpha = Math.sin(v * Math.PI) * strength * (surge ? 0.74 : 0.42);
      pen.lineWidth = (1 + strength) * (0.6 + v);
      pen.beginPath();
      pen.moveTo(tx * t, ty * t);
      pen.lineTo(tx * (t + length), ty * (t + length));
      pen.stroke();
    }
    pen.restore();
  }
  let clean = true;
  function velocity() {
    if (g && (state === 'play' || state === 'replay') && save.high && !reduced.matches) {
      const w = innerWidth,
        h = innerHeight;
      if (wind.width !== w || wind.height !== h) {
        wind.width = w;
        wind.height = h;
      }
      pen.clearRect(0, 0, w, h);
      clean = false;
      if (window.duelPeer) {
        const width = w >= h ? w / 2 : w,
          height = w >= h ? h : h / 2;
        stream(g, 0, 0, width, height);
        stream(window.duelPeer, w - width, h - height, width, height);
      } else stream(g, 0, 0, w, h);
    } else if (!clean) {
      pen.clearRect(0, 0, wind.width, wind.height);
      clean = true;
    }
    requestAnimationFrame(velocity);
  }
  requestAnimationFrame(velocity);
})();
