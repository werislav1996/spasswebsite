// Verwendet die regulären, von bern-runden.mjs protokollierten Spieltakte.
// Langsames Software-WebGL ändert dank Einzelbildkodierung die Zeitachse nicht.
import assert from 'node:assert/strict'
import {spawn} from 'node:child_process'
import {once} from 'node:events'
import {readFileSync,readdirSync,mkdirSync} from 'node:fs'
import {join} from 'node:path'
import {fileURLToPath} from 'node:url'
import {browser} from './bern-bilder.mjs'
const [ordner,ffmpeg,port='8229',...auswahl]=process.argv.slice(2)
const ziel=fileURLToPath(new URL('../previews/bern-13/spiel/',import.meta.url))
mkdirSync(ziel,{recursive:true})
const app=await browser().launch({args:['--enable-unsafe-swiftshader']})
try{
 const page=await app.newPage({viewport:{width:896,height:504}}),fehler=[]
 page.on('pageerror',e=>fehler.push(e.message))
 await page.route('**/fehldruck/main.js*',async r=>{
  const res=await r.fetch(),js=await res.text()
  const start='last=performance.now();requestAnimationFrame(animate)'
  assert(js.includes(start))
  await r.fulfill({response:res,body:js.replace(start,`
   window.bild=(raw,erstes)=>{
    const q=JSON.parse(raw)
    if(erstes)begin(q)
    s=q
    if(s.mode==='report')report()
    else render(1/12)
    return [s.t,s.mode,s.p.ground,s.sw.unterbruch,s.sw.signal]
   }
  `)})
 })
 await page.goto('http://127.0.0.1:'+port+'/fehldruck/',{timeout:180000})
 await page.waitForFunction(()=>window.bild,null,{timeout:180000})
 for(const art of auswahl.length?auswahl:['podest','kontakt','loesen','bericht']){
  const pfad=join(ordner,art),liste=readdirSync(pfad).filter(i=>i.endsWith('.json')).sort()
  assert(liste.length>=8)
  const v=spawn(ffmpeg,['-hide_banner','-loglevel','error','-y','-f','image2pipe','-vcodec','mjpeg','-framerate','12','-i','pipe:0',
   '-c:v','libvpx','-b:v','1800k','-pix_fmt','yuv420p','-deadline','realtime','-cpu-used','5',join(ziel,art+'.webm')],{stdio:['pipe','ignore','inherit']})
  const code=once(v,'close'),daten=[]
  for(const [i,f] of liste.entries()){
   const raw=readFileSync(join(pfad,f),'utf8'),q=JSON.parse(raw)
   assert.equal(q.op,'swiss12')
   const status=await page.evaluate(([s,e])=>window.bild(s,e),[raw,!i])
   if(i&&status[1]==='play')assert(Math.abs(status[0]-daten.at(-1)[0]-1/12)<.0002,'Takt '+f)
   daten.push(status)
   const bild=await page.screenshot({type:'jpeg',quality:91,timeout:120000})
   for(let n=0;n<(q.mode==='report'?28:1);n++)if(!v.stdin.write(bild))await once(v.stdin,'drain')
  }
  v.stdin.end()
  assert.equal((await code)[0],0)
  if(art==='podest')assert(daten.some(q=>!q[2])&&daten.at(-1)[2])
  if(art==='kontakt')assert(daten.some(q=>q[3])&&!daten[0][3])
  if(art==='loesen')assert(daten[0][3]&&!daten.at(-1)[3]&&daten.at(-1)[4]>daten[0][4])
  if(art==='bericht')assert.equal(daten.at(-1)[1],'report')
  console.log(art,daten.length,daten[0],daten.at(-1))
  assert.deepEqual(fehler,[])
 }
}finally{await app.close()}
