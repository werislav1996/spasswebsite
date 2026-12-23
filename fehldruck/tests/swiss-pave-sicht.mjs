// Kontrollierte Sichtproben mit echten Kollisionskörpern, abseits der
// regulären Fahrten. Auge und Prüfziel stehen beidseits der Deckung.
import {readFileSync,writeFileSync} from 'node:fs'
import {join} from 'node:path'
import assert from 'node:assert/strict'
import {lesen} from '../swiss-lauf.js'
import {step} from '../mission.js'
import {face,dist,len,vec,wall} from '../space.js'
import {kabinenpunkt} from '../swiss-heligeschuetz.js'
import {erfassen} from '../swiss-pave-rakete.js'
import {bugFeuer,paveUhren} from '../swiss-pave-waffen.js'
const ordner=process.argv[2],pfad=name=>join(ordner,name+'.json'),roh=name=>readFileSync(pfad(name),'utf8')
const heli=s=>s.sw.ride.flotte[0],bericht=[]
function lage(auge,ziel,schiff=false){
 const s=lesen(roh('w4-lock-start')),v=heli(s),a=v.pave
 const w=s.sw.konvoi.find(w=>w.id==='swiss06/boot4')
 Object.assign(w,{...ziel,yaw:0})
 s.sw.konvoi=[w]
 if(schiff){
  const r=lesen(roh('w4-lock-start')).sw.konvoi.find(w=>w.id==='swiss06/R2')
  Object.assign(r,{x:1200,y:0,z:0,yaw:0,sitze:[]})
  s.sw.konvoi.push(r)
 }
 const p={...w,y:w.y+.55},yaw=face(auge,p),pitch=Math.atan2(p.y-auge.y,dist(auge,p))
 Object.assign(v,{yaw,bank:0,x:0,y:0,z:0})
 v.lafette.nicken=0
 const offset=kabinenpunkt(v,.64,1.99,-2.29)
 for(const k of ['x','y','z'])v[k]=auge[k]-offset[k]
 Object.assign(a.bug,{yaw:0,pitch})
 a.modus='lock'
 const h=wall(s,auge,vec(yaw,pitch),len(auge,p))
 for(let j=0;j<67;j++)erfassen(s,v,1/120,()=>{})
 return {s,v,w,a,h}
}
for(const [name,auge,ziel,schiff] of [
 ['Kap',{x:1250,y:23,z:83},{x:1450,y:0,z:90}],
 ['Halle',{x:2174,y:32,z:315},{x:2174,y:0,z:391}],
 ['Slipkran',{x:2810,y:8,z:19.5},{x:2810,y:0,z:62}],
 ['Fähre',{x:1200,y:.6,z:-35},{x:1200,y:0,z:35},true],
 ['Sichtbar',{x:1200,y:1.9,z:-35},{x:1200,y:0,z:35}],
 ['Teilabdeckung',{x:2810,y:8,z:11},{x:2810,y:0,z:62}]
]){
 const {a,h}=lage(auge,ziel,schiff)
 const id=h.body?.id||h.body?.fahrzeug||h.body?.kind
 bericht.push({name,id,h:h.at,lock:a.lock})
 console.log(name,id,h.at,a.lock?.teil)
}
for(const [i,{lock}] of bericht.entries())assert.equal(lock?.fortschritt??0,i<4?0:1,bericht[i].name)
assert(bericht.at(-1).lock.teil!==0)
{
 const {s,v,w,a}=lage({x:1200,y:1.9,z:-35},{x:1200,y:0,z:35})
 const start=[]
 const ausloesen=(name,n,achse,id)=>start.push(id)
 for(let j=0;j<130;j++){
  paveUhren(v,1/120)
  bugFeuer(s,v,{alt:j===0,altHeld:true},ausloesen)
  if(j===34)assert.equal(start.length,1)
 }
 assert.deepEqual(start,[w.id,w.id])
 a.bug.yaw=.2
 erfassen(s,v,1/120,()=>{})
 assert(a.lock.verlust>0)
 for(let j=1;j<24;j++)erfassen(s,v,1/120,()=>{})
 assert.equal(a.lock,null)
}
{
 const q=roh('w4-lock-kurve')
 for(const f of [
  (p,a)=>p.ziel='swiss06/nein',(p,a)=>a.lock.id='swiss06/nein',(p,a)=>a.lock.teil=44,
  (p,a)=>p.quelle.x+=2,(p,a)=>p.ursprung.x+=.1,(p,a)=>p.kammer=0,(p,a)=>p.abschuss.nicken=.14,
  (p,a)=>p.bahn[1][0]=p.bahn[0][0],(p,a)=>p.bahn[1][2]=42,
  (p,a)=>p.richtung.x+=.02,(p,a)=>p.alter+=.15,(p,a)=>p.x+=2,(p,a)=>p.flug+=3]){
  const s=JSON.parse(q),a=heli(s).pave
  f(s.sw.ride.flug.find(p=>p.pave==='rakete'),a)
  assert(!lesen(JSON.stringify(s)),String(f))
 }
}
writeFileSync(pfad('w4-sicht'),JSON.stringify(bericht))

// Unveränderter alter Leerstand. Einmalig werden 24 Reserve eingebucht,
// die reguläre Ladeuhr füllt erst danach auf, auch über erneutes Lesen.
{
 const alt=JSON.parse(roh('v3-leer')),defekt=structuredClone(alt)
 const k=heli(defekt).pave
 k.raketen=[4,0]
 assert(!lesen(JSON.stringify(defekt)))
 const s=lesen(JSON.stringify(alt)),v=heli(s),a=v.pave
 assert.deepEqual(a.raketen,[0,0]);assert.equal(a.reserve,24)
 bugFeuer(s,v,{},()=>assert.fail('Schuss beim Laden'))
 assert.equal(a.laden.menge,8)
 for(let j=0;j<384;j++)paveUhren(v,1/120)
 assert.deepEqual(a.raketen,[4,4]);assert.equal(a.reserve,16)
 assert.equal(heli(lesen(JSON.stringify(s))).pave.reserve,16)
}

// B landet auf dem ersten Echtzeittakt des Fokus. Die nächsten beiden
// Zwischentakte dürfen die Flanke weder konsumieren noch vervielfachen.
{
 const s=lesen(roh('w4-lock-start')),starts=[]
 let fokus=false
 for(let j=0;j<82;j++){
  step(s,{slowPress:j===0,alt:j===0,altHeld:true},1/120,e=>{
   if(e.type==='focusStart')fokus=true
   if(e.type==='shot'&&e.pave==='rakete')starts.push(j)
  })
  if(j===16||j===68)assert(lesen(JSON.stringify(s)))
 }
 assert(fokus)
 assert.deepEqual(starts,[2,62])
 console.log('Fokus-Haltedruck',starts)
}

// H, R und B können in jedem der drei Echtzeittakte bis zur ersten
// Weltaktualisierung eintreffen. Ein Tipp ergibt genau eine Aktion.
const fokusprobe=[]
for(const taste of ['paveModus','paveLaden','alt'])for(const versatz of [0,1,2]){
 const s=lesen(roh('w4-lock-start')),a=heli(s).pave,impulse=[]
 if(taste==='paveLaden'){
  step(s,{alt:true},1/120)
  step(s,{},1/120)
 }
 for(let j=0;j<100;j++){
  step(s,{slowPress:j===0,[taste]:j===versatz,altHeld:taste==='alt'&&j>=versatz&&j<24},1/120,e=>{
   if(e.type==='shot'&&e.pave==='rakete')impulse.push([j,'start'])
   if(e.type==='paveton'&&['modus','laden'].includes(e.aktion))impulse.push([j,e.aktion])
  })
 }
 assert.deepEqual(impulse,[[2,{paveLaden:'laden',paveModus:'modus',alt:'start'}[taste]]])
 if(taste==='paveModus')assert.equal(a.modus,'lock')
 if(taste==='paveLaden')assert.equal(a.laden.menge,1)
 if(taste==='alt')assert.deepEqual(a.raketen,[3,4])
 fokusprobe.push({taste,versatz,impulse})
}
for(const versatz of [0,1,2]){
 const s=lesen(roh('w4-lock-start')),starts=[]
 for(let j=0;j<164;j++){
  const i={slowPress:j===0,alt:j===versatz||j===135,altHeld:j>=versatz&&j<123||j>=135,
   inputLocked:j>=18+versatz&&j<25+versatz}
  step(s,i,1/120,e=>{if(e.type==='shot'&&e.pave==='rakete')starts.push(j)})
 }
 assert.equal(starts.length,2)
 assert.equal(starts[0],2);assert(starts[1]>=135&&starts[1]<138)
 fokusprobe.push({taste:'Sperre',versatz,starts})
}
writeFileSync(pfad('w8-fokus'),JSON.stringify(fokusprobe))
console.log('Fokusaktionen',fokusprobe.length)
