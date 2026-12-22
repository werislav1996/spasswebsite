// Bedienprobe in drei leeren Browserkontexten, mit gültigen Altständen.
// Nur der Einstieg über lesen() und der lesende Messzugriff werden in der
// lokalen HTTP-Antwort ergänzt. Danach laufen Eingaben, HUD und Spieluhr.
import assert from 'node:assert/strict'
import {readFileSync,mkdirSync} from 'node:fs'
import {createRequire} from 'node:module'
import {execFileSync} from 'node:child_process'
import {join} from 'node:path'
import {tmpdir} from 'node:os'

const require=createRequire(import.meta.url)
function playwright(){
 try{return require('playwright')}catch{
  const modul="import pathlib,playwright;print(pathlib.Path(playwright.__file__).parent/'driver'/'package')"
  return require(execFileSync('python',['-c',modul],{encoding:'utf8'}).trim())
 }
}
const [basis=join(tmpdir(),'spasswebsite-thun-12-qa','basis'),...auswahl]=process.argv.slice(2)
const bilder=join('fehldruck','previews','thun-12','bedienung')
mkdirSync(bilder,{recursive:true})
const probe=`
 window.thunLaden=async raw=>{
  const {lesen}=await import('./swiss-lauf.js')
  const q=lesen(raw)
  if(q?.op!=='swiss11'||q.sw.seat!=='tank')throw Error('Kein gültiger Thuner Fahrtstand')
  begin(q)
  return q.t
 }
 window.thunStand=()=>{
  const v=s.sw.ride.flotte[0]
  return {t:s.t,mode:s.mode,sitz:s.sw.seat,status:v.state,x:s.p.x,z:s.p.z,
   mg:v.secondary,km:v.km,tempo:v.speed,yaw:s.p.yaw,turm:v.turret,wanne:v.yaw,
   blick:v.pitch,passiert:!!s.sw.passed.tank,schuesse:s.stats.shots}
 }
 resize();menu()`
const start=performance.now(),sek=ab=>+((performance.now()-ab)/1000).toFixed(2)
const browser=await playwright().chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=d3d11']})
console.log('Chrome',browser.version())
try{
 for(const art of ['maus','touch','pad']){
  if(auswahl.length&&!auswahl.includes(art))continue
  const anfang=performance.now(),mobil=art==='touch',controller=art==='pad'
  const viewport=mobil?{width:844,height:390}:{width:1280,height:720}
  const context=await browser.newContext({viewport,hasTouch:mobil,isMobile:mobil})
  const page=await context.newPage(),fehler=[]
  const stand=()=>page.evaluate(()=>thunStand())
  page.on('pageerror',e=>{fehler.push(e.message);console.error(e.message)})
  try{
   if(controller){
    const pad=readFileSync('fehldruck/tests/bedienung7.py','utf8').split('PAD = """')[1].split('"""')[0]
    await page.addInitScript(pad)
   }
   await page.route('**/fehldruck/main.js*',async r=>{
    const response=await r.fetch(),src=await response.text()
    assert(src.includes('resize();menu()'))
    await r.fulfill({response,body:src.replace('resize();menu()',probe)})
   })
   await page.goto('http://127.0.0.1:'+(process.env.THUN_PORT||8228)+'/fehldruck/')
   await page.locator('#new').waitFor({timeout:90000})
   if(art==='maus'){
    await page.locator('#options').click()
    await page.locator('#dragPref').click()
    await page.locator('#close').click()
   }
   const cdp=await context.newCDPSession(page)
   const finger=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints})
   const pad=(buttons=[],axes=[0,0,0,0])=>page.evaluate(o=>samplePad(o),{buttons,axes,frames:3})
   const warte=test=>page.waitForFunction('(()=>{const v=thunStand();return '+test+'})()',null,{timeout:15000})
   const foto=name=>page.screenshot({path:join(bilder,name+'.jpg'),quality:91})
   async function laden(name){
    const raw=readFileSync(join(basis,name+'.json'),'utf8')
    const t=await page.evaluate(raw=>thunLaden(raw),raw)
    await warte("v.mode==='play'&&v.status==='fahrt'&&v.t>"+(t+.06))
   }
   async function taste(key){
    if(mobil){
     const selector=['pause','resume'].includes(key)?'#'+key:'#touch button[data-key="'+key+'"]'
     const taste=page.locator(selector)
     await taste.waitFor({timeout:4500})
     const b=await taste.boundingBox()
     assert(b&&b.x>=0&&b.y>=0&&b.x+b.width<=viewport.width+1&&b.y+b.height<=viewport.height+1,selector)
     await taste.tap({timeout:4500})
    }else if(controller){
     await pad([{use:0,jump:4,alt:5,pause:9,resume:9}[key]])
     await pad()
    }else await page.keyboard.press({use:'f',jump:'Space',alt:'b',pause:'p',resume:'Escape'}[key])
   }
   async function bewegen(richtung,blick=false){
    const vor=await stand(),key=richtung===1?'w':'s'
    if(mobil){
     const gang={id:1,x:133,y:261},sicht={id:2,x:452,y:128}
     await finger('touchStart',gang)
     if(blick)await finger('touchStart',gang,sicht)
     await finger('touchMove',{...gang,y:gang.y-richtung*48},...blick?[{...sicht,x:493,y:112}]:[])
    }else if(controller)await pad([],[0,-.85*richtung,blick?.64:0,blick?-.21:0])
    else{
     await page.keyboard.down(key)
     if(blick){
      await page.mouse.move(548,328)
      await page.mouse.down({button:'middle'})
      await page.mouse.move(643,294,{steps:7})
      await page.mouse.up({button:'middle'})
     }
    }
    await warte('v.t>'+(vor.t+.48))
    const nach=await stand()
    if(mobil)await finger('touchEnd')
    else if(controller)await pad()
    else await page.keyboard.up(key)
    return {vor,nach}
   }
   const bremsen=async()=>{await taste('jump');await warte('v.tempo===0')}
   await laden('fahrt')
   if(controller)await pad()
   if(mobil)await foto('touch-messstrecke')
   const {vor,nach}=await bewegen(1,true)
   assert(nach.km>vor.km+.2&&nach.tempo>1)
   assert(Math.abs(nach.turm-vor.turm)>.01&&Math.abs(nach.turm-nach.wanne)>.01,'Turm folgt dem Blick')
   assert(Math.abs(nach.wanne-vor.wanne)<.01,'Wanne fährt gerade')
   await taste('alt')
   await warte('v.mg!=='+nach.mg)
   await taste('pause')
   await warte("v.mode==='paused'")
   const pause=await stand()
   await page.waitForTimeout(220)
   assert.deepEqual(await stand(),pause)
   await taste('resume')
   await warte("v.mode==='play'&&v.t>"+pause.t)
   assert.equal((await stand()).mg,!nach.mg)
   await bremsen()
   const rueck=await bewegen(-1)
   assert(rueck.nach.tempo<-.2&&rueck.nach.km>rueck.vor.km+.05)
   await bremsen()
   await laden('ankunft')
   await bremsen()
   if(mobil)await foto('touch-ausstieg')
   if(controller)await foto('pad-glasdach')
   const halt=await stand()
   await taste('use')
   await warte("!v.sitz&&v.status==='abgestellt'&&v.passiert")
   const fuss=await bewegen(1)
   const weg=Math.hypot(fuss.nach.x-fuss.vor.x,fuss.nach.z-fuss.vor.z)
   assert(weg>.1&&fuss.nach.km===fuss.vor.km,'Fussbewegung neben geparktem Fahrzeug')
   assert.equal(fuss.nach.schuesse,halt.schuesse,'Kein Schuss beim Aussteigen')
   assert.deepEqual(fehler,[])
   console.log(art,JSON.stringify({viewport,sekunden:sek(anfang),fahrt:nach.km-vor.km,turm:nach.turm-vor.turm,
    wanne:nach.wanne-vor.wanne,mg:pause.mg,pause:pause.t,rueckwaerts:rueck.nach.tempo,
    ausstieg:[halt.x,halt.z],zuFuss:weg}))
  }catch(e){
   console.error(art,await stand().catch(()=>null),fehler)
   throw e
  }finally{await context.close()}
 }
}finally{await browser.close();console.log('Gesamtlaufzeit',sek(start),'s')}
