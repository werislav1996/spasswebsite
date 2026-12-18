// Alle Einsätze im Black Forest aus Serie 7 und 8 unter den korrigierten Wegregeln.
import {Worker} from 'node:worker_threads'
import {availableParallelism} from 'node:os'

const count=Math.min(8,Math.max(1,availableParallelism()-3))
const queue=[]
for(const [base,n] of [[20261218,384],[83610947,768]]){
  const indices=[]
  for(let i=4;i<n;i+=6)indices.push(i)
  for(let i=0;i<indices.length;i+=8)queue.push({base,jobs:indices.slice(i,i+8),limit:50,diff:1})
}
const rows=[]
async function run(){
  while(queue.length){
    const workerData=queue.shift()
    const result=await new Promise((resolve,reject)=>{
      const worker=new Worker(new URL('./simulate.js',import.meta.url),{workerData})
      worker.once('message',resolve)
      worker.once('error',reject)
    })
    result.forEach(({seed,char,map,strategy,completed,won,cause,seconds},index)=>{
      rows.push({base:workerData.base,i:workerData.jobs[index],seed,char,map,strategy,completed,won,cause,seconds:+seconds.toFixed(2)})
    })
  }
}
await Promise.all(Array.from({length:count},run))
rows.sort((a,b)=>a.seed-b.seed)
const timeouts=rows.filter(r=>r.seconds>=5000).length
console.log(JSON.stringify({n:rows.length,wins:rows.filter(r=>r.won).length,timeouts,rows},null,1))
if(timeouts||rows.length!==192)process.exitCode=1
