// Kontrollierte Bildpaare aus echten Eingabetakten. Nur die mit Zielpunkt
// angegebenen Kameras sind separate Architekturansichten.
import {createRequire} from 'node:module'
import {execFileSync} from 'node:child_process'
import {readFileSync,writeFileSync,mkdirSync,existsSync} from 'node:fs'
import {resolve,join,dirname,extname,sep} from 'node:path'
import {fileURLToPath,pathToFileURL} from 'node:url'
import {createServer} from 'node:http'
import assert from 'node:assert/strict'

const game=dirname(dirname(fileURLToPath(import.meta.url)))
const [modus,archiv,ordner,...auswahl]=process.argv.slice(2)
assert(['vor','nach','takte','bedienung','bewegung'].includes(modus)&&archiv&&ordner,
 'node tests/mittelland-bild.mjs takte|vor|nach|bedienung|bewegung <Basis-fehldruck> <temporärer Ordner> [Bildnamen]')
const alt=resolve(archiv),dir=resolve(ordner),basis=modus==='vor'?alt:game
const shots=join(game,'previews','mittelland-03',modus)
const bild=name=>join(dir,name+'.json')
const tafeln=[
 ['rampe',1],['zubringer',267],['gabel',353],['viadukt',837],['portal',1166],['roehre',1320],
 ['ausgang',1859],['rueckblick',1912,[1910,9.4,165.1,1889,10.41,178]],
 ['ufer',1350,[1353,3.15,351,1396,1.5,383],true],['einfahrt',2648],
 ['busbucht',2729,[2722.95,1.82,1.51,2730.4,1.9,7.54],true],
 ['gastraum',2741,[2735.5,1.64,7.9,2747,1.54,11.7]],
 ['werkgrube',2786,[2787,1.65,76.6,2787,.45,84],true],
 ['windfang',2732,[2731.8,1.61,.3,2739,1.45,.5]],
 ['galerie',2821,[2818,1.65,12,2834,3.3,2]],
 ['galerie-oben',2834,[2834,5.22,1.9,2844,2.3,18]],
 ['waschplatz',2839,[2827,1.63,84,2839,1.2,88],true],
 ['werkhof',2990,[2998.1,1.69,20,2998,1.99,0]],
 ['ausfahrt',3050],['teilung',3140],['mosterei',3756,undefined,true],
 ['dorf',4000],['see',4210,[4215,9.1,-66,4279,2,-114]],['waldweg',4701]
]
if(modus==='takte'){
 mkdirSync(dir,{recursive:true})
 const laden=f=>import(pathToFileURL(join(alt,f)))
 const {spielen}=await laden('tests/swiss-weg.mjs'),{newGame}=await laden('mission.js')
 for(const ufer of [false,true])for(const obst of [false,true]){
  const s=newGame(false,'swiss03'),route=(ufer?'ufer':'tunnel')+'-'+(obst?'obst':'land')
  s.difficulty='normal'
  const offen=tafeln.filter(([,,kamera,alt])=>!!alt===ufer&&obst===ufer)
  const phasen=new Set(),aus=[]
  let sitz=s.sw.seat
  const r=spielen(s,+ufer,()=>{},{ufer,obst,nachTakt(g){
   phasen.add(g.sw.phase)
   if(sitz&&!g.sw.seat)aus.push([sitz,g.p.x,g.p.y,g.p.z])
   sitz=g.sw.seat
   if(!obst&&!ufer&&g.p.x>260&&g.p.x<261)writeFileSync(bild('hang'),JSON.stringify(g))
   if(g.p.x>4180&&g.p.x<4181)writeFileSync(bild(route),JSON.stringify(g))
   for(const [name,x] of offen.slice()){
    if(g.p.x<x||name==='waschplatz'&&g.p.z<80)continue
    writeFileSync(bild(name),JSON.stringify(g))
    offen.splice(offen.findIndex(([n])=>n===name),1)
   }
  }})
  console.log(route,r.sekunden,[...phasen],aus,s.mode)
  assert.equal(offen.length,0);assert(existsSync(bild(route)))
 }
 process.exit(0)
}

const require=createRequire(import.meta.url)
function playwright(){
 try{return require('playwright')}catch{
  return require(execFileSync('python',['-c',"import pathlib,playwright;print(pathlib.Path(playwright.__file__).parent/'driver'/'package')"],{encoding:'utf8'}).trim())
 }
}
const {chromium}=playwright()
const port=Number(process.env.MITTELLAND_PORT||8219)
const mimes={'.html':'text/html','.js':'text/javascript','.css':'text/css','.woff2':'font/woff2','.webp':'image/webp','.png':'image/png','.wav':'audio/wav','.jpg':'image/jpeg','.mp3':'audio/mpeg'}
// Gleiche Technik wie swiss-fahrt-bedienung.py. Die Testinstrumentierung
// existiert nur in der lokalen HTTP-Antwort, der Spielcode auf Platte bleibt gleich.
const probe=`
 window.standBild=(q,kamera,aktiv)=>{
  window.foto=!aktiv;window.aussen=kamera
  begin(q||newGame(false,'swiss03'));hud.reset();render(0)
  return [camera.position.toArray(),camera.rotation.toArray(),camera.fov,s.sw.seat]
 }
 window.zeitprobe=async()=>{
  const werte=[]
  for(let i=0;i<33;i++){
   const t=performance.now()
   render(1/60)
   await new Promise(resolve=>requestAnimationFrame(resolve))
   if(i>=3)werte.push(performance.now()-t)
  }
  werte.sort((a,b)=>a-b)
  return [werte[15],werte[28],renderer.info.render.calls]
 }
 window.info03=()=>{
  const v=s.sw.ride.flotte.find(q=>q.id===s.sw.seat)
  return {x:s.p.x,z:s.p.z,sitz:s.sw.seat,zustand:v?.state,tempo:v?.speed,km:v?.km,yaw:s.p.yaw,pitch:s.p.pitch,
    t:s.t,blick:v?.look,slot:s.w.slot,modus:s.mode,steuer:v?.steer}
 }
 resize();menu()`
function instrument(src){
 for(const a of ['resize();menu()','function animate(now){','renderer.render(scene,camera)'])assert(src.includes(a))
 return src.replace('resize();menu()',probe)
  .replace('function animate(now){','function animate(now){if(window.foto){requestAnimationFrame(animate);return}')
  .replace('renderer.render(scene,camera)',`
    if(window.aussen){
     camera.position.set(...aussen.slice(0,3));camera.lookAt(...aussen.slice(3))
     camera.fov=62;camera.updateProjectionMatrix();renderer.render(scene,camera);return
    }
    renderer.render(scene,camera)`)
}
const server=createServer((req,res)=>{
 try{
  const url=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname)
  const spiel=url.startsWith('/fehldruck/'),root=spiel?basis:resolve(game,'../assets')
  if(!spiel&&!url.startsWith('/assets/'))throw Error()
  const file=resolve(root,url.replace(/^\/(fehldruck|assets)\//,'')||'index.html')
  if(!file.startsWith(root+sep))throw Error()
  const data=readFileSync(file)
  res.writeHead(200,{'Content-Type':mimes[extname(file)]||'application/octet-stream'})
  res.end(file===join(basis,'main.js')?instrument(data.toString()):data)
 }catch{res.writeHead(404);res.end()}
})
await new Promise((ok,fail)=>server.once('error',fail).listen(port,'127.0.0.1',ok))
let browser
try{
 browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=d3d11']})
 console.log(browser.version(),(await (await browser.newBrowserCDPSession()).send('SystemInfo.getInfo')).gpu.auxAttributes.glRenderer)
 for(const mobile of modus==='bewegung'?[false]:[false,true]){
  const page=await browser.newPage({viewport:mobile?{width:844,height:390}:{width:1280,height:720},hasTouch:mobile,isMobile:mobile})
  const errors=[]
  page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
  page.on('console',e=>{if(e.type()==='error')console.error(e.text().slice(0,210))})
  if(modus==='bedienung'&&!mobile)await page.addInitScript(readFileSync(join(game,'tests/bedienung7.py'),'utf8').split('PAD = """')[1].split('"""')[0])
  await page.goto('http://127.0.0.1:'+port+'/fehldruck/')
  await page.locator('#new').waitFor({timeout:80000})
  if(modus==='bewegung')await bewegung(page)
  else if(modus==='bedienung')await bedienen(page,mobile)
  else{
   mkdirSync(shots,{recursive:true})
   const liste=mobile?[['zubringer'],['portal'],['ausfahrt'],['mosterei']]:[...tafeln,...['tunnel-land','tunnel-obst','ufer-land','ufer-obst'].map(n=>[n])]
   if(!mobile)await page.addStyleTag({content:'#game{visibility:hidden!important}'})
   for(const [name,,kamera] of liste){
    const key=name+(mobile?'-mobil':'')
    if(auswahl.length&&!auswahl.includes(key))continue
    const q=JSON.parse(readFileSync(bild(name),'utf8'))
    const cam=await page.evaluate(([q,k])=>standBild(q,k,false),[q,kamera])
    assert.equal(errors.length,0)
    const profil=['portal','roehre','einfahrt','windfang','waschplatz','mosterei'].includes(name)
    const ms=profil?await page.evaluate(()=>zeitprobe()):null
    await page.screenshot({path:join(shots,key+'.jpg'),quality:91})
    console.log(key,JSON.stringify(cam),JSON.stringify(ms))
   }
  }
  assert.deepEqual(errors,[]);await page.close()
 }
}finally{await browser?.close();server.close()}

async function bedienen(page,mobile){
 const sitz=()=>page.evaluate(()=>info03())
 const warte=async test=>{
  try{await page.waitForFunction('(()=>{const s=info03();return '+test+'})()',null,{timeout:9000})}
  catch(e){console.error(test,await sitz());throw e}
 }
 const pad=(buttons=[],axes=[0,0,0,0],frames=3)=>page.evaluate(o=>samplePad(o),{buttons,axes,frames})
 const cdp=await page.context().newCDPSession(page)
 const touch=(type,x,y)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y,id:1}]:[]})
 const wischen=async (x,y,dx,dy,sek)=>{
  const t=(await sitz()).t
  await touch('touchStart',x,y)
  await touch('touchMove',x+dx,y+dy)
  await warte('s.t>'+ (t+sek))
  await touch('touchEnd')
 }
 for(const art of mobile?['touch']:['tastatur','pad']){
  const taste=async key=>{
   if(mobile)await page.locator('#touch button[data-key="'+key+'"]').tap({timeout:5000})
   else if(art==='pad'){await pad([{jump:4,use:0,alt:5,swap:3}[key]]);await pad()}
   else if(key==='swap')await page.mouse.wheel(0,100)
   else await page.keyboard.press({jump:'Space',use:'f',alt:'b'}[key])
  }
  await page.evaluate(q=>standBild(q,null,true),JSON.parse(readFileSync(bild('hang'),'utf8')))
  await warte('s.tempo>15')
  if(art==='pad')await pad()
  await taste('jump');await warte('s.tempo===0')
  const a=await sitz()
  await taste('alt');await warte('s.blick')
  await taste('alt');await warte('!s.blick')
  if(mobile)await wischen(462,153,33,-19,.13)
  else if(art==='pad'){await pad([],[0,0,.4,-.36],8);await pad()}
  else{
   await page.mouse.move(623,351);await page.mouse.down()
   await page.mouse.move(684,315,{steps:9});await page.mouse.up()
  }
  await warte('Math.abs(s.pitch-('+a.pitch+'))>.002')
  if(mobile)await wischen(134,276,22,-48,.67)
  else if(art==='pad'){await pad([],[.49,-.8,0,0],34);await pad()}
  else{
   await page.keyboard.down('w');await page.keyboard.down('d')
   await warte('s.tempo>2.1')
   await page.keyboard.up('d');await page.keyboard.up('w')
  }
  const b=await sitz()
  assert(b.km>a.km+.035&&Math.abs(b.steuer)>.025,art+' lenken '+JSON.stringify(b))
  await taste('jump');await warte('s.tempo===0')
  await taste('use');await warte('!s.sitz')
  const vorher=(await sitz()).slot
  await taste('swap');await warte('s.slot!=='+vorher)
  const slot=(await sitz()).slot
  await taste('use');await warte("s.sitz==='car1'&&s.zustand==='fahrt'")
  console.log(art,{lenkung:b.steuer,weg:b.km-a.km,kamera:b.pitch-a.pitch,vorher,slot,ende:await sitz()})
 }
}

// Normale Spielschleife mit HUD. Eine kurze Eingabe ab einem wirklich
// gefahrenen Takt pro Ort. Gemessen wird der Abstand der Browserbilder.
async function bewegung(page){
 for(const name of ['portal','ausgang','windfang','waschplatz','mosterei']){
  const q=JSON.parse(readFileSync(bild(name),'utf8'))
  await page.evaluate(q=>standBild(q,null,true),q)
  await page.waitForFunction('info03().t>'+q.t)
  const vor=await page.evaluate(()=>info03())
  const taste=vor.sitz?'w':'d'
  await page.keyboard.down(taste)
  const probe=await page.evaluate(async sek=>{
   const zeiten=[],start=info03()
   let t0=performance.now()
   do{
    await new Promise(resolve=>requestAnimationFrame(resolve))
    const t=performance.now()
    zeiten.push(t-t0);t0=t
   }while(info03().t-start.t<sek&&zeiten.length<260&&info03().modus==='play')
   return {dt:zeiten.sort((a,b)=>a-b),nach:info03()}
  },vor.sitz?1.48:.68)
  await page.keyboard.up(taste)
  const {dt,nach}=probe,weg=Math.hypot(nach.x-vor.x,nach.z-vor.z)
  const quantil=p=>+dt[Math.ceil(p*dt.length)-1].toFixed(1)
  console.log(name,JSON.stringify({bilder:dt.length,median:quantil(.5),p95:quantil(.95),
   weg:+weg.toFixed(2),x:+nach.x.toFixed(2),tempo:vor.tempo,ende:nach.tempo}))
  assert.equal(nach.modus,'play')
  assert(dt.length>5&&weg>(vor.sitz?35:.65))
  if(vor.sitz)assert(nach.tempo>vor.tempo)
 }
}
