// Momentaufnahmen der lokalen Spielversion, kein eigener Renderer.
// Die HTTP-Instrumentierung existiert nur während dieses Tests.
import {createRequire} from 'node:module'
import {execFileSync,spawn} from 'node:child_process'
import {readFileSync, mkdirSync,statSync} from 'node:fs'
import {resolve,join,extname,sep} from 'node:path'
import {createServer} from 'node:http'
import assert from 'node:assert/strict'
const [modus,quelle,stand,...wahl]=process.argv.slice(2)
assert(['vor','nach','film','bedienung'].includes(modus)&&quelle&&stand)
const ziel=resolve(process.env.OBERALP_AUSGABE||'fehldruck/previews/oberalp-10',modus),port=Number(process.env.OBERALP_PORT||8226)
mkdirSync(ziel,{recursive:true})
const daten=name=>JSON.parse(readFileSync(join(stand,name+'.json'),'utf8'))
const require=createRequire(import.meta.url)
let pw
try{pw=require('playwright')}catch{
 pw=require(execFileSync('python',['-c',"import pathlib,playwright;print(pathlib.Path(playwright.__file__).parent/'driver'/'package')"],{encoding:'utf8'}).trim())
}
// Mit sechs Zahlen wird nur die Baukamera gesetzt. Drei Zahlen geben
// ein Blickziel für die unveränderte Augenposition in der Kabine an.
const bilder=[
 ['platz','platz',[-164,1.56,52,-98,9,35]],['start','platz'],['neustart','start'],
 ['hof','platz',[-165,1.56,-5,-128,2,10]],['bus','platz',[-185,1.62,104,-154,1,114]],
 ['gasthaus','gasthaus',[-116,1.6,80,-92,2,84]],['verleih','verleih',[-116,1.59,18,-99,1.4,11]],
 ['tal','tal',[-9,1.56,2,4,2,0]],['viertel','viertel',[-138,2,52]],['see','see',[220,48,170]],
 ['mitte','see',[416,134,12]],['tafel','glasgang',[484.6,137.67,-.62,484.6,139.54,-4.43]],
 ['anreise','anreise',[425,132,12]],['rotoren','rotoren',[560,148,-10]],['nordfenster','nordfenster'],['wagen','wagen'],['berg','berg',[406,137.6,2,435,138,0]],
 ['bruecke','bruecke',[452,137.58,.2,475,138,0]],['glasgang','glasgang',[470,137.6,0,485,137.6,-1]],
 ['bar','bar',[478,137.59,8,491,137.45,6]],['suite','bar',[494,137.56,15,503,137.15,17]],
 ['terrasse','terrasse',[481.87,137.59,22.29,226,46,194]],
 ['innen','innen',[498,138.5,-9,500,141,-21]],['aussen','aussen',[485.5,138.4,26.5,487,141,39]],
 ['garten','garten',[534,145.6,41,552,145.3,31]],['deck','deck',[546,145.56,1,566,146,-10]],
 ...['abflug','kehre','aare','anflug'].map(n=>[n,n]),
 ...['dach','grat','gratmitte','gratende','raupe2','raupe1','r3'].map(n=>[n,'blick-'+n])
]
const probe=`
 window.aufnahme=(q,cam,aktiv=false)=>{
  window.still=!aktiv
  window.arch=cam?.length===6?cam:null
  if(cam?.length===3){
   const p=q.p,dx=cam[0]-p.x,dz=cam[2]-p.z
   p.yaw=Math.atan2(dx,-dz);p.pitch=Math.atan2(cam[1]-p.y-p.eye,Math.hypot(dx,dz))
  }
  begin(q||newGame(false,'swiss09'));hud.reset();render(0)
  return [camera.position.toArray(),camera.rotation.toArray(),camera.fov,s.sw.seat]
 }
 window.profil=async()=>{
  const werte=[]
  for(let i=0;i<34;i++){
   const t=performance.now()
   render(1/60)
   await new Promise(ok=>requestAnimationFrame(ok))
   if(i>=4)werte.push(performance.now()-t)
  }
  werte.sort((a,b)=>a-b)
  return {median:werte[15],p95:werte[28],max:werte[29],calls:renderer.info.render.calls}
 }
 window.zustand=()=>({p:s.p,mode:s.mode,seat:s.sw.seat,v:s.sw.ride.flotte.find(v=>v.id===s.sw.seat),t:s.t,shots:s.sw.ride.schuss})
 window.schritt=(i,n)=>{for(let j=0;j<n;j++)step(s,typeof i==='function'?i(s,j):i,1/120,()=>{});render(n/120)}
 resize();menu()`
function instrument(src){
 for(const a of ['resize();menu()','function animate(now){','renderer.render(scene,camera)'])assert(src.includes(a))
 return src.replace('resize();menu()',probe)
  .replace('function animate(now){','function animate(now){if(window.still){requestAnimationFrame(animate);return}')
  .replace('renderer.render(scene,camera)',`
    if(window.arch){
     camera.position.set(...arch.slice(0,3));camera.lookAt(...arch.slice(3))
     camera.fov=62;camera.updateProjectionMatrix();renderer.render(scene,camera);return
    }
    renderer.render(scene,camera)`)
}
const mime={'.html':'text/html','.js':'text/javascript','.mjs':'text/javascript','.css':'text/css','.woff2':'font/woff2','.webp':'image/webp','.png':'image/png','.wav':'audio/wav','.jpg':'image/jpeg','.mp3':'audio/mpeg'}
const server=createServer((req,res)=>{
 try{
  const url=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname)
  const spiel=url.startsWith('/fehldruck/'),root=resolve(spiel?quelle:'assets')
  if(!spiel&&!url.startsWith('/assets/'))throw Error()
  const file=resolve(root,url.replace(/^\/(fehldruck|assets)\//,'')||'index.html')
  if(!file.startsWith(root+sep))throw Error()
  const data=readFileSync(file)
  res.writeHead(200,{'Content-Type':mime[extname(file)]||'application/octet-stream'})
  res.end(file===join(root,'main.js')?instrument(data.toString()):data)
 }catch{res.writeHead(404);res.end()}
})
await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok))
let browser
try{
 browser=await pw.chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=d3d11']})
 console.log(port,browser.version(),(await (await browser.newBrowserCDPSession()).send('SystemInfo.getInfo')).gpu.auxAttributes.glRenderer)
 const errors=[]
 for(const mobil of modus==='bedienung'?[false,true]:[false]){
  const page=await browser.newPage({viewport:mobil?{width:844,height:390}:{width:1280,height:720},hasTouch:mobil,isMobile:mobil})
  page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
  page.on('console',e=>{if(e.type()==='error')console.error(e.text().slice(0,190))})
  if(modus==='bedienung'&&!mobil)await page.addInitScript(readFileSync('fehldruck/tests/bedienung7.py','utf8').split('PAD = """')[1].split('"""')[0])
  await page.goto('http://127.0.0.1:'+port+'/fehldruck/')
  await page.locator('#new').waitFor({timeout:90000})
  if(modus==='film')await film(page)
  else if(modus==='bedienung')await bedienen(page,mobil)
  else for(const [name,key,kamera] of bilder){
   if(wahl.length&&!wahl.includes(name)||name==='neustart'&&modus==='vor')continue
   await page.addStyleTag({content:'#game{visibility:'+(kamera?.length===6?'hidden':'visible')+'!important}'})
   const cam=await page.evaluate(([q,c])=>aufnahme(q,c),[key==='start'?null:daten(key),kamera])
   assert.deepEqual(errors,[])
   const ms=['see','bruecke','abflug','kehre'].includes(name)?await page.evaluate(()=>profil()):null
   await page.screenshot({path:join(ziel,name+'.jpg'),quality:90})
   console.log(name,JSON.stringify(cam),JSON.stringify(ms))
  }
  assert.deepEqual(errors,[]);await page.close()
 }
}finally{await browser?.close();server.close()}

async function bedienen(page,mobil){
 const info=()=>page.evaluate(()=>zustand())
 const wait=async test=>{
  try{await page.waitForFunction('(()=>{const q=zustand();return '+test+'})()',null,{timeout:12000})}
  catch(e){console.log(test,await info());throw e}
 }
 const pad=(buttons=[],axes=[0,0,0,0],frames=3)=>page.evaluate(o=>samplePad(o),{buttons,axes,frames})
 const cdp=await page.context().newCDPSession(page)
 const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y,id:1}]:[]})
 async function wische(x,y,dx,dy){
  await touch('touchStart',x,y)
  await touch('touchMove',x+dx,y+dy)
  await wait('q.t>'+((await info()).t+.36))
  await touch('touchEnd')
 }
 for(const art of mobil?['touch']:['tastatur','pad']){
  const taste=async key=>{
   if(mobil)await page.locator('#touch button[data-key="'+key+'"]').tap({timeout:5000})
   else if(art==='pad'){await pad([{use:0,alt:5}[key]]);await pad()}
   else await page.keyboard.press({use:'f',alt:'b'}[key])
  }
  for(const id of ['gondel','heli']){
   await page.evaluate(async ([q,id])=>{
    if(id==='heli'){
     const {achse,fahrzeugMasse}=await import('./swiss-fuhrpark.js')
     const {face}=await import('./space.js'),v=q.sw.ride.flotte.find(v=>v.id===id)
     const neben=achse(v,-fahrzeugMasse(id).w/2-.94,.25)
     Object.assign(q.p,neben,{yaw:face(neben,v),pitch:-.14})
    }
    aufnahme(q,null,true)
   },[daten(id==='heli'?'alt-heli':'tuer'),id])
   if(art==='pad')await pad()
   await taste('use')
   await wait("q.seat==='"+id+"'&&q.v.state==='fahrt'")
   const anfang=await info()
   if(id==='gondel'){
    if(mobil)await wische(132,278,41,-45)
    else if(art==='pad'){await pad([],[.48,-.78,0,0],21);await pad()}
    else{
     await page.keyboard.down('d')
     await wait('Math.abs(q.v.innenX)+Math.abs(q.v.innenZ)>.23')
     await page.keyboard.up('d')
    }
    await wait('Math.abs(q.v.innenX)+Math.abs(q.v.innenZ)>.18')
   }else{
    await taste('alt');await wait('q.v.secondary')
    if(mobil){await taste('aim');await wische(466,154,38,-13)}
    else if(art==='pad')await pad([6],[0,0,.44,-.22],11)
    else{
     await page.mouse.move(490,240);await page.mouse.down({button:'right'})
     await page.mouse.move(550,221,{steps:7})
    }
    await wait('q.v.zoom')
    assert(Math.abs((await info()).p.yaw-anfang.p.yaw)>.003,art+' Schwenk')
    if(mobil)await taste('fire')
    else if(art==='pad'){await pad([6,7]);await pad()}
    else{await page.mouse.click(550,221);await page.mouse.up({button:'right'})}
    await wait('q.shots>0')
   }
   if(mobil)await page.locator('#pause').tap()
   else await page.keyboard.press('Escape')
   await wait("q.mode==='paused'")
   const q=await info()
   assert.equal(q.mode,'paused')
   if(id==='heli')assert(q.shots>0)
   else assert(Math.abs(q.v.innenX)+Math.abs(q.v.innenZ)>.18)
   await page.waitForTimeout(180)
   assert.equal((await info()).t,q.t)
   if(mobil)await page.locator('#resume').tap()
   else await page.keyboard.press('Escape')
   await wait("q.mode==='play'&&q.t>"+q.t)
   console.log(art,id,q.v.innenX,q.v.innenZ,q.p.yaw,q.v.zoom,q.shots,'Pause und Rückkehr')
  }
 }
}

// Pro Bild genau vier Spieltakte, einschliesslich der angezeigten HUD-Ebene.
// Die Aufzeichnung hat 30 Hz, unabhängig von der Laufzeit des Browsers.
async function film(page){
 const {once}=await import('node:events')
 const ffmpeg=process.env.OBERALP_FFMPEG||'ffmpeg'
 for(const [key,frames] of [['sprung',60],['see',120],['blick-grat',520]]){
  if(wahl.length&&!wahl.includes(key))continue
  const ort=join(ziel,key+'.webm')
  const t0=await page.evaluate(async ([key,q])=>{
   const {fahrtBlick}=await import('./swiss-fahrt.js')
   const {karte}=await import('./swiss-karte.js'),m=karte(q.op)
   const {angle,face,dist,clamp}=await import('./space.js')
   aufnahme(q,key==='see'?[164,54,132]:null)
   let landung
   window.bild=j=>{
    schritt((s,u)=>{
     const i=4*j+u
     if(key==='sprung'){
      if(i>0&&s.p.ground)landung??=i
      if(landung)return i===landung?{}:i<landung+53?{x:-.77,z:-1}:{dy:i<landung+95?-.009:0}
      return {x:.77,z:1,jump:!i}
     }
     if(key==='see'){
      const punkt={x:164,z:132}
      return {dx:angle(face(s.p,punkt)-s.p.yaw),dy:Math.atan2(54-s.p.y,dist(s.p,punkt))-s.p.pitch,
       x:i<112?.81:i<317?-.96:.51,z:i<218?.55:-.62}
     }
     const a=fahrtBlick(s,m),v=s.sw.konvoi.find(v=>v.id==='swiss09/leitung')
     return {dx:clamp(angle(face(a,v)-s.p.yaw),-.034,.034),
      dy:clamp(Math.atan2(v.y+.85-a.y,dist(a,v))-s.p.pitch,-.029,.029)}
    },4)
    return {t:zustand().t,landung}
   }
   return zustand().t
  },[key,daten(key)])
  const rec=spawn(ffmpeg,['-hide_banner','-loglevel','error','-y','-f','image2pipe','-r','30',
   '-c:v','mjpeg','-i','pipe:0','-an','-c:v','libvpx','-deadline','realtime','-cpu-used','6',
   '-threads','3','-pix_fmt','yuv420p','-b:v','3800k','-g','60','-f','webm',ort],{windowsHide:true,stdio:['pipe','ignore','inherit']})
  const ende=once(rec,'close')
  let zustand
  try{
   for(let j=0;j<frames;j++){
    zustand=await page.evaluate(i=>bild(i),j)
    const jpeg=await page.screenshot({type:'jpeg',quality:92})
    if(!rec.stdin.write(jpeg))await once(rec.stdin,'drain')
   }
  }finally{rec.stdin.end()}
  assert.equal((await ende)[0],0)
  if(key==='sprung')assert(zustand.landung)
  assert(Math.abs(zustand.t-t0-frames/30)<.002)
  assert(statSync(ort).size>16000)
  console.log(key,frames,t0,zustand,statSync(ort).size)
 }
}
