// Zusätzliche Wege und Rückkehr auf die Brücke nach dem Gefecht.
// Wiederaufnahme nur aus einem unveränderten, geprüften Spielzustand.
import assert from 'node:assert/strict'
import {newGame,step} from '../mission.js'
import {lesen} from '../swiss-lauf.js'
import {karte,untergrund} from '../swiss-karte.js'
import {angle,face,stand,dist,wall} from '../space.js'
import {swissSound,swissRoom} from '../swiss-kulisse-ton.js'
import {spielen} from './swiss-weg.mjs'

const m=karte('swiss07'),N=m.nodes,alt=m.steinbogen,dt=1/120
assert.equal(m.id,'swiss07')
assert.deepEqual(m.jobs.map(q=>q[0]),[4,6,5,7,6,5])
assert.deepEqual([alt.x,alt.xx,alt.z,alt.y,alt.w],[60,124,16.875,36,9])
assert.deepEqual([m.exit.x,m.exit.z,m.exit.y],[411,-135,65])
assert.deepEqual(m.detail[0].doors,'ad de eh gh')
assert.deepEqual(m.detail[0].open,'ab bc be cf ef hi fi')
const frisch=()=>{
 const s=newGame(false,m.id)
 s.difficulty='normal'
 return s
}
const probe=frisch()
for(let x=60.55;x<113.5;x+=.17){
 for(let i=-4;i<=4;i++){
  const z=alt.z+i*.91
  assert.equal(untergrund(m,x,z,100),36)
  assert(stand(probe,x,36,z))
 }
 for(const seite of [-1,1]){
  assert(!stand(probe,x,36,alt.z+4*seite))
  // Unter dem freien Brückenrand quert jetzt der Inspektionssteg.
  const steg=N['Unter der Steinbrücke']
  assert.equal(untergrund(m,x,alt.z+4.55*seite,100),Math.abs(x-steg.x)<=1.42?steg.y:-50)
  const p={x,y:36.57,z:alt.z},d={x:0,y:0,z:seite}
  assert.equal(wall(probe,p,d,5).body?.id,'Brückenbrüstung')
  assert(!wall(probe,{...p,y:37.49},d,5).body)
 }
}
assert.equal(untergrund(m,90,-32,100),-50)
assert.equal(untergrund(m,90,alt.z,0),-50)
for(let x=30;x<60;x+=.1){
 const y=29.9+(x-30)*6.1/30
 assert(Math.abs(untergrund(m,x,16.875,y)-y)<.01,'Antritt '+x)
}
console.log('Profil, freie Breite und Sicht über beide Brüstungen geprüft.')
let sicherung
function kombination(anfang){
 const s=frisch(),vor=m.guides[anfang],nach=m.guides[1-anfang]
 const leitweg=[...vor.slice(0,vor.indexOf(N.Steinbrücke)),...nach.slice(nach.indexOf(N.Steinbrücke))].map(q=>q.name)
 if(!anfang)leitweg.splice(-1,0,'Bauhütte','Wendeplatz','Pförtnerhaus','Wendeplatz')
 const history=new Map(),geraeusch=[],hall=new Set(),phasen=new Set()
 const lauf=spielen(s,anfang,()=>{},{
  leitweg,
  zuFuss({p,sw},i){
   // Funkmeldung in F zulassen. Der Spieler läuft weiter und kann getroffen werden.
   if(anfang&&p.x>304&&p.x<378&&sw.reserve[2].status==='bereit')i.fire=i.pressed=false
  },
  nachTakt(q,i,t){
   const {p}=q
   phasen.add(q.stage)
   if(!sicherung&&p.x>109&&p.x<110&&p.ground)sicherung=JSON.stringify(q)
   if(t%12)return
   hall.add(swissRoom(q))
   let wasser=0
   swissSound(q,history,(key,ort)=>{
    if(key==='brake')geraeusch.push([+p.x.toFixed(2),+p.z.toFixed(2)])
    return true
   },(key,ort)=>{
    if(key==='quayWater')wasser++
    if(key==='waterJet')assert.equal(ort,m.reussfall)
   },()=>{},true)
   assert.equal(wasser,1)
  }
 })
 assert.deepEqual([...phasen],[1,2,3,4,5,6])
 assert.equal(s.mode,'report')
 assert.equal(geraeusch.length,1)
 assert(geraeusch[0][0]>=398)
 assert(hall.has('tube')&&hall.has('street'))
 console.log(leitweg.join(' → '),lauf.sekunden,lauf.meter,lauf.reserve,'Bremsen',geraeusch)
}
function brueckenprobe(){
 const s=lesen(sicherung)
 assert(s)
 const {p}=s
 let sprung=0
 function gehe(x,z,jump=false){
  const ziel={x,z}
  let luft=false
  for(let i=0;i<2500&&(dist(p,ziel)>.13||!p.ground);i++){
   const d=dist(p,ziel)
   step(s,{dx:angle(face(p,ziel)-p.yaw),dy:-p.pitch,z:d>.12?1:0,sprint:true,jump:i===0&&jump},dt)
   assert.equal(s.mode,'play')
   assert(p.y>=35.99&&p.y<36.82,'Höhe '+p.y)
   if(!p.ground)luft=true
  }
  assert(dist(p,ziel)<.16,'Kante blockiert '+[x,z,p.x,p.z])
  if(jump){assert(luft&&p.ground);sprung++}
 }
 for(const dir of [-1,1]){
  const rand=alt.z+dir*3.72
  gehe(110,rand)
  gehe(61.1,rand,true)
  // Tatsächlichen Kontakt herstellen und von der Mauer wegdrehen.
  const yaw=dir===1?Math.PI:0
  for(let j=0;j<40;j++)step(s,{dx:angle(yaw-p.yaw),z:1},dt)
  assert(Math.abs(p.z-alt.z)>3.72&&Math.abs(p.z-alt.z)<3.81)
  gehe(113,rand,true)
  gehe(110,alt.z)
 }
 console.log('Beide Brüstungen hin und zurück, vier Sprünge, Kontakt und Drehung.',sprung)
}
if(!process.argv.includes('--profil')){
 kombination(0)
 brueckenprobe()
 kombination(1)
}
