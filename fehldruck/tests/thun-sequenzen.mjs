// Reale Simulation mit festem Eingabetakt, ohne Überschreiben der Kamera.
// Pro Videobild sechs 120-Hz-Takte. Keine Änderung an Spieler- oder Fahrzeugort.
import {spawn,execFileSync} from 'node:child_process'
import {once} from 'node:events'
import {createRequire} from 'node:module'
import {readFileSync,existsSync,readdirSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {spielen} from './swiss-weg.mjs'
const [dir,...auswahl]=process.argv.slice(2)
const require=createRequire(import.meta.url)
const {chromium}=(()=>{
 try{return require('playwright')}catch{
  return require(execFileSync('python',['-c',"import pathlib,playwright;print(pathlib.Path(playwright.__file__).parent/'driver'/'package')"],{encoding:'utf8'}).trim())
 }
})()
const cache=process.env.PLAYWRIGHT_BROWSERS_PATH||join(process.env.LOCALAPPDATA||'.','ms-playwright')
const ffmpeg=process.env.FFMPEG||(existsSync(cache)?join(cache,readdirSync(cache).find(n=>n.startsWith('ffmpeg-'))||'','ffmpeg-win64.exe'):'ffmpeg')
const pfad=join('fehldruck','previews','thun-12','sequenzen')
mkdirSync(pfad,{recursive:true})
function treppe(){
 const s=newGame(false,'swiss11'),stop=Symbol()
 s.difficulty='normal'
 try{spielen(s,0,()=>{},{nachTakt(){
  if(s.p.x>-44&&s.p.z<45.4&&s.p.z>45)throw stop
 }})}catch(e){if(e!==stop)throw e}
 assert(s.p.z>45&&s.p.z<45.4)
 return s
}
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=d3d11']})
try{
 const page=await browser.newPage({viewport:{width:960,height:540}})
 const fehler=[]
 page.on('pageerror',e=>{fehler.push(e.message);console.error(e)})
 await page.route('**/fehldruck/main.js*',async r=>{
  const response=await r.fetch(),src=await response.text()
  const anker='last=performance.now();requestAnimationFrame(animate)'
  assert(src.includes(anker))
  await r.fulfill({response,body:src.replace(anker,`
   const {lesen}=await import('./swiss-lauf.js')
   window.videostart=raw=>{
    const stand=lesen(raw)
    if(!stand)throw Error('Ungültiger Ausgangsstand')
    begin(stand);hud.reset();previous=null;lag=0;render(0)
   }
   window.film=(name,frame)=>{
    const v=s.sw.ride.flotte[0],p=s.p
    let luft=false
    for(let j=0;j<6;j++){
     const t=frame*6+j,i={}
     if(name==='landung'){
      i.dx=-p.yaw;i.dy=-.21-p.pitch
      i.z=t<185?1:t<208?-1:0
      i.x=t<62?-.66:t<113?-1:0
      if(t===75)i.jump=true
     }else if(name==='knick'){
      i.z=t<145?.8:t<676?-1:.52
      i.x=t<130?.14:0
      if(t<94)i.dx=.003
     }else{
      const q=s.sw.konvoi.find(w=>w.id==='swiss10/escort')
      const a=Math.atan2(q.x-p.x,p.z-q.z)-p.yaw
      i.dx=Math.max(-.018,Math.min(.018,Math.atan2(Math.sin(a),Math.cos(a))))
      i.dy=-.064-p.pitch
      if(s.sw.seat){
       if(v.x<1182.35)i.z=.86
       else if(v.speed>.2)i.jump=true
       else if(v.state==='fahrt')i.use=true
      }else if(t>554)i.z=.55
     }
     step(s,i,1/120,emit)
     luft||=!s.p.ground&&!s.sw.seat
    }
    render(1/20)
    return [s.mode,p.x,p.y,p.z,luft,s.sw.seat,v.speed,v.state,s.sw.konvoi.find(w=>w.id==='swiss10/escort')?.zustand,p.ground]
   }`)})
 })
 await page.goto('http://127.0.0.1:'+(process.env.THUN_PORT||8228)+'/fehldruck/')
 await page.waitForFunction(()=>window.videostart,null,{timeout:100000})
 for(const [name,quelle,bilder] of [['landung',null,42],['knick','knick',134],['ausstieg','allee',149]]){
  if(auswahl.length&&!auswahl.includes(name))continue
  const raw=quelle?readFileSync(join(dir,quelle+'.json'),'utf8'):JSON.stringify(treppe())
  await page.evaluate(raw=>videostart(raw),raw)
  const writer=spawn(ffmpeg,['-loglevel','error','-nostdin','-y','-f','image2pipe','-framerate','20','-c:v','mjpeg','-i','pipe:0','-an','-c:v','libvpx','-deadline','realtime','-cpu-used','6','-b:v','2400k','-pix_fmt','yuv420p',join(pfad,name+'.webm')],{windowsHide:true,stdio:['pipe','ignore','inherit']})
  const exit=once(writer,'close'),spur=[]
  let fehlerBeimSchreiben
  writer.stdin.on('error',e=>{fehlerBeimSchreiben=e})
  try{
   for(let i=0;i<bilder;i++){
    const q=await page.evaluate(([name,i])=>film(name,i),[name,i])
    assert.equal(q[0],'play');spur.push(q)
    const jpg=await page.screenshot({type:'jpeg',quality:92})
    if(fehlerBeimSchreiben)throw fehlerBeimSchreiben
    if(!writer.stdin.write(jpg))await Promise.race([once(writer.stdin,'drain'),exit])
   }
  }finally{writer.stdin.end()}
  assert.equal((await exit)[0],0)
  const a=spur[0],b=spur.at(-1)
  console.log(name,JSON.stringify([a,b]),bilder,'Bilder')
  if(name==='landung')assert(spur.some(q=>q[4])&&b[9]&&b[3]<a[3]-3&&b[2]>=2.99)
  if(name==='knick'){
   const zurueck=Math.max(...spur.map(q=>q[1]))-b[1]
   console.log('Zurückgesetzt',zurueck.toFixed(2),'m auf x')
   assert(a[6]>1&&spur.some(q=>q[6]<-3)&&zurueck>9)
  }
  if(name==='ausstieg')assert(a[5]==='tank'&&a[8]==='unterwegs'&&!b[5]&&b[7]==='abgestellt'&&b[8]==='abgesetzt')
  assert.deepEqual(fehler,[])
 }
}finally{await browser.close()}
