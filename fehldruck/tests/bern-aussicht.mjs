// Kontrollierte Blickpunkte mit normaler Spielkamera. Die Gehläufe und ihre
// wirklichen Blickrichtungen prüft bern-runden.mjs. Hier zählt nur die 3D-Szene
// vor Waffenmodell und HUD. Kein Spielstand und keine Bilder werden geschrieben.
import assert from 'node:assert/strict'
import {browser} from './bern-bilder.mjs'

const port=process.argv[2]??'8229'
const app=await browser().launch({args:['--enable-unsafe-swiftshader','--disable-background-timer-throttling']})
try{
 const page=await app.newPage({viewport:{width:896,height:504}})
 const fehler=[]
 page.on('pageerror',e=>fehler.push(e.message))
 await page.route('**/fehldruck/main.js*',async route=>{
  const response=await route.fetch(),js=await response.text()
  const start='last=performance.now();requestAnimationFrame(animate)'
  assert(js.includes(start),'Start der Bildschleife nicht gefunden')
  await route.fulfill({response,body:js.replace(start,`
   begin(newGame(false,'swiss12'))
   window.aussicht=([x,y,z,yaw,u])=>{
    // Der Papiertransport läuft bereits 40 s, wenn die Kolonne anfährt.
    Object.assign(s.p,{x,y,z,yaw,pitch:0})
    Object.assign(s.sw,{signal:1,connected:true,sendestart:1,abzug:41})
    s.t=41+u
    document.querySelector('#game').style.visibility='hidden'
    for(const e of s.enemies)e.hp=0
    render(0)
    const wagen=[],bogen=[]
    scene.traverse(q=>{
     if(q.name?.startsWith('Fahrzeug · Abzug'))wagen.push(q)
     if(q.name?.startsWith('Morgenrot · Bogen'))bogen.push(q)
    })
    // Kamera, Zeit, Materialien und Verdeckungen bleiben für alle drei
    // Durchgänge gleich. Nur die geprüften Gruppen verschwinden kurz.
    const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight
    function lies(){
     renderer.render(scene,camera)
     const bild=new Uint8Array(w*h*4)
     gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,bild)
     return bild
    }
    const original=lies()
    function unterschied(gruppen){
     const sichtbar=gruppen.map(q=>q.visible)
     let ohne
     try{
      for(const q of gruppen)q.visible=false
      ohne=lies()
     }finally{
      gruppen.forEach((q,j)=>q.visible=sichtbar[j])
     }
     let anzahl=0
     for(let i=0;i<ohne.length;i+=4){
      const delta=Math.abs(ohne[i]-original[i])+Math.abs(ohne[i+1]-original[i+1])+Math.abs(ohne[i+2]-original[i+2])
      if(delta>=27)anzahl++
     }
     return anzahl
    }
    return {format:[w,h],gruppen:[wagen.length,bogen.length],kolonne:unterschied(wagen),papier:unterschied(bogen)}
   }
  `)})
 })
 await page.goto('http://127.0.0.1:'+port+'/fehldruck/',{timeout:120000})
 await page.waitForFunction(()=>window.aussicht||!document.querySelector('#fail').hidden,null,{timeout:120000})
 assert(await page.evaluate(()=>typeof window.aussicht==='function'),fehler.join('\n')||'Spielstart fehlgeschlagen')

 // West ab der gemessenen Auslöseschwelle mit 3,45 m/s, dann auf
 // gerader Linie bis nahe zum Ziel. Die Zeitbasis ist jeweils sw.abzug.
 const west=[0,1.7,1.8,1.85,1.9,1.95,2,2.025,2.1,2.2,2.3,2.4,2.5,2.75,3,4,6,8,12.1]
 const posen=west.map(u=>{
  const x=138.794+u*3.45,y=x<139.4?19.551:x<142?20:Math.min(24,20+(x-142)*4/5.5)
  return ['West',x,y,14,1.571,u]
 })
 posen.push(['Technik seitlich',167,19.553,46.34,1.75,0],
  ['Technik seitlich',167,23.2,31.4,1.571,4.331],
  ['Technik nach Drehung',167,24,14.344,1.668,9.283])
 const messungen=[]
 for(const [blick,...pose] of posen){
  const {format,gruppen,kolonne,papier}=await page.evaluate(p=>window.aussicht(p),pose)
  assert.deepEqual(format,[896,504])
  assert.deepEqual(gruppen,[4,8])
  messungen.push({blick,sekunden:pose[4],kolonne,papier})
 }
 console.table(messungen)
 assert.deepEqual(fehler,[])
 // Einzelne Randpixel unterscheiden sich je nach Rasterung. Die Fahrzeuge
 // und die laufenden Bogen müssen noch auf dem letzten Lauf erkennbar sein.
 for(const b of messungen){
  if(b.blick==='West'&&b.sekunden===0)assert.equal(b.kolonne+b.papier,0)
  if(b.blick!=='West'||b.sekunden>=2.1)assert(b.kolonne>0&&b.papier>0,JSON.stringify(b))
 }
}finally{await app.close()}
