// Feste Fotopositionen, keine Wegprobe. Ein frischer Stand je Browserkontext.
// node tests/luzern-bilder.mjs vorher|nachher [port] [Motiv ...]
import {createRequire} from 'node:module'
import {execFileSync} from 'node:child_process'
import {mkdirSync,writeFileSync} from 'node:fs'
import {resolve} from 'node:path'
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {stand as standplatz} from '../space.js'
import {karte,untergrund} from '../swiss-karte.js'
const require=createRequire(import.meta.url)
function browser(){
 try{return require('playwright')}catch{
  const dir=execFileSync('python',['-c','import playwright,pathlib;print(pathlib.Path(playwright.__file__).parent/"driver"/"package")'],{encoding:'utf8'})
  return require(dir.trim())
 }
}
const [stand,port='8221',...auswahl]=process.argv.slice(2)
assert(['vorher','nachher'].includes(stand))
const ordner=resolve('previews/luzern-05',stand)
mkdirSync(ordner,{recursive:true})
// Fussposition x,y,z und Blickpunkt. Auch freie Flächen bleiben im Vorher-Bild erhalten.
const motive={
 '01-boot':[-236,0,-120,-195,6,-98],
 '02-egg':[-184,4,-93,-156,6.4,-102],
 '03-markt':[-118,4,-83,-102,7,-103],
 '04-backstube':[-165,4,-46,-136,5.4,-47],
 '05-halle':[-16,4,-159,7,5.5,-153],
 '06-holz':[-193,4,-40,-173,6,-14],
 '07-kabel':[26,4,18.5,19.2,6.1,12.4],
 '08-tor':[-27,4,27,8,6,26],
 '09-kai':[41,0,79,45,5,27],
 '10-hangar':[139,4,116,184,7,116],
 '11-knick':[-173,4,-14,-134,7,2],
 '12-rathaussteg':[-76,4,3,-76,6,-27],
 '13-wehr':[43,4,-2,71,5,-15],
 '14-kehrplatz':[37,4,16,19,6,13],
 '15-rampe':[38,0,-81,22,4,-54],
 '16-suedufer':[-134,4,5,-174,9,-14],
 '17-anschluss':[10,4,8,22,6.5,14],
 '18-anleger':[-200,4,-109,-236,0,-120],
 '19-rathaus':[-104,4,-95,-130,11,-106],
 '20-bogengang':[17,0,-26,4,1.9,-26],
 '21-querung':[-93,4,2,-148,9,-8],
 '22-hallenstiege':[7,4,5,20,6.7,13],
 '23-zoll':[89,4,49,90,6,76]
}
if(stand==='nachher'){
 const s=newGame(false,'swiss05'),m=karte(s.op)
 for(const [name,[x,y,z]] of Object.entries(motive))
  assert(standplatz(s,x,y,z,.32)&&untergrund(m,x,z,y)===y,'Kamerastand '+name)
}
const chromium=browser().chromium
const app=await chromium.launch({args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling']})
try{
 for(const mobil of [false,true]){
  if(mobil&&stand==='vorher')continue
  const page=await app.newPage({viewport:mobil?{width:844,height:390}:{width:1152,height:648},hasTouch:mobil,isMobile:mobil})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.stack))
  page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,500))})
  // Beim Wiederholen im fertigen Worktree die sechs geänderten Module
  // direkt aus dem Ausgangscommit laden. Keine Dateien zurücksetzen.
  if(stand==='vorher'){
   for(const modul of ['plan','strassenraum','gefechtsraum','kulisse-mitte','kulisse-ton','fundplan']){
    const name='swiss-'+modul+'.js'
    const body=execFileSync('git',['show','7df27531db8c9d82750d2200b7fd6476bebbcb37:fehldruck/'+name])
    await page.route('**/fehldruck/'+name,route=>route.fulfill({body,contentType:'text/javascript'}))
   }
  }
  // Nur den lokalen Renderzyklus steuern. Keine Fortschritts- oder Speicherflags.
  await page.route('**/fehldruck/main.js*',async route=>{
   const res=await route.fetch(),js=await res.text()
   const start='last=performance.now();requestAnimationFrame(animate)'
   assert(js.includes(start))
   await route.fulfill({response:res,body:js.replace(start,`
    begin(newGame(false,'swiss05'))
    window.kamera=([x,y,z,a,b,c],messung)=>{
     Object.assign(s.p,{x,y,z,yaw:Math.atan2(a-x,z-c),pitch:Math.atan2(b-y-1.56,Math.hypot(a-x,c-z))})
     const hud=document.querySelector('#game')
     if(!controls.mobile())hud.style.visibility='hidden'
     const draw=()=>{render(0);gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))}
     draw()
     const times=[]
     if(messung)for(let i=0;i<9;i++){
      const start=performance.now();draw();times.push(+(performance.now()-start).toFixed(2))
     }
     return {times,px:[gl.drawingBufferWidth,gl.drawingBufferHeight],mobil:controls.mobile(),
       gpu:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL||gl.RENDERER)}
    }
   `)})
  })
  await page.goto('http://127.0.0.1:'+port+'/fehldruck/')
  await page.waitForFunction(()=>window.kamera||!document.querySelector('#fail').hidden,null,{timeout:180000})
  const werte={}
  for(const [name,pos] of Object.entries(motive)){
   if(auswahl.length&&!auswahl.includes(name)||mobil&&!['01-boot','07-kabel','11-knick'].includes(name))continue
   const messen=['01-boot','07-kabel','11-knick'].includes(name)
   const info=await page.evaluate(([p,test])=>window.kamera(p,test),[pos,messen])
   assert.deepEqual(errors,[])
   if(messen)werte[name]=info
   await page.screenshot({path:ordner+'/'+(mobil?'mobil-':'')+name+'.jpg',quality:91,timeout:60000})
   console.log(stand,mobil?'Touch':'Desktop',name,info.times.join(','))
  }
  if(!auswahl.length)writeFileSync(ordner+'/'+(mobil?'mobil':'desktop')+'.json',JSON.stringify(werte,null,2)+'\n')
  await page.close()
 }
}finally{await app.close()}
