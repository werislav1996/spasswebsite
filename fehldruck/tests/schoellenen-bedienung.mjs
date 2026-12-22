// Lokaler Chrome-Test. Vorher serve.py --port 8223 aus dem Repo starten.
// Playwright bedient die echte Menü-, Eingabe-, Render- und Spielschleife.
// Ein reiner Lesezugriff in der ausgelieferten main.js misst Standhöhe,
// Türen und Inventar. Keine Positions-, Gegner- oder Phasenzuweisungen.
import assert from 'node:assert/strict'
import {createRequire} from 'node:module'
import {newGame,focus} from '../mission.js'
import {lauf} from '../swiss-lauf.js'
import {spielen} from './swiss-weg.mjs'
const {chromium}=createRequire(import.meta.url)(process.env.PLAYWRIGHT_PATH||'playwright')
const url='http://127.0.0.1:'+(process.env.PORT||8223)+'/fehldruck/'

// Den ersten echten Mehrfachfokus vor der geschlossenen Tür des
// Treppenturms auf dem Stollenweg über Fortsetzen wiederholen.
const s=newGame(false,'swiss07'),stopp=Symbol('Tür und Beute')
s.difficulty='normal'
let tuer
try{
 spielen(s,1,()=>{},{zuFuss(q,i,t){
  if(q.stage!==3||t%6)return
  const f=focus(q)
  if(f?.key==='tuer'&&f.count===2&&!q.sw.doors[f.extra].ziel){
   tuer=f.extra
   throw stopp
  }
 }})
}catch(e){if(e!==stopp)throw e}
assert(Number.isInteger(tuer),'Kein Mehrfachfokus im Turm')
const db=new Map(),speicher=lauf({getItem:k=>db.get(k),setItem:(k,v)=>db.set(k,v)})
assert(speicher.schreibe(s))
assert.equal(speicher.weiter().stage,3)
console.log('Auf regulärem Weg erreicht',s.sw.active.toFixed(2),'s, Tür',tuer)

const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=d3d11','--mute-audio']})
const probleme=[]
try{
 for(const art of ['Maus und Tastatur','Touch','Standardgamepad']){
  const mobil=art==='Touch',pad=art==='Standardgamepad',fehler=[]
  const p=await browser.newPage({viewport:mobil?{width:844,height:390}:{width:1280,height:720},isMobile:mobil,hasTouch:mobil})
  p.setDefaultTimeout(10000)
  p.setDefaultNavigationTimeout(90000)
  p.on('pageerror',e=>fehler.push(String(e)))
  p.on('response',r=>{if(r.status()>=400)fehler.push([r.url(),r.status()])})
  await p.addInitScript(({stand,pad})=>{
   for(const [k,v] of stand)localStorage.setItem(k,v)
   if(!pad)return
   const geraet={index:0,mapping:'standard',connected:true,id:'Emulation 07',axes:[0,0,0,0],
    buttons:Array.from({length:17},()=>({pressed:false,touched:false,value:0}))}
   let polls=0
   Object.defineProperty(navigator,'getGamepads',{value:()=>{polls++;return [geraet,null,null,null]}})
   window.padTaste=async tasten=>{
    for(const gruppe of [tasten,[]]){
     for(const [i,b] of geraet.buttons.entries()){
      b.touched=b.pressed=gruppe.includes(i)
      b.value=Number(b.pressed)
     }
     const ziel=polls+2,abbruch=performance.now()+10000
     while(polls<ziel){
      if(performance.now()>abbruch)throw Error('Controller wird nicht abgefragt')
      await new Promise(requestAnimationFrame)
     }
    }
   }
  },{stand:[...db],pad})
  await p.route('**/fehldruck/main.js',async r=>{
   const response=await r.fetch(),js=await response.text(),anker='resize();menu()'
   assert.equal(js.split(anker).length,2)
   const leser=`window.messung07=()=>({
    op:s.op,t:s.t,modus:s.mode,y:s.p.y,boden:s.p.ground,
    offen:s.sw?.doors[${tuer}].open,ziel:s.sw?.doors[${tuer}].ziel,
    waffen:s.w.slots.map(g=>g?.id),slot:s.w.slot,
    hinweis:$('hint').hidden?'':$('hint').textContent,
    wechsel:$('cyclePrompt').hidden?'':$('cyclePrompt').textContent,
    text:$('prompt').hidden?'':$('prompt').textContent
   })`
   await r.fulfill({response,body:js.replace(anker,leser+'\n '+anker)})
  })
  const lesen=()=>p.evaluate(()=>messung07())
  const druck=(...tasten)=>p.evaluate(t=>padTaste(t),tasten)
  const aktion=(taste,selector,...tasten)=>pad?druck(...tasten):mobil?p.tap(selector):p.keyboard.press(taste)
  const benutzen=()=>aktion('f','[data-key=use]',0)
  try{
   await p.goto(url,{waitUntil:'domcontentloaded'})
   await p.waitForSelector('#swissman:visible',{timeout:90000})
   if(pad){
    for(let i=0;i<24&&!(await p.evaluate(()=>document.activeElement.id==='swissman'));i++)await druck(13)
    assert.equal(await p.evaluate(()=>document.activeElement.id),'swissman')
    await druck(0)
   }else if(mobil)await p.tap('#swissman')
   else await p.click('#swissman')
   const start='#alpenrot > button.red'
   assert.match(await p.innerText(start),/Fortsetzen.*Teufelsbrücke/i)
   if(pad)await druck(0)
   else if(mobil)await p.tap(start)
   else await p.click(start)
   await p.waitForSelector('#cyclePrompt:visible',{timeout:30000})
   const vor=await lesen()
   assert.equal(vor.op,'swiss07')
   assert.match(vor.wechsel,/1\s*\/\s*2/)
   assert.equal(vor.ziel,0)
   await benutzen()
   await p.waitForFunction(()=>messung07().offen===1)
   await aktion('x','#cyclePrompt',14)
   await p.waitForFunction(()=>/2\s*\/\s*2/.test(messung07().wechsel)&&/tauschen/i.test(messung07().text))
   const angebot=await lesen()
   await benutzen()
   await p.waitForFunction(alt=>messung07().waffen.some((id,i)=>id!==alt[i]),vor.waffen)
   const nach=await lesen()
   await aktion('h','#goal',6,12)
   await p.waitForFunction(()=>/Festungstor/i.test(messung07().hinweis))
   const hinweis=(await lesen()).hinweis
   await aktion('Space','[data-key=jump]',4)
   await p.waitForFunction(y=>messung07().y>y+.12&&!messung07().boden,vor.y)
   await p.waitForFunction(()=>messung07().boden)
   const landung=await lesen()
   assert.equal(landung.y,vor.y)
   assert.equal(landung.modus,'play')
   if(mobil)await p.tap('[data-key=swap]')
   else if(pad)await druck(3)
   else await p.mouse.wheel(0,100)
   await p.waitForFunction(slot=>messung07().slot!==slot,landung.slot)
   assert.deepEqual(fehler,[])
   console.log(art,{tuer,angebot:angebot.text,waffen:nach.waffen,hinweis,landung:landung.y,wechsel:[landung.slot,(await lesen()).slot]})
  }catch(e){
   console.error(art,await lesen().catch(()=>null),fehler,e)
   probleme.push(art)
  }finally{await p.close()}
 }
}finally{await browser.close()}
assert.deepEqual(probleme,[])
