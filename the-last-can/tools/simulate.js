// node tools/simulate.js 240 20261218 > bericht.json
import {Worker,isMainThread,workerData,parentPort} from 'node:worker_threads'
import {availableParallelism} from 'node:os'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {create,tick,decide,choose,DT,endless} from '../engine.js'
import {profile} from '../progress.js'
import {dist} from '../common.js'
import {build,repair,improve,cost} from '../combat.js'

const strategies=['Angriff','Verteidigung','Festung','Drohnen','Ressourcen','Präzision','Zufall','Balance']
const focus=[[1,2,5,7,10,17],[13,19,20,21,22],[4,6,7,13,18],[18,19,10,11,23],[14,16,20,22],[0,4,15,11,22],[],[2,4,7,10,14,18]]
const blueprints=[
  [2,4,12,5,2,7,3,17,8],[2,0,0,12,11,13,2,8,3],[2,12,3,6,11,13,17,5,7,8],
  [2,12,14,14,3,17,13,11],[2,12,15,16,15,6,7,3,11],[2,12,3,17,3,6,8,11],[2,4,12,15,8,3,0,6,1],[2,12,6,3,11,8,5,17,13,7]
]
function plan(s,k,random){
  const score=c=>{
    if(k===6)return random()
    if(c.kind==='evo')return 100
    const owned=s.weapons.find(w=>w.type===c.type)
    const first=s.weapons.find(w=>!w.evolved)
    if(c.kind==='passive'&&first?.type===c.type&&!s.passives.some(p=>p.type===c.type))return 88
    if(c.kind==='weapon'){
      if(!owned&&s.weapons.length<3)return 62+(focus[k].includes(c.type)?10:0)
      if(owned&&first?.type===c.type)return 60
      return 23+(focus[k].includes(c.type)?12:0)+(owned?8:0)+c.rarity*3
    }
    return 9+(c.type<24&&owned?25:0)+c.rarity*4+([31,32,33,36,44,45,51,52].includes(c.type)?19:0)
  }
  const values=s.cards.map(score)
  choose(s,values.indexOf(Math.max(...values)))
}
function fort(s,k,random){
  if(s.core.hp<s.core.max*.75)repair(s,s.core)
  if(k===1||k===2||k===7)for(const b of s.buildings)if(b.hp<b.max*.6)repair(s,b)
  if(s.buildings.length>2&&s.core.level<5&&s.wave>s.core.level*(k===2?3:5))improve(s,s.core)
  const list=blueprints[k]
  for(let tries=0;tries<3;tries++){
    const i=s.buildings.length
    if(i>=list.length && i>=Math.min(21,s.wave*.39))break
    let type=list[i%list.length]
    if(type===14&&!s.mods.hangar)type=6
    if(k===6)type=Math.floor(random()*18)
    if(s.power<s.used+2&&i>1&&type!==0&&type!==4&&type!==2)type=12
    if(cost(s,type)>s.scrap)break
    let b
    for(let j=0;j<22&&!b;j++){
      const a=(i+j)*2.39996,r=type===0?245:135+64*Math.floor((i+j)/11)
      b=build(s,type,Math.round(r*Math.cos(a)/64)*64,Math.round(r*Math.sin(a)/64)*64)
    }
    if(!b)break
  }
  for(const b of s.buildings)if(s.scrap>170&&b.type!==12&&b.level<4)improve(s,b)
}
export function simulate(i,base,limit=50,diff=1,onStep=null,nodes=null){
  const k=(i+Math.floor(i/24))%8, char=Math.floor(i/6)%4,map=i%6,seed=(base+i*193)>>>0
  let next=seed
  const random=()=>((next=(Math.imul(next,1664525)+1013904223)>>>0)/4294967296)
  const p=profile()
  // Gleicher Entwicklungsstand für alle Teststrategien. Kein Eingriff im laufenden Spiel.
  p.nodes=nodes??[0,10,20,30,40,41,42,43,44,45,46,47,50]
  const s=create({char,map,diff,seed,silent:true},p)
  let wave=0,frame=0,input={},evoWave
  while(!['loss','win'].includes(s.phase)&&s.time<limit*100&&s.completed<limit){
    if(s.phase==='event'){decide(s,s.scrap>=90&&![5,7,12].includes(s.event));continue}
    if(s.phase==='choice'){plan(s,k,random);if(s.stats.firstEvo)evoWave??=s.wave;continue}
    if(wave!==s.wave){fort(s,k,random);wave=s.wave}
    if(frame++%9===0){
      const a=s.time*(k===6?.45:.88)
      const radius=[250,105,128,170,225,140,320,170][k]
      let x=Math.cos(a)*radius,y=Math.sin(a)*radius
      if(k===4&&s.drops.length){x=s.drops[0].x;y=s.drops[0].y}
      if(k===0&&s.enemies.length&&dist(s.core,s.enemies[0])<460){x=s.enemies[0].x;y=s.enemies[0].y}
      if(k===6){x+=random()*200-100;y+=random()*200-100}
      const dx=x-s.hero.x,dy=y-s.hero.y,l=Math.max(38,Math.hypot(dx,dy))
      input={x:dx/l,y:dy/l,skill:s.enemies.length>=2||s.enemies.some(e=>e.boss!=null),dodge:s.hero.flash>0}
    }
    tick(s,input,DT)
    if(onStep)onStep(s)
    if(s.phase==='win'&&limit>50)endless(s)
  }
  return {seed,char,map,diff,strategy:strategies[k],wave:s.wave,completed:s.completed,won:s.completed>=50,cause:s.cause||s.phase,seconds:s.time,scrap:s.scrap,...s.stats,evoWave}
}
function aggregate(rows){
  const sum=k=>rows.reduce((n,r)=>n+r[k],0)
  const mean=a=>a.length?+(a.reduce((n,r)=>n+r,0)/a.length).toFixed(2):null
  const slice=key=>Object.fromEntries([...new Set(rows.map(r=>r[key]))].map(id=>{
    const set=rows.filter(r=>r[key]===id)
    return [id,{n:set.length,wins:set.filter(r=>r.won).length,wave:mean(set.map(r=>r.wave))}]
  }))
  const damage={},offered={},causes={}
  for(const r of rows){
    causes[r.cause]=(causes[r.cause]||0)+1
    for(const [k,v] of Object.entries(r.damage))damage[k]=Math.round((damage[k]||0)+v)
    for(const [k,v] of Object.entries(r.offered))offered[k]=(offered[k]||0)+v
  }
  return {n:rows.length,wins:rows.filter(r=>r.won).length,wave:mean(rows.map(r=>r.wave)),causes,char:slice('char'),map:slice('map'),strategy:slice('strategy'),
    evoWave:mean(rows.map(r=>r.evoWave).filter(Boolean)),firstLevel:mean(rows.map(r=>r.firstLevel).filter(Boolean)),firstEvo:mean(rows.map(r=>r.firstEvo).filter(Boolean)),evolved:rows.filter(r=>r.firstEvo).length,
    bossSeconds:mean(rows.flatMap(r=>r.bossTimes)),seconds:mean(rows.map(r=>r.seconds)),winSeconds:mean(rows.filter(r=>r.won).map(r=>r.seconds)),
    earned:sum('earned'),unspent:sum('scrap')/(sum('earned')+rows.length*170),damage,buildingDamagePerSpent:Object.entries(damage).filter(([k])=>k.startsWith('b')).reduce((n,[,v])=>n+v,0)/Math.max(1,sum('spent')),
    baseByWave:Array.from({length:50},(_,i)=>mean(rows.map(r=>r.baseByWave[i]).filter(Number.isFinite))),offered}
}
if(!isMainThread){
  const {jobs,base,limit,diff}=workerData
  parentPort.postMessage(jobs.map(i=>simulate(i,base,limit,diff)))
}else if(resolve(process.argv[1]||'')===fileURLToPath(import.meta.url)){
  const [n=24,base=20261218,limit=50,diff=1]=process.argv.slice(2).map(Number)
  const count=Math.min(n,Math.max(1,availableParallelism()-3),8)
  const tasks=Array.from({length:count},(_,j)=>new Promise((res,rej)=>{
    const jobs=[]
    for(let i=j;i<n;i+=count)jobs.push(i)
    const worker=new Worker(new URL(import.meta.url),{workerData:{jobs,base,limit,diff}})
    worker.once('message',res);worker.once('error',rej)
  }))
  const rows=(await Promise.all(tasks)).flat().sort((a,b)=>a.seed-b.seed)
  console.log(JSON.stringify({base,limit,diff,...aggregate(rows),rows},null,1))
}