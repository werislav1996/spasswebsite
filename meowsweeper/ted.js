// All coordinates are in the original 346 × 361 portrait. Only the public
// action names below and the pointer position reach this component.
(() => {
  const portrait = new URL('../assets/cast/ted.webp', document.currentScript.src).href;

  function eye(side, left, top, angle) {
    return `<g transform="translate(${left} ${top}) rotate(${angle})">
      <g class="mt-eye mt-${side}">
        <path d="M-29 -9Q-3 -19 27 -5Q16 19 -2 15Q-21 14 -29 -9" fill="#251d21"/>
        <g clip-path="url(#mt-orbit)">
          <g class="mt-gaze">
            <circle r="18" fill="url(#mt-iris)"/>
            <ellipse rx="8.5" ry="16" fill="#211e21"/>
            <circle cx="-5" cy="-6" r="4" fill="#fff8df"/>
            <circle cx="6" cy="4" r="1.8" fill="#fff8df"/>
          </g>
        </g>
      </g>
      <g class="mt-lid mt-${side}">
        <path d="M-32 -11Q-2 -20 29 -9Q20 19 -2 17Q-26 15 -32 -11" fill="url(#mt-fur)"/>
        <path d="M-27 -4Q-8 12 24 0" stroke="#30252a" stroke-width="8" fill="none" stroke-linecap="round"/>
      </g>
    </g>`;
  }

  window.makeTed = function makeTed(button) {
    button.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" class="mt-cat" viewBox="-32 -4 410 374" aria-hidden="true">
      <defs>
        <image id="mt-portrait" href="${portrait}" width="346" height="361"/>
        <path id="mt-left-ear" d="M28 151L21 60Q20 46 40 46Q95 53 104 65L135 98Z"/>
        <path id="mt-right-ear" d="M186 75L251 25Q272 16 278 34Q287 54 282 128Z"/>
        <path id="mt-jaw" d="M30 139Q53 88 115 76L207 54Q258 58 282 119
          C295 163 297 176 315 234Q300 285 244 308Q219 324 176 324
          Q100 317 65 270Q31 223 30 139Z"/>
        <clipPath id="mt-left-cut"><use href="#mt-left-ear"/></clipPath>
        <clipPath id="mt-right-cut"><use href="#mt-right-ear"/></clipPath>
        <clipPath id="mt-face-cut"><use href="#mt-jaw"/></clipPath>
        <clipPath id="mt-orbit"><path d="M-24 -7Q-3 -16 23 -5Q14 13 -2 12Q-17 11 -24 -7"/></clipPath>
        <linearGradient id="mt-iris" x2="0" y2="1">
          <stop stop-color="#745732"/><stop offset="1" stop-color="#f5c84e"/>
        </linearGradient>
        <linearGradient id="mt-fur" x2="0" y2="1">
          <stop stop-color="#918783"/><stop offset="1" stop-color="#605955"/>
        </linearGradient>
        <linearGradient id="mt-lens" x2="0.4" y2="1">
          <stop stop-color="#417f84"/><stop offset="1" stop-color="#211e30"/>
        </linearGradient>
        <g id="mt-paw">
          <path d="M-41 7C-40 -31 -21 -43 5 -42Q43 -41 44 4
            Q42 29 23 26Q7 37 -11 28Q-42 32 -41 7Z" fill="#a39b95" stroke="#422f2b" stroke-width="9"/>
          <path d="M-37 7Q-38 -4 -29 -9Q-25 -11 -25 -18L-18 -14L-12 -23
            Q0 -15 9 -20Q32 -23 40 4Q39 25 23 21Q8 34 -9 24Q-34 29 -37 7Z" fill="#e7dacf"/>
          <path d="M-11 25Q-17 17 -14 8M20 24Q13 16 16 7" fill="none" stroke="#6c544b" stroke-linecap="round" stroke-width="6"/>
        </g>
      </defs>
      <g class="mt-body">
        <g class="mt-look">
          <use href="#mt-jaw" class="mt-outline"/>
          <g class="mt-ear-l">
            <use href="#mt-left-ear" class="mt-outline"/>
            <use href="#mt-portrait" clip-path="url(#mt-left-cut)"/>
          </g>
          <g class="mt-ear-r">
            <use href="#mt-right-ear" class="mt-outline"/>
            <use href="#mt-portrait" clip-path="url(#mt-right-cut)"/>
          </g>
          <use href="#mt-portrait" clip-path="url(#mt-face-cut)"/>
          ${eye('left', 111, 166, 10)}
          ${eye('right', 208, 158, -19)}
          <path class="mt-brows" d="M72 128L131 152M186 149L245 106" stroke="#302329" stroke-width="14" stroke-linecap="round"/>
          <ellipse class="mt-gasp" cx="165" cy="259" rx="25" ry="22" fill="#321e26" stroke="#e2d3c2" stroke-width="5"/>
          <path class="mt-tongue" d="M148 251Q166 241 183 251L189 276Q181 310 155 285Z" fill="#fc9685" stroke="#63322f" stroke-width="5"/>
          <g class="mt-shades">
            <g transform="rotate(-6 165 168)" stroke="#29202a" stroke-linejoin="round" stroke-width="12">
              <path d="M41 145L91 160M122 163Q160 137 192 163M236 160L291 135" fill="none"/>
              <path fill="url(#mt-lens)" d="M53 143Q105 135 148 146Q147 211 105 209Q58 210 53 143Z
                M176 146Q216 135 271 143Q265 210 218 209Q179 210 176 146Z"/>
              <path d="M78 179L102 153M93 190L124 156M199 179L224 153M213 190L245 156" stroke="#c9fffa" opacity=".8" stroke-width="8"/>
            </g>
          </g>
        </g>
      </g>
      <g transform="translate(72 326)"><use href="#mt-paw" class="mt-paw-l"/></g>
      <g transform="translate(274 326)"><use href="#mt-paw" class="mt-paw-r"/></g>
      <g fill="#fff4d0" stroke="#492d24" stroke-width="7" paint-order="stroke" stroke-linejoin="round">
        <path class="mt-snooze" d="M292 65H322V72L304 91H322V99H291V91L310 73H292Z
          M315 15H357V26L331 52H357V63H315V52L342 26H315Z"/>
        <path class="mt-shock" fill="#ffad50" d="M315 22L342 29L318 90L304 86ZM299 98L316 103L311 120L294 115Z"/>
        <path class="mt-crown" fill="#ffca4c" d="M101 16L139 32L160 0L183 32L222 16L207 65Q161 58 117 67Z"/>
      </g>
    </svg>`;
    const cat = button.firstElementChild;
    const reduced = matchMedia('(prefers-reduced-motion: reduce)');
    let ending = false, pressed = false, idleTimer, effectTimer, holdTimer;
    const setMood = name => cat.dataset.mood = name;

    function idle() {
      if (ending || pressed || !button.isConnected) return;
      const action = Math.random();
      if (action < .34 && !reduced.matches) {
        setMood(action < .17 ? 'lick' : 'tap');
        idleTimer = setTimeout(idle, 3000);
      } else {
        setMood('sleep');
        idleTimer = setTimeout(() => {
          setMood('peek');
          idleTimer = setTimeout(idle, 1450);
        }, 9000);
      }
    }

    function wake() {
      if (ending || pressed) return;
      clearTimeout(idleTimer);
      if (['sleep', 'peek', 'tap', 'lick'].includes(cat.dataset.mood)) setMood('alert');
      idleTimer = setTimeout(idle, 9000);
    }

    function hold(down) {
      clearTimeout(holdTimer);
      pressed = down;
      if (ending) return;
      if (down) {
        clearTimeout(idleTimer);
        holdTimer = setTimeout(() => {
          clearTimeout(effectTimer);
          setMood('nervous');
        }, 340);
      } else {
        if (cat.dataset.mood === 'nervous') setMood('alert');
        wake();
      }
    }

    function react(event) {
      clearTimeout(holdTimer);
      clearTimeout(effectTimer);
      clearTimeout(idleTimer);
      pressed = false;
      ending = ['win', 'record', 'loss'].includes(event);
      if (event === 'loss') {
        setMood('shock');
        effectTimer = setTimeout(() => setMood('glare'), 950);
      } else if (ending) {
        setMood(event);
      } else {
        setMood(event === 'reset' ? 'alert' : event);
        if (event !== 'reset') effectTimer = setTimeout(() => setMood('alert'), event === 'big' ? 1200 : 830);
        wake();
      }
    }

    // A moving pointer never feeds tile or board data to Ted.
    let frame;
    window.addEventListener('pointermove', e => {
      if (reduced.matches || ending || e.pointerType === 'touch' || frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        const rect = button.getBoundingClientRect();
        const x = Math.tanh((e.clientX - rect.left - rect.width / 2) / 175);
        const y = Math.tanh((e.clientY - rect.top - rect.height / 2) / 175);
        cat.style.setProperty('--mt-x', x.toFixed(2));
        cat.style.setProperty('--mt-y', y.toFixed(2));
        wake();
      });
    }, { passive: true });
    button.addEventListener('focus', wake);
    react('reset');
    return { react, hold, wake };
  };
})();
