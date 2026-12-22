// Nur die lokale Browserantwort erhält die Messzugänge. Keine Änderung am Spielstand.
import {createRequire} from 'node:module'
import {execFileSync} from 'node:child_process'
import {mkdirSync,readFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
const require=createRequire(import.meta.url)
function driver(){
 try{return require('playwright')}catch{
  return require(execFileSync('python',['-c',"import pathlib,playwright;print(pathlib.Path(playwright.__file__).parent/'driver'/'package')"],{encoding:'utf8'}).trim())
 }
}
const serie=process.argv[2]||'nachher'
assert(['vorher','nachher'].includes(serie))
const ordner=fileURLToPath(new URL('../previews/reduit-09/',import.meta.url))
mkdirSync(ordner,{recursive:true})
const winkel=Math.PI/2
// x, y, z, Blick horizontal, vertikal, Abschnitt. Statische Vergleichsblicke,
// in den Lauftests erfolgen dagegen alle Ortswechsel mit Eingaben.
const motive={
 ...(serie==='nachher'?{
  fahrzeugkoffer:[-293.49,10,-67.5,-winkel,-.455,1],
  bereitschaft:[65.5,0,-39.13,0,-.387,5],
  ausgabe:[-157.35,10,-122,-winkel,-.25,2]
 }:{}),
 start:[-287,10,-140,winkel,0,1],annahme:[-287,10,-79,Math.PI-.25,-.08,1],
 ausfahrt:[-267,10,-140,winkel,0,1],pruefstand:[-224,10,-140,1.19,.035,1],
 kantine:[-159,10,-116,1.15,-.06,2],sanitaet:[-1,10,-64,winkel,-.09,3],
 mannschaft:[6,10,-23,-2.67,-.22,3],werkdienst:[-126,6,24,1.66,-.13,4],
 brueckeWest:[10.7,3.1,6.25,1.71,-.09,4],brueckeOst:[37.3,3.1,6.25,-1.71,-.09,4],
 montage:[20.5,0,25.5,.28,.16,4],tragwerk:[24,0,16,0,.39,4],
 regie:[109,0,27,-.68,-.13,5],schnitt:[109,0,-16,.66,-.15,5],
 koffer:[153,0,-10,2.18,-.21,5],gitter:[163.6,12,27,-winkel,-.1,6],
 wendeNord:[2.5,7.5,-10.5,-2.41,-.33,3],wendeRohr:[-156,6,5.7,2.16,-.11,4],
 archiv:[151,0,-16,2.63,-.12,5],liftUnten:[150,0,27,winkel,.14,5],
 liftOben:[169,12,27,-winkel,-.15,6],abluft:[188,6,-16,2.29,.14,6],
 austritt:[219,12,27,winkel,.015,6],portal:[239,12,28,-1.48,.19,6]
}
const probe=`
window.bild09=([x,y,z,yaw,pitch,phase])=>{
 hud.reset()
 s=newGame(false,'swiss08')
 s.stage=s.sw.phase=phase
 Object.assign(s.p,{x,y,z,yaw,pitch})
 previous=null
 render(0)
 const gl=renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info')
 return [s.op,renderer.domElement.width,renderer.domElement.height,ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL)]
}
window.sprung09=(a,b)=>{
 // Erst gegen die Innenwange, dann an ihr entlang bis zum freien Lauf
 // und quer in den anschliessenden Stollen.
 for(let i=a;i<b;i++)step(s,{x:i<52||i>=70?1:0,z:i<41||i>=52&&i<70?1:0,jump:i===0},1/60,emit)
 render(1/60)
 const {x,y,z,ground}=s.p
 return {x,y,z,ground}
}
window.tief09=(ducken)=>{
 for(let i=0;i<33;i++)step(s,{crouch:ducken&&i===0},1/120,emit)
 render(1/60)
 return s.p.crouch
}
window.zeit09=async(fahrt=false)=>{
 const a=[]
 for(let j=0;j<(fahrt?123:27);j++){
  if(fahrt)s.p.x=-287+19*j/122
  const t=await new Promise(requestAnimationFrame)
  render(1/60)
  if(j>=2)a.push(t)
 }
 const ms=a.slice(1).map((t,i)=>t-a[i]).sort((a,b)=>a-b)
 return [ms[ms.length/2-1],ms[Math.ceil(ms.length*.95)-1]]
}`
const browser=await driver().chromium.launch({args:['--enable-unsafe-swiftshader','--enable-gpu']})
try{
 const page=await browser.newPage({viewport:{width:960,height:540}})
 const errors=[]
 page.on('pageerror',e=>{console.error(e);errors.push(e.message)})
 // Für die Basis auch die damalige Kapitelwahl und ihre Abhängigkeiten
 // laden. Nach Adlerauge ist Réduit in der Liste um einen Platz gerückt.
 const basis='cb77710a01386aa3c1e36181f097d101f5c81c5d'
 const quelle=f=>serie==='vorher'?
  execFileSync('git',['show',basis+':fehldruck/'+f],{encoding:'utf8',maxBuffer:8*1024*1024}):
  readFileSync(new URL('../'+f,import.meta.url),'utf8')
 if(serie==='vorher'){
  const diff=execFileSync('git',['diff','--name-only','--diff-filter=MD',basis,'--',':(top)fehldruck'],{encoding:'utf8'})
  for(const f of diff.split(/\r?\n/).map(p=>p.slice('fehldruck/'.length))){
   if(f==='main.js'||!f.endsWith('.js'))continue
   await page.route('**/fehldruck/'+f,route=>route.fulfill({contentType:'text/javascript; charset=utf-8',body:quelle(f)}))
  }
 }
 await page.route('**/fehldruck/main.js',route=>{
  const src=quelle('main.js')
  route.fulfill({contentType:'text/javascript; charset=utf-8',body:src.replace('resize();menu()',probe+'\nresize();menu()').replace('function animate(now){','function animate(now){if(s.sw){requestAnimationFrame(animate);return}')})
 })
 await page.addInitScript(()=>localStorage.setItem('nassfutter.fehldruck.swissman.v1.kapitel','8'))
 page.setDefaultTimeout(90000)
 await page.goto('http://127.0.0.1:'+(process.env.REDUIT_PORT||8225)+'/fehldruck/')
 await page.click('#swissman')
 const kapitel=page.locator('.swListe button').filter({hasText:/Réduit/})
 assert.equal((await kapitel.textContent()).trim().replace(/\s+/g,' '),serie==='vorher'?'08 Réduit':'09 Réduit')
 await kapitel.click()
 const hide=await page.addStyleTag({content:'#game{visibility:hidden!important}'})
 for(const [name,p] of Object.entries(motive)){
  if(process.env.BILDER&&!process.env.BILDER.split(',').includes(name))continue
  const info=await page.evaluate(q=>bild09(q),p)
  assert.equal(info[0],'swiss08')
  if(name==='start')console.log(serie,info)
  if(['start','kantine','montage','portal'].includes(name))console.log(name,await page.evaluate(()=>zeit09()))
  await page.screenshot({path:ordner+serie+'-'+name+'.jpg',quality:88})
  console.log(name)
 }
 if(!process.env.BILDER||process.env.BILDER.split(',').includes('fahrt')){
  await page.evaluate(q=>bild09(q),motive.start)
  console.log('Hallenfahrt · 19 m · Median / P95',await page.evaluate(()=>zeit09(true)))
 }
 if(serie==='nachher'&&(!process.env.BILDER||process.env.BILDER==='hud')){
  await hide.evaluate(e=>e.remove())
  await page.evaluate(()=>bild09([2.16,7.47,-10.41,Math.PI,-.25,3]))
  let a=0,letzter
  for(const b of [0,12,24,38,52,70,95]){
   const q=await page.evaluate(([a,b])=>sprung09(a,b),[a,b])
   console.log('Wendung',b,q)
   if(b===12)assert.equal(q.ground,false)
   if(b===52){assert(q.ground);letzter=q}
   if(b===95)assert(q.ground&&q.x<letzter.x-1)
   await page.screenshot({path:ordner+'sprung-'+String(b).padStart(2,'0')+'.jpg',quality:87})
   a=b
  }
  await page.setViewportSize({width:740,height:360})
  for(const [name,q] of Object.entries({koffer:[-293.75,10,-67.5,-winkel,-.523,1],regie:motive.regie,lift:[157.55,0,27,winkel,-.08,5]})){
   await page.evaluate(p=>bild09(p),q)
   assert.equal(await page.evaluate(d=>tief09(d),name!=='koffer'),name!=='koffer')
   console.log('Schmal',name)
   await page.screenshot({path:ordner+'schmal-'+name+'.jpg',quality:87})
  }
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
