// node fehldruck/tests/bern-eingabe.mjs [Port] [--thun]
// Zwei Eingabeläufe liefern die Situationen vor F und vor dem Bericht.
// Im Browser werden sie mit lesen() geprüft und manuell getaktet.
import assert from 'node:assert/strict'
import {mkdirSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import {browser} from './bern-bilder.mjs'
import {spielen} from './swiss-weg.mjs'
import {focus} from '../mission.js'
import {lauf,lesen} from '../swiss-lauf.js'

const port=process.argv[2]||'8229'
assert(/^\d+$/.test(port))
const out=fileURLToPath(new URL('../previews/bern-13/bedienung/',import.meta.url))
mkdirSync(out,{recursive:true})
const daten={},prefix='nassfutter.fehldruck.swissman.v1.',thun=process.argv[3]==='--thun'
const alt=thun?'11':'12',profil=new Map([[prefix+'kapitel',alt]])
const kapitel=lauf({getItem:k=>profil.get(k),setItem:(k,v)=>profil.set(k,v)})
assert.equal(kapitel.frei(),thun?12:13)
function merke(s,key){
 const raw=JSON.stringify(s)
 assert(lesen(raw),key+' am Weg')
 daten[key]=raw
 console.log(key,s.t.toFixed(2),'s')
}
if(thun){
 // Einzelprobe mit freigegebenem Stahlgewitter ohne mitgebrachtes Geleit.
 // Die vollständige Vorgeschichte einschliesslich Geleit prüft swiss-folge.
 const partie=kapitel.start(11,false,'normal')
 spielen(partie,0,()=>{},{zuFuss(s){
  if(!daten.thun&&s.p.x>=1340&&!s.sw.seat)merke(s,'thun')
 }})
 assert(partie.sw.done&&partie.mode==='report'&&daten.thun)
}else for(const probe of [false,true]){
 const partie=kapitel.start(12,probe,'normal'),blick=probe?'probe':'regulaer'
 spielen(partie,+probe,()=>{},{zuFuss(s,i){
  if(!probe&&i.use&&!daten.sendung){
   const q=focus(s)
   if(['fahrt','tuer','sendung'].includes(q?.key))merke(s,q.key)
  }
  if(s.sw.abzug&&s.p.x>=178&&!daten[blick])merke(s,blick)
 }})
 assert.equal(partie.mode,'report')
}
if(!thun)assert.deepEqual(Object.keys(daten),['fahrt','tuer','sendung','regulaer','probe'])

const einblick=`
 const {lesen}=await import('./swiss-lauf.js')
 const {focus}=await import('./mission.js')
 if(!controls.mobile())$('dragPref').click()
 const status=()=>{
  const q=focus(s),v=s.sw.ride.flotte.find(v=>v.id==='lift')
  return {mode:s.mode,x:s.p.x,y:s.p.y,z:s.p.z,yaw:s.p.yaw,t:s.t,
   aktion:q?.key,angebot:q?.text,tuer:q?.key==='tuer'?q.extra:undefined,
   offen:s.sw.doors.map(d=>d.open),lift:v?.state,sitz:s.sw.seat,
   signal:s.sw.signal,verbunden:s.sw.connected,punkt:s.checkpoint,
   geraet:eingabeart,mobil:controls.mobile(),probe:!!s.sw.probe,fertig:s.sw.done,
   zeilen:s.sw.rows.length,kapitel:s.sw.n,geleit:s.sw.carry.length}
 }
 window.bern={
  speichere(raw){return swiss.speichern(lesen(raw))},
  laden(raw){
   const q=lesen(raw)
   if(!q||q.op!=='swiss12')throw Error('Ungültiger Stand')
   begin(q);pad.poll(performance.now())
   return this.bild()
  },
  tick(n){
   pad.poll(performance.now())
   for(let j=0;j<n&&s.mode==='play';j++){
    const eingabe=pad.merge(controls.sample(Infinity),s,dt)
    step(s,eingabe,dt,emit)
    controls.applied(s,eingabe)
    if(s.mode==='report')report()
   }
   return status()
  },
  bild(){
   render(0)
   const ziel=$('goal')
   return {...status(),prompt:$('prompt').hidden?'':$('prompt').textContent,
    ziel:ziel.lastElementChild.textContent,breite:ziel.clientWidth,inhalt:ziel.scrollWidth}
  }
 }
`
const app=await browser().launch({args:['--enable-unsafe-swiftshader','--mute-audio']})
const messung={chromium:app.version()}
try{
 for(const art of thun?['thun']:['tastatur','pad','touch']){
  const mobil=art==='touch',pad=art==='pad'
  const viewport=mobil?{width:844,height:390}:{width:1120,height:630}
  const page=await app.newPage({viewport,hasTouch:mobil,isMobile:mobil}),fehler=[]
  // Jeder Kontext startet mit der alten Kapitelnummer ohne Endemarkierung.
  await page.addInitScript(([key,n])=>localStorage.setItem(key,n),[prefix+'kapitel',alt])
  page.setDefaultTimeout(60000)
  page.on('pageerror',e=>{fehler.push(e.stack);console.error(e.stack)})
  page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,320))})
  if(mobil)await page.addInitScript(()=>{
   Object.defineProperty(window,'AudioContext',{value:undefined})
   Object.defineProperty(window,'webkitAudioContext',{value:undefined})
  })
  if(pad)await page.addInitScript(()=>{
   window.testPad={index:0,connected:true,mapping:'standard',axes:[0,0,0,0],
    buttons:Array.from({length:17},()=>({pressed:false,value:0}))}
   Object.defineProperty(navigator,'getGamepads',{value:()=>[testPad]})
  })
  await page.route('**/fehldruck/main.js*',async route=>{
   const res=await route.fetch(),js=await res.text(),anker='last=performance.now();requestAnimationFrame(animate)'
   assert(js.includes(anker))
   await route.fulfill({response:res,body:js.replace(anker,einblick)})
  })
  await page.goto('http://127.0.0.1:'+port+'/fehldruck/',{timeout:120000})
  await page.waitForFunction(()=>!!window.bern||!document.querySelector('#fail').hidden,null,{timeout:180000})
  assert(await page.evaluate(()=>!!window.bern),'WebGL-Start')
  const tick=n=>page.evaluate(n=>bern.tick(n),n)
  const bild=()=>page.evaluate(()=>bern.bild())
  const foto=motiv=>page.screenshot({path:out+art+'-'+motiv+'.jpg',quality:87})
  const bestand=()=>page.evaluate(prefix=>Object.fromEntries(Object.entries(localStorage)
   .filter(([k])=>k.startsWith(prefix)).map(([k,v])=>[k.slice(prefix.length),v])),prefix)
  const freigabe=(db,rang,ende)=>{
   assert.equal(db.kapitel,alt)
   assert.deepEqual(JSON.parse(db['freigabe.v2']),{version:2,rang,ende})
  }
  if(thun){
   // Der Prüfstand unmittelbar vor dem Ausfalltor liegt in einem eigenen
   // Browserprofil. Ab Fortsetzen läuft der Übergang über die Oberfläche.
   assert(await page.evaluate(raw=>bern.speichere(raw),daten.thun))
   const box=page.locator('#alpenrot')
   await page.click('#swissman')
   freigabe(await bestand(),12,false)
   assert.equal(await box.locator('.swListe button:enabled').count(),12)
   await box.getByRole('button',{name:/Fortsetzen .*12 Stahlgewitter/}).click()
   const vor=await bild()
   assert(vor.kapitel===11&&!vor.probe&&vor.mode==='play'&&vor.x>=1340&&!vor.sitz)
   await page.keyboard.down('w')
   const ende=await tick(150)
   await page.keyboard.up('w')
   assert(ende.mode==='report'&&ende.fertig&&ende.kapitel===11)
   assert.equal(await box.locator('h2').textContent(),'12 Stahlgewitter')
   const weiter=box.getByRole('button',{name:/Weiter .*13 Eidgenosse/})
   await weiter.waitFor()
   await foto('bericht')
   await weiter.click()
   const start=await bild()
   assert(start.mode==='play'&&!start.probe&&!start.fertig&&start.kapitel===12&&start.geleit===0)
   assert.deepEqual([start.x,start.y,start.z],[-251,0,142])
   const db=await bestand()
   freigabe(db,13,false)
   assert.equal(db.ende,undefined)
   assert.equal(JSON.parse(db['bericht.11']).rows.length,6)
   const s=lesen(db.aktuell)
   assert(s&&s.op==='swiss12'&&!s.sw.carry.length&&!s.sw.ride.flotte.some(v=>v.id==='tank'))
   await foto('aareufer')
   assert.deepEqual(fehler,[])
   messung.thun={vor:vor.x,bericht:ende.x,op:s.op,freigabe:JSON.parse(db['freigabe.v2']),geleit:start.geleit,
    start:[start.x,start.y,start.z],ziel:start.ziel}
   console.log(messung.thun)
   await page.close()
   continue
  }
  const laden=key=>page.evaluate(raw=>bern.laden(raw),daten[key])
  const stick=(taste=false,achsen=[0,0,0,0])=>page.evaluate(([an,a])=>{
   testPad.axes=a;testPad.buttons[0]={pressed:an,value:+an}
  },[taste,achsen])
  const benutze=async()=>{
   if(mobil)await page.tap('#touch [data-key=use]')
   else if(pad)await stick(true)
   else await page.keyboard.press('f')
   const nach=await tick(1)
   if(pad){await stick();await tick(1)}
   return nach
  }
  const cdp=await page.context().newCDPSession(page)
  const finger=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints})
  async function bewege(){
   if(mobil){
    const links={x:77,y:260,id:1},rechts={x:465,y:148,id:2}
    await finger('Start',links)
    await finger('Start',links,rechts)
    links.y-=39;rechts.x+=31
    await finger('Move',links,rechts)
   }else if(pad)await stick(false,[0,-1,.59,0])
   else{
    await page.mouse.move(487,287)
    await page.mouse.down({button:'middle'})
    await page.mouse.move(528,287,{steps:4})
    await page.mouse.up({button:'middle'})
    await page.keyboard.down('w')
   }
   const nach=await tick(23)
   if(mobil)await finger('End')
   else if(pad)await stick()
   else await page.keyboard.up('w')
   await tick(1)
   return nach
  }

  const anfang=await laden('fahrt')
  assert.equal(anfang.aktion,'fahrt')
  assert.equal(anfang.mobil,mobil)
  if(pad){await stick(false,[0,0,.8,0]);await tick(1);await stick();await tick(1)}
  const unten=await bild()
  assert.match(unten.prompt,/Einsteigen/)
  if(pad)assert.match(unten.prompt,/^A ·/)
  if(art==='tastatur')await foto('lift')
  assert.equal((await benutze()).sitz,'lift')
  const fahrt=await tick(315)
  assert(fahrt.y>0&&fahrt.y<12)
  if(art==='tastatur'){
   await page.keyboard.press('p')
   const pause=await tick(120)
   assert.equal(pause.mode,'paused')
   assert.match(await page.locator('#chapter').textContent(),/^13 Eidgenosse ?\//)
   assert.equal(pause.t,fahrt.t)
   assert.equal(pause.y,fahrt.y)
   await page.click('#resume')
  }
  const innen=await bewege()
  const kabinenweg=Math.hypot(innen.x-fahrt.x,innen.z-fahrt.z)
  assert(innen.mode==='play'&&innen.sitz==='lift'&&innen.y>fahrt.y&&kabinenweg>.15)
  let oben=await tick(341)
  for(let j=0;j<20&&oben.aktion!=='fahrt';j++)oben=await tick(16)
  assert.equal(oben.angebot,'Aussteigen')
  await bild()
  if(art==='touch')await foto('lift')
  await benutze()
  const aus=await tick(135)
  assert.equal(aus.sitz,null)
  assert.equal(aus.y,12)
  const nach=await bewege()
  const weg=Math.hypot(nach.x-aus.x,nach.z-aus.z)
  assert(weg>.16&&Math.abs(nach.yaw-aus.yaw)>.001,JSON.stringify({art,aus,nach}))
  assert.equal(nach.geraet,art)
  console.log(art,'Lift, Ausstieg, Blick und Lauf',weg.toFixed(2))

  const tuer=await laden('tuer')
  assert.equal(tuer.aktion,'tuer')
  if(pad)await foto('tuer')
  await benutze()
  const offen=await tick(94)
  assert.equal(offen.offen[tuer.tuer],1)
  assert(!offen.verbunden&&!offen.sitz)
  const regie=await laden('sendung')
  assert.equal(regie.aktion,'sendung')
  assert.match(regie.prompt,/Kamera anschliessen/)
  if(!mobil)assert(regie.prompt.startsWith(pad?'A':'F'),regie.prompt)
  await foto('anschluss')
  const verbunden=await benutze()
  assert(verbunden.verbunden&&verbunden.signal>0&&verbunden.punkt===5,JSON.stringify(verbunden))
  await tick(165)
  const sendung=await bild()
  assert(sendung.signal>verbunden.signal&&sendung.signal<1)
  assert.match(sendung.ziel,/Sendung .*%/)
  assert(sendung.breite>0&&sendung.inhalt<=sendung.breite+1,JSON.stringify(sendung))
  await foto('signal')
  const lauf=await bewege()
  const rueckweg=Math.hypot(lauf.x-sendung.x,lauf.z-sendung.z)
  assert(rueckweg>.15&&lauf.verbunden&&lauf.signal>=sendung.signal,JSON.stringify(lauf))

  // Der reguläre Fortsetzungsstand ist ein zusätzlicher, gültiger
  // Leseversuch vor dem Ziel. Das Spiel erzeugt hier keinen Kontrollpunkt.
  assert(await page.evaluate(raw=>bern.speichere(raw),daten.regulaer))
  const zuvor=await bestand()
  assert.equal(zuvor.ende,undefined)
  const box=page.locator('#alpenrot')
  const taste=name=>{
   const knopf=box.getByRole('button',{name})
   return mobil?knopf.tap():knopf.click()
  }
  const letzteSchritte=[]
  for(const probe of [true,false]){
   if(probe)await laden('probe')
   else await taste(/Fortsetzen .*13 Eidgenosse/)
   const terrasse=await bild()
   assert.equal(terrasse.mobil,mobil)
   assert(terrasse.mode==='play'&&terrasse.signal===1&&!terrasse.fertig&&terrasse.probe===probe)
   assert(terrasse.x>=178&&terrasse.x<180.75&&terrasse.y===24)
   if(mobil){
    await finger('Start',{x:77,y:260,id:1})
    await finger('Move',{x:77,y:215,id:1})
   }else if(pad)await stick(false,[0,-1,0,0])
   else await page.keyboard.down('w')
   let sicht=await tick(49)
   for(let i=0;i<85&&sicht.mode==='play'&&sicht.x<180.55;i++)sicht=await tick(1)
   assert(sicht.x>=180.55&&sicht.mode==='play'&&!sicht.fertig,JSON.stringify(sicht))
   if(!probe){await bild();await foto('blick')}
   const ende=await tick(70)
   if(mobil)await finger('End')
   else if(pad)await stick()
   else await page.keyboard.up('w')
   assert(ende.mode==='report'&&ende.fertig&&ende.probe===probe&&ende.zeilen===6)
   await box.waitFor()
   assert.equal(await box.locator('h2').textContent(),'13 Eidgenosse')
   assert.match(await box.locator('details summary').textContent(),/^13 Eidgenosse · /)
   assert.equal(await box.locator('details strong').count(),6)
   assert.equal(await box.getByRole('button',{name:/^Weiter/}).count(),0)
   const danach=await bestand()
   if(probe)assert.deepEqual(danach,zuvor)
   else{
    assert.equal(danach.ende,'1')
    freigabe(danach,13,true)
    assert.equal(JSON.parse(danach['bericht.12']).rows.length,6)
    await foto('bericht')
   }
   letzteSchritte.push({probe,blick:sicht.x,bericht:ende.x,zeilen:ende.zeilen,abschluss:danach.ende==='1'})
   await taste('Kapitelwahl')
   freigabe(await bestand(),13,!probe)
   assert.equal(await box.locator('.swListe button:enabled').count(),13)
   assert.equal(await box.locator('.swListe button').nth(7).textContent(),'08 Adlerauge')
  }
  assert.match(await box.textContent(),/Die Sendung ist angekommen/)
  assert.equal(await box.getByRole('button',{name:/Fortsetzen/}).count(),0)
  const fertig=await bestand()
  await taste(/^13 Eidgenosse$/)
  const nochmal=await bild()
  assert(nochmal.probe&&nochmal.kapitel===12&&!nochmal.geleit&&nochmal.x< -230&&nochmal.y===0)
  assert.deepEqual(await bestand(),fertig)
  assert.deepEqual(fehler,[])
  messung[art]={viewport,ton:mobil?'ohne AudioContext':'stumm',einsteigen:unten.prompt,
   pauseBeiY:art==='tastatur'?fahrt.y:undefined,kabinenweg,ausstieg:aus.y,weg,tuernummer:tuer.tuer,
   tür:tuer.prompt,anschluss:regie.prompt,ziel:sendung.ziel,breite:sendung.breite,
   inhalt:sendung.inhalt,signal:sendung.signal,rueckweg,letzteSchritte,wiederholung:nochmal.probe}
  console.log(art,messung[art])
  await page.close()
 }
 writeFileSync(out+(thun?'thun':'eingabe')+'.json',JSON.stringify(messung,null,2)+'\n')
}finally{await app.close()}
