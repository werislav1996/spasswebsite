// A shared 64-unit SVG sprite keeps the large boards light. Only public tile
// state and the cosmetic variant determine the illustration.
(() => {
  'use strict';

  const use = (name, attrs = '') => `<use href="#ms-art-${name}" ${attrs}/>`;
  const motif = (id, art) => `<g id="ms-art-${id}">${art}</g>`;
  const wash = (name, light, dark) => `
    <linearGradient id="ms-art-${name}" x2="0" y2="1">
      <stop stop-color="${light}"/><stop offset="1" stop-color="${dark}"/>
    </linearGradient>`;

  const cardboard = `
    ${wash('kraft', '#ffdc97', '#edaa5e')}
    ${motif('box', `
      <rect x="1.5" y="3" width="61" height="59.5" rx="6" fill="#b56b38" stroke="#77422a" stroke-width="2"/>
      <rect x="1.5" y="1.5" width="61" height="55" rx="6" fill="url(#ms-art-kraft)" stroke="#8d4b28" stroke-width="2"/>
      <path d="M4 49V9q0-5 5-5h45q5 0 5 4" fill="none" stroke="#ffe6ad" stroke-width="2.5"/>
      <path d="M5 50q1 4 5 4h44q6 0 6-6V12" fill="none" stroke="#d98946" stroke-width="2"/>
      <path d="M4 28h56" stroke="#b97139" stroke-width="2"/>
      <path d="M5 30h54" stroke="#ffe3a1" stroke-width="1.5"/>
      <path d="M24 2h16v54l-4-2-3 2-3-2-3 2-3-2Z" fill="#b77236" opacity=".52"/>
      <path d="M25 3h13v48l-3-1-3 2-3-2-4 2Z" fill="#ffdd96" opacity=".63"/>
      <path d="M25 4h13M27 9v7m0 6v2" stroke="#ffecbc" stroke-width="2"/>
      <path d="M8 39v5m8-7v1M46 11h5m2 4h2" stroke="#a45527" stroke-width="1.5" opacity=".35"/>
    `)}
    ${motif('label', `
      <g transform="rotate(-7 49 42)">
        <rect x="41" y="35" width="15" height="11" rx="1.5" fill="#fff1c9" stroke="#d8985c"/>
        <path d="M44 38h8m-8 3h5" stroke="#aa7254" stroke-width="1.5"/>
      </g>
    `)}
    ${motif('stamp', `
      <path d="M8 48h12m-9-3V35l-3 4m3-4 3 4m3 6V35l-3 4m3-4 3 4" fill="none" stroke="#905332" stroke-width="2.1" opacity=".75"/>
    `)}
    ${motif('can', `
      <g transform="rotate(-12 32 32)" stroke="#73432b" stroke-width="2.5">
        <path d="M11 23v20c0 12 42 12 42 0V23" fill="#db5945"/>
        <path d="M11 40c0 11 42 11 42 0v5c-2 10-39 10-42 0Z" fill="#ffcf68"/>
        <ellipse cx="32" cy="22" rx="21" ry="9" fill="#ffdd86"/>
        <ellipse cx="32" cy="22" rx="15" ry="5" fill="#dc9e53" stroke="none"/>
        <ellipse cx="28" cy="22" rx="6" ry="3" fill="none" stroke="#fff4bd"/>
        <path d="M21 38q7-9 17 0l6-4v9l-6-4q-10 9-17-1Z" fill="#fff4cf" stroke="none"/>
      </g>
    `)}
  `;

  const cushions = `
    ${wash('velvet', '#ffbdb2', '#e76764')}
    ${motif('sofa', `
      <path d="M8 3Q32 7 55 3q9-1 6 11a94 94 0 0 0 0 38q3 12-8 10a170 170 0 0 0-43 0Q0 63 3 52q4-20 0-39Q0 2 8 3Z" fill="#a44248" stroke="#77343e" stroke-width="2.4"/>
      <path d="M8 2Q30 6 55 2q8-1 5 10-3 15 0 34 3 12-7 10-21-2-42 0-11 2-7-11 3-16 0-33Q1 0 8 2Z" fill="url(#ms-art-velvet)" stroke="#923e44" stroke-width="2"/>
      <path d="M10 8Q32 11 54 8q-4 21 0 42-22-3-44 0 4-22 0-42Z" fill="none" stroke="#ffe1c6" stroke-width="1.8" stroke-dasharray="3 4"/>
      <path d="m14 15 18 10 18-10-13 15 13 15-18-9-18 9 13-15Z" fill="#b3464d" opacity=".37"/>
      <path d="M14 45 28 33m8-7 12-9" stroke="#ffd6b9" stroke-width="2"/>
      <circle cx="32" cy="30" r="6" fill="#b34450" stroke="#ffb6a0" stroke-width="2"/>
      <path d="M29 29q2-4 6-1" stroke="#f67972" stroke-width="2" fill="none"/>
    `)}
    ${motif('mouse', `
      <path d="M39 36q23 6 16-12" stroke="#985056" fill="none" stroke-width="3"/>
      <path d="M7 38q9-18 23-18c18 0 23 26 4 26q-21 0-27-8Z" fill="#80b4bb" stroke="#544056" stroke-width="3"/>
      <circle cx="24" cy="22" r="8" fill="#ffada0" stroke="#544056" stroke-width="3"/>
      <circle cx="19" cy="34" r="3" fill="#443046"/><circle cx="8" cy="39" r="4" fill="#d14d5f"/>
    `)}
    ${motif('yarn', `
      <circle cx="29" cy="30" r="18" fill="#ef746e" stroke="#823c53" stroke-width="3"/>
      <path d="M14 22q24 1 23 24M18 16q25 2 24 26m-28-2 15-10M19 44l13-10m4-13 4-4m0 8 3-4M32 48q24 7 24-5" fill="none" stroke="#883449" stroke-width="2.5"/>
    `)}
    ${wash('pillow', '#b7bbea', '#7078b4')}
    ${motif('night', `
      <rect x="2" y="2" width="60" height="60" rx="9" fill="#424879" stroke="#312749" stroke-width="2"/>
      <rect x="2" y="2" width="60" height="55" rx="9" fill="url(#ms-art-pillow)" stroke="#423d6b" stroke-width="2"/>
      <path d="M7 16Q5 7 16 6h31" stroke="#dfddff" stroke-width="3" fill="none"/>
      <path d="M6 32 32 7l26 25-26 21Zm0-2 26 24 26-24" fill="none" stroke="#54597f" stroke-width="2"/>
      <path d="M6 33 32 9l26 24M20 6 6 19m39-12 13 12M6 44l10 9m32 0 10-9" fill="none" stroke="#dfe2ff" stroke-width="1.5" stroke-dasharray="2 4"/>
    `)}
    ${motif('star', `
      <path d="m32 17 4 9 10 1-8 7 2 10-8-5-8 5 2-10-8-7 10-1Z" fill="#ffe9a1" stroke="#5d5086" stroke-width="2"/>
    `)}
    ${motif('moon', `
      <path d="M36 18a14 14 0 1 0 10 19q-18 3-10-19Z" fill="#ffe9a1" stroke="#5d5086" stroke-width="2"/>
    `)}
  `;

  const crates = `
    ${wash('larch', '#ecac6d', '#b45d38')}
    ${motif('chalet', `
      <rect x="1" y="2" width="62" height="61" rx="4" fill="#633626" stroke="#472723" stroke-width="2"/>
      <rect x="3" y="4" width="58" height="52" rx="3" fill="#b3653b"/>
      <path d="M22 4v51M42 4v51" stroke="#72341d" stroke-width="3"/>
      <path d="M12 14q6 13 0 30m16 0q4-9 3-29m6 23V12m14 29q-4-14 1-24" stroke="#924525" stroke-width="2" fill="none"/>
      <path d="M4 45 51 3h9v10L14 55H4Z" fill="url(#ms-art-larch)" stroke="#6c351d" stroke-width="2"/>
      <path d="M8 45 47 10" stroke="#ffc48a" stroke-width="2"/>
      <g fill="url(#ms-art-larch)" stroke="#6c351d" stroke-width="2">
        <rect x="2" y="2" width="60" height="12" rx="3"/>
        <rect x="2" y="45" width="60" height="13" rx="3"/>
      </g>
      <path d="M5 5h54M5 48h54" stroke="#ffce86" stroke-width="2"/>
      <path d="M8 8h.1m47.9 0h.1M8 52h.1m47.9 0h.1" stroke="#542f20" stroke-width="4" stroke-linecap="round"/>
    `)}
    ${motif('pine', `
      <path d="M32 11 18 29h6L12 45h16v8h8v-8h16L40 29h6Z" fill="#267258" stroke="#663827" stroke-width="2"/>
      <path d="M22 24 32 11l10 13-5-2-6 4-4-4Z" fill="#fff"/>
    `)}
    ${wash('metal', '#f4fcff', '#879ba4')}
    ${motif('tin', `
      <circle cx="0" cy="0" r="11" fill="url(#ms-art-metal)" stroke="#30454a" stroke-width="2"/>
      <circle cx="0" cy="0" r="8" fill="#98b7bc" stroke="#fff" stroke-width="1.5"/>
      <ellipse cx="-1" cy="-2" rx="4" ry="5" fill="none" stroke="#f8fcff" stroke-width="2.3"/>
    `)}
    ${motif('cans', `
      <rect x="2" y="2" rx="5" width="60" height="60" fill="#236363" stroke="#173d42" stroke-width="2.5"/>
      <rect x="3" y="2" rx="4" width="58" height="54" fill="#6cc4b7" stroke="#245b5c" stroke-width="2"/>
      <rect x="6" y="5" rx="4" width="52" height="47" fill="#20555d"/>
      ${[17, 42].map(y => [19, 45].map(x => use('tin', `x="${x}" y="${y}"`)).join('')).join('')}
      <path d="M3 18h58v23H3Z" fill="#ffe0a2" stroke="#744c38" stroke-width="2"/>
      <path d="M4 21h56M4 38h56" stroke="#cf7350" stroke-width="1.6"/>
    `)}
    ${motif('fish', `
      <path d="M15 29q11-13 25-1l8-5v14l-8-6q-14 11-25-2Z" fill="#267c79"/>
      <circle cx="22" cy="29" r="1.8" fill="#fff"/>
    `)}
    ${motif('barcode', `
      <path d="M14 23h36v13H14Z" fill="#fffbeb"/>
      <path d="M17 25v9m4-9v9m8-9v9m3-9v9m6-9v9m7-9v9" stroke="#243939" stroke-width="1.5"/>
      <path d="M25 25v9m17-9v9" stroke="#243939" stroke-width="3"/>
    `)}
  `;

  // Artwork shared by all non-pixel themes.
  const markers = `
    ${motif('paw', `
      <g transform="rotate(-12 32 32)">
        <circle cx="32" cy="33" r="24" fill="#702f23"/>
        <circle cx="32" cy="30" r="23" fill="#db3727" stroke="#ffefc7" stroke-width="3"/>
        <g fill="#fff8de">
          <path d="M32 28c-6 0-6 4-12 10-4 6 1 10 7 8q5-2 10 0c6 2 11-2 7-8-6-6-6-10-12-10Z"/>
          <ellipse cx="18" cy="28" rx="4.1" ry="5.4" transform="rotate(-22 18 28)"/>
          <ellipse cx="27" cy="20" rx="4" ry="5.5"/>
          <ellipse cx="37" cy="20" rx="4" ry="5.5"/>
          <ellipse cx="46" cy="28" rx="4.1" ry="5.4" transform="rotate(22 46 28)"/>
        </g>
      </g>
    `)}
    ${motif('correct', `
      <circle cx="49" cy="49" r="13" fill="#157451" stroke="#fff7e1" stroke-width="2.8"/>
      <path d="m42 49 5 5 9-10" fill="none" stroke="#fff" stroke-width="4.5"/>
    `)}
    ${motif('wrong', `
      <path d="M10 8 54 56M54 8 10 56" stroke="#fff8e1" stroke-width="13"/>
      <path d="M10 8 54 56M54 8 10 56" stroke="#521321" stroke-width="8"/>
    `)}
  `;

  const cats = `
    ${motif('face', `
      <path d="M9 26Q6 11 11 5q7-1 15 9a30 30 0 0 1 12 0Q47 4 53 5q5 7 2 21C69 53-5 53 9 26Z" fill="var(--fur)" stroke="#3d2629" stroke-width="3"/>
      <path d="m13 11 8 6-8 6Zm38 0-8 6 8 6Z" fill="#fb9d97"/>
      <path d="m21 16 5-2 2 8Zm8-2h6l-3 10Zm9 0 5 2-7 6Z" fill="#311f26" opacity=".52"/>
      <path d="M32 31c-9-5-16 8-12 14h24c4-6-3-19-12-14Z" fill="#ffefd5"/>
      <path d="M10 34h6m32 0h6" stroke="#ec8c82" stroke-width="3"/>
      <path d="M25 37q4 4 7-2 3 6 7 2" fill="none" stroke="#512629" stroke-width="2"/>
      <path d="M29 32h6l-3 3Z" fill="#9f4550" stroke="#512629" stroke-width="1.5"/>
      <path d="m17 37-14-1m13 4L6 43m41-6 14-1m-13 4 10 3" stroke="#46252a" stroke-width="1.7"/>
    `)}
    ${motif('squint', `
      <path d="M15 27q5 6 11 0m12 0q5 6 11 0" stroke="#2b1720" stroke-width="3.2" fill="none"/>
    `)}
    ${motif('awake', `
      <g fill="#362432" stroke="#ffe9b2" stroke-width="2">
        <ellipse cx="21" cy="27" rx="5.8" ry="6.2"/><ellipse cx="43" cy="27" rx="5.8" ry="6.2"/>
      </g>
      <path d="M20 25h.1m21.9 0h.1" stroke="#fff" stroke-width="3.5"/>
    `)}
    ${motif('nap', `
      <path d="M11 18Q13-1 36 3q16-1 22 9-7-3-11 6Z" fill="#7275c7" stroke="#342c52" stroke-width="2"/>
      <path d="m13 17 11-2h14l9 2" fill="none" stroke="#fff2cb" stroke-width="5"/>
      <circle cx="56" cy="13" r="5" fill="#fff2cb" stroke="#352952" stroke-width="2"/>
    `)}
    ${motif('edge', `
      <path d="M2 44h60v13q0 5-5 5H7q-5 0-5-5Z" fill="var(--rim)" stroke="#503029" stroke-width="2.3"/>
      <path d="M5 47h54" stroke="#fff2c9" stroke-width="3" opacity=".65"/>
    `)}
    ${motif('blanket', `
      <path d="M2 43q5-5 29 1 14-6 31-2v13q0 7-7 7H9q-7 0-7-7Z" fill="var(--rim)" stroke="#462c3f" stroke-width="2"/>
      <path d="M5 47q7-3 26 2 17-6 27-3" stroke="#ffeace" stroke-width="2.5" fill="none" stroke-dasharray="3 5"/>
    `)}
    ${motif('feet', `
      <path d="M9 47c0-11 16-11 16 0 0 8-16 8-16 0Zm30 0c0-11 16-11 16 0 0 8-16 8-16 0Z" fill="var(--fur)" stroke="#40242a" stroke-width="2.5"/>
      <path d="M15 51v-3m4 3v-3m26 3v-3m4 3v-3" stroke="#40242a" stroke-width="1.5"/>
    `)}
    ${motif('lid', `
      <path d="M2 3h30v57H2Z" fill="var(--rim)" stroke="#5f342b" stroke-width="3"/>
      <path d="M23 5h8v53h-8" fill="#ffe195" opacity=".8"/>
    `)}
  `;

  const pixel = (name, art) => motif(name, `<g shape-rendering="crispEdges" transform="scale(4)">${art}</g>`);
  // Original 16-unit pixel lettering. The surrounding CSS supplies the number
  // colours so the same glyphs also work in colour-blind mode.
  const pc = [
    'M7 3h3v8h2v2H4v-2h3V7H4V5h2V4h1Z',
    'M4 3h8v1h1v4h-2v1H9v1H7v1h6v2H3v-3h2V9h2V8h2V7h1V5H6v1H3V4h1Z',
    'M3 3h9v1h1v3h-1v2h1v3h-1v1H3v-2h7V9H6V7h4V5H3Z',
    'M6 3h3v1H8v2H7v1H6v1h3V5h3v3h2v2h-2v3H9v-3H2V8h1V7h1V5h1V4h1Z',
    'M3 3h10v2H6v2h6v1h1v4h-1v1H3v-2h7V9H3Z',
    'M5 3h7v2H6v2h6v1h1v4h-1v1H4v-1H3V5h1V4h1ZM6 9v2h4V9Z',
    'M3 3h10v3h-1v1h-1v2h-1v2H9v2H6v-3h1V8h1V6h1V5H3Z',
    'M4 3h8v1h1v3h-1v2h1v3h-1v1H4v-1H3V9h1V7H3V4h1ZM6 5v2h4V5ZM6 9v2h4V9Z'
  ].map((d,i) => pixel('pc' + (i+1), '<path fill="currentColor" fill-rule="evenodd" d="' + d + '"/>')).join('') +
    pixel('pcFlag', `
      <path fill="#121212" d="M10 2h1v9h2v1h1v2H3v-2h2v-1h4V5h1Z"/>
      <path fill="#ef0808" d="M2 5h2V4h2V3h2V2h2v8H8V9H6V8H4V7H2Z"/>
      <path fill="white" d="M5 5h1v1H5Zm2-1h1v1H7Zm2 1h1v1H9ZM6 6h3v2H6Z"/>
    `);
  const retro = `
    ${pixel('retro', `
      <path fill="#fdfdfd" d="M0 0h16v16H0Z"/>
      <path fill="#686871" d="M0 16 16 0v16Z"/>
      <path fill="#bdbec6" d="M2 2h12v12H2Z"/>
    `)}
    ${pixel('pixelPaw', `
      <path fill="#902235" d="M4 12V9h2V8h4v1h2v4H9v-1H7v1H4ZM2 6h2v3H2Zm3-2h2v3H5Zm4 0h2v3H9Zm3 2h2v3h-2Z"/>
      <path fill="#e51935" d="M4 11V9h2V7h4v2h2v3H9v-1H7v1H4ZM2 5h2v3H2Zm3-2h2v3H5Zm4 0h2v3H9Zm3 2h2v3h-2Z"/>
    `)}
    ${pixel('pixelCat', `
      <path fill="#201b27" d="M2 2h2v1h1v1h6V3h1V2h2v5h1v5h-2v2H3v-2H1V7h1Z"/>
      <path fill="var(--fur)" d="M3 4h1v1h8V4h1v4h1v3h-2v2H4v-2H2V8h1Z"/>
      <path fill="#f87e85" d="M3 4h1v1h1v1H3Zm10 0h-1v1h-1v1h2Z"/>
      <path fill="#fffad4" d="M6 10h4v3H6ZM3 7h3v3H3Zm7 0h3v3h-3Z"/>
      <path fill="#211b29" d="M4 7h2v3H4Zm6 0h2v3h-2ZM7 10h2v1H7ZM0 11h5v1H0Zm11 0h5v1h-5Z"/>
    `)}
  `;

  window.installTileArt = function () {
    if (document.getElementById('ms-art-sprite')) return;
    document.body.insertAdjacentHTML('afterbegin', `
      <svg id="ms-art-sprite" width="0" height="0" aria-hidden="true" style="position:absolute;overflow:hidden">
        <defs stroke-linejoin="round" stroke-linecap="round">
          ${cardboard}${cushions}${crates}${markers}${cats}${retro}${pc}
        </defs>
      </svg>`);
  };

  // Sparse illustrations only appear on empty squares. Numbers always have
  // the entire square to themselves, even on dense expert boards.
  const ornaments = {
    box:    { lid: {1:'label', 5:'stamp'}, floor: {2:'can'} },
    sofa:   { floor: {2:'mouse', 5:'yarn'} },
    night:  { lid: {1:'moon', 3:'star', 6:'moon'}, floor: {2:'star'} },
    chalet: { floor: {2:'pine'} },
    cans:   { lid: {2:'barcode', 6:'barcode'}, logo:'fish', floor: {2:'can'} },
    retro:  {}
  };

  function catArt(theme, hit) {
    if (theme === 'retro' || theme === 'pc') return use('pixelCat', 'class="ms-rise"');
    const cloth = theme === 'night' || theme === 'sofa';
    return `
      <g class="ms-rise">
        ${use('face')}
        ${use('awake', 'class="ms-eyes"')}
        ${use('squint', 'class="ms-lids"')}
        ${theme === 'night' ? use('nap') : ''}
      </g>
      ${use(cloth ? 'blanket' : 'edge')}
      ${use('feet', 'class="ms-stretch"')}
      ${hit ? use('lid', 'class="ms-flap"') + use('lid', 'class="ms-flap ms-right"') : ''}`;
  }

  window.paintTile = function (button) {
    const {state, n, v} = button.dataset;
    const theme = document.body.dataset.theme || 'box';
    const decor = ornaments[theme];
    let art;
    if (state === 'question') {
      art = '<circle cx="32" cy="32" r="24" fill="#ffe483" stroke="#362c28" stroke-width="3"/><text x="32" y="49" text-anchor="middle" font-size="46" font-weight="bold" fill="#362c28">?</text>';
    } else if (theme === 'pc' && state === 'open') {
      art = Number(n) ? use('pc' + n) : '';
    } else if (theme === 'pc' && ['closed','flag','wrong'].includes(state)) {
      art = state === 'closed' ? '' : use('pcFlag');
      if (state === 'wrong') art += use('wrong');
    } else if (state === 'open') {
      if (Number(n) > 0 || !decor.floor?.[v]) {
        button.textContent = Number(n) > 0 ? n : '';
        return;
      }
      art = use(decor.floor[v], 'class="ms-treat"');
    } else if (state === 'cat' || state === 'hit' || state === 'correct') {
      art = catArt(theme, state === 'hit');
      if (state === 'correct') art += use('correct');
    } else {
      const extra = decor.lid?.[v] || decor.logo;
      art = use(theme);
      if (state === 'closed') {
        if (extra) art += use(extra);
      } else {
        art += use(theme === 'retro' ? 'pixelPaw' : 'paw', 'class="ms-sticker"');
        if (state === 'wrong') art += use(state);
      }
    }
    button.innerHTML = art ? `<svg class="ms-tile-art" aria-hidden="true" viewBox="0 0 64 64" stroke-linejoin="round" stroke-linecap="round">${art}</svg>` : '';
  };
})();

