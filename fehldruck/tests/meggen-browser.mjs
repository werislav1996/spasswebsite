// Diese Funktionen nur im Testclient an main.js übergeben, Aufruf vor resize().
// Lädt echte geprüfte Routenstände. Keine Positions- oder Zielzuweisungen.
export function bedienprobe({laden,zustand,controls,pad,step,emit,render}){
 const dt=1/120
 window.versuch=async raw=>{
  await laden(raw)
  return window.takte(1)
 }
 window.takte=(zahl=1)=>{
  const s=zustand(),now=performance.now()+24
  let sprint=false,griff=false
  for(let t=0;t<zahl;t++){
   pad.poll(now+t*1000*dt)
   const i=pad.merge(controls.sample(now+t*1000*dt),s,dt)
   sprint||=!!i.sprint
   griff||=!!i.use
   step(s,i,dt,emit)
   controls.applied(s,i)
  }
  render(0)
  return {n:s.sw.n,hp:s.p.hp,slot:s.w.slot,blick:s.p.yaw,beleg:s.sw.evidence,
    mobil:controls.mobile(),d:s.sw.doors[29],zeit:s.sw.breach,sprint,griff}
 }
}

// node tests/meggen-browser.mjs bilder nachher
// node tests/meggen-browser.mjs eingabe <Verzeichnis der echten Zwischenstände>
if(typeof document==='undefined'){
 const {readFileSync,mkdirSync}=await import('node:fs')
 const {resolve,join}=await import('node:path')
 const {fileURLToPath,pathToFileURL}=await import('node:url')
 const {execFileSync}=await import('node:child_process')
 const assert=(await import('node:assert/strict')).default
 const spiel=fileURLToPath(new URL('../',import.meta.url))
 const url='http://127.0.0.1:8220/fehldruck/',ziel=join(spiel,'previews','meggen-04')
 const [modus,ausgabe,...auswahl]=process.argv.slice(2)
 assert(['eingabe','bilder'].includes(modus))
 mkdirSync(ziel,{recursive:true})
 // Die bestehende Testsuite bringt Playwright über Python mit.
 const {chromium}=await import('playwright').catch(()=>{
  const paket=execFileSync('python',['-B','-c',
   "from pathlib import Path;import playwright;print(Path(playwright.__file__).parent/'driver/package/index.mjs')"],{encoding:'utf8'}).trim()
  return import(pathToFileURL(paket).href)
 })
 const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=d3d11','--mute-audio']})
 const fehler=[]
 async function fenster(touch=false){
  const p=await browser.newPage({viewport:touch?{width:844,height:390}:{width:1152,height:648},isMobile:touch,hasTouch:touch})
  p.on('pageerror',e=>fehler.push(e.message))
  p.on('console',m=>{if(m.type()==='error')fehler.push(m.text().slice(0,200))})
  return p
 }
 async function bilder(){
  assert(['vorher','nachher'].includes(ausgabe))
  const p=await fenster()
  if(ausgabe==='vorher'){
   // Verhindert, dass die aktuelle Karte versehentlich die Referenz ersetzt.
   assert(process.env.MEGGEN_ALT,'MEGGEN_ALT muss auf das entpackte fehldruck/ des Ausgangsstands zeigen')
   const alt=resolve(process.env.MEGGEN_ALT)
   await p.route('**/fehldruck/*.js',r=>{
    const name=new URL(r.request().url()).pathname.split('/').pop()
    return r.fulfill({path:join(alt,name),contentType:'text/javascript'})
   })
  }
  await p.route('**/fehldruck/probe',r=>r.fulfill({contentType:'text/html',body:
   '<meta charset="utf-8"><link rel="icon" href="data:,"><body style="margin:0"><script src="../assets/cast/three.min.js"></script>'}))
  await p.goto(url+'probe')
  // Auf dem Ausgangsstand werden nur die Prüfmodule über die Route zugespielt.
  await p.route('**/tests/meggen-bilder.mjs',r=>r.fulfill({path:join(spiel,'tests','meggen-bilder.mjs'),contentType:'text/javascript'}))
  const namen=await p.evaluate(async()=>{
   window.blick=await import('./tests/meggen-bilder.mjs')
   return Object.keys(blick.kameras)
  })
  for(const name of namen){
   if(auswahl.length&&!auswahl.includes(name))continue
   const werte=await p.evaluate(name=>blick.bild(name),name)
   await p.screenshot({path:join(ziel,ausgabe+'-'+name+'.jpg'),quality:91})
   console.log(name,JSON.stringify(werte))
  }
  await p.close()
 }
 async function eingabe(typ){
  const touch=typ==='touch',pad=typ==='pad',p=await fenster(touch)
  if(pad)await p.addInitScript(()=>{
   const device=window.virtualPad={index:0,id:'Testgerät',mapping:'standard',axes:[0,0,0,0],connected:true,
    buttons:Array.from({length:17},()=>({pressed:false,touched:false,value:0}))}
   Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>[device,null,null,null]})
  })
  const bruecke=`import('./tests/meggen-browser.mjs').then(({bedienprobe})=>bedienprobe({
   async laden(raw){
    const {lesen}=await import('./swiss-lauf.js')
    clear();s=lesen(raw);if(!s)throw Error('Kontrollpunkt ungültig')
    resetFocus(s);selectMap();resetTrigger(s.w);previous=null
    $('menu').hidden=true;$('game').hidden=false;$('radio7').hidden=true
    options.mobile=controls.mobile()
    if(!options.mobile){
     if($('dragPref').getAttribute('aria-pressed')!=='true')$('dragPref').click()
     controls.lock()
    }
    resize()
   },
   zustand:()=>s,controls,pad,step,emit,render
  }))`
  const src=readFileSync(join(spiel,'main.js'),'utf8')
   .replace('function animate(now){','function animate(now){if(s.sw)return;')
   .replace('resize();menu()',bruecke+'\nresize();menu()')
  await p.route('**/fehldruck/main.js',r=>r.fulfill({contentType:'text/javascript',body:src}))
  await p.goto(url,{waitUntil:'domcontentloaded',timeout:100000})
  await p.waitForSelector('#new:visible',{timeout:95000})
  await p.waitForFunction(()=>typeof window.versuch==='function')
  const c=await p.context().newCDPSession(p)
  const finger=(art,...punkte)=>c.send('Input.dispatchTouchEvent',{type:'touch'+art,
   touchPoints:punkte.map(([x,y],i)=>({x,y,id:i+1}))})
  const knopf=(buttons=[],achsen=[0,0,0,0])=>p.evaluate(([buttons,achsen])=>{
   virtualPad.axes=achsen
   virtualPad.buttons.forEach((b,i)=>{b.touched=b.pressed=buttons.includes(i);b.value=+b.pressed})
  },[buttons,achsen])
  const zeit=n=>p.evaluate(n=>takte(n),n)
  const laden=name=>p.evaluate(raw=>versuch(raw),readFileSync(resolve(ausgabe,'meg-'+name+'.json'),'utf8'))
  for(const art of ['normal','leise','sturm']){
   await laden('sturm29')
   if(art==='normal'&&touch)await p.screenshot({path:join(ziel,'mobil-studio.jpg'),quality:92})
   if(touch){
    const b=await p.locator('[data-key="use"]').boundingBox()
    const use=[Math.round(b.x+b.width/2),Math.round(b.y+b.height/2)]
    if(art==='sturm'){
     await finger('Start',[124,285]);await finger('Move',[124,136]);await finger('Start',[124,136],use)
    }else await finger('Start',use)
   }else if(pad)await knopf(art==='sturm'?[0,10]:[0])
   else{
    if(art==='sturm')await p.keyboard.down('Shift')
    await p.keyboard.down('f')
   }
   const a=await zeit(art==='leise'?43:2)
   if(touch)await finger('End')
   else if(pad)await knopf()
   else{await p.keyboard.up('f');await p.keyboard.up('Shift')}
   const q=await zeit(3)
   assert(a.griff&&q.d.art===art&&q.d.ziel&&(q.zeit>0)===(art==='sturm'))
   if(art==='sturm')assert(a.sprint)
  }
  const start=await laden('1-garten')
  if(touch){
   await p.screenshot({path:join(ziel,'mobil-wintergarten.jpg'),quality:92})
   await p.locator('[data-key="swap"]').tap()
  }else if(pad)await knopf([3])
  else await p.mouse.wheel(0,135)
  assert.notEqual((await zeit(7)).slot,start.slot)
  if(pad)await knopf()
  let q=await laden('kamera-Schnitt')
  assert(!q.beleg)
  for(let j=0;j<16&&!q.beleg;j++){
   if(touch){
    await finger('Start',[460,179]);await finger('Move',[611,179]);await finger('End')
   }else if(pad)await knopf([],[0,0,1,0])
   else{
    await p.mouse.move(300,295);await p.mouse.down({button:'middle'})
    await p.mouse.move(518,295,{steps:12});await p.mouse.up({button:'middle'})
   }
   q=await zeit(pad?12:3)
  }
  assert(q.beleg)
  console.log(typ,'kurz, halten, stürmen, wechseln, Aufnahme')
  await p.close()
 }
 try{
  if(modus==='bilder')await bilder()
  else for(const typ of ['touch','pad','desktop'])await eingabe(typ)
  assert.deepEqual(fehler,[])
 }finally{await browser.close()}
}
