// Auf file: können auch benachbarte WebP-Dateien für WebGL gesperrt sein.
const fs = require('node:fs'), path = require('node:path');
const files = ['martin','diana','lara','ted'].map(k =>
  'data:image/webp;base64,'+fs.readFileSync(path.join(__dirname,'../assets/cast/'+k+'.webp')).toString('base64'));
const src = "globalThis.L4 = globalThis.L4 || {};\nL4.portraits = "+JSON.stringify(files)+";\n";
const out = path.join(__dirname,'../left-4-ted/portraits.js');
if (process.argv.includes('--check')) {
  if (fs.readFileSync(out,'utf8').replace(/\r/g,'') !== src) throw Error('Porträts veraltet');
} else fs.writeFileSync(out, src);
