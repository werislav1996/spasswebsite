/* Shared, self-contained title sequence and outtakes. A modal keeps focus
   inside the sequence even when it is launched from an existing dialog. */
(() => {
  const base = new URL('.', document.currentScript.src);
  const pin = document.currentScript.dataset.game === 'ted-pinball';
  const title = pin ? 'Ted Pinball' : 'Diana’s Road Rage';
  const art = new URL('../thumbnails/' + document.currentScript.dataset.game + '.webp', base);
  const scenes = pin
    ? [
        ['ted', 'Kugelkontrolle', '«Die dritte Kugel habe ich unters Sofa geschossen. Viel Glück.»'],
        ['martin', 'Catering', '«Wer hat meinen Burger auf den Drehmotor geschraubt?»'],
        ['diana', 'Mechanik', '«Zwei Flipper? Ich zeig dir gleich zwei Flipper.»'],
        ['lara', 'Geschäftsleitung', '«Die Spesenabrechnung über 800 Dosen ist abgelehnt.»'],
      ]
    : [
        ['diana', 'Stunts', '«Ich habe doch geblinkt. Mit dem Finger.»'],
        ['martin', 'Verpflegung', '«Das war kein Boxenstopp. Das war ein Drive-in.»'],
        ['ted', 'Streckenposten', '«Ich sass auf der Ziellinie. Die war warm.»'],
        ['lara', 'Rennleitung', '«Die Sitzung ist seit einer Stunde vorbei.»'],
      ];
  function play(credits) {
    const host = document.createElement('div');
    const root = host.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>
      dialog{--accent:${pin ? '#ffcf49' : '#ffea4e'};position:fixed;inset:0;margin:auto;padding:0;border:0;width:100vw;height:100dvh;max-width:none;max-height:none;color:white;background:#09091b;overflow:hidden;font-family:pixel,Club,monospace}
      dialog::backdrop{background:#09091b}
      .poster{position:absolute;width:100%;height:100%;object-fit:contain;inset:0;animation:arrive 3.2s ease-out both}
      .blur{position:absolute;inset:-40px;background:url("${art}") center/cover;filter:blur(26px) brightness(.42)}
      footer{position:absolute;inset:auto 0 0;display:flex;justify-content:center;gap:16px;padding:22px 10px max(18px,env(safe-area-inset-bottom));background:linear-gradient(transparent,#080817bd)}
      button{font:normal 23px pixel, Club, monospace;border:2px solid white;border-radius:3px;background:#101123e8;color:white;min-height:44px;padding:0 22px;cursor:pointer}
      button:hover,button:focus-visible{color:#101123;background:var(--accent);border-color:var(--accent)}
      .timer{position:absolute;bottom:0;height:4px;background:var(--accent);width:100%;transform-origin:left;animation:bar 3.2s linear}
      article{position:absolute;inset:0 0 70px;display:flex;align-items:center;justify-content:center;flex-direction:column;text-align:center;padding:10px;background:linear-gradient(0deg,#09091b,transparent);gap:1.5vmin}
      article img{height:36vh;width:48vw;object-fit:contain;filter:drop-shadow(6px 10px 0 #03021880);animation:bob 1.6s ease-in-out infinite alternate}
      h2,p,small{margin:0;text-wrap:balance} h2{font:italic clamp(28px,7vmin,72px) pixel,Club,monospace;text-transform:uppercase;color:var(--accent)}
      p{max-width:34ch;font-size:clamp(17px,3.4vmin,34px);font-weight:700} small{font-weight:800;letter-spacing:.15em;text-transform:uppercase}
      @keyframes arrive{from{transform:scale(1.09);opacity:.2}20%{opacity:1}to{transform:scale(1)}}
      @keyframes bar{from{transform:scaleX(0)}} @keyframes bob{from{transform:rotate(-5deg)}to{transform:rotate(5deg) translateY(-2%)}}
      @media(prefers-reduced-motion:reduce){*{animation:none!important}}
      @media(max-height:430px){article img{height:26vh}footer{padding:6px}article{bottom:56px}small{font-size:10px}}
    </style><dialog aria-label="${title}"><div class="blur"></div>
    ${credits ? '<article aria-live="polite"></article>' : '<img class="poster" alt="' + title + '" src="' + art + '">'}
    <footer><button id="close">${credits ? 'Schliessen' : 'Zum Spiel  ›'}</button>${credits ? '<button id="next">Weiter  ›</button>' : ''}</footer>
    <div class="timer"></div></dialog>`;
    document.body.append(host);
    const dialog = root.querySelector('dialog');
    let index = 0,
      timer;
    const close = () => dialog.close();
    const portrait = matchMedia('(orientation: portrait)');
    const rotated = () => { if (portrait.matches && !credits) close(); };
    portrait.addEventListener('change', rotated);
    function advance() {
      clearTimeout(timer);
      if (!credits || index === scenes.length) return close();
      const [name, role, line] = scenes[index++];
      const img = new URL(name + '.webp', base);
      root.querySelector('article').innerHTML =
        `<small>${title} · Abspann ${index}/4</small><img src="${img}" alt=""><h2>${name}</h2><small>${role}</small><p>${line}</p>`;
      if (index === scenes.length) root.querySelector('#next').textContent = 'Ende';
      root
        .querySelector('.timer')
        .getAnimations()
        .forEach((anim) => {
          anim.currentTime = 0;
          anim.playbackRate = 0.64;
        });
      timer = setTimeout(advance, 5000);
    }
    const intercept = (e) => {
      e.stopImmediatePropagation();
      if (e.type === 'keydown' && !e.repeat && ['Escape', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
        if (e.key === 'Escape') close();
        else advance();
      }
    };
    ['keydown', 'keyup'].forEach((k) => window.addEventListener(k, intercept, true));
    dialog.onclose = () => {
      portrait.removeEventListener('change', rotated);
      clearTimeout(timer);
      ['keydown', 'keyup'].forEach((k) => window.removeEventListener(k, intercept, true));
      host.remove();
    };
    root.querySelector('#close').onclick = close;
    dialog.showModal();
    if (credits) {
      root.querySelector('#next').onclick = advance;
      advance();
    } else {
      dialog.onclick = close;
      timer = setTimeout(close, 3200);
    }
  }
  window.showCredits = () => play(true);
  const key = 'intro:' + title;
  try {
    if (
      !localStorage.getItem(pin ? 'tedpinball.v1' : 'diana.rage.v1') &&
      (pin || !localStorage.getItem('diana.rage.v2')) &&
      !sessionStorage.getItem(key)
    ) {
      sessionStorage.setItem(key, '1');
      if (!matchMedia('(orientation: portrait), (prefers-reduced-motion: reduce)').matches) play(false);
    }
  } catch {
    /* Storage may be blocked for local files. */
  }
})();
