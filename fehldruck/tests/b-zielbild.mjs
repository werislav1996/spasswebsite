// Referenz der Canvas-Befehle, Durchmesser und Schussfolgen auf 43e1146.
// Mit --messen auf dem Basisstand ausgeben. Der reguläre Lauf prüft die Aufzeichnung.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import './swiss-three.mjs'
import {newGame} from '../mission.js'
import {canPair,config,paarConfig} from '../ausruestung.js'
import {GUNS,makeGun,updateWeapons,commitConfig} from '../weapons.js'
import {setRounds} from '../munition.js'
import {eyes} from '../space.js'
import {richtungen} from '../streuung.js'
import {fadenkreuz,zielhand,laufziel} from '../zielbild.js'

const dt=1/120
const rund=n=>typeof n==='number'?+n.toFixed(8):n
function stand(id){
 const s=newGame(true)
 s.t=3
 const cam=new THREE.PerspectiveCamera(67,16/9,.03,250)
 cam.rotation.set(.015,0,0,'YXZ')
 const g=s.w.slots[s.w.slot]=makeGun(id)
 const shots=[]
 function tick(input={},n=1){
  for(let j=0;j<n;j++){
   s.t+=dt
   updateWeapons(s,input,dt,q=>{if(q.type==='shot')shots.push(q)})
  }
 }
 function zeichnen(h=1080,aim=0){
  cam.position.copy(eyes(s.p))
  cam.updateMatrixWorld()
  cam.userData.laufziel=laufziel(s,cam)
  if(g.akimbo)assert.equal(cam.userData.laufziel,undefined,g.id)
  const log=[],c=new Proxy({},{
   get:(_,key)=>(...args)=>log.push([key,...args.map(rund)]),
   set:(_,key,v)=>{log.push([key,rund(v)]);return true}
  })
  fadenkreuz(c,s,cam,h,aim)
  return log
 }
 return {s,g,tick,shots,zeichnen,cam}
}
const ref={paar:{},garben:{}}
{
 const {g,tick,shots,zeichnen}=stand('mp5')
 Object.assign(g,{akimbo:true,left:g.mag,leftLoaded:true})
 for(const turn of ['L','R']){
  g.turn=turn
  ref.paar[turn]=zeichnen(1080,1)
  assert.deepEqual(zeichnen(),ref.paar[turn])
 }
 for(let i=0;i<4;i++){
  tick({fire:true,pressed:i===0})
  for(let j=0;shots.length<=i&&j<35;j++)tick({fire:true})
  assert.equal(shots[i].hand,i%2?'L':'R')
  ref.paar['nach'+i]=zeichnen(1080,1)
 }
}
for(const id of ['rotation','automatik','single','pump','repetier']){
 const modul=['automatik','repetier'].includes(id)
 const {s,g,tick,shots,zeichnen,cam}=stand(modul?'sg550':id==='single'?'rotation':id)
 if(modul){
  assert(commitConfig(s.w,{...config(g),support:id},s.t))
  tick({},420);tick({under:true});tick({},110)
  if(!g.under.rounds.length){tick({reload:true});tick({},310)}
  assert(g.under.active)
 }
 if(id==='single')g.fireMode='single'
 function durchmesser(){
  const log=zeichnen(),e=log.find(v=>v[0]==='ellipse')
  const punkt=cam.userData.laufziel
  assert(punkt&&!punkt.zu,id)
  assert.equal(punkt.id,modul?id:g.id)
  assert.deepEqual(log.filter(v=>v[0]==='translate'),[['translate',rund(punkt.x*1080*cam.aspect/2),rund(-punkt.y*1080/2)]],id)
  assert.equal(log.filter(v=>v[0]==='ellipse').length,4,id)
  return [2*e[3],2*e[4]]
 }
 const ruhe=durchmesser(),max=[...ruhe]
 let verborgen=0
 for(let i=0;i<300;i++){
  tick({fire:true,pressed:i===0})
  // Beim automatischen Nachladen nach Schuss zwölf ruht auch die Laufprojektion.
  if(s.w.reload){
   assert.equal(id,'rotation')
   assert.equal(shots.length,12)
   assert.deepEqual(zeichnen(),[])
   assert.equal(cam.userData.laufziel,undefined)
   verborgen++
   continue
  }
  durchmesser().forEach((d,k)=>max[k]=Math.max(max[k],d))
 }
 assert.equal(verborgen,id==='rotation'?35:0,id+' Nachladebilder')
 tick({},320)
 const ende=durchmesser()
 for(let j=0;j<2;j++)assert(Math.abs(ende[j]-ruhe[j])<.1&&max[j]>ruhe[j],id+' Rückkehr')
 const daten=shots.map(a=>[a.seed,a.pellets,a.origin,a.direction,richtungen(a)])
 assert.equal(shots.length,({automatik:4,rotation:12})[id]||1,id)
 ref.garben[id]={ruhe,max,n:shots.length,richtungen:createHash('sha256').update(JSON.stringify(daten,(_,v)=>rund(v))).digest('hex')}
}
if(process.argv.includes('--messen'))console.log(JSON.stringify(ref))
else{
 const alt=JSON.parse(readFileSync(new URL('./b-zielbild.json',import.meta.url)))
 // Die erste Schussrichtung und die Streuung bleiben auch mit dem gemeinsamen
 // Kreuz identisch zur früheren Vorschau der jeweils nächsten Hand.
 function kreuz(log,id,schrot=['axe','double','shockwave'].includes(id)){
  const args=name=>log.filter(([k])=>k===name).map(q=>q.slice(1))
  assert.equal(args('translate').length,1)
  assert.equal(args('arc').length,0)
  assert.deepEqual(args('strokeStyle'),[['#0a0c11df'],['#fff9e7']])
  const innen=args('moveTo'),aussen=args('lineTo'),boegen=args('ellipse')
  // Die Schrotmarke besteht auch im Anschlag aus vier offenen Bögen.
  if(schrot){
   assert.equal(boegen.length,4)
   assert.equal(innen.length,4)
   assert.equal(aussen.length,0)
   for(const [i,[x,y,rx,ry,winkel,von,bis]] of boegen.entries()){
    assert.deepEqual([x,y],[0,0])
    assert.deepEqual([rx,ry,winkel],boegen[0].slice(2,5))
    assert(rx>=4&&ry>=4&&bis>von)
    assert(Math.abs(von+winkel-i*Math.PI/2-.21)<1e-6)
    assert(Math.abs(bis+winkel-i*Math.PI/2-1.36)<1e-6)
   }
   return
  }
  assert.equal(boegen.length,0)
  if(id==='alien'){
   assert.deepEqual(innen[0],[-.6,0])
   assert.deepEqual(aussen[0],[.6,0])
   assert.equal(innen.length,3)
   assert.equal(aussen.length,3)
   assert.equal(innen[1][0],-innen[2][0])
   assert(innen[2][0]>=4)
   for(const i of [1,2])assert(Math.abs(Math.abs(aussen[i][0]-innen[i][0])-3)<1e-6)
   return
  }
  if(id==='af2011'){
   assert.equal(innen.length,4)
   assert.equal(aussen.length,8)
   assert.equal(innen[0][0],-innen[2][0])
   assert.deepEqual([innen[1],innen[3]],[[-2,-1],[2,-1]])
   assert.deepEqual([aussen[3],aussen[7]],[[-2,1],[2,1]])
   return
  }
  assert.deepEqual(args('rotate'),Array(4).fill([rund(Math.PI/2)]))
  assert.equal(innen.length,4);assert.equal(aussen.length,4)
  for(let j=0;j<4;j++){
   assert.deepEqual(innen[j],innen[0]);assert.deepEqual(aussen[j],aussen[0])
   assert(innen[j][0]===0&&aussen[j][0]===0&&innen[j][1]>=4&&aussen[j][1]>innen[j][1])
  }
  return innen[0][1]
 }
 for(const [name,log] of Object.entries(ref.paar)){
  const vorher=alt.paar[name]
  assert.deepEqual(log.find(([k])=>k==='translate'),vorher.find(([k])=>k==='translate'))
  assert.equal(kreuz(log),vorher.find(([k])=>k==='arc')[3])
 }
 for(const id of Object.keys(GUNS).filter(canPair)){
  const {g,zeichnen}=stand(id)
  Object.assign(g,paarConfig(id,{...config(g),akimbo:true}))
  const n=g.mag
  for(const [links,rechts] of [[n,n],[0,n],[n,0],[0,0]]){
   Object.assign(g,{left:links,mag:rechts,leftLoaded:!!links})
   for(const h of [390,844,1080]){
    const log=zeichnen(h)
    kreuz(log,id)
    assert.deepEqual(zeichnen(h,1),log,id+' · Akimbo im Anschlag')
   }
  }
 }
 // Bei Judge und LeMat schaltet erst die Schrotladung auf die Bogenmarke.
 for(const id of ['judge','lemat']){
  const {g,zeichnen}=stand(id)
  Object.assign(g,{akimbo:true,left:g.mag,leftLoaded:true})
  if(id==='judge')for(const links of [false,true])setRounds(g,Array(g.mag).fill('buck'),links)
  else Object.assign(g,{alt:true,leftSchrot:g.schrot})
  for(const turn of ['L','R'])for(const h of [390,844,1080]){
   g.turn=turn
   const log=zeichnen(h)
   kreuz(log,id,true)
   assert.deepEqual(zeichnen(h,1),log,id+' · Schrot im Anschlag')
  }
 }
 // Links steht Martin am Rahmen der Logentür. Rechts ist freie Sicht.
 for(const id of ['w1887','hs10','pistol']){
  const {s,g,tick,shots,zeichnen}=stand(id)
  Object.assign(g,{akimbo:true,left:g.mag,leftLoaded:true,turn:'L'})
  Object.assign(s.p,{x:8.14,y:0,z:60,yaw:0,pitch:0,eye:1.65})
  const links={fire:true,links:true,pressed:true,linksDruck:true}
  assert.equal(zielhand(s).hand,'R')
  const radius=kreuz(zeichnen())
  // Bei Schrot muss das Kreuz die volle Streuung der Ladung anzeigen.
  if(id!=='pistol'){
   g.rounds=Array(g.mag).fill('slug')
   assert(kreuz(zeichnen())<radius)
   delete g.rounds
  }
  g.handwahl=true
  const text=()=>zeichnen().filter(([k])=>k==='fillText').map(q=>q[1])
  assert.deepEqual(text(),['L ×'])
  tick(links)
  assert.equal(shots.length,0)
  assert.equal(zielhand(s).hand,'R')
  tick({pressed:true,rechtsDruck:true})
  assert.equal(shots[0].hand,'R')
  g.left=0
  assert.deepEqual(text(),['L 0'])
  tick({},150)
  g.left=1;g.handwahl=false;g.turn='L'
  tick({pressed:true})
  assert.equal(shots.at(-1).hand,'R')
  assert.equal(shots.length,2)
 }
 for(const [id,q] of Object.entries(ref.garben)){
  const a=alt.garben[id],halb=['rotation','automatik'].includes(id)
  assert.equal(q.n,a.n,id)
  assert.equal(q.richtungen,a.richtungen,id)
  for(const feld of ['ruhe','max'])for(const j of [0,1])assert(Math.abs(q[feld][j]/a[feld][j]-(halb?.5:1))<.001,id+' '+feld)
  console.log(id,a.max,'→',q.max,'Ruhe',q.ruhe)
 }
 const {g,tick,zeichnen}=stand('flamer')
 for(const breit of [false,true]){
  if(breit){tick({},80);tick({alt:true})}
  assert.equal(g.alt,breit)
  for(const h of [390,844,1080]){
   const form=()=>zeichnen(h).filter(([k])=>['arc','roundRect','lineTo'].includes(k))
   const vor=form()
   assert.equal(vor.length,1)
   assert.equal(vor[0][0],breit?'roundRect':'arc')
   tick({fire:true},43)
   assert.deepEqual(form(),vor)
  }
 }
 console.log('B02–B04 · Akimbo, Richtungen, Serien, Flammenmodi bestanden')
}
