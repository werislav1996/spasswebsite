// Ununterbrochener Ausschnitt eines eigenen Eingabelaufs. Die Blickbefehle
// gehören nur dem Testspieler. Die Kamera des Spiels bleibt unangetastet.
// In Chrome werden anschliessend die gemessenen Takte mit dem Spielrenderer
// wiedergegeben. Der Canvas-Stream enthält weder DOM-HUD noch Ton.
import {createRequire} from 'node:module'
import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {newGame} from '../mission.js'
import {angle,face,dist} from '../space.js'
import {spielen} from './swiss-weg.mjs'
import {karte} from '../swiss-karte.js'

const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const s=newGame(false,'swiss07'),m=karte(s.op),N=m.nodes
s.difficulty='normal'
const leitweg=m.guides[0].map(q=>q.name)
leitweg.splice(leitweg.indexOf('Mittelpodest'),1,'Fensternische')
const frames=[],ende=Symbol(),fps=15
let start,kanzel
const blick=(i,p,x,y,z)=>{
 const q={x,z},d=dist(p,q)
 const begrenzen=v=>Math.sign(v)*Math.min(.025,Math.abs(v))
 Object.assign(i,{dx:begrenzen(angle(face(p,q)-p.yaw)),dy:begrenzen(Math.atan2(y-p.y-1.65,d)-p.pitch),
  x:0,z:0,sprint:false,aim:false,fire:false,pressed:false})
}
try{
 spielen(s,2,()=>{},{
  leitweg,
  zuFuss({p},i,t){
   if(!start&&dist(p,N.Fensternische)<.6)start=t
   if(start&&t-start<236)blick(i,p,91,40,4)
   if(!kanzel&&dist(p,N.Kanzel)<.75)kanzel=t
   if(kanzel)blick(i,p,92,32,12)
  },
  nachTakt(q,i,t){
   if(start&&(t-start)%(120/fps)===0)frames.push(JSON.stringify(q))
   if(kanzel&&t-kanzel>345)throw ende
  }
 })
}catch(e){if(e!==ende)throw e}
assert(kanzel&&frames.length>300)
console.log('Normal · Takte',start,kanzel,'Bilder',frames.length)
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=d3d11','--mute-audio']})
try{
 const p=await browser.newPage({viewport:{width:960,height:540}})
 const fehler=[]
 p.on('pageerror',e=>fehler.push(e.stack))
 await p.addInitScript(()=>localStorage.setItem('nassfutter.fehldruck.swissman.v1.kapitel','7'))
 await p.route('**/fehldruck/main.js',async r=>{
  const res=await r.fetch(),src=await res.text()
  const probe=`
   window.abspielen=raw=>{
    const aktuell=s
    try{s=JSON.parse(raw);render(1/${fps})}finally{s=aktuell}
   }
  `
  await r.fulfill({response:res,body:src.replace('resize();menu()',probe+'\nresize();menu()')
   .replace('function animate(now){','function animate(now){if(s.sw)return;')})
 })
 await p.goto('http://127.0.0.1:'+(process.env.PORT||8223)+'/fehldruck/')
 await p.click('#swissman',{timeout:60000});await p.click('.swListe button:nth-child(7)')
 await p.waitForSelector('#game:visible')
 await p.evaluate(raw=>abspielen(raw),frames[0])
 await p.evaluate(()=>{
  const stream=document.getElementById('view').captureStream(0),pakete=[]
  const video=new MediaRecorder(stream,{mimeType:'video/webm;codecs=vp8',videoBitsPerSecond:1700000})
  video.ondataavailable=e=>pakete.push(e.data)
  window.fertig=new Promise(ok=>video.onstop=()=>{
   const r=new FileReader();r.onload=()=>ok(r.result.split(',')[1]);r.readAsDataURL(new Blob(pakete))
  })
  window.aufnahme=video
  window.takt=raw=>{abspielen(raw);stream.getVideoTracks()[0].requestFrame()}
  video.start()
 })
 const t0=Date.now()
 for(const [i,raw] of frames.entries()){
  await p.evaluate(raw=>takt(raw),raw)
  await new Promise(ok=>setTimeout(ok,Math.max(15,t0+(i+1)*1000/fps-Date.now())))
 }
 const data=await p.evaluate(()=>{aufnahme.stop();return fertig})
 assert.deepEqual(fehler,[])
 const datei=Buffer.from(data,'base64')
 assert(datei.length>300000)
 writeFileSync('previews/schoellenen-07/nachher/fenster-kanzel.webm',datei)
 console.log('WebM',datei.length,'Bytes',Math.round((Date.now()-t0)/100)/10,'s')
}finally{await browser.close()}
