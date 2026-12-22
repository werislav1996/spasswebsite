// Feste Architekturansichten mit identischem Blickfeld. Die Eingabesequenzen
// werden separat mit der normalen Spielkamera und dem HUD aufgenommen.
import {createRequire} from 'node:module'
import {execFileSync} from 'node:child_process'
import {mkdirSync,writeFileSync,readFileSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
const require=createRequire(import.meta.url)
function playwright(){
 try{return require('playwright')}catch{
  return require(execFileSync('python',['-c',"import pathlib,playwright;print(pathlib.Path(playwright.__file__).parent/'driver'/'package')"],{encoding:'utf8'}).trim())
 }
}
const motive={
 '01-ufer':[-123,1.56,60,-70,5,47],
 '02-loge':[-43,7.56,6,-116,2,59],
 '03-personaltor':[-43,7.56,8,2,7.85,9],
 '04-kleiderausgabe':[-48,7.56,24,1,7.2,24],
 '05-montage':[25,7.56,18,38,8.9,24],
 '06-hallentor':[58,8.57,24,128,10,24],
 '07-messstrecke':[90,8.57,24,157,8,-2],
 '08-werkring':[112,8.57,24,138,11.4,24],
 '09-ostring-schild':[294,8.57,-25,326,11.8,-37],
 '10-bahn':[484,8.57,-44,532,7.1,-42],
 '11-knick':[667,8.57,15,709,8.6,35],
 '12-waschplatz':[344,8.57,169,376,8.2,193],
 '13-ostring':[606,8.57,-250,664,8,-222],
 '14-lift':[782,8.57,188,782,6.9,220],
 '15-werkallee':[1146,8.57,31,1192,9,0],
 '16-liefergasse':[1157,8.57,-42,1194,9,3],
 '17-rueckwand':[1203.5,7.6,2.9,1213,7.65,1.8],
 '18-ausfalltor':[1315,7.56,0,1345,8,0],
 '19-buehne':[1273,7.6,-2.4,1282,7.2,-5.75],
 '20-see':[-108,1.56,64,-159,3,71],
 '21-treppe':[-47,1.56,61,-43,4.9,37],
 '22-brueckenkurve':[866,8.57,-231,899,8,-221],
 '23-glasdach':[1184,8.57,4,1210,9.6,1],
 '24-werkzeug':[9.6,7.56,38.8,13.8,6.9,42.9],
 '25-fundus':[1290,7.56,41,1296,7.1,44],
 '26-schlussstrich':[16.85,7.56,44.1,15.2,6.52,43.08],
 '27-mini-uzi':[1293.6,7.56,42.5,1293.7,6.88,44.37],
 '28-portierloge':[-43,7.56,-9.12,-61.5,6.35,40],
 '29-rampe':[-111,1.56,49.6,-83,3.53,38.84],
 '30-pausenraum':[1232,7.56,-33,1238,7.16,-23.8]
}
const [modus,dir,...wahl]=process.argv.slice(2)
assert(['vorher','nachher'].includes(modus)&&dir)
const pfad=join('fehldruck','previews','thun-12',modus)
mkdirSync(pfad,{recursive:true})
const {chromium}=playwright()
const browser=await chromium.launch({channel:'chrome',args:['--enable-gpu','--use-angle=d3d11','--disable-background-timer-throttling']})
try{
 const page=await browser.newPage({viewport:{width:1152,height:648}})
 const fehler=[]
 page.on('pageerror',e=>{fehler.push(e.message);console.error(e.message)})
 page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,200))})
 if(modus==='vorher'){
  for(const name of ['swiss-plan','swiss-anbauten','swiss-kulisse-ende','swiss-bau','swiss-ortsbau','swiss-fundplan','swiss-kulisse-ton','swiss-einsatz','mission','save','pickups','beute','progress']){
   const body=execFileSync('git',['show','901028dd9880d99f5f1c7f98536b7a6de2e298aa:fehldruck/'+name+'.js'])
   await page.route('**/fehldruck/'+name+'.js*',r=>r.fulfill({body,contentType:'text/javascript'}))
  }
 }
 await page.route('**/fehldruck/main.js*',async r=>{
  const response=await r.fetch(),src=await response.text()
  const start='last=performance.now();requestAnimationFrame(animate)'
  assert(src.includes(start))
  const body=src.replace(start,`
    window.thunStart=q=>{begin(q||newGame(false,'swiss11'));hud.reset();$('game').style.visibility='hidden'}
    thunStart()
    const {lesen}=await import('./swiss-lauf.js')
    window.thunSitz=raw=>{
     const q=lesen(raw)
     if(q?.sw.seat!=='tank')throw Error('Altstand ohne Fahrer')
     window.thunPose=null
     begin(q);hud.reset();$('game').style.visibility='visible';render(0)
    }
    window.thunBild=(pose,messen)=>{
     // Sichtweite der Objekte und Auswahl der Instanzen folgen dem Beobachter.
     // In der belegten Halle bleibt der geladene Fahrer im Panzer.
     if(!s.sw.seat)Object.assign(s.p,{x:pose[0],y:pose[1]-1.56,z:pose[2]})
     window.thunPose=pose
     const draw=()=>{render(0);gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))}
     draw()
     const times=[]
     if(messen)for(let i=0;i<13;i++){
      const t=performance.now();draw()
      if(i>=2)times.push(+(performance.now()-t).toFixed(2))
     }
     return {times,px:[gl.drawingBufferWidth,gl.drawingBufferHeight],gpu:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL||gl.RENDERER)}
    }`).replace('renderer.render(scene,camera)',`
     if(window.thunPose){
      camera.position.set(...thunPose.slice(0,3));camera.lookAt(...thunPose.slice(3))
      camera.fov=62;camera.updateProjectionMatrix();camera.updateMatrixWorld()
      renderer.render(scene,camera);return
     }
     renderer.render(scene,camera)`)
  await r.fulfill({response,body})
 })
 await page.goto('http://127.0.0.1:'+(process.env.THUN_PORT||8228)+'/fehldruck/')
 await page.waitForFunction(()=>window.thunBild||!document.querySelector('#fail').hidden,null,{timeout:180000})
 const daten={browser:browser.version()}
 for(const [name,pose] of Object.entries(motive)){
  if(wahl.length&&!wahl.includes(name))continue
  const messung=['01','05','07','22','23'].includes(name.slice(0,2))
  if(name==='23-glasdach'){
   assert(existsSync(join(dir,'ankunft.json')),'Zuerst thun-bestand.mjs vorher ausführen')
   await page.evaluate(q=>thunStart(q),JSON.parse(readFileSync(join(dir,'ankunft.json'),'utf8')))
  }else if(name==='24-werkzeug')await page.evaluate(()=>thunStart())
  const result=await page.evaluate(([pose,m])=>thunBild(pose,m),[pose,messung])
  if(messung){daten[name]=result;console.log(name,result)}
  await page.screenshot({path:join(pfad,name+'.jpg'),quality:91})
  assert.deepEqual(fehler,[])
 }
 // Hier bleiben Sitzkamera und HUD des jeweiligen Stands unverändert.
 for(const [name,stand] of [['31-sitz-tor','tor'],['32-sitz-abzweig','abzweig']]){
  if(wahl.length&&!wahl.includes(name))continue
  await page.evaluate(raw=>thunSitz(raw),readFileSync(join(dir,stand+'.json'),'utf8'))
  await page.screenshot({path:join(pfad,name+'.jpg'),quality:91})
  assert.deepEqual(fehler,[])
 }
 if(!wahl.length)writeFileSync(join(pfad,'bildzeiten.json'),JSON.stringify(daten,null,2)+'\n')
}finally{await browser.close()}
