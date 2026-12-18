// Einzeldokument für den Download. Beim normalen Dateistart brauchen nur
// WebGL-Texturen und Fetch-Audio eine lokale Alternative zu file://.
'use strict';
const fs = require('node:fs'),
  path = require('node:path');
const root = path.join(__dirname, '../miaulennium');
const read = (p) => fs.readFileSync(path.join(root, p));
const url = (p) =>
  'data:' +
  { mp3: 'audio/mpeg', webp: 'image/webp', woff2: 'font/woff2', glb: 'model/gltf-binary' }[
    path.extname(p).slice(1)
  ] +
  ';base64,' +
  read(p).toString('base64');
const assets = {};
for (const p of ['ted', 'martin', 'diana', 'lara']
  .map((n) => '../assets/cast/' + n + '.webp')
  .concat([
    'arena.mp3',
    'teams.mp3',
    'final.mp3',
    'league.mp3',
    'dominion/horizon.webp',
    'dominion/armour.webp',
    'dominion/plate.webp',
    'dominion/kestrel.glb',
  ]))
  assets[p] = url(p);
const local = (standalone) =>
  '// Erzeugt mit node tools/miaulennium-offline.cjs\n(()=>{const M=globalThis.MIA||={};M.offline=' +
  standalone +
  ';const files=' +
  JSON.stringify(assets) +
  ';M.asset=p=>(M.offline||location.protocol==="file:"||p.endsWith(".glb"))&&files[p]||p;})();\n';
fs.writeFileSync(path.join(root, 'local.js'), local(false));
for (const dir of ['icons', 'portraits'])
  for (const f of fs.readdirSync(path.join(root, dir)).filter((f) => f.endsWith('.webp'))) {
    const p = dir + '/' + f;
    assets[p] = url(p);
  }
// Das Titelbild wird einmal direkt über turnier.css eingebettet. Das Katalogbild gehört nur zur Website.
const document = read('index.html')
  .toString()
  .replace(
    '</head>',
    () =>
      '<script type="text/plain" id="barlow-license">' +
      read('../assets/fonts/barlow-condensed-OFL.txt').toString() +
      '</script>\n</head>',
  )
  .replace(
    /<link rel="stylesheet" href="([^"]+)">/g,
    (_, p) =>
      '<style>' +
      read(p)
        .toString()
        .replace(/url\(\s*(['"]?)([^'")]+)\1\s*\)/g, (_, quote, f) => 'url(' + url(f.trim()) + ')') +
      '</style>',
  )
  .replace(/<script src="([^"]+)"><\/script>/g, (_, p) => {
    const s = p === 'local.js' ? local(true) : read(p).toString();
    return '<script>' + s.replace(/<\/script/gi, '<\\/script') + '\n</script>';
  });
if (/<(?:link\s+[^>]*rel="stylesheet"|script\s+[^>]*src=)/i.test(document)) {
  throw new Error('Die Offline-Datei enthält noch externe Skripte oder Stylesheets.');
}
fs.writeFileSync(path.join(root, 'MIAULENNIUM.html'), document);
console.log('MIAULENNIUM.html', Buffer.byteLength(document), 'Bytes');
