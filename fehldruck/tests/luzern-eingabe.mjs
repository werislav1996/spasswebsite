// node tests/luzern-einsatz.mjs --export <Ordner>
// node tests/luzern-eingabe.mjs <Ordner> [Port]
// Eigene Chromium-Kontexte, keine gespeicherten Profile. Lediglich die Uhr
// wird im Browser angehalten. Eingaben passieren controls, leitstand und step.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
import {createRequire} from 'node:module'
import {newGame,focus,step} from '../mission.js'
import {fundorte,fundziel} from '../swiss-versorgung.js'
import {dist,angle,face,eyes} from '../space.js'

const [ordner,port='8221']=process.argv.slice(2)
assert(ordner,'Ordner mit den Testständen aus luzern-einsatz.mjs --export angeben')
const require=createRequire(import.meta.url)
function playwright(){
 try{return require('playwright')}catch{
  const path=execFileSync('python',['-c','import pathlib,playwright;print(pathlib.Path(playwright.__file__).parent/"driver"/"package")'],{encoding:'utf8'})
  return require(path.trim())
 }
}
const vor=readFileSync(join(ordner,'vor.json'),'utf8')
// In Reichweite des ersten Verbands gehen. Die Wache verursacht den Schaden.
const s=newGame(false,'swiss05'),p=s.p
s.difficulty='normal'
const f=fundziel(fundorte(s).find(f=>f.raum==='Bootssteg'&&f.typ==='hp'))
for(let j=0;j<1500;j++){
 const d=dist(p,f)
 step(s,{dx:angle(face(p,f)-p.yaw),dy:Math.atan2(f.y-eyes(p).y,d)-p.pitch,
  z:d>1.94?1:0,autoCare:false,autoAmmo:false},1/120)
 if(p.hp<100&&focus(s)?.key==='vorrat'&&focus(s).extra===f.id)break
}
assert(p.hp>0&&p.hp<100&&focus(s)?.text.includes('+'))
const verband=JSON.stringify(s)

const probe=`
 const {lesen}=await import('./swiss-lauf.js')
 const {focus}=await import('./mission.js')
 if(!controls.mobile())document.getElementById('dragPref').click()
 const info=()=>({mode:s.mode,yaw:s.p.yaw,x:s.p.x,z:s.p.z,y:s.p.y,ground:s.p.ground,
  hp:s.p.hp,aktion:focus(s)?.key,signal:s.sw.signal,verbunden:s.sw.connected,
  wieder:s.retries||0,cp:s.checkpoint,genommen:Object.values(s.sw.vorrat.funde).reduce((n,f)=>n+f.genommen,0)})
 window.probe={
  laden(raw){
   const l=lesen(raw)
   if(!l)throw Error('Ungültiger Teststand')
   begin(l);pad.poll(performance.now());render(0)
   return info()
  },
  tick(n){
   pad.poll(performance.now())
   for(let j=0;j<n&&s.mode==='play';j++){
    const i=pad.merge(controls.sample(Infinity),s,dt)
    step(s,i,dt,emit);controls.applied(s,i)
   }
   return info()
  },
  wiederholen(){
   if(s.mode!=='dead')throw Error('Kein Fehlversuch')
   retry()
   return info()
  }
 }
`
const browser=await playwright().chromium.launch({args:['--enable-unsafe-swiftshader']})
try{
 for(const mobil of [false,true]){
  const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:mobil,isMobile:mobil})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.stack))
  await page.addInitScript(()=>{
   window.padTest={connected:true,mapping:'standard',index:0,axes:[0,0,0,0],
    buttons:Array.from({length:17},()=>({pressed:false,value:0}))}
   Object.defineProperty(navigator,'getGamepads',{value:()=>[padTest]})
  })
  await page.route('**/fehldruck/main.js*',async route=>{
   const res=await route.fetch(),js=await res.text(),marker='last=performance.now();requestAnimationFrame(animate)'
   assert(js.includes(marker))
   await route.fulfill({response:res,body:js.replace(marker,probe)})
  })
  await page.goto('http://127.0.0.1:'+port+'/fehldruck/')
  await page.waitForFunction(()=>!!window.probe||!document.querySelector('#fail').hidden,null,{timeout:180000})
  assert.deepEqual(errors,[])
  const laden=raw=>page.evaluate(raw=>probe.laden(raw),raw)
  const tick=n=>page.evaluate(n=>probe.tick(n),n)
  const pad=(taste,achsen=[0,0,0,0])=>page.evaluate(([taste,achsen])=>{
   padTest.axes=achsen
   padTest.buttons.forEach((q,j)=>{q.pressed=j===taste;q.value=Number(q.pressed)})
  },[taste,achsen])
  const cdp=await page.context().newCDPSession(page)
  const finger=(art,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type:'touch'+art,touchPoints})
  for(const art of (mobil?['Touch']:['Tastatur/Maus','Gamepad'])){
   const anfang=await laden(vor)
   if(mobil){
    const r=await page.locator('[data-key=jump]').boundingBox()
    assert(r,'Sprungtaste sichtbar')
    const links={id:1,x:74,y:255}
    await finger('Start',links)
    links.y-=34
    await finger('Move',links)
    await finger('Start',links,{id:2,x:r.x+r.width/2,y:r.y+r.height/2})
   }else if(art==='Gamepad')await pad(4,[0,-1,.8,0])
   else{
    await page.mouse.move(398,172)
    await page.mouse.down({button:'middle'})
    await page.mouse.move(435,172,{steps:3})
    await page.mouse.up({button:'middle'})
    await page.keyboard.down('w')
    await page.keyboard.press('Space')
   }
   const sprung=await tick(16)
   if(mobil)await finger('End')
   else if(art==='Gamepad')await pad(null)
   else await page.keyboard.up('w')
   assert(!sprung.ground&&sprung.y>anfang.y&&Math.hypot(sprung.x-anfang.x,sprung.z-anfang.z)>.1,JSON.stringify(sprung))
   if(!mobil)assert(Math.abs(sprung.yaw-anfang.yaw)>.001,'Blickänderung '+art)
   assert((await tick(110)).ground)
   for(const [aktion,raw] of [['vorrat',verband],['sendung',vor]]){
    const vorher=await laden(raw)
    assert.equal(vorher.aktion,aktion)
    if(mobil)await page.tap('[data-key=use]')
    else if(art==='Gamepad')await pad(0)
    else await page.keyboard.press('f')
    const nachher=await tick(1)
    if(art==='Gamepad')await pad(null)
    if(aktion==='vorrat'){
     assert(nachher.hp>vorher.hp&&nachher.genommen-vorher.genommen===nachher.hp-vorher.hp)
    }else{
     assert(nachher.verbunden&&nachher.signal>0&&nachher.cp===5)
     if(art==='Tastatur/Maus'){
      assert.equal((await tick(120*60)).mode,'dead')
      const retry=await page.evaluate(()=>probe.wiederholen())
      assert.equal(retry.wieder,1)
      assert(retry.verbunden&&retry.signal===nachher.signal&&retry.genommen===nachher.genommen)
      assert((await tick(2)).signal>retry.signal)
      console.log('Tod und retry() · Kontrollpunkt 5 wiederhergestellt')
     }
    }
   }
   assert.deepEqual(errors,[])
   console.log(art,'· Bewegung, Sprung, Landung, Verband und Kamera')
  }
  await page.close()
 }
}finally{await browser.close()}
