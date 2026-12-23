// Getrennte Beobachtung von Körper, Stützpunkt und sichtbarer Sohle, in Metern.
// Auf der 120-Hz-Uhr werden alle Kontakte geprüft, der Rig bei 30 und 60 Hz.
// --basis=... erlaubt denselben Versuch auf einem unveränderten Arbeitsbaum.
import assert from 'node:assert/strict'
import {writeFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import {resolve} from 'node:path'
const option=k=>process.argv.find(v=>v.startsWith('--'+k+'='))?.slice(k.length+3)
const basis=option('basis')
const laden=name=>import(basis?pathToFileURL(resolve(basis,name)):new URL('../'+name,import.meta.url))
const {newGame,step}=await laden('mission.js')
const {gangStart,gangSchritt}=await laden('gang.js')
const {gangPose,gangGueltig}=await laden('gang-gelenke.js')
const {floorAt}=await laden('layout.js')
const {dist,len,stand,face}=await laden('space.js')
const {koerper}=await laden('impact-pose.js')
const {zuerich}=await laden('tests/swiss-verfolgung-lauf.mjs')
await laden('tests/anwesenheit.mjs')
const {cast}=await laden('actors.js')
const assets=Object.fromEntries(['ted','lara','martin','diana'].map(k=>[k,{width:36,height:42}]))
const dt=1/120,fmt=v=>+v.toFixed(5),foto=o=>[o.x,o.y,o.z].map(fmt)
const rigs=cast(new THREE.Scene(),assets,newGame('combat')),spuren={}
const punkt=(o,x=0,y=0,z=0)=>o.localToWorld(new THREE.Vector3(x,y,z))
const faelle=[
 ['Hof','combat',8,0,42,null],
 ['Rampe','swiss01',-57,2,158.2,null],
 ['Haus','swiss01',-3.04,11,7.77,z=>10+(Math.floor((z-6.03)*12/3.48)+.5)*2/12+.0005],
 ['Kloten','swiss02',-268,10.5,-75.3,z=>12-(Math.floor((z+79.5)*19/8.4)+.5)*3/19]
]
function beobachter(s,e,spur,boden){
 const mess={bilder:0,stand:0,belastet:0,fehlend:0,fehler:0,drift:0,hoehe:0,knie:0,weite:0,flug:0}
 let vorher=structuredClone({x:e.x,y:e.y,z:e.z}),zuletzt=[],luft=0
 return {mess,bild(k,hz){
  const dx=e.x-vorher.x,dz=e.z-vorher.z,g=gangPose(e)
  vorher={x:e.x,y:e.y,z:e.z}
  if(!g){mess.fehlend++;return}
  if(spur)spur.push([k,...foto(e),fmt(e.yaw),fmt(dx),fmt(dz),fmt(g.becken),...g.fuesse.map(f=>[+f.boden,...foto(f),fmt(f.sohle),f.nummer])])
  if(g.fuesse.every(f=>!f.boden))mess.flug=Math.max(mess.flug,++luft)
  else luft=0
  if(k%(120/hz)!==0)return
  rigs.update(s,1/hz,{})
  const rig=rigs.rigs[e.id]
  rig.root.updateWorldMatrix(true,true)
  const zonen=koerper(e,s.t)
  mess.bilder++
  for(const [j,f] of g.fuesse.entries()){
   const {knee,fuss}=rig.limbs[j],bein=j?'L':'R'
   mess.knie=Math.max(mess.knie,len(punkt(knee),zonen['leg'+bein]),len(punkt(fuss),zonen['foot'+bein]))
   if(!f.boden)continue
   mess.belastet++
   const sohle=punkt(fuss,0,-.093,.054)
   const y=boden?boden(sohle.z):floorAt(sohle.x,sohle.z,f.sohle,s)
   const h=sohle.y-.1575*Math.abs(Math.sin(f.roll))-y
   mess.hoehe=Math.max(mess.hoehe,Math.abs(h))
   mess.weitester=Math.max(mess.weitester||0,dist(e,f))
   mess.weite=Math.max(mess.weite,dist(sohle,f))
   if(!f.flach)continue
   mess.stand++
   const vor=zuletzt[j]
   const drift=vor?.n===f.nummer?dist(vor,sohle):0
   if(vor?.n!==f.nummer)zuletzt[j]={n:f.nummer,x:sohle.x,z:sohle.z}
   mess.drift=Math.max(mess.drift,drift)
   if(drift>.01||Math.abs(h)>.01)mess.fehler++
  }
 }}
}
const matrix=[],kurven=[]
for(const [name,id,x,y,z,boden] of faelle){
 const s=id==='combat'?newGame('combat'):newGame(false,id),e=s.enemies[id==='combat'?1:2]
 Object.assign(e,{x,y,z,yaw:0,state:'combat',shield:false})
 for(const w of s.enemies)if(w!==e)w.drillAbsent=true
 rigs.select(s)
 for(const hz of [30,60])for(const v of [.95,3.65])for(let j=0;j<8;j++){
  const a=j*Math.PI/4
  Object.assign(e,{x,y,z:z+1.06,yaw:a})
  e.y=floorAt(e.x,e.z,boden?boden(e.z):y,s)
  delete e.gang
  const n=Math.round(2.12/v/dt)
  const q=beobachter(s,e,null,boden)
  for(let k=1;k<=n*2+124;k++){
   gangStart(s)
   s.t+=dt
   const dir=k<=n?-1:k<=n*2?1:0
   e.z+=dir*2.12/n
   e.y=floorAt(e.x,e.z,e.y,s)
   if(k>n*2&&k<=n*2+44)e.yaw+=Math.PI/2/44
   assert(stand(s,e.x,e.y,e.z,.19,1.59),JSON.stringify([name,k,e.x,e.y,e.z]))
   gangSchritt(s,dt,()=>{})
   q.bild(k,hz)
  }
  matrix.push({name,hz,v,grad:45*j,...q.mess})
 }
 const a=matrix.filter(q=>q.name===name)
 const max=k=>fmt(Math.max(...a.map(q=>q[k])))
 console.log(name,a.length,'Reihen, Standbilder',a.reduce((n,q)=>n+q.stand,0),'über 1 cm',a.reduce((n,q)=>n+q.fehler,0),'Maxima in m',Object.fromEntries(['hoehe','drift','weite','knie','weitester','flug'].map(k=>[k,max(k)])))
 // Vom Vorwärts- in den Seitwärtsschritt und zurück, ohne Blickwechsel.
 // Anschliessend volle Drehung im Stand. Jede kurze Querung bleibt
 // innerhalb desselben Treppenlaufs.
 for(const hz of [30,60])for(const v of [.95,3.65]){
  Object.assign(e,{x,y,z:z+.43,yaw:0})
  e.y=floorAt(e.x,e.z,boden?boden(e.z):y,s)
  delete e.gang
  const q=beobachter(s,e,null,boden)
  let k=0
  for(const [dx,dz,w] of [[0,-.62,0],[.33,0,0],[0,.48,0],[-.33,0,0],[0,0,Math.PI],[0,0,0]]){
   const n=dx||dz?Math.round(Math.hypot(dx,dz)/dt/v):96
   for(let u=0;u<n;u++){
    gangStart(s);s.t+=dt
    e.x+=dx/n;e.z+=dz/n;e.yaw+=w/n
    e.y=floorAt(e.x,e.z,e.y,s)
    assert(stand(s,e.x,e.y,e.z,.19,1.59),name+' Kurve')
    gangSchritt(s,dt,()=>{})
    q.bild(++k,hz)
   }
  }
  kurven.push({name,hz,v,...q.mess})
 }
}
console.log('Richtungswechsel',kurven.length,'über 1 cm',kurven.reduce((n,q)=>n+q.fehler,0))
{
 const s=newGame('combat'),e=s.enemies[1]
 for(const w of s.enemies)if(w!==e)w.drillAbsent=true
 Object.assign(e,{x:8,y:0,z:42,state:'combat',shield:false})
 for(const delta of [.119,.12,.121,.27]){
  gangStart(s)
  const g=e.gang,toene=[]
  s.t+=delta
  gangSchritt(s,delta,o=>toene.push(o))
  assert.equal(e.gang===g,delta<=.12)
  assert(e.gang.fuesse.every(f=>f.boden))
  assert(!toene.length)
 }
}
const lang=[]
{
 const s=newGame(false,'swiss07'),e=s.enemies[27]
 for(const w of s.enemies)if(w!==e)w.drillAbsent=true
 const l={x:277,y:65,z:-135},r=e.sw.runde,strecke=dist(l,r)
 for(const v of [1.32,.95,3.65]){
  let weit=0,ungueltig=0
  for(let j=0;j<8;j++){
   Object.assign(e,l,{yaw:face(l,r)+j*Math.PI/4});delete e.gang
   const z=Math.floor(strecke/v/dt)
   for(let k=1;k<=z*2;k++){
    gangStart(s);s.t+=dt
    const u=k<=z?k/z:2-k/z
    e.x=l.x*(1-u)+r.x*u;e.z=l.z*(1-u)+r.z*u;e.y=floorAt(e.x,e.z,e.y,s)
    if(k>z&&k<=z+80)e.yaw+=Math.PI/80
    gangSchritt(s,dt,()=>{})
    if(!gangGueltig(e))ungueltig++
    for(const f of e.gang.fuesse)if(f.boden)weit=Math.max(weit,dist(e,f))
   }
  }
  lang.push({v,weit,ungueltig})
 }
 console.log('Podest am Wendeplatz',lang)
}
const starts=['patrouille','deckung','verfolgung']
for(const art of starts){
 const s=newGame(false,'swiss01'),e=s.enemies[2]
 s.difficulty='normal'
 const lauf=art==='verfolgung'?zuerich(s):null
 if(art==='deckung'){
  Object.assign(e,{x:7.46,z:5.48});Object.assign(s.p,{x:8.91,z:8.99,pitch:-.16})
  e.yaw=face(e,s.p);s.p.yaw=face(s.p,e)
 }
 const q=beobachter(s,e,spuren[art]=[])
 rigs.select(s)
 for(let k=1;k<=({patrouille:800,deckung:208,verfolgung:640})[art];k++){
  step(s,lauf?lauf.eingabe(s):{},dt)
  q.bild(k,60)
 }
 console.log(art,q.mess)
}
if(option('ziel'))writeFileSync(option('ziel'),JSON.stringify({schema:'Takt x y z Blick dx dz Becken [R,L: Kontakt x y z Auflage Nummer]',matrix,kurven,lang,spuren}))
if(!basis){
 assert([...matrix,...kurven].every(q=>q.knie<.002&&q.stand>3&&!q.fehlend&&q.hoehe<.01&&q.drift<.01&&q.weite<.01))
 assert(lang.every(q=>!q.ungueltig&&q.weit<.8))
}
