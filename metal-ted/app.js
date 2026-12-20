/* METAL TED — Operation Nassfutter
 * SUCHANKER: ARCADE_OBERFLAECHE / GETRENNTES_ZIELEN_V2 / GRANATEN_WURFVORSCHAU_V3 / KONTEXT_AKTION_V3 / TOUCH_MEHRFACH
 */
(function (root) {
  'use strict';
  const $ = (id) => document.getElementById(id),
    clamp = (n, a, b) => Math.max(a, Math.min(b, n)),
    finite = (n, f = 0) => (Number.isFinite(n) ? n : f);
  const STORE = 'metal-ted-v1',
    MISSIONS = root.METAL_MISSIONS || [],
    keys = new Set(),
    held = new Map();
  const media = (q) => !!(root.matchMedia && root.matchMedia(q).matches);
  let touch = media('(pointer: coarse)'),
    screen = 'loading',
    selected = 0,
    optionsReturn = 'title',
    renderer = null,
    game = null,
    audio = null,
    padPointer = null,
    pad = { x: 0, y: 0 },
    lastTime = 0,
    hudClock = 0,
    pendingResult = 0,
    loadingStart = false,
    lastOrientation = '',
    currentLayout = null,
    resultSaved = false;
  let aimPointer = null,
    aimVector = { x: 1, y: 0 },
    aimStick = { x: 0, y: 0, fire: false },
    ignoreMouseUntil = 0;
  let grenadeQueued = false,
    priorContext = '',
    invalidUntil = 0;
  const mouse = { clientX: 0, clientY: 0, active: false, inside: false, buttons: new Set() };
  let bannerLife = 0,
    toastLife = 0,
    radioLife = 0,
    priorSection = '',
    priorVehicle = false,
    readyResolve;
  const ready = new Promise((resolve) => {
    readyResolve = resolve;
  });
  let stored = {};
  try {
    stored = JSON.parse(root.localStorage.getItem(STORE) || '{}') || {};
  } catch (_) {}
  const prefs = {
    autoFire: typeof stored.autoFire === 'boolean' ? stored.autoFire : touch,
    assist: stored.assist !== false,
    // Beide Profile nutzen bereits die vollen Canvas- und Partikelgrenzen.
    quality: stored.quality === 'ultra' ? 'ultra' : 'standard',
    reducedMotion:
      typeof stored.reducedMotion === 'boolean' ? stored.reducedMotion : media('(prefers-reduced-motion: reduce)'),
    voices: stored.voices === true,
    music: clamp(finite(stored.music, 0.38), 0, 1),
    sfx: clamp(finite(stored.sfx, 0.8), 0, 1),
  };
  let rush = false,
    skin = clamp(Math.floor(finite(stored.skin)), 0, 2);
  const records = {};
  for (const m of MISSIONS) {
    const r = stored.records?.[m.id];
    records[m.id] = {
      score: Math.max(0, Math.floor(finite(r?.score))),
      time: Math.max(0, finite(r?.time)),
      rank: typeof r?.rank === 'string' ? r.rank : '—',
      cleared: !!(r?.cleared || r?.score > 0 || r?.time > 0),
      secrets: Array.isArray(r?.secrets) ? r.secrets : [],
      challenge: !!r?.challenge,
      ...(m.rooftop && { rooftop: r?.rooftop === true }),
    };
  }
  selected = clamp(Math.floor(finite(stored.selected)), 0, Math.max(0, MISSIONS.length - 1));
  function save() {
    try {
      root.localStorage.setItem(STORE, JSON.stringify({ ...stored, ...prefs, version: 2, selected, records, skin }));
    } catch (_) {}
  }
  function text(id, value) {
    const el = $(id),
      s = String(value);
    if (el && el.textContent !== s) el.textContent = s;
  }
  function show(id, value) {
    const el = $(id);
    if (el) el.hidden = !value;
  }
  function nowTime(n) {
    n = Math.max(0, Math.floor(finite(n)));
    return String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0');
  }
  function points(n) {
    return String(Math.max(0, Math.floor(finite(n)))).padStart(6, '0');
  }
  function announce(s) {
    text('announcer', s);
  }
  function bestOverall() {
    return Math.max(0, ...Object.values(records).map((r) => r.score));
  }
  function menuSound(type = 'click') {
    if (!audio) return;
    audio
      .unlock()
      .then(() => audio?.event({ type }))
      .catch(() => {});
  }
  // GRANATEN_WURFVORSCHAU_V3 — hold previews; the last owner's release queues one throw.
  function grenadeHeld() {
    return mouse.buttons.has(2) || keys.has('KeyK') || keys.has('KeyG') || (held.get('grenade')?.size || 0) > 0;
  }
  function releaseGrenade(wasHeld, cancelled = false) {
    if (wasHeld && !grenadeHeld() && !cancelled && screen === 'play') grenadeQueued = true;
  }
  function grenadePreview() {
    return (
      screen === 'play' &&
      ['playing', 'boss'].includes(game?.state) &&
      !game?.player?.vehicle &&
      grenadeHeld() &&
      (game?.player?.grenades || 0) > 0
    );
  }

  // MAUS_WELTKOORDINATEN — renderer coordinates are CSS pixels, never device pixels.
  function mouseWorld() {
    if (!mouse.active || !renderer || !game) return null;
    const b = $('gameCanvas').getBoundingClientRect(),
      scale = finite(renderer.scale, 1);
    if (scale <= 0) return null;
    let x = (mouse.clientX - b.left - finite(renderer.offsetX)) / scale,
      y = (mouse.clientY - b.top - finite(renderer.offsetY)) / scale;
    x /= game.zoom;
    y /= game.zoom;
    const width = game.viewWidth,
      height = 540 / game.zoom;
    if (mouse.buttons.size) {
      x = clamp(x, 0, width);
      y = clamp(y, 0, height);
    }
    return { x: x + game.cameraX, y: y + game.cameraY, visible: x >= 0 && x <= width && y >= 0 && y <= height };
  }
  function rememberAim(x, y) {
    const length = Math.hypot(x, y);
    if (Number.isFinite(length) && length > 0.001) {
      aimVector.x = x / length;
      aimVector.y = y / length;
    }
  }
  function retainMouseAim() {
    const target = mouseWorld(),
      p = game?.player;
    if (target && p) {
      const origin = root.METAL_MUZZLE.pivot(p);
      rememberAim(target.x - origin.x, target.y - origin.y);
    }
    mouse.active = false;
    document.body.classList.remove('mouse-aim');
  }
  function resetAim() {
    aimVector.x = 1;
    aimVector.y = 0;
  }
  // GETRENNTES_ZIELEN_V2 / EINGABE_RECHTS_IST_RECHTS — movement never edits aim.
  function input() {
    const right = keys.has('KeyD') || keys.has('ArrowRight'),
      left = keys.has('KeyA') || keys.has('ArrowLeft');
    const up = keys.has('KeyW') || keys.has('ArrowUp'),
      down = keys.has('KeyS') || keys.has('ArrowDown');
    const button = (name) => (held.get(name)?.size || 0) > 0;
    const target = mouseWorld();
    return {
      move: right || left ? Number(right) - Number(left) : pad.x,
      aimX: aimVector.x,
      aimY: aimVector.y,
      ...(target ? { aimPointX: target.x, aimPointY: target.y } : {}),
      aimSource: target ? 'mouse' : aimStick.fire ? 'stick' : 'retained',
      jump: keys.has('Space') || up || button('jump'),
      fire: mouse.buttons.has(0) || aimStick.fire || keys.has('KeyJ'),
      grenade: grenadeQueued,
      nova: keys.has('KeyQ') || keys.has('KeyL') || button('nova'),
      interact: keys.has('KeyE') || button('interact'),
      crouch: down || pad.y > 0.5,
      autoFire: prefs.autoFire,
    };
  }
  function aimIndicator() {
    if (screen !== 'play' || !game || !['playing', 'boss'].includes(game.state)) {
      document.body.classList.remove('mouse-aim');
      return { active: false };
    }
    const target = mouseWorld();
    document.body.classList.toggle('mouse-aim', !!target?.visible);
    if (target) return { active: target.visible, kind: 'mouse', x: target.x, y: target.y };
    const origin = root.METAL_MUZZLE.pivot(game.player);
    return { active: true, kind: 'stick', x: origin.x + aimVector.x * 140, y: origin.y + aimVector.y * 140 };
  }
  function clearInputs() {
    retainMouseAim();
    keys.clear();
    for (const set of held.values()) set.clear();
    mouse.buttons.clear();
    mouse.inside = false;
    grenadeQueued = false;
    padPointer = null;
    pad.x = 0;
    pad.y = 0;
    aimPointer = null;
    aimStick.x = 0;
    aimStick.y = 0;
    aimStick.fire = false;
    for (const id of ['jumpButton', 'grenadeButton', 'novaButton', 'interactButton', 'aimPad'])
      $(id)?.classList.remove('pressed', 'invalid');
    $('grenadeButton')?.classList.remove('preparing');
    show('grenadeHint', false);
    for (const id of ['padThumb', 'aimThumb']) {
      $(id)?.style.setProperty('--thumb-x', '0px');
      $(id)?.style.setProperty('--thumb-y', '0px');
    }
  }
  function computeLayout(width, height, isTouch, safe = {}) {
    const w = Math.max(240, finite(width, 960)),
      h = Math.max(180, finite(height, 540)),
      portrait = h > w;
    const safeLeft = clamp(finite(safe.left), 0, w * 0.15),
      safeRight = clamp(finite(safe.right), 0, w * 0.15),
      safeTop = clamp(finite(safe.top), 0, h * 0.15),
      safeBottom = clamp(finite(safe.bottom), 0, h * 0.15);
    const usableW = w - safeLeft - safeRight,
      usableH = h - safeTop - safeBottom,
      inset = portrait ? (w < 360 ? 8 : 14) : 12,
      gap = portrait && w < 360 ? 7 : 8;
    const padSize = portrait ? (w < 360 ? 84 : clamp(usableW * 0.27, 98, 118)) : clamp(usableH * 0.205, 72, 110);
    const button = portrait ? (w < 360 ? 44 : clamp(usableW * 0.13, 48, 57)) : clamp(usableH * 0.14, 42, 58);
    const actionWidth = button * 3.16 + gap * 2,
      actionHeight = button * 1.16,
      controlHeight = portrait ? padSize + actionHeight + 36 : padSize;
    let stageW = usableW,
      stageH = usableH,
      stageX = safeLeft,
      stageY = safeTop;
    if (isTouch && portrait) {
      stageH = Math.min(usableW * 0.9, Math.max(180, usableH - controlHeight - 24));
      stageY = safeTop + Math.max(0, Math.floor((usableH - stageH - controlHeight - 14) / 2));
    }
    const controlTop = isTouch && portrait ? stageY + stageH + 14 : safeTop + usableH - padSize - 10,
      moveLeft = safeLeft + inset,
      aimLeft = w - safeRight - inset - padSize;
    const actionLeft = portrait ? w - safeRight - inset - actionWidth : aimLeft - 16 - actionWidth,
      actionTop = portrait ? controlTop : controlTop + padSize - actionHeight - 3;
    const rect = (left, top, width, height) => ({
      left,
      top,
      width,
      height,
      right: left + width,
      bottom: top + height,
    });
    const controlRects = {
      move: rect(moveLeft, controlTop + controlHeight - padSize, padSize, padSize),
      aim: rect(aimLeft, controlTop + controlHeight - padSize, padSize, padSize),
      grenade: rect(actionLeft, actionTop + actionHeight - button, button, button),
      nova: rect(actionLeft + button + gap, actionTop + actionHeight - button, button, button),
      jump: rect(actionLeft + (button + gap) * 2, actionTop, actionHeight, actionHeight),
      interact: rect(moveLeft, portrait ? controlTop + 3 : controlTop - 52, Math.max(120, padSize + 24), 46),
    };
    const viewWidth = clamp((stageW / stageH) * 540, 600, 1280);
    return {
      width: w,
      height: h,
      portrait,
      touch: isTouch,
      stageX,
      stageY,
      stageW,
      stageH,
      viewWidth,
      viewHeight: 540,
      padSize,
      button,
      gap,
      controlTop,
      controlHeight,
      controlRects,
      safeLeft,
      safeRight,
      safeTop,
      safeBottom,
    };
  }
  root.METAL_LAYOUT = { compute: computeLayout };
  function layout() {
    const safeStyle = root.getComputedStyle?.($('safeInsets')),
      safe = {
        left: parseFloat(safeStyle?.paddingLeft) || 0,
        right: parseFloat(safeStyle?.paddingRight) || 0,
        top: parseFloat(safeStyle?.paddingTop) || 0,
        bottom: parseFloat(safeStyle?.paddingBottom) || 0,
      };
    const w = finite(root.visualViewport?.width, root.innerWidth || 960),
      h = finite(root.visualViewport?.height, root.innerHeight || 540),
      next = computeLayout(w, h, touch, safe),
      orientation = next.portrait ? 'portrait' : 'landscape';
    if (lastOrientation && lastOrientation !== orientation) {
      clearInputs();
      if (screen === 'play') pause();
    }
    lastOrientation = orientation;
    currentLayout = next;
    const r = next.controlRects,
      style = $('app').style;
    for (const [key, value] of Object.entries({
      'stage-x': next.stageX,
      'stage-y': next.stageY,
      'stage-w': next.stageW,
      'stage-h': next.stageH,
      pad: next.padSize,
      button: next.button,
      'control-top': next.controlTop,
      'control-height': next.controlHeight,
      'move-left': r.move.left,
      'aim-left': r.aim.left,
      'action-left': r.grenade.left,
      'action-top': r.jump.top - next.controlTop,
      'action-gap': next.gap,
      'interact-left': r.interact.left,
      'interact-top': r.interact.top - next.controlTop,
      'interact-width': r.interact.width,
    }))
      style.setProperty('--' + key, value + 'px');
    document.body.classList.toggle('touch', touch);
    document.body.classList.toggle('portrait', next.portrait);
    if (renderer) {
      const size = renderer.resize();
      game?.setViewport(size?.viewWidth || next.viewWidth);
    }
    updateControls();
    return next;
  }
  function setScreen(next) {
    clearInputs();
    screen = next;
    document.body.dataset.screen = next;
    document.body.classList.toggle('calm', prefs.reducedMotion);
    for (const [name, id] of Object.entries({
      title: 'titleScreen',
      select: 'selectScreen',
      options: 'optionsScreen',
      pause: 'pauseScreen',
      result: 'resultScreen',
      loading: 'loadingScreen',
      error: 'fatalError',
    }))
      show(id, name === next);
    const gameplay = next === 'play' || next === 'pause';
    show('hud', gameplay);
    show('routeStatus', gameplay);
    show('novaStatus', gameplay);
    show('desktopHint', next === 'play' && !touch);
    show('touchControls', next === 'play' && touch);
    if (next !== 'play') {
      show('combo', false);
      show('objective', false);
      show('radio', false);
      show('missionBanner', false);
      show('pickupToast', false);
      show('bossHud', false);
      show('overdriveTag', false);
      show('vehicleStatus', false);
      show('weaponOffer', false);
      show('grenadeHint', false);
    }
    if (next === 'play') {
      document.activeElement?.blur?.();
      $('gameCanvas').tabIndex = 0;
      $('gameCanvas').focus?.({ preventScroll: true });
    }
    updateControls();
  }
  function updateControls() {
    show('touchControls', screen === 'play' && touch);
    show('desktopHint', screen === 'play' && !touch);
    // KONTEXT_AKTION_V3 — one clear action, with tank exit taking priority.
    const inTank = !!game?.player?.vehicle,
      lever = !inTank && game?.nearSwitch,
      offer = !inTank && !lever ? game?.nearWeapon : null,
      weapon = offer ? root.METAL_WEAPONS[offer.weapon] : null,
      available = inTank || !!offer || !!game?.nearVehicle || !!lever;
    show('interactButton', screen === 'play' && touch && available);
    const action = inTank
      ? 'AUSSTEIGEN'
      : lever
        ? 'SCHALTER'
        : weapon
          ? 'WAFFE ' + weapon.letter + ' AUFHEBEN'
          : 'EINSTEIGEN';
    text('interactButton', action);
    $('interactButton').classList.toggle('pickup-action', !!weapon);
    $('interactButton').setAttribute('aria-label', action);
    show('desktopVehicleHint', screen === 'play' && available);
    text('desktopActionText', action);
    text(
      'throwHint',
      inTank ? root.METAL_VEHICLES[game.player.vehicle.type].special.toUpperCase() : 'GRANATE HALTEN / LOS'
    );
    text('throwLabel', inTank ? 'SPEZIAL' : 'GRANATE');
    show('weaponOffer', screen === 'play' && !!weapon);
    if (weapon) {
      text('offerLetter', weapon.letter);
      text('offerName', weapon.name.toUpperCase());
      text('offerAction', touch ? 'AUFHEBEN-TASTE' : 'E · AUFHEBEN');
      $('offerLetter').style.color = weapon.color;
    }
    priorContext =
      (inTank ? 'tank' : lever ? 'switch' : offer || game?.nearVehicle ? 'available' : 'none') +
      ':' +
      (offer?.id || '');
  }
  function applyPrefs() {
    document.body.classList.toggle('reduced-motion', prefs.reducedMotion);
    document.body.classList.toggle('calm', prefs.reducedMotion);
    $('autoFireSetting').checked = prefs.autoFire;
    $('assistSetting').checked = prefs.assist;
    $('ultraSetting').checked = prefs.quality === 'ultra';
    $('motionSetting').checked = prefs.reducedMotion;
    $('voicesSetting').checked = prefs.voices;
    $('musicSetting').value = Math.round(prefs.music * 100);
    $('sfxSetting').value = Math.round(prefs.sfx * 100);
    text('musicValue', Math.round(prefs.music * 100) + '%');
    text('sfxValue', Math.round(prefs.sfx * 100) + '%');
    audio?.setVolume({ master: 0.82, music: prefs.music, sfx: prefs.sfx });
    audio?.setVoices?.(prefs.voices);
    if (game) {
      game.assist = prefs.assist;
      game.reducedMotion = prefs.reducedMotion;
    }
    text(
      'inputHint',
      touch ? 'LINKS LAUFEN · RECHTS ZIELEN & FEUERN' : 'A / D LAUFEN · MAUS ZIELEN & FEUERN · LEER SPRUNG'
    );
    updateControls();
  }
  function choose(index, reset = true) {
    selected = (index + MISSIONS.length) % MISSIONS.length;
    const m = MISSIONS[selected];
    const completed = Object.values(records).filter((r) => r.cleared).length;
    const unlocked = completed >= MISSIONS.length ? 3 : completed ? 2 : 1;
    skin %= unlocked;
    for (const b of $('missionRoster').querySelectorAll('[data-mission]')) {
      const active = b.dataset.mission === m.id,
        r = records[b.dataset.mission];
      b.classList.toggle('selected', active);
      b.setAttribute('aria-pressed', String(active));
      b.classList.toggle('cleared', r.cleared);
      b.querySelector('small').textContent =
        (r.cleared ? '✓ ' + r.rank : 'OFFEN') + '   ·   ' + r.secrets.length + '/3 GEHEIMNISSE';
    }
    text('campaignCount', completed + ' / ' + MISSIONS.length + ' ABGESCHLOSSEN');
    $('bossRush').disabled = completed < MISSIONS.length;
    text('rushNote', completed === MISSIONS.length ? 'Alle Endbosse · Los!' : 'Nach allen Missionen');
    show('skin', unlocked > 1);
    text('skin', ['TED · ORIGINAL', 'TED · ROTES TUCH', 'TED · EISTUCH'][skin]);
    text('selectedMissionLabel', String(selected + 1).padStart(2, '0') + ' · ' + m.name.toUpperCase());
    text('briefBoss', m.name.toUpperCase() + '  /  ' + m.bossName.toUpperCase());
    const r = records[m.id];
    text('briefText', m.subtitle);
    text(
      'briefBest',
      root.METAL_VEHICLES[m.vehicle[0]].name.toUpperCase() +
        '   ·   ' +
        (r.score ? points(r.score) + ' PTS  ·  ' + nowTime(r.time) + '  ·  ' + r.rank : 'NOCH KEIN REKORD')
    );
    const goals = [(r.challenge ? '✓ ' : '☆ ') + m.challenge];
    if (m.rooftop) goals.push((r.rooftop ? '✓ ' : '☆ ') + m.rooftop.label);
    text('briefChallenge', [...goals, m.miniName].join('   ·   '));
    if (reset && game) {
      game.reset(m.id);
      game.setViewport(currentLayout?.viewWidth || 960);
      audio?.setScene(m.id, 'menu');
    }
    save();
    return m;
  }
  function banner(top, main, sub, life = 1.7) {
    $('missionBanner').classList.remove('rival');
    text('bannerTop', top);
    text('bannerMain', main);
    text('bannerSub', sub);
    bannerLife = life;
    show('missionBanner', screen === 'play');
    announce(top + ' ' + main + ' ' + sub);
  }
  function radio(family, line, life = 3.0) {
    if (!renderer) return;
    $('radioPortrait').src = renderer.portrait(family, 100);
    $('radioPortrait').alt = family;
    text('radioName', family.toUpperCase());
    text('radioText', line);
    radioLife = life;
    show('radio', screen === 'play');
  }
  function toast(value, life = 1.2) {
    text('pickupToast', value);
    toastLife = life;
    show('pickupToast', screen === 'play');
  }
  const lines = {
    martin: 'Nassfutter? Nur über meinen Burger!',
    diana: 'Hier wird nur dein Plan abgerissen!',
    lara: 'Ted! Die Dosen bleiben hier!',
  };
  function onEvent(e) {
    renderer?.event(e);
    audio?.event(e);
    if (e.type === 'restore') {
      pendingResult = 0;
      resultSaved = false;
      bannerLife = 0;
      radioLife = 0;
      toast('KONTROLLPUNKT · WEITER');
      return;
    }
    if (e.type === 'notice') {
      toast(e.label, 1.55);
      return;
    }
    if (e.type === 'quip') {
      if (radioLife <= 0) radio('ted', e.line, 2.7);
      return;
    }
    if (e.type === 'start') {
      pendingResult = 0;
      resultSaved = false;
      priorSection = '';
      priorVehicle = false;
      priorContext = '';
      invalidUntil = 0;
      radioLife = 0;
      toastLife = 0;
      const m = MISSIONS.find((v) => v.id === e.missionId) || MISSIONS[selected];
      let strip = $('cabinetStrip');
      if (!strip) {
        strip = document.createElement('div');
        strip.id = 'cabinetStrip';
        $('app').append(strip);
      }
      strip.textContent = '★  0' + (m.index + 1) + '  /  ' + m.name.toUpperCase() + '  ★';
      banner('MISSION ' + String(m.index + 1).padStart(2, '0'), 'START!', m.name.toUpperCase(), 1.7);
    } else if (e.type === 'bossIntro') {
      banner(e.mini ? 'ACHTUNG' : 'WARNUNG', e.mini ? 'ZWISCHENBOSS' : 'BOSS!', e.name || game?.boss?.name || '', 1.3);
      $('rivalFace').src = renderer.portrait(e.family, 180);
      $('missionBanner').classList.add('rival');
      if (lines[e.family]) radio(e.family, lines[e.family], 3.7);
      audio?.setScene(game.mission.id, 'boss');
    } else if (e.type === 'bossPhase') {
      const reply = {
        martin: ['Jetzt gibt’s Nachschlag!', 'Dann eben der Doppelburger!'],
        diana: ['Zwei Hände, kein Erbarmen!', 'Jetzt reißt mir der Geduldsfaden!'],
        lara: ['Schild hoch, Dosen zu!', 'Produktion auf hundertzehn Prozent!'],
      };
      if (reply[e.family]) radio(e.family, reply[e.family][e.phase - 2], 2.4);
      else toast('PHASE ' + e.phase, 1);
    } else if (e.type === 'pickup') {
      const kind = typeof e.pickup === 'string' ? e.pickup : e.pickup?.type;
      const name = e.weapon
        ? root.METAL_WEAPONS[e.weapon]?.name || e.weapon
        : {
            ammo: 'MUNITION +',
            heal: 'FUTTER +',
            grenade: 'GRANATEN +',
            shield: 'SCHUTZ AKTIV',
            nova: 'MIAU-NOVA +',
            overdrive: 'OVERDRIVE!',
          }[kind] ||
          root.METAL_POWER[kind] ||
          'POWER UP!';
      toast(name.toUpperCase());
      updateControls();
    } else if (e.type === 'weaponEmpty') toast('DIENSTPISTOLE', 0.9);
    else if (e.type === 'rescue')
      toast(e.crew === 2 ? 'CREW 2/2 · FUNKEN AUS!' : e.crew ? 'CREW 1/2 · KRANSTEG FREI!' : 'KATZE GERETTET!', 1.6);
    else if (e.type === 'checkpoint') toast('KONTROLLPUNKT', 1.2);
    else if (e.type === 'vehicleEnter') {
      toast(
        root.METAL_VEHICLES[game.vehicle.type].name.toUpperCase() +
          ' · ' +
          root.METAL_VEHICLES[game.vehicle.type].special.toUpperCase(),
        1.65
      );
      updateControls();
    } else if (e.type === 'vehicleExit') {
      toast('TED IST WIEDER DRAN', 1);
      updateControls();
    } else if (e.type === 'nova') toast('MIAU-NOVA!', 0.75);
    else if (e.type === 'invalid') {
      const id = e.action === 'grenade' ? 'grenadeButton' : e.action === 'nova' ? 'novaButton' : 'interactButton';
      $(id)?.classList.add('invalid');
      invalidUntil = (game?.time || 0) + 0.42;
      toast(
        e.action === 'grenade'
          ? 'KEINE GRANATEN'
          : e.action === 'nova'
            ? 'NOVA LÄDT · ' + Math.round((game?.player?.nova || 0) * 100) + '%'
            : 'KEINE AKTION IN REICHWEITE',
        0.8
      );
    } else if (e.type === 'victory' || e.type === 'defeat') {
      pendingResult = e.type === 'victory' ? 0.65 : 0.8;
      clearInputs();
    }
  }
  async function start(index = selected, retry = false) {
    if (loadingStart || !renderer) return false;
    loadingStart = true;
    try {
      await audio.unlock();
      selected = clamp(Math.floor(finite(index, selected)), 0, MISSIONS.length - 1);
      save();
      audio.pause(false);
      setScreen('play');
      resetAim();
      if (retry) game.retryCheckpoint();
      else game.start({ missionId: MISSIONS[selected].id, assist: prefs.assist, skin, rush });
      game.setViewport(currentLayout?.viewWidth || 960);
      game.pause(false);
      applyPrefs();
      audio.setScene(game.mission.id, game.state === 'boss' ? 'boss' : 'play');
      hudClock = 1;
      layout();
      lastTime = 0;
      announce('Ted startet ' + game.mission.name);
      return true;
    } catch (err) {
      fatal(err);
      return false;
    } finally {
      loadingStart = false;
    }
  }
  function pause() {
    if (screen !== 'play') return;
    game.pause(true);
    audio.pause(true);
    setScreen('pause');
    announce('Spiel pausiert.');
  }
  function resume() {
    if (!['pause', 'options'].includes(screen) || !game) return;
    game.pause(false);
    audio.pause(false);
    setScreen('play');
    lastTime = 0;
    announce('Weiter.');
  }
  function menu(page = 'select') {
    rush = false;
    game?.pause(true);
    pendingResult = 0;
    bannerLife = 0;
    toastLife = 0;
    radioLife = 0;
    audio?.pause(false);
    setScreen(page);
    choose(selected, true);
    text('titleBest', points(bestOverall()));
  }
  function options(from = screen) {
    optionsReturn = from === 'play' ? 'pause' : from;
    if (screen === 'play') {
      game.pause(true);
      audio.pause(true);
    }
    setScreen('options');
    applyPrefs();
  }
  function closeOptions() {
    save();
    if (optionsReturn === 'pause') {
      setScreen('pause');
    } else setScreen(optionsReturn === 'select' ? 'select' : 'title');
  }
  function finish() {
    const r = game.result || {
      won: game.state === 'victory',
      missionId: game.mission.id,
      score: game.score,
      time: game.time,
      kills: game.kills,
      rescued: game.rescued,
      accuracy: game.shots ? (game.hits / game.shots) * 100 : 0,
      rank: 'C',
    };
    const last = selected === MISSIONS.length - 1,
      old = records[r.missionId],
      firstWin = r.won && !rush && !old.cleared,
      record = r.won && !rush && r.score > old.score;
    if (!resultSaved && !rush) {
      old.secrets = [...new Set([...old.secrets, ...r.secrets])];
      if (r.won) {
        old.cleared = true;
        old.challenge ||= r.challenge;
        if (r.rooftop) old.rooftop = true;
        if (record) {
          old.score = r.score;
          old.rank = r.rank;
        }
        if (!old.time || r.time < old.time) old.time = r.time;
      }
      save();
      resultSaved = true;
    }
    if (rush && r.won && !last) {
      start(selected + 1);
      return;
    }
    text(
      'resultKicker',
      record ? 'NEUER REKORD' : rush ? 'BOSS-RUSH' : r.won ? 'MISSION GESCHAFFT' : 'MISSION GESCHEITERT'
    );
    $('resultKicker').classList.toggle('record', record);
    text(
      'resultTitle',
      r.won
        ? rush
          ? 'ALLE BOSSE BESIEGT'
          : last
            ? 'DIE LETZTE DOSE'
            : game.mission.short.toUpperCase() + ' GESCHAFFT'
        : 'NOCH HUNGRIG!'
    );
    text('rank', r.won ? r.rank : '!');
    let routeNote = '';
    if (firstWin && r.missionId === 'burgerhof') {
      const tip = r.openingRoute === 'underground'
        ? 'An der Feuerleiter Sprung halten und oben seitlich feuern.'
        : r.openingRoute === game.opening.upper.id
          ? 'Am Gitter nach unten drücken und durch Kanal 9 schleichen.'
          : 'Feuerleiter mit Sprung oder Kanal 9 mit ↓ am Gitter ausprobieren.';
      routeNote = ' Tipp für die nächste Runde · ' + tip;
    }
    if (r.rooftop && !rush) {
      const { label, bonus } = game.mission.rooftop;
      routeNote = '  ✓ ' + label + ' · +' + bonus;
    }
    text(
      'resultStory',
      r.won
        ? last && !rush
          ? 'Ted sieht die Dose an. „Das ist aber nicht meine Sorte.“'
          : 'Ted · „' + r.quip + '“' + routeNote
        : game.checkpoint
          ? '„Ich habe neun Leben. Hoffentlich.“ Weiter am Kontrollpunkt.'
          : '„Ich bin offiziell unterfüttert.“'
    );
    [r.items, r.secrets.length + '/3', r.minis, r.vehicles, r.maxCombo + '×', r.damageTaken].forEach((v, i) =>
      text('stat' + i, v)
    );
    show('credits', last && r.won && !rush);
    if (last && r.won && !rush) {
      $('credits').replaceChildren();
      for (const [id, line] of [
        ['martin', 'Martin · „Hättest du mal den Burger genommen.“'],
        ['diana', 'Diana · „Für DICH baue ich das nicht wieder auf!“'],
        ['lara', 'Lara · „Quittung dabei?“'],
      ]) {
        const row = document.createElement('div'),
          img = document.createElement('img');
        img.src = renderer.portrait(id, 72);
        img.alt = '';
        row.append(img, line);
        $('credits').append(row);
      }
    }
    if (record && !prefs.reducedMotion)
      $('rank').animate([{ transform: 'scale(1.7) rotate(-18deg)' }, { transform: 'scale(1)' }], { duration: 600 });
    text('resultScore', points(r.score));
    text('resultTime', nowTime(r.time));
    text('resultKills', r.kills);
    text('resultRescue', r.rescued);
    text('resultAccuracy', Math.round(clamp(finite(r.accuracy), 0, 100)) + '%');
    text('resultBest', points(records[game.mission.id].score));
    show('nextMission', r.won && !last);
    text('retryButton', !r.won && game.checkpoint ? 'AM KONTROLLPUNKT' : 'NOCH EINMAL');
    setScreen('result');
    audio.setScene(game.mission.id, 'result');
    if (!prefs.reducedMotion) {
      const start = performance.now();
      function count(now) {
        if (screen !== 'result') return;
        const t = Math.min(1, (now - start) / 740);
        text('resultScore', points(Math.round(r.score * (1 - (1 - t) ** 3))));
        if (t < 1) requestAnimationFrame(count);
      }
      requestAnimationFrame(count);
      ['resultTime', 'resultKills', 'resultRescue', 'resultAccuracy'].forEach((id, i) =>
        $(id).animate(
          [
            { opacity: 0, translate: '12px 0' },
            { opacity: 1, translate: '0 0' },
          ],
          { duration: 230, delay: i * 105, fill: 'backwards' }
        )
      );
    }
    announce(r.won ? 'Mission geschafft.' : 'Mission gescheitert.');
  }
  function hud() {
    if (!game || screen !== 'play') return;
    const p = game.player,
      w = root.METAL_WEAPONS[p.weapon] || root.METAL_WEAPONS.pistol;
    text('score', points(game.score));
    text('highScore', points(Math.max(game.score, bestOverall())));
    text('lives', '♥'.repeat(Math.max(0, Math.ceil(p.hp))) + '·'.repeat(Math.max(0, p.maxHp - Math.ceil(p.hp))));
    $('lives').setAttribute('aria-label', p.hp + ' von ' + p.maxHp + ' Lebenspunkten');
    show('shieldTag', !!p.shield);
    text('weaponLetter', p.vehicle ? root.METAL_WEAPONS[root.METAL_VEHICLES[p.vehicle.type].gun].letter : w.letter);
    $('weaponLetter').style.color = p.vehicle ? '#ffe68a' : w.color;
    text('ammo', p.vehicle || p.weapon === 'pistol' ? '∞' : Math.max(0, Math.ceil(p.ammo)));
    text('grenadeCount', p.vehicle ? Math.ceil(p.vehicle.cool) + 's' : String(p.grenades).padStart(2, '0'));
    text('timer', String(Math.min(999, Math.floor(game.time))).padStart(3, '0'));
    text('touchGrenadeCount', p.vehicle ? (p.vehicle.cool > 0 ? Math.ceil(p.vehicle.cool) : '✓') : String(p.grenades));
    $('grenadeButton').classList.toggle('empty', p.grenades <= 0);
    $('grenadeButton').classList.toggle('preparing', grenadePreview());
    $('grenadeButton').setAttribute(
      'aria-label',
      p.grenades > 0 ? p.grenades + ' Granaten: halten für Wurfbahn, loslassen zum Werfen' : 'Keine Granaten vorhanden'
    );
    $('ammo').classList.toggle('low-ammo', !p.vehicle && p.weapon !== 'pistol' && p.ammo <= Math.ceil(w.ammo * 0.15));
    const charge = clamp(p.nova, 0, 1);
    $('novaFill').style.width = charge * 100 + '%';
    text('novaPercent', charge >= 0.999 ? 'BEREIT' : Math.round(charge * 100) + '%');
    $('novaStatus').classList.toggle('nova-ready', charge >= 0.999);
    $('novaButton').classList.toggle('ready', charge >= 0.999);
    $('novaButton').setAttribute(
      'aria-label',
      charge >= 0.999 ? 'Miau-Nova bereit' : 'Miau-Nova lädt: ' + Math.round(charge * 100) + ' Prozent'
    );
    // SCHAUPLATZ_UND_DACHWEG — preserve the arcade HUD while naming the actual path.
    const location = game.route?.label || game.section || 'ZUR NASSFUTTERZENTRALE';
    $('routeFill').style.width = clamp(game.player.x / game.mission.length, 0, 1) * 100 + '%';
    text('rescueCount', game.rescued + ' GERETTET');
    text('routeLabel', location);
    $('routeLabel').title = location;
    $('routeStatus').classList.toggle('upper-route', !!game.route);
    $('routeStatus').setAttribute('aria-label', (game.route ? 'Nebenweg: ' : 'Abschnitt: ') + location);
    show('overdriveTag', p.overdrive > 0);
    const missionTask = game._activeGate || game.cue;
    const active = Object.keys(root.METAL_POWER).find((key) => p[key === 'grenades' ? 'grenadesXL' : key] > 0);
    let task = game.escape
      ? 'ZUM AUSGANG  →'
      : missionTask?.type === 'climb'
        ? 'LEITER ↑  ·  SPRUNG HALTEN'
        : missionTask?.objective || '';
    if (
      game._activeGate &&
      ['machine', 'sabotage'].includes(missionTask.type) &&
      missionTask.target - p.x < 310 &&
      p.grounded &&
      p.y < 352
    )
      task = 'ZIEL UNTEN  ·  ↓ + SPRUNG';
    if (missionTask?.duration) task += '  ·  ' + Math.ceil(missionTask.duration - missionTask.elapsed) + ' s';
    if (active && !missionTask)
      task =
        root.METAL_POWER[active].toUpperCase() +
        '  ·  ' +
        Math.ceil(p[active === 'grenades' ? 'grenadesXL' : active]) +
        ' s';
    if (game.mission.rooftop && game.opening.crossing && !game.opening.rooftop && !game._activeGate)
      task = game.opening.crossing.defended ? '✓ Gegner abgewehrt · Dachende →' : '☆ Vom Dach einen Gegner besiegen';
    const bridge = game.world.bypass;
    if (bridge && !game.rush && !game._activeGate) {
      if (p.x < 1280)
        task = bridge.crew === 2 ? 'Crew komplett · Steg frei' :
          bridge.crew ? '2. Käfig stoppt die Funken' : 'Käfig treffen · Steg öffnen';
      else if (p.x >= 2140 && p.x < 2650 && !p.vehicle)
        task = bridge.crew ? '↑ Kransteg · → Laufroboter' : 'Steg zu · Crew am Tor';
      else if (missionTask?.crossing) task = 'Lücken überspringen';
    }
    text('objective', task);
    show('objective', !!task && !game.boss);
    text('combo', game.combo + '× COMBO');
    show('combo', game.combo > 1);
    if (p.vehicle) {
      text('rideLabel', root.METAL_VEHICLES[p.vehicle.type].name.toUpperCase());
      $('grenadeButton').setAttribute('aria-label', root.METAL_VEHICLES[p.vehicle.type].special);
    }
    const b = game.boss;
    show('bossHud', !!b && !b.dead && b.hp > 0);
    show('bossCue', !!b && !b.dead && !!b.weakOpen);
    $('bossHud').classList.toggle('weak-open', !!b?.weakOpen);
    if (b) {
      text('bossName', b.name.toUpperCase());
      $('bossHealth').style.width = clamp(b.hp / b.maxHp, 0, 1) * 100 + '%';
      text('bossPhase', String(b.phase).padStart(2, '0'));
    }
    show('vehicleStatus', !!p.vehicle);
    if (p.vehicle) $('vehicleHealth').style.width = clamp(p.vehicle.hp / p.vehicle.maxHp, 0, 1) * 100 + '%';
    const offer = p.vehicle ? null : game.nearWeapon,
      context =
        (p.vehicle ? 'tank' : game.nearSwitch ? 'switch' : offer || game.nearVehicle ? 'available' : 'none') +
        ':' +
        (offer?.id || '');
    if (priorVehicle !== !!p.vehicle || context !== priorContext) updateControls();
    priorVehicle = !!p.vehicle;
    if (invalidUntil && game.time >= invalidUntil) {
      for (const id of ['grenadeButton', 'novaButton', 'interactButton']) $(id).classList.remove('invalid');
      invalidUntil = 0;
    }
    if (priorSection !== game.section) {
      if (priorSection && game.state !== 'boss') toast(game.section, 1);
      priorSection = game.section;
    }
  }
  function tickOverlays(dt) {
    if (screen !== 'play') return;
    bannerLife = Math.max(0, bannerLife - dt);
    toastLife = Math.max(0, toastLife - dt);
    radioLife = Math.max(0, radioLife - dt);
    show('missionBanner', bannerLife > 0);
    show('pickupToast', toastLife > 0 && bannerLife <= 0);
    show('radio', radioLife > 0 && bannerLife <= 0);
  }
  function frame(now) {
    try {
      const dt = lastTime ? clamp((now - lastTime) / 1000, 0, 0.05) : 1 / 60;
      lastTime = now;
      if (game && renderer) {
        if (screen === 'play') {
          if (game.hitStop > 0 && !prefs.reducedMotion) game.hitStop -= dt;
          else {
            game.update(dt, input());
            grenadeQueued = false;
          }
          tickOverlays(dt);
          if (pendingResult > 0) {
            pendingResult -= dt;
            if (pendingResult <= 0) finish();
          }
        }
        const frozen = screen === 'pause' || (screen === 'options' && optionsReturn === 'pause');
        const preview = grenadePreview();
        show('grenadeHint', preview);
        $('grenadeButton').classList.toggle('preparing', preview);
        renderer.render(game, frozen ? 0 : dt, {
          mode: screen === 'play' || screen === 'pause' ? 'play' : screen === 'result' ? 'result' : 'menu',
          reducedMotion: prefs.reducedMotion,
          aimIndicator: aimIndicator(),
          grenadePreview: preview,
        });
        audio.update(frozen ? 0 : dt, game);
        hudClock += dt;
        if (hudClock > 0.075) {
          hud();
          hudClock = 0;
        }
      }
    } catch (err) {
      fatal(err);
    }
    root.requestAnimationFrame(frame);
  }
  function fatal(err) {
    console.error('METAL TED:', err);
    text('errorText', 'Das Spiel konnte nicht gestartet werden. ' + String(err?.message || err));
    try {
      game?.pause(true);
      audio?.pause(true);
    } catch (_) {}
    setScreen('error');
  }

  // TOUCH_MEHRFACH — each action retains its own pointer owners, including cancellation.
  function bindAction(id, name) {
    const el = $(id),
      set = new Set();
    held.set(name, set);
    const sync = () => el.classList.toggle('pressed', set.size > 0);
    el.addEventListener('pointerdown', (e) => {
      if (screen !== 'play' || (e.button !== undefined && e.button !== 0)) return;
      e.preventDefault();
      set.add(e.pointerId);
      try {
        el.setPointerCapture(e.pointerId);
      } catch (_) {}
      sync();
    });
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
      el.addEventListener(event, (e) => {
        if (set.has(e.pointerId)) {
          e.preventDefault?.();
          const was = grenadeHeld();
          set.delete(e.pointerId);
          sync();
          if (name === 'grenade') releaseGrenade(was, event !== 'pointerup');
        }
      });
    el.addEventListener('keydown', (e) => {
      if (screen === 'play' && (e.code === 'Space' || e.code === 'Enter')) {
        e.preventDefault();
        e.stopPropagation();
        set.add('key:' + e.code);
        sync();
      }
    });
    el.addEventListener('keyup', (e) => {
      if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        e.stopPropagation();
        const owned = set.has('key:' + e.code),
          was = grenadeHeld();
        set.delete('key:' + e.code);
        sync();
        if (name === 'grenade' && owned) releaseGrenade(was);
      }
    });
    el.addEventListener('blur', () => {
      for (const k of set) if (typeof k === 'string') set.delete(k);
      sync();
    });
    el.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  function bindPad() {
    const el = $('movePad');
    const move = (e) => {
      if (e.pointerId !== padPointer) return;
      const b = el.getBoundingClientRect(),
        r = Math.min(b.width, b.height) * 0.42,
        x = clamp((e.clientX - b.left - b.width / 2) / r, -1, 1),
        y = clamp((e.clientY - b.top - b.height / 2) / r, -1, 1);
      pad.x = Math.abs(x) > 0.28 ? Math.sign(x) : 0;
      pad.y = y > 0.5 ? 1 : 0;
      $('padThumb').style.setProperty('--thumb-x', x * r * 0.48 + 'px');
      $('padThumb').style.setProperty('--thumb-y', y * r * 0.48 + 'px');
      e.preventDefault();
    };
    el.addEventListener('pointerdown', (e) => {
      if (screen !== 'play' || padPointer !== null || (e.button !== undefined && e.button !== 0)) return;
      padPointer = e.pointerId;
      try {
        el.setPointerCapture(e.pointerId);
      } catch (_) {}
      move(e);
    });
    el.addEventListener('pointermove', move);
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
      el.addEventListener(event, (e) => {
        if (e.pointerId !== padPointer) return;
        e.preventDefault?.();
        padPointer = null;
        pad.x = 0;
        pad.y = 0;
        $('padThumb').style.setProperty('--thumb-x', '0px');
        $('padThumb').style.setProperty('--thumb-y', '0px');
      });
    el.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  function bindAimPad() {
    const el = $('aimPad');
    const move = (e) => {
      if (e.pointerId !== aimPointer) return;
      e.preventDefault();
      const b = el.getBoundingClientRect(),
        r = Math.min(b.width, b.height) * 0.42,
        dx = (e.clientX - b.left - b.width / 2) / r,
        dy = (e.clientY - b.top - b.height / 2) / r,
        length = Math.hypot(dx, dy),
        limit = Math.max(1, length);
      aimStick.x = dx / limit;
      aimStick.y = dy / limit;
      aimStick.fire = length > 0.23;
      if (aimStick.fire) rememberAim(dx, dy);
      $('aimThumb').style.setProperty('--thumb-x', aimStick.x * r * 0.58 + 'px');
      $('aimThumb').style.setProperty('--thumb-y', aimStick.y * r * 0.58 + 'px');
      el.classList.toggle('pressed', aimStick.fire);
    };
    el.addEventListener('pointerdown', (e) => {
      if (screen !== 'play' || aimPointer !== null || (e.button !== undefined && e.button !== 0)) return;
      retainMouseAim();
      aimPointer = e.pointerId;
      try {
        el.setPointerCapture(e.pointerId);
      } catch (_) {}
      move(e);
    });
    el.addEventListener('pointermove', move);
    for (const event of ['pointerup', 'pointercancel', 'lostpointercapture'])
      el.addEventListener(event, (e) => {
        if (e.pointerId !== aimPointer) return;
        e.preventDefault?.();
        aimPointer = null;
        aimStick.x = 0;
        aimStick.y = 0;
        aimStick.fire = false;
        el.classList.remove('pressed');
        $('aimThumb').style.setProperty('--thumb-x', '0px');
        $('aimThumb').style.setProperty('--thumb-y', '0px');
      });
    el.addEventListener('contextmenu', (e) => e.preventDefault());
  }
  function bindMouse() {
    const canvas = $('gameCanvas');
    const isMouse = (e) => !e.pointerType || e.pointerType === 'mouse';
    const setPoint = (e) => {
      if (screen !== 'play' || !Number.isFinite(e.clientX) || !Number.isFinite(e.clientY) || aimPointer !== null)
        return;
      const b = canvas.getBoundingClientRect();
      mouse.inside =
        e.clientX >= b.left && e.clientX <= b.left + b.width && e.clientY >= b.top && e.clientY <= b.top + b.height;
      if (!mouse.inside && !mouse.buttons.size) {
        retainMouseAim();
        return;
      }
      mouse.clientX = e.clientX;
      mouse.clientY = e.clientY;
      mouse.active = true;
    };
    canvas.addEventListener('pointerdown', (e) => {
      if (isMouse(e)) {
        ignoreMouseUntil = 0;
        setPoint(e);
      } else ignoreMouseUntil = Date.now() + 700;
    });
    canvas.addEventListener('pointerenter', (e) => {
      if (isMouse(e)) setPoint(e);
    });
    canvas.addEventListener('pointerleave', (e) => {
      if (isMouse(e)) {
        mouse.inside = false;
        if (!mouse.buttons.size) retainMouseAim();
      }
    });
    root.addEventListener('pointermove', (e) => {
      if (isMouse(e)) setPoint(e);
    });
    canvas.addEventListener('mousedown', (e) => {
      if (
        screen !== 'play' ||
        (e.button !== 0 && e.button !== 2) ||
        e.sourceCapabilities?.firesTouchEvents ||
        Date.now() < ignoreMouseUntil ||
        aimPointer !== null
      )
        return;
      e.preventDefault();
      mouse.buttons.add(e.button);
      setPoint(e);
      canvas.focus?.({ preventScroll: true });
    });
    const release = (e) => {
      if (!isMouse(e)) return;
      const owned = mouse.buttons.has(e.button),
        was = grenadeHeld();
      mouse.buttons.delete(e.button);
      if (e.button === 2 && owned) releaseGrenade(was);
      if (!mouse.buttons.size && !mouse.inside) retainMouseAim();
    };
    root.addEventListener('mouseup', release);
    root.addEventListener('pointerup', release);
    const cancel = (e) => {
      if (isMouse(e)) {
        retainMouseAim();
        mouse.buttons.clear();
        mouse.inside = false;
      }
    };
    canvas.addEventListener('pointercancel', cancel);
    canvas.addEventListener('lostpointercapture', cancel);
    canvas.addEventListener('contextmenu', (e) => {
      if (screen === 'play') e.preventDefault();
    });
  }
  function bindUI() {
    $('titleStart').addEventListener('click', () => start());
    $('missionSelectButton').addEventListener('click', () => menu('select'));
    $('titleOptions').addEventListener('click', () => options('title'));
    $('selectStart').addEventListener('click', () => start());
    $('selectBack').addEventListener('click', () => menu('title'));
    $('optionsBack').addEventListener('click', closeOptions);
    $('ultraSetting').addEventListener('change', (e) => {
      prefs.quality = e.target.checked ? 'ultra' : 'standard';
      save();
    });
    $('pauseButton').addEventListener('click', pause);
    $('resumeButton').addEventListener('click', resume);
    $('pauseOptions').addEventListener('click', () => options('pause'));
    $('restartButton').addEventListener('click', () => start());
    $('pauseMenu').addEventListener('click', () => menu('select'));
    $('nextMission').addEventListener('click', () => start(Math.min(MISSIONS.length - 1, selected + 1)));
    $('retryButton').addEventListener('click', () =>
      start(rush && game.state === 'victory' ? 0 : selected, game.state === 'defeat' && game.checkpoint)
    );
    $('resultMenu').addEventListener('click', () => menu('select'));
    $('reloadButton').addEventListener('click', () => root.location.reload());
    for (const [id, key] of [
      ['autoFireSetting', 'autoFire'],
      ['assistSetting', 'assist'],
      ['motionSetting', 'reducedMotion'],
      ['voicesSetting', 'voices'],
    ])
      $(id).addEventListener('change', () => {
        prefs[key] = $(id).checked;
        clearInputs();
        applyPrefs();
        save();
        menuSound('select');
      });
    for (const [id, key] of [
      ['musicSetting', 'music'],
      ['sfxSetting', 'sfx'],
    ])
      $(id).addEventListener('input', () => {
        prefs[key] = clamp(Number($(id).value) / 100, 0, 1);
        applyPrefs();
        save();
      });
    for (const id of [
      'titleStart',
      'missionSelectButton',
      'titleOptions',
      'selectStart',
      'selectBack',
      'optionsBack',
      'pauseButton',
      'resumeButton',
      'pauseOptions',
      'restartButton',
      'pauseMenu',
      'nextMission',
      'retryButton',
      'resultMenu',
    ])
      $(id).addEventListener('click', () => menuSound('click'));
    for (const [id, name] of [
      ['jumpButton', 'jump'],
      ['grenadeButton', 'grenade'],
      ['novaButton', 'nova'],
      ['interactButton', 'interact'],
    ])
      bindAction(id, name);
    bindPad();
    bindAimPad();
    bindMouse();
    const codes = new Set([
      'KeyA',
      'KeyD',
      'KeyW',
      'KeyS',
      'ArrowLeft',
      'ArrowRight',
      'ArrowUp',
      'ArrowDown',
      'Space',
      'KeyJ',
      'KeyK',
      'KeyG',
      'KeyL',
      'KeyQ',
      'KeyE',
    ]);
    root.addEventListener('keydown', (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = (e.target?.tagName || '').toUpperCase();
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(tag) || e.target?.isContentEditable) return;
      if (e.code === 'Escape') {
        e.preventDefault();
        if (e.repeat) return;
        if (screen === 'play') pause();
        else if (screen === 'pause') resume();
        else if (screen === 'options') closeOptions();
        else if (screen === 'select') menu('title');
        return;
      }
      if (screen === 'play') {
        if (tag === 'BUTTON') return;
        if (codes.has(e.code)) {
          e.preventDefault();
          keys.add(e.code);
        }
        return;
      }
      if (e.repeat || tag === 'BUTTON') return;
      if (screen === 'select' && (e.code === 'ArrowLeft' || e.code === 'ArrowRight')) {
        e.preventDefault();
        choose(selected + (e.code === 'ArrowRight' ? 1 : -1));
        menuSound('select');
      }
      if (e.code === 'Enter') {
        if (screen === 'title' || screen === 'select') {
          e.preventDefault();
          start();
        } else if (screen === 'pause') {
          e.preventDefault();
          resume();
        }
      }
    });
    root.addEventListener('keyup', (e) => {
      const owned = keys.has(e.code),
        was = grenadeHeld();
      keys.delete(e.code);
      if (owned && (e.code === 'KeyK' || e.code === 'KeyG')) releaseGrenade(was);
    });
    root.addEventListener('blur', () => {
      clearInputs();
      if (screen === 'play') pause();
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        clearInputs();
        if (screen === 'play') pause();
      }
    });
    root.addEventListener('orientationchange', () => {
      clearInputs();
      if (screen === 'play') pause();
      layout();
    });
    root.addEventListener('resize', layout);
    root.visualViewport?.addEventListener('resize', layout);
  }
  async function loadImages() {
    const images = {},
      entries = Object.entries(root.METAL_ASSETS || {});
    let count = 0;
    await Promise.all(
      entries.map(
        ([id, src]) =>
          new Promise((resolve, reject) => {
            const image = new Image();
            image.onload = () => {
              images[id] = image;
              count++;
              $('loadingProgress').style.width = 20 + (count / entries.length) * 65 + '%';
              resolve();
            };
            image.onerror = () => (id === 'backdrop' ? resolve() : reject(new Error('Originalbild ' + id + ' fehlt.')));
            image.src = src;
          })
      )
    );
    for (const id of ['ted', 'martin', 'diana', 'lara'])
      if (!images[id]) throw new Error('Originalbild ' + id + ' konnte nicht geladen werden.');
    return images;
  }
  async function boot() {
    try {
      bindUI();
      layout();
      audio = new root.MetalAudio();
      game = new root.MetalGame({ onEvent });
      applyPrefs();
      const images = await loadImages();
      if (document.fonts?.ready)
        await Promise.race([document.fonts.ready, new Promise((r) => root.setTimeout(r, 1200))]);
      renderer = new root.MetalRenderer($('gameCanvas'), images);
      layout();
      $('hudPortrait').src = renderer.portrait('ted', 80);
      $('resultPortrait').src = renderer.portrait('ted', 180);
      for (const [i, m] of MISSIONS.entries()) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'mission-card';
        b.dataset.mission = m.id;
        b.setAttribute('aria-pressed', 'false');
        b.setAttribute('aria-label', m.name + ', Boss ' + m.bossName);
        const image = document.createElement('img');
        image.className = 'mission-art';
        image.alt = m.name;
        image.src = renderer.missionCard ? renderer.missionCard(m.id, 480, 270) : renderer.portrait(m.boss, 200);
        b.appendChild(image);
        const index = document.createElement('span');
        index.className = 'mission-index';
        index.textContent = String(i + 1).padStart(2, '0');
        b.appendChild(index);
        const portrait = document.createElement('img');
        portrait.className = 'mission-pilot';
        portrait.src = renderer.portrait(m.boss, 140);
        portrait.alt = m.boss;
        b.appendChild(portrait);
        const copy = document.createElement('span');
        copy.className = 'mission-card-copy';
        const name = document.createElement('strong');
        name.textContent = m.short.toUpperCase();
        const boss = document.createElement('small');
        boss.textContent = 'BOSS: ' + m.boss.toUpperCase();
        copy.appendChild(name);
        copy.appendChild(boss);
        b.appendChild(copy);
        b.addEventListener('click', () => {
          choose(i);
          menuSound('select');
        });
        $('missionRoster').appendChild(b);
      }
      const button = document.createElement('button');
      button.id = 'bossRush';
      button.className = 'mission-card rush';
      button.type = 'button';
      button.innerHTML = '<b>VS</b><strong>BOSS-RUSH</strong><small id="rushNote"></small>';
      button.addEventListener('click', () => {
        if (MISSIONS.every((m) => records[m.id].cleared)) {
          rush = true;
          start(0);
        }
      });
      $('missionRoster').append(button);
      $('skin').addEventListener('click', () => {
        skin++;
        choose(selected);
        menuSound('select');
      });
      $('loadingProgress').style.width = '100%';
      menu('title');
      root.requestAnimationFrame(frame);
      readyResolve(true);
    } catch (err) {
      fatal(err);
      readyResolve(false);
    }
  }
  root.__METAL_APP__ = {
    get game() {
      return game;
    },
    get renderer() {
      return renderer;
    },
    get audio() {
      return audio;
    },
    get screen() {
      return screen;
    },
    get prefs() {
      return prefs;
    },
    get input() {
      return input();
    },
    get aimIndicator() {
      return aimIndicator();
    },
    get grenadePreview() {
      return grenadePreview();
    },
    get selected() {
      return selected;
    },
    get records() {
      return records;
    },
    get currentLayout() {
      return currentLayout;
    },
    get controlRects() {
      return currentLayout?.controlRects;
    },
    ready,
    start,
    menu,
    pause,
    resume,
    layout,
    choose,
    clearInputs,
    options,
    closeOptions,
  };
  boot();
})(typeof window !== 'undefined' ? window : globalThis);
