// Echte Kamerapositionen und HUD-Befehle. Kein WebGL, keine Pixelmessung.
// Die beiden Eingriffe für Grenz- und Altdatenproben betreffen nur Kopien.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {step,newGame} from '../mission.js'
import {karte} from '../swiss-karte.js'
import {fahrtBlick,fahrtZiel} from '../swiss-fahrt.js'
import {flugauftrag,sperrposten} from '../swiss-flugplatz.js'
import {eigeneFahrt,vorOrt} from '../swiss-fuhrpark.js'
import {einschlagWagen} from '../swiss-konvoi.js'
import {zeitleiste} from '../swiss-orbit.js'
import {fernstand} from '../swiss-fernstand.js'
import {lesen} from '../swiss-lauf.js'
import {clear,dist,len,face,eyes} from '../space.js'
import {vorEinstieg} from './swiss-fernstation.mjs'
import {schattenriedBild} from '../swiss-schattenried-bild.js'

// Dieselbe Three-Bibliothek wie im Spiel mit dem vom Renderer gesetzten YXZ-Winkel.
const window={}
runInNewContext(readFileSync(new URL('../../assets/cast/three.min.js',import.meta.url),'utf8'),{window,AbortController})
const {PerspectiveCamera,Vector3}=window.THREE
const m=karte('swiss10'),dt=1/120,leer=()=>{}
const s=process.argv[2]?lesen(readFileSync(process.argv[2],'utf8')):vorEinstieg(10,'normal')
const tick=(g,i={})=>step(g,i,dt,leer)
const laden=g=>{const k=lesen(JSON.stringify(g));assert(k);return k}
// Der Monitor hängt an der Südfassade. Die echte Callback-Liste wird
// vor dem Einsteigen, im Orbit und nach dem Aufstehen erneut ausgewertet.
function monitor(){
 const punkte=[],aktualisieren=[]
 const k={box:leer,sign:leer,cyl:leer,wire:leer,flat:leer,halo:leer,ell:leer,end:leer,
  begin(){const o={position:new Vector3()};punkte.push(o);return o}}
 schattenriedBild(k,m,aktualisieren)
 assert.equal(punkte.length,4)
 const blick=new PerspectiveCamera(53,16/9,.05,100)
 blick.position.set(-3.88,9.34,-4)
 blick.rotation.set(0,-Math.PI,0,'YXZ')
 blick.updateMatrixWorld()
 return ()=>{
  for(const bewegen of aktualisieren)bewegen(s)
  const wagen=[s.sw.flugplatz.wagen,...['hofbus','ausladen','escort'].map(id=>s.sw.konvoi.find(w=>w.id==='swiss10/'+id))]
  return punkte.map(({position,visible},i)=>{
   const w=wagen[i]
   const sichtbar=!s.sw.seat&&vorOrt(w)&&w.hp>0&&Math.abs(s.p.x+3.88)<18&&
    Math.abs(w.x+15)<1.23/.011&&Math.abs(w.z-68)<.41/.0045
   assert.equal(visible,sichtbar,w.id+' auf dem Monitor')
   if(!visible)return null
   const p=position.clone().project(blick)
   // Blick nach +z. Objekte östlich der Mitte erscheinen links.
   assert.equal(Math.sign(p.x),Math.sign(-15-w.x),w.id+' horizontal gespiegelt')
   assert.equal(Math.sign(p.y),Math.sign(w.z-68),w.id+' vertikal gespiegelt')
   return p
  })
 }
}
const prüfen=monitor(),davor=prüfen(),einstieg={...s.p}
assert(davor[0]&&davor.slice(1).every(p=>!p),'Nur der Dienstwagen ist vor dem Start vor Ort')
assert.equal(fahrtZiel(s,m)?.aktion,'ein')
tick(s,{use:true})
assert.equal(s.sw.seat,'ac')
const v=eigeneFahrt(s)
for(let i=0;v.state==='ein'&&i<120;i++)tick(s)
assert.equal(v.state,'fahrt')
assert(prüfen().every(p=>!p))
function messplatz(width,height,basis){
 const camera=new PerspectiveCamera(53,width/height,.05,3100)
 const winkel=[]
 let spitze
 const kreise=[],texte=new Set(),vec=new Vector3(),zaehler={}
 const ctx={canvas:{width,height},measureText:t=>({width:t.length*basis*.6}),
  translate:leer,stroke(){if(this.strokeStyle==='#ff8068')winkel.push(spitze)},rotate:leer,closePath:leer,arc(x,y){kreise.push([x,y])},save:leer,restore:leer,fillRect:leer,beginPath:leer,moveTo(x,y){spitze=[x,y]},lineTo:leer,fill:leer,strokeText:leer,
  fillText(text,x,y){assert(Number.isFinite(x+y));texte.add(text)}}
 function ansicht(b){
  camera.position.copy(b)
  camera.rotation.set(b.pitch,-b.yaw,b.roll||0,'YXZ')
  camera.fov=b.fov;camera.updateProjectionMatrix();camera.updateMatrixWorld()
  texte.clear();kreise.length=winkel.length=0
  fernstand(ctx,s,v,camera,vec,basis,width<900)
 }
 // Über dem Kopf des sichtbaren Schützen sitzt der rote Winkel.
 const blick=fahrtBlick(s,m),kopf=eyes(s.enemies[100]),r=width<900?4:5
 ansicht({...blick,yaw:face(blick,kopf),pitch:Math.atan2(kopf.y-blick.y,dist(blick,kopf)),roll:0})
 assert(winkel.some(([x,y])=>Math.abs(x+r-width/2)<.01&&Math.abs(y+10+r*.7-height/2)<.01),'Roter Gegnerhinweis')
 function markiert(p){
  if(p.art!=='freund')return texte.has(p.text)
  vec.set(p.x,p.y,p.z).project(camera)
  return kreise.some(([x,y])=>Math.abs(x-(vec.x+1)*width/2)<.01&&Math.abs(y-((1-vec.y)*height/2+.02*basis))<.01)
 }
 function messen(){
  const lage=fahrtBlick(s,m),info=flugauftrag(s)
  ansicht(lage)
  assert(texte.has(info.auftrag))
  // Einmal der unveränderte Blick und einmal der Schwenk auf jede Kennung.
  for(const p of info.marker){
   const q=zaehler[p.id]??={sichtbar:0,verdeckt:0,ausserhalb:0,wieder:0}
   vec.set(p.x,p.y,p.z).project(camera)
   const rahmen=Math.abs(vec.x)<=.94&&Math.abs(vec.y)<=.72&&vec.z>=0&&vec.z<=1
   const frei=clear(s,lage,p,.25)
   assert.equal(markiert(p),rahmen&&frei,p.text+' im Bild bei '+info.sekunden)
   if(!rahmen)q.ausserhalb++
   else if(frei)q.sichtbar++
  }
  for(const p of info.marker){
   const q=zaehler[p.id],frei=clear(s,lage,p,.25)
   ansicht({...lage,yaw:face(lage,p),pitch:Math.atan2(p.y-lage.y,dist(lage,p))})
   assert.equal(markiert(p),frei,p.text+' zentriert bei '+info.sekunden)
   if(!frei)q.verdeckt++
   else if(q.verdeckt)q.wieder++
  }
 }
 return {messen,bericht(){
  console.log(width+'×'+height,JSON.stringify(zaehler))
  for(const id of ['dienst','B1','B2','B3'])assert(zaehler[id].sichtbar,id)
  for(const id of ['B2','B3','escort','R3'])assert(zaehler[id].verdeckt&&zaehler[id].wieder,id)
  for(const id of ['begleitheli','transportheli','westheli'])assert(zaehler['swiss10/'+id].ausserhalb,id)
 }}
}
const displays=[messplatz(1366,768,16),messplatz(844,390,11)]
function alterStand(){
 const alt=structuredClone(s),ac=eigeneFahrt(alt)
 delete alt.sw.ride.bordVersion
 delete alt.sw.flugplatz
 for(const k of ['waffe','bord','stufe','bildwinkel','abzug','stoss','sperre','zielen','platzVersion'])delete ac[k]
 // Eine laufende Rettung darf nicht durch Weglassen der Crew zum Altflug werden.
 assert.equal(lesen(JSON.stringify(alt)),null)
 assert.equal(zeitleiste({alt:true}).dauer,112)
 const weiter=laden(s)
 assert.deepEqual(weiter.sw.flugplatz,s.sw.flugplatz)
}
function grenzfall(){
 const kopie=laden(s),f=kopie.sw.flugplatz
 assert(f.blockiert&&sperrposten(kopie).length)
 for(const e of sperrposten(kopie))e.stun=kopie.t+1
 for(const id of ['panzer1','panzer2'])einschlagWagen(kopie,'swiss10/'+id,600,leer)
 tick(kopie)
 assert.equal(f.kurs,'rollweg')
 assert(!f.blockiert&&f.trupp.abstieg-f.trupp.abfahrt<16)
 console.log('Isolierte Freigabe bei',f.trupp.abstieg.toFixed(3),'s')
}
const f=s.sw.flugplatz,anflug={...s.p}
let alt=false,grenze=false
for(let j=0;v.state==='fahrt';j++){
 assert(j<242*120&&s.mode==='play'&&len(s.p,anflug)<.001)
 if(!alt&&f.sekunden>=43){alterStand();alt=true}
 if(!grenze&&f.blockiert&&f.sekunden-f.trupp.abfahrt>=15.95){grenzfall();grenze=true}
 if(j%24===0)for(const display of displays)display.messen()
 tick(s,{flare:!!v.flugschutz.flug.length})
}
assert(alt&&grenze&&f.funk.umweg>=f.trupp.abfahrt+16&&f.ende===240)
assert.equal(v.state,'halt')
assert.equal(s.sw.passed.ac,true)
for(const display of displays)display.bericht()
tick(s,{use:true})
for(let i=0;s.sw.seat&&i<120;i++)tick(s)
assert(!s.sw.seat&&len(s.p,einstieg)<.001)
assert.equal(s.p.yaw,einstieg.yaw)
assert.equal(s.p.pitch,einstieg.pitch)
const danach=prüfen()
assert(danach[0].y<davor[0].y&&Math.abs(danach[0].x-davor[0].x)<1e-6,'Dienstwagen am Tor')
assert.equal(danach[3],null,'Abgefahrenes Geleit')
console.log('Konsolenlage und Blickrichtung nach dem Aufstehen geprüft')
const frisch=newGame(false,'swiss11')
assert.deepEqual(frisch.sw.carry,[])
assert(!frisch.enemies.some(e=>e.sw.übernahme))
assert(!frisch.sw.konvoi.some(w=>w.id.startsWith('swiss10/')))
console.log('Abgrenzung zum Alt-Orbit und frischer Einzelstart in Thun geprüft')
