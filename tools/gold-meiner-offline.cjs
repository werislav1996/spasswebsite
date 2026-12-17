// Einzeldatei separat von der Website erzeugen. Benötigt nur Node.js.
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const here = path.resolve(__dirname, '../gold-meiner');
const target = process.argv[2];
if (!target || !/\.html$/i.test(target)) throw Error('Aufruf: node tools/gold-meiner-offline.cjs <Zieldatei.html>');
const read = name => fs.readFileSync(path.resolve(here,name),'utf8');
function url(name) {
  const media = name.endsWith('.woff2') ? 'font/woff2' : 'image/webp';
  return 'data:'+media+';base64,'+fs.readFileSync(path.resolve(here,name)).toString('base64');
}
const pictures = Object.fromEntries([
  ...['ted','martin','lara','diana','handR'].map(k=>'../assets/cast/'+k+'.webp'),
  ...['garden','worlds','shop','items','goods'].map(k=>'art/'+k+'.webp')
].map(src=>[src,url(src)]));
const licenses = ['lilita-one','nunito'].map(k=>read('../flappy-ted/art/'+k+'-OFL.txt')).join('\n');
const css = read('style.css').replace(/url\("([^"]+)"\)/g,(_,src)=>'url("'+(pictures[src]||url(src))+'")');
const code = [];
const page = read('index.html')
  .replace(/<script defer src="([^"]+)"><\/script>/g,(_,name)=>{code.push(read(name));return ''})
  .replace(/<a id="home"[^>]+>.*?<\/a>/,'')
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+css+'</style>')
  .replace(/(src|href)="([^"]+\.webp)"/g,(_,attr,src)=>attr+'="'+(pictures[src]||url(src))+'"')
  .replace('</body>',()=>'<script type="text/plain" id="font-licenses">'+licenses+'</script>\n<script>window.GM={embedded:'+JSON.stringify(pictures)+'};\n'+
    code.join('\n;\n').replace(/<\/script/gi,'<\\/script')+'\n</script>\n</body>');
if(!code.length || /<script [^>]*src=|<link rel="stylesheet"/.test(page))throw Error('Fehlende Offline-Bestandteile');
fs.writeFileSync(target,page,{flag:'wx'});
console.log('Offline-Datei erstellt',path.resolve(target),fs.statSync(target).size,'Bytes');
