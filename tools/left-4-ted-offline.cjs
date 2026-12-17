'use strict';
// Bei Änderungen an Spiel, Bildern oder Schriften neu erstellen. Kein Webserver im Paket.
const fs=require('node:fs'),path=require('node:path');
const base=path.join(__dirname,'../left-4-ted');
const read=name=>fs.readFileSync(path.join(base,name),'utf8').replace(/\r\n/g,'\n');
const data=(name,mime)=>'data:'+mime+';base64,'+fs.readFileSync(path.join(base,name)).toString('base64');
const css=read('style.css').replace(/url\(([^)]+)\)/g,(_,name)=>'url("'+data(name,name.endsWith('.woff2')?'font/woff2':'image/webp')+'")');
const licenses=['barlow-condensed','dm-sans'].map(k=>read('../assets/fonts/'+k+'-OFL.txt')).join('\n');
const html=read('index.html')
 .replace('href="icon.svg"',()=> 'href="'+data('icon.svg','image/svg+xml')+'"')
 .replace('<link rel="stylesheet" href="style.css">',()=>'<style>\n'+css+'\n</style>')
 .replace(/<a download="Left-4-Ted-offline.html"[^>]*>.*?<\/a>/,'')
 .replace('../index.html#spiele','https://werislav1996.github.io/spasswebsite/#spiele')
 .replace(/<script src="([^"]+)"><\/script>/g,(_,name)=>{
   let js=read(name);
   if(name==='main.js')js=js.replace(/'(lok|dach|gondel)\.webp'/g,(_,k)=>"'"+data(k+'.webp','image/webp')+"'");
   return '<script>\n'+js.replace(/<\/script/gi,'<\\/script')+'\n</script>';
 })
 .replace('</body>',()=>'<script type="text/plain" id="font-licenses">\n'+licenses+'</script>\n</body>');
const out='Left-4-Ted-offline.html';
if(process.argv.includes('--check')){
  if(read(out)!==html)throw Error('Die Offline-Fassung muss neu erstellt werden.');
}else fs.writeFileSync(path.join(base,out),html);
console.log(out+' · '+Buffer.byteLength(html)+' Bytes');
