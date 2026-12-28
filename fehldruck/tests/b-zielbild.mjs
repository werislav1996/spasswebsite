// Referenz der Canvas-Befehle, Durchmesser und Schussfolgen auf 43e1146.
// Mit --messen auf dem Basisstand ausgeben. Der reguläre Lauf prüft die Aufzeichnung.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {newGame} from '../mission.js'
import {canPair,config} from '../ausruestung.js'
import {GUNS,current,makeGun,updateWeapons,commitConfig} from '../weapons.js'
import {richtungen} from '../streuung.js'
import {fadenkreuz,zielhand} from '../zielbild.js'

const dt=1/120,cam={rotation:{y:0,x:.015},fov:67}
const rund=n=>typeof n==='number'?+n.toFixed(8):n
function stand(id){
 const s=newGame(true)
 s.t=3
 const g=s.w.slots[s.w.slot]=makeGun(id)
 const shots=[]
 function tick(input={},n=1){
  for(let j=0;j<n;j++){
   s.t+=dt
   updateWeapons(s,input,dt,q=>{if(q.type==='shot')shots.push(q)})
  }
 }
 function zeichnen(h=1080,aim=0){
  const log=[],c=new Proxy({},{
   get:(_,key)=>(...args)=>log.push([key,...args.map(rund)]),
   set:(_,key,v)=>{log.push([key,rund(v)]);return true}
  })
  fadenkreuz(c,s,cam,h,aim)
  return log
 }
 return {s,g,tick,shots,zeichnen}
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
 const {s,g,tick,shots,zeichnen}=stand(modul?'sg550':id==='single'?'rotation':id)
 if(modul){
  assert(commitConfig(s.w,{...config(g),support:id},s.t))
  tick({},420);tick({under:true});tick({},110)
  if(!g.under.rounds.length){tick({reload:true});tick({},310)}
  assert(g.under.active)
 }
 if(id==='single')g.fireMode='single'
 function durchmesser(){
  const log=zeichnen(),e=log.find(v=>v[0]==='ellipse')
  assert(e,id)
  return [2*e[3],2*e[4]]
 }
 const ruhe=durchmesser(),max=[...ruhe]
 for(let i=0;i<300;i++){
  tick({fire:true,pressed:i===0})
  durchmesser().forEach((d,k)=>max[k]=Math.max(max[k],d))
 }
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
 function kreuz(log){
  const args=name=>log.filter(([k])=>k===name).map(q=>q.slice(1))
  assert.equal(args('translate').length,1)
  assert.equal(args('arc').length+args('ellipse').length,0)
  assert.deepEqual(args('strokeStyle'),[['#0a0c11df'],['#fff9e7']])
  assert.deepEqual(args('rotate'),Array(4).fill([rund(Math.PI/2)]))
  const innen=args('moveTo'),aussen=args('lineTo')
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
  const n=g.mag
  for(const [links,rechts] of [[n,n],[0,n],[n,0],[0,0]]){
   Object.assign(g,{akimbo:true,left:links,mag:rechts,leftLoaded:!!links})
   for(const h of [390,844,1080]){
    const log=zeichnen(h)
    kreuz(log)
    assert.deepEqual(zeichnen(h,1),log,id+' · Akimbo im Anschlag')
   }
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
  assert.equal(q.richtungen,a.richtungen,id)
  for(const j of [0,1])assert(Math.abs(q.max[j]/a.max[j]-(halb?.5:1))<.001,id)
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