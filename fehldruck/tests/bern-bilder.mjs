// Fotopositionen im laufenden WebGL-Spiel. Die Bildzustände sind Inszenierungen, keine Wegnachweise.
import {createRequire} from 'node:module'
import {execFileSync} from 'node:child_process'
import {mkdirSync,writeFileSync} from 'node:fs'
import {fileURLToPath} from 'node:url'
import assert from 'node:assert/strict'
const require=createRequire(import.meta.url)
export function browser(){
 try{return require('playwright').chromium}catch{
  return require(execFileSync('python',['-c','import playwright,pathlib;print(pathlib.Path(playwright.__file__).parent/"driver"/"package")'],{encoding:'utf8'}).trim()).chromium
 }
}
const motive={
 '01-aare':[-251,0,142,-222,7,130],
 '02-lift':[-229,0,142,-222,2.5,142],
 '03-oben':[-215,12,142,-223,14,142],
 '04-uferstiege':[-251,0,133,-251,7,106],
 '05-lauben':[-174,12,144,-112,16,150],
 '06-brunnen':[-123,12,143,-62,24,160],
 '07-markt':[-69,12,147,-143,17,145],
 '08-passage':[-92.2,12,131,-90,15.6,95],
 '09-rueckweg':[-92.55,12,76,-92,15,130],
 '10-hof':[4,12,84,-78,24,-54],
 '11-atelier':[-88,24,-68,-54,23,56],
 '12-galerie':[-67,24,-71,-30,24,-70],
 '13-abstieg':[-31,24,-70,-31,14,2],
 '14-bruecke':[-29,12,4.375,3,17,4.375],
 '15-rang':[20,15,3,20,14,16],
 '16-hofeingang':[5.25,12,35,6,14,22],
 '17-buehne':[27,12,17,15,14,10.6],
 '18-kulissen':[1,12,14,16,14,12],
 '19-regie':[25,12,22,20.5,13.4,24.125,.37],
 '20-foyer':[81,12,15,97,15,3],
 '21-sendung':[81,12,15,97,15,3,1],
 '22-west':[148,24,14,191,25,24,1],
 '23-sued':[167,24,27.6,194,25,15,1],
 '24-finale':[180.6,24,16,201,25,29,1],
 '25-blick':[184,24,16,201,25,34,1],
 '26-atelierfenster':[-90,24,-71,-85,26,-58],
 '27-hofstiege':[-90,12,-12,-90,19,-35],
 '28-buero':[-177,12,80,-156,14,81],
 '29-setzerei':[-217,12,80,-199,14,82],
 '30-cafe':[-90,12,43,-90,14,27],
 '31-terrassentreppe':[125,12,14,146,22,14],
 '32-seitenausgang':[167,12,79,167,23,30],
 '33-anlieferung':[-45,12,80,11,15,76],
 '34-pult':[20.5,12,17.5,20.12,13.7,10.4],
 '35-rahmen':[8.3,12,15.8,11.3,14,10.5],
 '36-bildtafel':[81,12,15,96,15.4,12],
 '37-beweis':[81,12,15,96,15.4,12,1],
 '38-hofblick':[5.25,12,80,-98,25.5,-64.6],
 '39-beobachter':[-94.55,24,-59.8,5.25,13.56,80],
 '40-viadukt':[173,24,19,201,24.5,35,1],
 '41-technikfenster':[167,19.57,46.3,193,23,46,1],
 '42-terrassenfenster':[145.8,22.764,14,199,24,29,1],
 '43-atelierblick':[-84,24,-59,-2,13.56,80],
 '44-atelierfront':[-2,12,80,-84,26,-59]
}
async function bilder(){
 const [stand,port='8229',...filter]=process.argv.slice(2)
 assert(['vorher','nachher'].includes(stand))
 const ziel=fileURLToPath(new URL('../previews/bern-13/'+stand+'/',import.meta.url))
 mkdirSync(ziel,{recursive:true})
 const app=await browser().launch({args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling']})
 try{
  const page=await app.newPage({viewport:{width:1024,height:576}}),messung={}
  page.on('pageerror',e=>console.error(e.stack))
  page.on('console',m=>{if(m.type()==='error')console.error(m.text().slice(0,300))})
  if(stand==='vorher')for(const name of ['plan','bau','anbauten','dienstplan','kulisse-ende','kulisse-ton','fundplan']){
   const file='swiss-'+name+'.js'
   const body=execFileSync('git',['show','1478a67c58e301caae1e76703fb28dbd63e367b2:fehldruck/'+file])
   await page.route('**/fehldruck/'+file,r=>r.fulfill({body,contentType:'text/javascript'}))
  }
  await page.route('**/fehldruck/main.js*',async r=>{
   const res=await r.fetch(),js=await res.text(),start='last=performance.now();requestAnimationFrame(animate)'
   assert(js.includes(start))
   await r.fulfill({response:res,body:js.replace(start,`
    begin(newGame(false,'swiss12'))
    window.foto=([[x,y,z,a,b,c,signal=0],messen])=>{
     Object.assign(s.p,{x,y,z,yaw:Math.atan2(a-x,z-c),pitch:Math.atan2(b-y-1.56,Math.hypot(a-x,c-z))})
     Object.assign(s.sw,{signal,sendeschritt:signal===1?3:Math.round(signal*3),connected:signal>0,sendestart:signal===1?1:undefined,abzug:signal===1&&y===24?3:undefined})
     s.t=9.5
     document.querySelector('#game').style.visibility='hidden'
     const draw=()=>{render(0);gl.readPixels(1,1,1,1,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(4))}
     draw()
     const ms=[]
     if(messen)for(let j=0;j<9;j++){
      s.t+=1/30
      const t=performance.now();draw();ms.push(+(performance.now()-t).toFixed(2))
     }
     return {ms,px:[gl.drawingBufferWidth,gl.drawingBufferHeight],gpu:gl.getParameter(gl.getExtension('WEBGL_debug_renderer_info')?.UNMASKED_RENDERER_WEBGL||gl.RENDERER)}
    }
   `)})
  })
  await page.goto('http://127.0.0.1:'+port+'/fehldruck/',{timeout:100000})
  await page.waitForFunction(()=>window.foto||!document.querySelector('#fail').hidden,null,{timeout:120000})
  for(const [id,pos] of Object.entries(motive)){
   if(filter.length&&!filter.includes(id))continue
   const info=await page.evaluate(data=>window.foto(data),[pos,/^(06|11|19|24)-/.test(id)])
   if(info.ms.length)messung[id]=info
   await page.screenshot({path:ziel+id+'.jpg',quality:88,timeout:60000})
   console.log(id,info.ms.join(','))
  }
  if(Object.keys(messung).length===4)writeFileSync(ziel+'bildzeiten.json',JSON.stringify(messung,null,2)+'\n')
 }finally{await app.close()}
}
if(process.argv[1]?.endsWith('bern-bilder.mjs'))await bilder()
