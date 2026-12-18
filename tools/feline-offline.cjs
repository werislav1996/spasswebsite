// node tools/feline-offline.cjs [--check]
// Die Einzeldatei verwendet exakt dieselben Quellen wie die Katalogfassung.
const fs = require('node:fs');
const path = require('node:path');
const folder = path.resolve(__dirname, '../feline-rider');
const read = p => fs.readFileSync(path.join(folder,p),'utf8').replace(/\r\n/g,'\n');
const uri = (p,type) => 'data:'+type+';base64,'+fs.readFileSync(path.join(folder,p)).toString('base64');
const css = read('style.css').replace(/url\(([^)]+)\)/g,(_,p)=>
  'url("'+uri(p,p.endsWith('.svg')?'image/svg+xml':'font/'+path.extname(p).slice(1))+'")');
const licenses = ['bangers','caveat','dm-sans'].map(f=>read('../assets/fonts/'+f+'-OFL.txt')).join('\n');
const page = read('index.html')
  .replace('../assets/studio/favicon.png',uri('../assets/studio/favicon.png','image/png'))
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>\n'+css+'</style>')
  .replace(/<script src="([\w.-]+)"><\/script>/g,(_,file)=>{
    const js = read(file).replace(/<a id="offline"[^>]*>Offline-Download<\/a>/g,'')
      .replaceAll('../index.html#spiele','https://werislav1996.github.io/spasswebsite/#spiele')
      .replaceAll('class="hall"', 'class="hall" title="Öffnet die Website mit Internetverbindung"');
    return '<script>\n'+js.replace(/<\/script/gi,'<\\/script')+'</script>';
  })
  .replace('</body>',()=>'<script type="text/plain" id="font-licenses">\n'+licenses+'</script>\n</body>');
const target='Feline-Rider-offline.html';
if(process.argv.includes('--check')){
  if(read(target)!==page)throw Error('Offline-Fassung ist veraltet.');
}else fs.writeFileSync(path.join(folder,target),page);
console.log('FELINE RIDER · '+Buffer.byteLength(page)+' Bytes · '+(process.argv.includes('--check')?'aktuell':'erstellt'));
