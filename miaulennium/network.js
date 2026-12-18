'use strict';
// LAN-Darstellung und Eingaben. Treffer, Gegenstände und Punkte werden nur auf dem Server simuliert.
(() => {
  const M = globalThis.MIA;
  const id = 'miaulennium.lan.session';
  const saved = () => {
    try {
      return sessionStorage.getItem(id);
    } catch {
      return null;
    }
  };
  const remember = (value) => {
    try {
      if (value) sessionStorage.setItem(id, value);
      else sessionStorage.removeItem(id);
    } catch {}
  };
  const name = (p) => (p.spectator ? 'Tribüne · ' : '') + M.roster[p.index].name;
  async function post(data, signal) {
    const r = await fetch('api', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
      signal,
    });
    if (!r.ok) {
      const error = new Error((await r.json()).error || 'Raum nicht verfügbar.');
      error.expired = r.status === 401;
      throw error;
    }
    return data.op === 'stream' ? r : r.json();
  }
  function open(root, ctx) {
    const profile = document.getElementById('profile');
    if (profile) profile.disabled = true;
    const $ = (id) => root.querySelector('#' + id);
    let token = '',
      room,
      game,
      started = false,
      closed = false,
      controller,
      latency = 0,
      seq = 0,
      age = 0,
      actions = {},
      clock = 0,
      inFlight = 0;
    const targets = new Map(),
      history = [];
    const link = document.createElement('aside');
    link.id = 'lanLink';
    link.hidden = true;
    document.body.append(link);
    const style = document.createElement('style');
    style.textContent = `
    #lobby{overflow:auto;min-height:0;padding:3px;line-height:1.4}
    #lobby .lanGrid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(285px,100%),1fr));gap:14px;align-items:start}
    #lobby .pane{display:flex;flex-direction:column;gap:10px;min-width:0;padding:16px}
    #lobby input:not([type=checkbox]){background:#0b111b;color:white;border:1px solid #698196;padding:9px;font:inherit;min-width:0;width:100%}
    #lobby input[type=number]{max-width:105px}
    #lobby button,#lobby a{justify-content:center}
    #lobby h3{margin:0} #lobby code{display:block;user-select:text;overflow-wrap:anywhere;color:#ffc977;background:#101723;padding:10px}
    #lobby #lanTalk{height:165px;overflow-y:auto;background:#101723;padding:9px;white-space:pre-wrap;overflow-wrap:anywhere}
    #lobby #lanStatus{color:#ffc977;min-height:1.55em}
    #lobby .lanText{color:#c9d6df;font-size:16px}
    #lanLink{position:fixed;z-index:180;left:50%;top:18%;transform:translate(-50%,0);padding:10px;background:#0d1624;color:#ffc678;text-align:center}`;
    style.textContent += `
    #lanRadio{position:fixed;bottom:23%;left:1%;z-index:7;max-width:min(390px,84%);font-size:15px}
    #lanRadio button{cursor:pointer;color:#ffcf70;background:#0e1829c9;border:1px solid #6882a6;padding:6px}
    #lanRadio input{font:inherit;min-width:0;flex:1;background:#0e1829ed;color:#fff;border:1px solid #6882a6;padding:7px}
    #lanRadio output{display:block;white-space:pre-wrap;overflow-wrap:anywhere;background:#091220df;color:white}
    #lanRadio form{display:flex} @media(pointer:coarse){#lanRadio{top:22%;bottom:auto;left:1%;max-width:68%}}`;
    document.head.append(style);
    const radio = document.createElement('div');
    radio.id = 'lanRadio';
    radio.hidden = true;
    radio.innerHTML =
      '<output></output><button>T · Funk</button><form hidden><input maxlength="180" placeholder="Nachricht" autocomplete="off"><button>Senden</button></form>';
    document.body.append(radio);
    const channel = radio.querySelector('output'),
      compose = radio.querySelector('form');
    const draft = compose.querySelector('input'),
      talk = radio.querySelector('button');
    let fade = 0,
      transcript = '';
    function typing(on) {
      M.session?.().input?.clear();
      compose.hidden = !on;
      talk.hidden = on;
      if (on) {
        draft.focus();
        channel.textContent = transcript;
      } else {
        draft.blur();
        draft.value = '';
        channel.textContent = '';
      }
    }
    function keypress(e) {
      if (radio.hidden || closed || game.done) return;
      if (compose.hidden && e.code === 'KeyT' && !e.repeat && !M.session?.().paused) {
        e.stopImmediatePropagation();
        e.preventDefault();
        typing(true);
      } else if (!compose.hidden) {
        e.stopImmediatePropagation();
        if (e.code === 'Escape') {
          e.preventDefault();
          typing(false);
        }
      }
    }
    talk.onclick = () => typing(true);
    compose.onsubmit = (e) => {
      e.preventDefault();
      if (draft.value.trim()) action('chat', { text: draft.value });
      typing(false);
    };
    document.addEventListener('keydown', keypress, true);
    function status(text) {
      if ($('lanStatus')) $('lanStatus').textContent = text;
    }
    function display(text) {
      if (!started) return status(text);
      link.textContent = text;
      link.hidden = !text;
    }
    function close() {
      if (closed) return;
      closed = true;
      controller?.abort();
      link.remove();
      style.remove();
      radio.remove();
      clearTimeout(fade);
      document.removeEventListener('keydown', keypress, true);
      if (token) {
        post({ op: 'leave', key: token }).catch(() => {});
        remember(null);
      }
      if (profile) profile.disabled = false;
      root.onclick = root.onchange = root.onsubmit = null;
    }
    M.network.close = close;
    const set = (html) => (root.innerHTML = '<div id="lanStatus" role="status"></div>' + html);
    function select(id, label, options, v) {
      return (
        '<label>' +
        label +
        '<select id="' +
        id +
        '">' +
        options
          .map(([key, t]) => '<option value="' + key + '" ' + (key === v ? 'selected' : '') + '>' + t + '</option>')
          .join('') +
        '</select></label>'
      );
    }
    const button = (id, text, gold = false) =>
      '<button type="button" id="' + id + '" class="btn ' + (gold ? 'gold' : '') + '">' + text + '</button>';
    function signin(message = '') {
      if (!document.querySelector('meta[name="mia-lan"]')) {
        set(
          '<div class="lanGrid"><section class="pane"><h3>Lokales Netzwerk</h3>' +
            '<p>Starte den optionalen Server auf einem PC im vertrauten Netzwerk. Du benötigst Node.js und das lokale Spieleverzeichnis.</p>' +
            '<code>node miaulennium/server.cjs --host=0.0.0.0</code>' +
            '<p class="lanText">Öffne dort den Link unten. Auf den anderen Geräten ersetzt du 127.0.0.1 durch die lokale IP-Adresse des PCs. Für einen Test auf demselben PC genügt der Befehl ohne --host.</p>' +
            '<a class="btn gold" href="http://127.0.0.1:8799/miaulennium/">Zum lokalen Server</a>' +
            button('lanBack', 'Zurück') +
            '</section></div>',
        );
        return;
      }
      set(
        '<div class="lanGrid"><section class="pane"><h3>Neue Arena</h3>' +
          '<p>Teilnehmer, Arena und Regeln vor dem Start in der Lobby wählen. Bots besetzen die freien Plätze.</p>' +
          button('lanCreate', 'Privaten Raum erstellen', true) +
          button('lanBack', 'Zurück') +
          '</section>' +
          '<section class="pane"><h3>Raum beitreten</h3><form id="lanJoin" class="list"><input id="lanCode" placeholder="Raumcode" maxlength="8" autocomplete="off" spellcheck="false" required>' +
          '<label>Als Zuschauer<input type="checkbox" id="lanView"></label><button class="btn gold">Verbinden</button></form>' +
          (saved() ? button('lanResume', 'Verbindung wiederherstellen') : '') +
          '</section></div>',
      );
      status(message);
    }
    const number = (id, label, n, min, max) =>
      '<label>' +
      label +
      '<input id="' +
      id +
      '" type="number" min="' +
      min +
      '" max="' +
      max +
      '" value="' +
      n +
      '"></label>';
    function lobby() {
      if (started) return;
      const c = room.config,
        me = room.list.find((p) => p.you);
      const users = room.list
        .map(
          (p) =>
            '<div class="lanText">' +
            (p.host ? '★ ' : '') +
            name(p) +
            (p.you ? ' · Du' : '') +
            (!p.spectator && M.teamModes.includes(c.mode) ? (p.team ? ' · Blau' : ' · Rot') : '') +
            (!p.online ? ' · getrennt' : '') +
            '</div>',
        )
        .join('');
      const cfg = room.owner
        ? select(
            'netMode',
            'Spielmodus',
            Object.entries(M.modes).map(([id, [m]]) => [id, m]),
            c.mode,
          ) +
          select(
            'netMap',
            'Arena',
            M.maps.map((x, i) => [i, x.name]),
            c.map,
          ) +
          select(
            'netSkill',
            'Bot-Stärke',
            M.skillNames.map((s, i) => [i, s]),
            c.skill,
          ) +
          number('netCount', 'Kämpfer', c.count, 4, 16) +
          (c.mode === 'lms'
            ? number('netLives', 'Leben', c.lives, 1, 50)
            : (c.mode === 'assault' ? '' : number('netLimit', 'Punktelimit', c.limit, 1, 500)) +
              number('netMinutes', c.mode === 'assault' ? 'Minuten je Seite' : 'Minuten', c.minutes, 1, 60)) +
          (M.teamModes.includes(c.mode)
            ? '<label>Teamschaden<input type="checkbox" id="netFriendly" ' +
              (c.friendly ? 'checked' : '') +
              '></label>'
            : '') +
          button('netStart', 'Match starten', true)
        : '<p>' +
          M.modes[c.mode][0] +
          ' · ' +
          M.maps[c.map].name +
          '</p><p>' +
          c.count +
          ' Kämpfer · ' +
          M.skillNames[c.skill] +
          (c.mode === 'lms'
            ? ' · ' + c.lives + ' Leben'
            : (c.mode === 'assault' ? ' · pro Seite' : ' · Limit ' + c.limit) + ' · ' + c.minutes + ' min') +
          '</p><p>Die Spielleitung startet die Runde.</p>';
      set(
        '<div class="lanGrid"><section class="pane"><h3>Raumcode</h3><code>' +
          room.code +
          '</code>' +
          users +
          select(
            'netCharacter',
            'Figur',
            M.roster.map((x, i) => [i, x.name]),
            me.index,
          ) +
          select(
            'netSide',
            'Platz',
            [
              [0, 'Rot'],
              [1, 'Blau'],
              [2, 'Tribüne'],
            ],
            me.spectator ? 2 : me.team,
          ) +
          button('lanBack', 'Verlassen') +
          '</section><section class="pane"><h3>Match</h3>' +
          cfg +
          '</section>' +
          '<section class="pane"><h3>Funk</h3><div id="lanTalk"></div><form id="lanChat" class="list"><input maxlength="180" autocomplete="off" id="lanText" placeholder="Nachricht" required><button class="btn">Senden</button></form></section></div>',
      );
      chat(room.chat);
    }
    function chat(messages) {
      const lines = messages.map((p) => name(p) + '  ›  ' + p.text);
      if (started) {
        transcript = lines.slice(-4).join('\n');
        channel.textContent = compose.hidden ? lines.at(-1) || '' : transcript;
        clearTimeout(fade);
        fade = setTimeout(() => {
          if (compose.hidden) channel.textContent = '';
        }, 4500);
        return;
      }
      if ($('lanTalk')) {
        const box = $('lanTalk');
        box.textContent = lines.join('\n');
        box.scrollTop = box.scrollHeight;
      }
    }
    async function action(op, params = {}) {
      try {
        const data = await post({ op, key: token, ...params });
        if (data.key && !closed) {
          token = data.key;
          remember(token);
          connect();
        }
      } catch (e) {
        if (!closed) status(e.message);
      }
    }
    function nextPose(a, state, local) {
      const { x, y, z, yaw, pitch } = a;
      const reset =
        !started ||
        x === undefined ||
        a.dead !== state.dead ||
        Math.hypot(x - state.x, y - state.y, z - state.z) > 4;
      Object.assign(a, state);
      if (local && !reset) {
        // Den Serverstand mit noch unbestätigten Bewegungsschritten fortschreiben.
        a.yaw = yaw;
        a.pitch = pitch;
        while (history.length && history[0].seq <= (state.ack || 0)) history.shift();
        for (const h of history) predict(a, h.i, h.dt);
        if (Math.hypot(x - a.x, y - a.y, z - a.z) < 1.4) {
          a.x += (x - a.x) * 0.52;
          a.y += (y - a.y) * 0.52;
          a.z += (z - a.z) * 0.52;
        }
      } else if (!reset) {
        targets.set(a, state);
        Object.assign(a, { x, y, z, yaw, pitch });
      } else targets.delete(a);
    }
    function snapshot(s) {
      if (!game) {
        game = new M.Game({ ...room.config, auto: true });
        game.lan = true;
      }
      const g = game,
        me = room.id;
      const old = new Map(g.projectiles.map((p) => [p.serial, p]));
      g.projectiles = s.projectiles.map((sp) => {
        const p = old.get(sp.serial) || {};
        old.delete(sp.serial);
        nextPose(p, sp, false);
        p.owner = g.actors[sp.owner];
        return p;
      });
      for (const p of old.values()) targets.delete(p);
      g.map.lifts.forEach((v, i) => (v.y = s.lifts[i]));
      s.actors.forEach((state, i) => {
        const a = g.actors[i];
        nextPose(a, state, i === me);
        a.remote = g.projectiles.find((p) => p.serial === state.remote) || null;
        a.beacon = g.projectiles.find((p) => p.serial === state.beacon) || null;
        a.lock = g.actors[state.lock] || null;
      });
      const player = g.actors[me];
      g.player = player || { ...g.actors[0], id: -1, dead: true, lives: 0, spectator: true };
      g.cans.forEach((c, i) => Object.assign(c, s.cans[i], { carrier: g.actors[s.cans[i].carrier] || null }));
      g.items.forEach((v, i) => (v.wait = s.items[i]));
      g.points.forEach((v, i) => (v.team = s.points[i]));
      for (const k of [
        'time',
        'remaining',
        'done',
        'scores',
        'winner',
        'overtime',
        'attack',
        'progress',
        'firstTime',
      ])
        g[k] = s[k];
      g.won = !!player && s.done && (g.teams ? player.team : me) === s.winner;
      if (!started) {
        started = true;
        if (profile) profile.disabled = false;
        ctx.play(g, step, close);
      }
      for (const [type, p, data] of s.fx) {
        const d = { ...data };
        for (const k of ['victim', 'attacker', 'actor']) if (d[k] != null) d[k] = g.actors[d[k]];
        if (d.item != null) d.item = g.items[d.item];
        if (type === 'event' && ['victory', 'defeat'].includes(d.voice)) {
          if (!player) continue;
          d.voice = g.won ? 'victory' : 'defeat';
          d.message = g.won ? 'Sieg' : 'Niederlage';
        }
        ctx.fx(type, p, d);
      }
      radio.hidden = !!s.done;
      age = 0;
    }
    function predict(a, i, dt) {
      if (a.dead || a.remote) return;
      const view = Object.create(game);
      view.fx = view.hurt = () => {};
      a.dodge = Math.max(0, a.dodge - dt);
      a.dodgeDelay = Math.max(0, a.dodgeDelay - dt);
      view.move(a, i, dt);
    }
    function step(dt, i) {
      if (closed || game.done) return;
      if (!compose.hidden) i = {};
      age += dt;
      for (const [p, target] of targets) {
        const f = Math.min(1, dt / Math.max(dt, 0.05 - age + dt));
        for (const k of ['x', 'y', 'z']) p[k] += (target[k] - p[k]) * f;
        if (target.yaw != null) {
          const d = target.yaw - p.yaw;
          p.yaw += Math.atan2(Math.sin(d), Math.cos(d)) * f;
          p.pitch += (target.pitch - p.pitch) * f;
        }
      }
      const a = game.player;
      if (a.spectator || age > 0.45) return;
      predict(a, i, dt);
      history.push({ seq: seq + 1, i: { ...i }, dt });
      if (history.length > 25) history.shift();
      const changed = !!i.fire !== !!actions.fire || !!i.alt !== !!actions.alt;
      Object.assign(actions, { fire: !!i.fire, alt: !!i.alt, x: i.x || 0, z: i.z || 0, assist: i.assist });
      actions.jump ||= i.jump;
      actions.dodge ||= i.dodge;
      actions.boost ||= i.boost;
      if (i.weapon !== undefined) actions.weapon = i.weapon;
      clock += dt;
      if ((clock < 1 / 30 && !changed && !i.jump && !i.dodge && !i.boost && i.weapon === undefined) || inFlight >= 3) return;
      clock = 0;
      inFlight++;
      const start = performance.now();
      post({ op: 'input', key: token, seq: ++seq, yaw: a.yaw, pitch: a.pitch, latency, ...actions })
        .then(() => {
          latency = Math.round(performance.now() - start);
        })
        .catch(() => {})
        .finally(() => inFlight--);
      delete actions.weapon;
      actions.jump = actions.dodge = actions.boost = false;
    }
    async function connect() {
      controller?.abort();
      const own = (controller = new AbortController());
      while (!closed && !own.signal.aborted) {
        try {
          const r = await post({ op: 'stream', key: token }, own.signal);
          display('');
          const reader = r.body.getReader(),
            decoder = new TextDecoder();
          let buffer = '';
          while (!closed) {
            const { value, done } = await reader.read();
            if (done) break;
            buffer += decoder.decode(value, { stream: true });
            let n;
            while ((n = buffer.indexOf('\n')) !== -1) {
              const s = JSON.parse(buffer.slice(0, n));
              buffer = buffer.slice(n + 1);
              if (s.kind === 'room') {
                room = s;
                if (!room.started) lobby();
              }
              if (s.kind === 'tick') snapshot(s);
              if (s.kind === 'chat') chat(s.chat);
            }
          }
        } catch (e) {
          if (closed || own.signal.aborted) return;
          if (e.expired) {
            token = '';
            remember(null);
            if (!started) signin(e.message);
            else display('Sitzung abgelaufen. Mit Esc ins Menü zurückkehren.');
            return;
          }
        }
        if (!closed) display('Verbindung unterbrochen. Neuer Versuch …');
        await new Promise((r) => setTimeout(r, 1200));
      }
    }
    root.onclick = (e) => {
      const id = e.target.closest('button')?.id;
      if (id === 'lanBack') {
        close();
        ctx.back();
      }
      if (id === 'lanCreate') action('create', { config: ctx.config, index: ctx.index, team: ctx.config.team });
      if (id === 'lanResume') {
        token = saved();
        connect();
      }
      if (id === 'netStart') action('start');
    };
    root.onchange = (e) => {
      const id = e.target.id;
      if (id === 'netCharacter' || id === 'netSide') {
        const side = +$('netSide').value;
        action('pick', { index: +$('netCharacter').value, team: side, spectator: side === 2 });
        return;
      }
      if (id.startsWith('net') && room?.owner) {
        const c = { ...room.config },
          field = id.slice(3).toLowerCase();
        c[field] = field === 'mode' ? e.target.value : field === 'friendly' ? e.target.checked : +e.target.value;
        if (field === 'mode') c.limit = c.mode === 'ctc' ? 3 : c.mode === 'dom' ? 80 : 15;
        action('settings', { config: c });
      }
    };
    root.onsubmit = (e) => {
      e.preventDefault();
      if (e.target.id === 'lanChat') {
        action('chat', { text: $('lanText').value });
        $('lanText').value = '';
      } else if (e.target.id === 'lanJoin')
        action('join', {
          code: $('lanCode').value.trim(),
          team: ctx.config.team,
          index: ctx.index,
          spectator: $('lanView').checked,
        });
    };
    signin();
  }
  M.network = { open };
})();
