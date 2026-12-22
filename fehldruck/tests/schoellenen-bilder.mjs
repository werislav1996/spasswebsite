// Reine Bildprobe. Getrennt von Schiess-, Weg- und Speicherproben.
// Aufruf mit laufendem serve.py, Node und Playwright (ggf. PLAYWRIGHT_PATH).
import {createRequire} from 'node:module'
import {mkdirSync,writeFileSync,readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
const require=createRequire(import.meta.url)
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright')
const url='http://127.0.0.1:'+(process.env.PORT||8223)+'/fehldruck/'
const ziel='previews/schoellenen-07/'+(process.argv[2]||'nachher')
mkdirSync(ziel,{recursive:true})
// Auge 1,56 m über dem Laufniveau, gleiche Richtung in beiden Serien.
// Am neu abgeflachten Stollenaustritt steigen Auge und Ziel um 73 cm.
// 14 und 15 sind freie Prüfkameras unter den Brücken.
const orte={
 '01-portal':[-264,1,-24,-248,4,-25],
 '02-galerie':[-249,1.67,-36.27,-191,13,-84],
 '03-stollen':[-75,19.27,9.5,-59,22,0],
 '04-mittelpodest':[13,28.45,10.6,24,30.9,10.4],
 '05-fenster':[27.7,29.9,2.7,91,39,8],
 '06-bruecke':[92,36,16.875,130,40,3],
 '07-reuss':[91.8,36,13.13,90,3,-12],
 '08-kanzel':[160,42,-25,94,34,15],
 '09-kehre':[150,42,56,187,45,61],
 '10-tor':[396,65,-135,420,69,-135],
 '11-gischt':[-111,15,-96,-82,20,-25],
 '12-anstieg':[49,33.76,16.875,95,40,1],
 '13-talwaerts':[95,36,20.6,90,4,41],
 '14-unterstrom':[90,4,79,92,30,11],
 '15-oberstrom':[90,12,-49,93,26,14],
 '16-werkbahn':[407,65,-135,422,67.1,-135]
}
if(!process.argv.includes('vorher'))Object.assign(orte,{
 '03-stollen':[-75,20,9.5,-59,22.73,0],
 '17-vorhof':[377,65,-135,406,69,-135],
 '18-fall':[94,36,13.18,90,6,-40],
 '19-felsweg':[162.7,43.23,-41.5,93,34,3],
 '20-stollenportal':[-208,6,67,-190,8.16,67],
 '21-bauhof':[-264,1,-24,-240,2.7,15],
 '22-grat':[277,65,-135,342,67,-135],
 '23-ohne-marker':[-264,1,-24,-248,4,-25],
 '24-stollen-alte-hoehe':[-75,19.27,9.5,-59,22,0]
})
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=d3d11','--mute-audio']})
const fehler=[]
function anmelden(page){
 page.on('pageerror',e=>fehler.push(e.stack))
 page.on('console',msg=>{if(msg.type()==='error')fehler.push(msg.text().slice(0,750))})
}
try{
 const page=await browser.newPage({viewport:{width:1152,height:648}})
 anmelden(page)
 await page.route('**/fehldruck/',r=>r.fulfill({contentType:'text/html',body:'<style>body{margin:0}</style><div id="game"><div id="view"></div><div id="ammo"></div></div><script src="../assets/cast/three.min.js"></script>'}))
 await page.goto(url)
 await page.evaluate(async()=>{
  const {buildSwiss}=await import('./swiss-welt.js'),{karte}=await import('./swiss-karte.js')
  const {newGame}=await import('./mission.js')
  const renderer=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
  renderer.setSize(innerWidth,innerHeight);document.body.appendChild(renderer.domElement)
  const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(67,innerWidth/innerHeight,.048,196)
  const m=karte('swiss07'),world=buildSwiss(scene,m,{},cam),s=newGame(false,m.id)
  window.sicht=([x,y,z,tx,ty,tz],t=4.32)=>{
   cam.position.set(x,y+1.56,z);cam.lookAt(tx,ty,tz);cam.updateMatrixWorld()
   world.update({...s,t,p:{...s.p,x,y,z}},1/60,{})
   renderer.render(scene,cam)
   return renderer.info.render.calls
  }
  window.ankunft=async(s,q)=>{
   const {fuhrpark}=await import('./swiss-fuhrpark.js')
   const f=fuhrpark(scene,cam,m,world.kit,renderer)
   sicht(q,s.t)
   f.update(s,0,{});renderer.render(scene,cam);f.dispose()
  }
  window.aufraeumen=()=>{world.dispose();const res=[scene.children.length,renderer.info.memory.geometries,renderer.info.memory.textures];renderer.dispose();return res}
 })
 const mess={}
 for(const [key,ort] of Object.entries(orte)){
  if(process.argv.includes('--nur-r2'))continue
  const calls=await page.evaluate(([q,t])=>sicht(q,t),[ort,key==='23-ohne-marker'?65:4.32])
  if(key==='23-ohne-marker')await page.evaluate(q=>sicht(q,65),ort)
  await page.screenshot({path:ziel+'/'+key+'.jpg',quality:90})
  if(/^(06|07|09|11)-/.test(key)){
   const zeiten=await page.evaluate(async q=>{
    const t=[]
    for(let i=0;i<41;i++){
     t.push(await new Promise(requestAnimationFrame))
     sicht(q,4.32+i/60)
    }
    return t.slice(5).map((v,i)=>v-t[i+4]).sort((a,b)=>a-b)
   },ort)
   mess[key]={calls,median:+zeiten[18].toFixed(2),p95:+zeiten[34].toFixed(2)}
  }
 }
 if(process.env.R2){
  const s=JSON.parse(readFileSync(process.env.R2))
  await page.evaluate(([s,q])=>ankunft(s,q),[s,orte['09-kehre']])
  await page.screenshot({path:ziel+'/r2.jpg',quality:91})
 }
 assert.deepEqual(await page.evaluate(()=>aufraeumen()),[0,0,0])
 await page.close()
 console.log(mess)
 if(!process.argv.includes('--nur-r2'))writeFileSync(ziel+'/messung.json',JSON.stringify({chrome:browser.version(),mess,orte},null,2)+'\n')
 if(!process.argv.includes('--ohne-hud')){
  // Eigener leerer Touch-Kontext, nur Kapitelauswahl freigegeben.
  const p=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true})
  anmelden(p)
  await p.addInitScript(()=>localStorage.setItem('nassfutter.fehldruck.swissman.v1.kapitel','7'))
  await p.goto(url)
  await p.tap('#swissman',{timeout:60000});await p.tap('.swListe button:nth-child(7)')
  await p.waitForSelector('#game:visible')
  await p.waitForTimeout(400)
  await p.screenshot({path:ziel+'/mobil-portal.jpg',quality:90})
  const cd=await p.context().newCDPSession(p)
  const touch=(type,x)=>cd.send('Input.dispatchTouchEvent',{type,touchPoints:x?[{x,y:157}]:[]})
  await touch('touchStart',565)
  for(let x=560;x>=500;x-=5)await touch('touchMove',x)
  await touch('touchEnd');await p.waitForTimeout(120)
  await p.screenshot({path:ziel+'/mobil-blick.jpg',quality:90})
 }
 assert.deepEqual(fehler,[])
}finally{await browser.close()}
