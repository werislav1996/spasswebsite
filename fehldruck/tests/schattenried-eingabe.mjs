// node fehldruck/tests/schattenried-eingabe.mjs [Port] [maus|touch|pad|alle] [optionaler Pfad zu konsole.json]
// Eigener Chromium-Kontext je Lauf. Die langen Fusswege übernimmt swiss-weg,
// der erste Schritt und die gesamte Fernphase laufen über controls + leitstand.
// Die Spieluhr wird in Schritten von 1/120 s abgefragt. Kein Hardwaretest.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'

const [port='8227',geraet,vorKonsole]=process.argv.slice(2)
const require=createRequire(import.meta.url)
function playwright(){
 try{return require('playwright')}catch{
  const pfad=execFileSync('python',['-c','import pathlib,playwright; print(pathlib.Path(playwright.__file__).parent/"driver"/"package")'],{encoding:'utf8'})
  return require(pfad.trim())
 }
}
const lese=pfad=>readFileSync(new URL(pfad,import.meta.url),'utf8')
const probe=`
 const {spielen}=await import('./tests/swiss-weg.mjs')
 const {lesen}=await import('./swiss-lauf.js')
 const {focus}=await import('./mission.js')
 const {fahrtZiel}=await import('./swiss-fahrt.js')
 function info(){
  const v=s.sw.ride.flotte.find(q=>q.id==='ac'),f=s.sw.flugplatz
  return {sitz:s.sw.seat,phase:v.state,zeit:f.sekunden,ende:f.ende,flug:s.sw.ride.flug.length,
   schuss:s.sw.ride.schuss,waffe:v.waffe,winkel:v.bildwinkel,modus:s.mode,fokus:focus(s)?.key,
   hud:$('game').classList.contains('fernstation'),kreuz:window.kreuze||0,ir:edition.kit.uniforms.infrarot.value,
   lock:document.pointerLockElement===$('view'),x:s.p.x,y:s.p.y,z:s.p.z,yaw:s.p.yaw,pitch:s.p.pitch,
   ziel:s.sw.done,profil:s.difficulty,t:s.t,meter:s.sw.meters,bereit:fahrtZiel(s,editions[s.op])?.aktion}
 }
 function bild(){
  previous=null;options.mobile=controls.mobile()
  render(0)
  return info()
 }
 window.probe={
  start(){
   const spiel=newGame(false,'swiss10')
   spiel.difficulty='normal';begin(spiel)
   pad.poll(performance.now())
   return bild()
  },
  hin(weg,stand){
   if(stand){begin(lesen(stand));return bild()}
   const stop=Symbol()
   try{
    spielen(s,weg,()=>{},{zuFuss(g,i){
     const q=fahrtZiel(g,editions[g.op])
     if(i.use&&q?.aktion==='ein'&&!q.bedroht)throw stop
    }})
    throw Error('Fernstation verpasst')
   }catch(e){if(e!==stop)throw e}
   return bild()
  },
  takt(n,taste,achsen){
   if(window.controller){
    controller.axes=achsen||[0,0,0,0]
    controller.buttons.forEach((q,j)=>{q.pressed=j===taste;q.value=Number(q.pressed)})
   }
   pad.poll(performance.now())
   for(let j=0;j<n&&s.mode==='play';j++){
    const i=pad.merge(controls.sample(Infinity),s,dt)
    step(s,i,dt,emit);controls.applied(s,i)
   }
   return s.mode==='play'?bild():info()
  },
  heim(){
   spielen(s,0,()=>{},{leitweg:'Hoftreppe|Vorfeldtreppe|Nordhalle|Hofgasse|Hallengasse|Fahrzeugausgang'.split('|')})
   return info()
  }
 }
`
function ersetzen(js,anker,neu){
 assert(js.includes(anker),anker)
 return js.replace(anker,neu)
}
async function lauf(browser,art){
 const touch=art==='touch',pad=art==='pad',maus=art==='maus'
 assert(touch||pad||maus)
 const seite=await browser.newPage({viewport:{width:touch?740:960,height:touch?360:540},isMobile:touch,hasTouch:touch})
 const fehler=[]
 seite.on('pageerror',e=>fehler.push(e.stack))
 seite.on('console',m=>{if(m.type()==='error'&&/shader|WebGL/i.test(m.text()))fehler.push(m.text())})
 seite.setDefaultTimeout(90000)
 if(pad)await seite.addInitScript(()=>{
  window.controller={connected:true,mapping:'standard',index:0,axes:[0,0,0,0],
   buttons:Array.from({length:17},()=>({pressed:false,value:0}))}
  Object.defineProperty(navigator,'getGamepads',{value:()=>[controller]})
 })
 // Nur die Node-Umgebung der vorhandenen Testhelfer ersetzen.
 // Ihre CLI startet im Browser nicht, die Weg- und Kampfentscheidungen bleiben erhalten.
 for(const datei of ['swiss-weg.mjs','swiss-fahrer.mjs','swiss-adlerauge-lauf.mjs']){
  const src=ersetzen(lese(datei),"import assert from 'node:assert/strict'",
   "const assert=(ok,text)=>{if(!ok)throw Error(text)},process={env:{},argv:[]}")
  await seite.route('**/fehldruck/tests/'+datei,r=>r.fulfill({body:src,contentType:'text/javascript; charset=utf-8'}))
 }
 const anker='export function fadenkreuz(c,s,camera,h,aim){'
 for(const [file,src] of [
  ['main.js',ersetzen(lese('../main.js'),'last=performance.now();requestAnimationFrame(animate)',probe)],
  ['zielbild.js',ersetzen(lese('../zielbild.js'),anker,anker+'window.kreuze=(window.kreuze||0)+1;')]
 ])await seite.route('**/fehldruck/'+file+'*',r=>r.fulfill({body:src,contentType:'text/javascript; charset=utf-8'}))
 await seite.goto('http://127.0.0.1:'+port+'/fehldruck/')
 await seite.waitForFunction(()=>!!window.probe||!document.querySelector('#fail').hidden)
 assert.deepEqual(fehler,[])
 const takt=(n,taste,achsen)=>seite.evaluate(a=>probe.takt(...a),[n,taste,achsen])
 const druck=async(key,taste,knopf,n=1)=>{
  if(touch)await seite.tap('[data-key='+knopf+']')
  if(maus)await seite.keyboard.press(key)
  const q=await takt(n,taste)
  if(pad)await takt(0)
  return q
 }
 const cdp=await seite.context().newCDPSession(seite)
 const finger=(typ,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type:'touch'+typ,touchPoints})
 console.log(art,'· WebGL bereit')
 if(maus){
  await seite.evaluate(()=>addEventListener('keydown',()=>{window.anfang=probe.start()},{once:true}))
  await seite.keyboard.press('Enter')
 }
 const start=await seite.evaluate(()=>window.anfang||probe.start())
 assert.equal(start.profil,'normal')
 if(maus){
  await seite.waitForFunction(()=>document.pointerLockElement||!document.getElementById('dragMouse').hidden)
  if(!await seite.evaluate(()=>!!document.pointerLockElement)){
   await seite.click('#view',{position:{x:445,y:236}})
   await seite.waitForFunction(()=>document.pointerLockElement||!document.getElementById('dragMouse').hidden)
  }
  if(!await seite.evaluate(()=>!!document.pointerLockElement)){
   console.log(art,'· Zeigerfang abgewiesen, Ziehmodus')
   await seite.click('#dragMouse')
  }
  await seite.keyboard.down('w')
 }
 if(touch){
  await finger('Start',{x:54,y:242,id:1})
  await finger('Move',{x:54,y:205,id:1})
 }
 const schritt=await takt(18,null,[0,-1,0,0])
 if(touch)await finger('End')
 if(maus)await seite.keyboard.up('w')
 await takt(1)
 assert(Math.hypot(start.x-schritt.x,start.z-schritt.z)>.08,JSON.stringify(schritt))
 const sitz=await seite.evaluate(a=>probe.hin(...a),[touch?1:0,vorKonsole?readFileSync(vorKonsole,'utf8'):null])
 console.log(art,'· Konsole',sitz.t,sitz.lock)
 assert.equal(sitz.fokus,'fahrt')
 assert.equal(sitz.bereit,'ein')
 assert.equal(sitz.zeit,0)
 const erster=await druck('f',0,'use',135)
 // edition.update läuft vor dem Übertragen der neuen Kamera-FOV. Zwei
 // Renderaufrufe ohne zusätzlichen Simulationstakt prüfen die Einschwingzeit.
 const luft=await takt(0)
 console.log(art,'· IR im ersten/zweiten Bild',erster.ir,luft.ir)
 assert.equal(luft.sitz,'ac')
 assert.equal(luft.phase,'fahrt')
 assert(luft.hud&&luft.ir===1&&luft.winkel===53,JSON.stringify(luft))
 if(maus){
  await seite.mouse.move(430,239)
  if(!luft.lock)await seite.mouse.down({button:'middle'})
  await seite.mouse.move(510,249,{steps:4})
  if(!luft.lock)await seite.mouse.up({button:'middle'})
 }
 if(touch){
  await finger('Start',{x:397,y:148,id:2})
  await finger('Move',{x:439,y:132,id:2})
  await finger('End')
 }
 const blick=await takt(14,null,[0,0,.91,-.31])
 assert(Math.abs(blick.yaw-luft.yaw)>.008,JSON.stringify([luft,blick]))
 for(const winkel of [15,5,53]){
  if(maus){
   await seite.mouse.wheel(0,winkel===53?120:-120)
   if(winkel===53){await takt(4);await seite.mouse.wheel(0,120)}
  }
  const q=maus?await takt(70):await druck('',3,'swap',70)
  assert.equal(q.winkel,winkel)
 }
 if(touch)await seite.tap('[data-key=fire]')
 if(maus)await seite.mouse.down()
 const schuss=await takt(15,7)
 if(maus)await seite.mouse.up()
 assert(schuss.schuss>0&&schuss.flug>0,JSON.stringify(schuss))
 if(touch)await seite.tap('#pause')
 if(maus)await seite.keyboard.press('p')
 const pause=await takt(120,9)
 assert.equal(pause.modus,'paused')
 assert.equal(pause.zeit,schuss.zeit)
 assert.equal(pause.flug,schuss.flug)
 await takt(0)
 if(touch)await seite.tap('#resume')
 if(maus){
  await seite.waitForFunction(()=>!document.pointerLockElement)
  await seite.click('#resume')
  if(luft.lock)await seite.waitForFunction(()=>!!document.pointerLockElement)
 }
 const weiter=await takt(1,9)
 assert.equal(weiter.modus,'play')
 assert(weiter.zeit>pause.zeit)
 if(pad)await takt(0)
 for(const id of ['spreng','schwer','minigun']){
  const q=await druck('b',5,'alt',3)
  assert.equal(q.waffe,id)
 }
 console.log(art,'· Optiken, Feuer, Pause und Kaliber geprüft')
 const ende=await takt(112*120)
 assert.equal(ende.ende,112)
 assert.equal(ende.bereit,'aus')
 assert.equal(ende.kreuz,luft.kreuz)
 const boden=await druck('f',0,'use',135)
 assert(!boden.sitz&&!boden.hud&&boden.ir===0&&boden.kreuz>ende.kreuz,JSON.stringify(boden))
 for(const key of ['x','y','z','yaw','pitch'])assert(Math.abs(sitz[key]-boden[key])<.01,key)
 if(maus)assert.equal(boden.lock,luft.lock)
 if(vorKonsole){console.log(art,'· isolierter Sitztest bestanden');await seite.close();return}
 const ziel=await seite.evaluate(()=>probe.heim())
 assert.equal(ziel.modus,'report')
 assert(ziel.ziel)
 assert.deepEqual(fehler,[])
 console.log(JSON.stringify({art,weg:touch?1:0,spielsekunden:+ziel.t.toFixed(2),meter:+ziel.meter.toFixed(1),
  sitz:ende.ende,munitionInPause:pause.flug,zeigerfang:boden.lock,fadenkreuz:boden.kreuz>ende.kreuz,abschluss:ziel.modus}))
 await seite.close()
}

const browser=await playwright().chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=d3d11']})
const fehler=[]
try{
 for(const art of geraet&&geraet!=='alle'?[geraet]:['maus','touch','pad']){
  try{await lauf(browser,art)}
  catch(e){console.error(art,e);fehler.push(e)}
  finally{for(const ctx of browser.contexts())await ctx.close()}
 }
}finally{await browser.close()}
if(fehler.length)throw new AggregateError(fehler,'Browserprüfung fehlgeschlagen')
