// Das Originalscript mitsamt Eingabe-Handlern laden. Nur Browser, Medien und
// die automatische Bildschleife ersetzen. Jeder Aufruf hat seinen eigenen Zustand.
const html = require('node:fs').readFileSync(require.resolve('../tedris.html'), 'utf8');
const script = html.split('<script>')[1].split('// SUCHANKER INITIALISIERUNG')[0]
  .replace(/^const (sources|korobeiniki)=.*$/gm, '');
const noop = () => {};

function element() {
  const listeners = {};
  return {
    style: {}, append: noop, remove: noop, blur: noop, setAttribute: noop,
    setPointerCapture: noop, releasePointerCapture: noop,
    getContext: () => new Proxy({createLinearGradient: () => ({addColorStop: noop})},
      {get: (target, key) => target[key] ?? noop}),
    addEventListener(type, fn) { (listeners[type] ??= []).push(fn); },
    emit(type, props = {}) {
      for (const fn of listeners[type] || []) {
        fn({type, target: this, currentTarget: this, preventDefault: noop, ...props});
      }
    }
  };
}

// api ist ein Ausdruck im Geltungsbereich des Spiels. Kein Testzugang in tedris.html.
function load(options) {
  const {saved = {}, reduced = true, now = () => 0, random = () => .999} = options;
  const nodes = {wrap: {clientWidth: 1280, clientHeight: 900}};
  const env = {
    options, noop, window: element(), performance: {now},
    document: {...element(), createElement: element, getElementById: id => nodes[id] ??= element()},
    matchMedia: () => ({matches: reduced, addEventListener: noop}),
    Path2D: class { rect() {} moveTo() {} lineTo() {} quadraticCurveTo() {} closePath() {} }, Math: Object.assign(Object.create(Math), {random}),
    localStorage: options.localStorage || {
      getItem: key => JSON.stringify(saved[key]) ?? null,
      setItem: (key, value) => { saved[key] = JSON.parse(value); }
    }
  };
  const run = Function(...Object.keys(env), script + `
    texture = s => s.code;
    sprite = sky = noop;
    unlock = options.unlock || noop;
    if (options.sfx) sfx = options.sfx;
    art();
    resize();
    if (options.context) G = options.context;
    home();
    ready = true;
    return ${options.api};
  `);
  return run(...Object.values(env));
}

module.exports = {load};
